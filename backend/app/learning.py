"""Transactional learner evidence, course progression and review queues."""

from datetime import timedelta

from fastapi import HTTPException
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from . import adaptive
from . import db as m
from .curriculum import CONCEPTS, grade, lesson
from .schemas import ProfileIn, Submission


def owned(session: Session, table, uid: int):
    return session.scalar(select(table).where(table.user_id == uid))


def profile(session: Session, user: m.User) -> dict:
    p = owned(session, m.Profile, user.id)
    prefs = owned(session, m.Preferences, user.id)
    return dict(
        name=user.name,
        demo=user.demo
        if user.demo is not None
        else session.scalar(
            select(m.BrowserProfile.demo).where(m.BrowserProfile.user_id == user.id)
        ),
        diagnosed=p.diagnosed,
        **{
            k: getattr(prefs if k in ("language", "theme", "large") else p, k)
            for k in ProfileIn.model_fields
            if k != "name"
        },
    )


def find_user(
    session: Session, demo: bool, browser: str | None = None
) -> m.User | None:
    if browser:
        mapping = session.get(m.BrowserProfile, (browser, demo))
        return session.get(m.User, mapping.user_id) if mapping else None
    return session.scalar(select(m.User).where(m.User.demo == demo))


def save_profile(
    session: Session, demo: bool, data: ProfileIn, browser: str | None = None
) -> dict:
    user = find_user(session, demo, browser)
    if not user:
        user = m.User(name=data.name, demo=None if browser else demo)
        session.add(user)
        session.flush()
        if browser:
            session.add(
                m.BrowserProfile(token_digest=browser, demo=demo, user_id=user.id)
            )
        session.add_all(
            [
                m.Profile(
                    user_id=user.id,
                    **data.model_dump(
                        include={"education", "goal", "experience", "target", "course"}
                    ),
                ),
                m.Preferences(
                    user_id=user.id,
                    **data.model_dump(include={"language", "large", "theme"}),
                ),
            ]
        )
    else:
        user.name = data.name
        p = owned(session, m.Profile, user.id)
        prefs = owned(session, m.Preferences, user.id)
        for key, value in data.model_dump(exclude={"name"}).items():
            setattr(prefs if hasattr(prefs, key) else p, key, value)
    session.flush()
    return profile(session, user)


def record(
    session: Session,
    uid: int,
    slug: str,
    kind: str,
    level: int,
    raw: int,
    hint: bool,
    request_id: str,
    prompt: str,
    feedback: str,
) -> tuple[m.Activity, int]:
    previous = session.scalar(
        select(m.Mastery).where(m.Mastery.user_id == uid, m.Mastery.slug == slug)
    )
    before = previous.score if previous else None
    if not previous:
        previous = m.Mastery(user_id=uid, slug=slug, attempts=0, misses=0, streak=0)
    last = session.scalar(
        select(m.Activity)
        .where(m.Activity.user_id == uid, m.Activity.slug == slug)
        .order_by(m.Activity.id.desc())
        .limit(1)
    )
    retries = (
        previous.misses
        if last and last.kind == kind and last.created.date() == m.now().date()
        else 0
    )
    score = adaptive.update(before, raw, level, hint, retries)
    success = raw >= 70
    previous.score = score
    session.add(previous)
    previous.attempts += 1
    previous.streak = previous.streak + 1 if success else 0
    previous.misses = 0 if success else previous.misses + 1
    activity = m.Activity(
        user_id=uid,
        slug=slug,
        kind=kind,
        level=level,
        score=raw,
        hint=hint,
        request_id=request_id,
    )
    session.add(activity)
    session.flush()
    session.add(m.Change(activity=activity.id, before=before, after=score))
    revision = session.scalar(
        select(m.Revision).where(m.Revision.mastery == previous.id)
    )
    if not revision:
        revision = m.Revision(mastery=previous.id)
        session.add(revision)
    revision.due = m.now().date() + timedelta(
        days=adaptive.interval(score, previous.streak)
    )
    if not success:
        # Prepare a targeted micro-lesson immediately, even if voice or AI is offline.
        if slug in CONCEPTS:
            language = owned(session, m.Preferences, uid).language
            get_lesson(session, slug, language, adaptive.difficulty(score))
        session.add(
            m.Mistake(
                user_id=uid, activity=activity.id, prompt=prompt, feedback=feedback
            )
        )
    else:
        session.execute(
            update(m.Mistake)
            .where(
                m.Mistake.user_id == uid,
                m.Mistake.activity.in_(
                    select(m.Activity.id).where(
                        m.Activity.slug == slug, m.Activity.user_id == uid
                    )
                ),
            )
            .values(resolved=True)
        )
    return activity, score


def get_lesson(session: Session, slug: str, lang: str, level: int) -> dict:
    if slug not in CONCEPTS:
        raise HTTPException(404, "Unknown lesson")
    key = {"slug": slug, "language": lang, "level": level}
    row = session.get(m.Lesson, key)
    if row:
        return row.content
    content = lesson(slug, lang, level)
    if session.get_bind().dialect.name == "postgresql":
        from sqlalchemy.dialects.postgresql import insert
    else:
        from sqlalchemy.dialects.sqlite import insert

    session.execute(
        insert(m.Lesson).values(**key, content=content).on_conflict_do_nothing()
    )
    return content


def diagnostics(session: Session, uid: int) -> list[str]:
    p = owned(session, m.Profile, uid)
    if p.diagnosed:
        return []
    answered = set(
        session.scalars(
            select(m.Activity.slug).where(
                m.Activity.user_id == uid, m.Activity.kind == "diagnostic"
            )
        )
    )
    return [
        k
        for k in [k for k, c in CONCEPTS.items() if c["course"] == p.course][:3]
        if k not in answered
    ]


def submit(session: Session, uid: int, data: Submission) -> dict:
    diag = data.part == "diagnostic"
    if diag and (data.level != 1 or data.slug not in diagnostics(session, uid)):
        raise HTTPException(409, "This diagnostic question is no longer active.")
    part = "quiz" if diag else data.part
    item = get_lesson(session, data.slug, data.language, data.level)[part]
    if (
        item["options"]
        and data.answer not in item["options"]
        and not (diag and data.answer == "__unsure__")
    ):
        raise HTTPException(422, "Choose one of the available answers.")
    result = grade(data.slug, data.language, data.level, part, data.answer)
    activity, score = record(
        session,
        uid,
        data.slug,
        data.part,
        data.level,
        result["score"],
        data.hint,
        data.request_id,
        item["prompt"],
        result["feedback"],
    )
    test = m.Assessment(user_id=uid, kind=data.part)
    session.add(test)
    session.flush()
    q = m.Question(assessment=test.id, slug=data.slug, prompt=item["prompt"])
    session.add(q)
    session.flush()
    session.add(
        m.Answer(
            question=q.id,
            activity=activity.id,
            answer=data.answer,
            feedback=result["feedback"],
        )
    )
    if diag and not diagnostics(session, uid):
        owned(session, m.Profile, uid).diagnosed = True
    return {**result, "mastery": score}


def dashboard(session: Session, user: m.User) -> dict:
    uid = user.id
    p = profile(session, user)
    today = m.now().date()
    history = [
        {
            "id": a.id,
            "slug": a.slug,
            "kind": a.kind,
            "score": a.score,
            "level": a.level,
            "hint": a.hint,
            "date": a.created.isoformat(),
            "before": c.before,
            "after": c.after,
        }
        for a, c in session.execute(
            select(m.Activity, m.Change)
            .join(m.Change, m.Change.activity == m.Activity.id)
            .where(m.Activity.user_id == uid)
            .order_by(m.Activity.id.desc())
        )
    ]
    errors = [
        {
            "slug": a.slug,
            "kind": a.kind,
            "date": x.created.isoformat(),
            "prompt": x.prompt,
            "feedback": x.feedback,
            "resolved": x.resolved,
        }
        for x, a in session.execute(
            select(m.Mistake, m.Activity)
            .join(m.Activity, m.Activity.id == m.Mistake.activity)
            .where(m.Mistake.user_id == uid)
            .order_by(m.Mistake.id.desc())
        )
    ]
    interviews = [
        dict(id=i.id, **i.config, score=i.score, date=i.created.isoformat())
        for i in session.scalars(
            select(m.Interview)
            .where(m.Interview.user_id == uid)
            .order_by(m.Interview.id.desc())
        )
    ]
    mastery = {
        row.slug: (row, due)
        for row, due in session.execute(
            select(m.Mastery, m.Revision.due)
            .join(m.Revision, m.Revision.mastery == m.Mastery.id)
            .where(m.Mastery.user_id == uid)
        )
    }
    latest_levels = {event["slug"]: event["level"] for event in reversed(history)}
    completed = {a["slug"] for a in history if a["kind"] == "quiz" and a["score"] >= 70}
    concepts = {}
    for slug, item in m.CATALOG.items():
        row, due = mastery.get(slug, (None, None))
        score = row.score if row else None
        locked = score is None and any(
            k not in mastery or mastery[k][0].score < 45 for k in item["requires"]
        )
        concepts[slug] = {
            "slug": slug,
            "course": item["course"],
            "title": item["title"].get(p["language"], item["title"]["en"]),
            "requires": item["requires"],
            "score": score,
            "status": "locked" if locked else adaptive.status(score),
            "level": adaptive.recommended_level(
                score, latest_levels.get(slug, 1), row.streak, row.misses
            )
            if row and row.attempts > 1
            else 1,
            "attempts": row.attempts if row else 0,
            "misses": row.misses if row else 0,
            "due": due,
            "completed": slug in completed,
        }

    def recommend():
        for err in errors:
            if err["resolved"]:
                continue
            key = err["slug"]
            if concepts[key]["misses"] >= 2:
                for req in concepts[key]["requires"]:
                    if (concepts[req]["score"] or 0) < 45:
                        # Interviews can expose gaps several lessons ahead.
                        while concepts[req]["status"] == "locked":
                            req = next(
                                parent
                                for parent in concepts[req]["requires"]
                                if (concepts[parent]["score"] or 0) < 45
                            )
                        return req, "prerequisite"
            return key, "mistake"
        for key, info in concepts.items():
            if info["due"] and info["due"] <= today:
                return key, "due"
        track = [k for k, v in concepts.items() if v["course"] == p["course"]]
        for key in track:
            if concepts[key]["status"] == "weak":
                return key, "weak"
        for key in track:
            if (
                key not in completed
                and concepts[key]["status"] != "locked"
                and concepts[key]["score"] is None
            ):
                return key, "next"
        available = (k for k in track if concepts[k]["status"] != "locked")
        return min(available, key=lambda k: concepts[k]["score"] or 0), "practice"

    key, reason = recommend()
    days = [a["date"][:10] for a in history]
    dates = set(days)
    cursor = today if today.isoformat() in dates else today - timedelta(days=1)
    streak = 0
    while cursor.isoformat() in dates:
        streak += 1
        cursor -= timedelta(days=1)
    return {
        "profile": p,
        "concepts": list(concepts.values()),
        "history": history,
        "mistakes": errors,
        "interviews": interviews,
        "average": round(sum(v[0].score for v in mastery.values()) / len(mastery))
        if mastery
        else None,
        "streak": streak,
        "today": today,
        "count": days.count(today.isoformat()),
        "next": key,
        "reason": reason,
        "diagnostic": diagnostics(session, uid),
    }
