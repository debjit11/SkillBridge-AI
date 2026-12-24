from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from . import conversation, interview
from . import db as m
from .learning import record
from .media import SKILLS
from .provider import Provider
from .schemas import ConfigIn, InterviewIn, SpokenIn


def ensure_new(session: Session, uid: int, request_id: str) -> None:
    if (
        session.scalar(
            select(m.Activity.id).where(
                m.Activity.user_id == uid, m.Activity.request_id == request_id
            )
        )
        is not None
    ):
        raise HTTPException(409, "This answer was already submitted.")


def start(session: Session, uid: int, data: ConfigIn, provider: Provider) -> dict:
    if data.role not in interview.ROLES or not set(data.skills).issubset(SKILLS):
        raise HTTPException(422, "Choose a supported role and recognized skills.")
    config = data.model_dump()
    q = interview.question(config, [], provider)
    row = m.Interview(user_id=uid, config=config)
    session.add(row)
    session.flush()
    session.add(m.InterviewQuestion(interview=row.id, **q))
    return view(session, uid, row.id)


def view(session: Session, uid: int, iid: int) -> dict:
    row = session.get(m.Interview, iid)
    if not row or row.user_id != uid:
        raise HTTPException(404, "Interview not found")
    turns = []
    current = None
    stmt = (
        select(m.InterviewQuestion, m.InterviewAnswer, m.Evaluation)
        .outerjoin(
            m.InterviewAnswer, m.InterviewAnswer.question == m.InterviewQuestion.id
        )
        .outerjoin(m.Evaluation, m.Evaluation.answer == m.InterviewAnswer.id)
        .where(m.InterviewQuestion.interview == iid)
        .order_by(m.InterviewQuestion.id)
    )
    for q, a, e in session.execute(stmt):
        item = {"slug": q.slug, "text": q.text, "level": q.level, "source": q.source}
        if a:
            turns.append(dict(**item, answer=a.answer, evaluation=e.details))
        else:
            current = dict(id=q.id, **item)
    return {
        "id": iid,
        "config": row.config,
        "score": row.score,
        "current": current,
        "history": turns,
    }


def reply(
    session: Session, uid: int, iid: int, data: InterviewIn, provider: Provider
) -> dict:
    ensure_new(session, uid, data.request_id)
    state = view(session, uid, iid)
    current = state["current"]
    if not current or current.pop("id") != data.question_id:
        raise HTTPException(
            409, "That question was answered already. Reload the interview."
        )
    config = state["config"]
    history = state["history"]
    result = interview.evaluate(config, current, data.answer, provider)
    history.append(dict(**current, answer=data.answer, evaluation=result))
    following = (
        interview.question(config, history, provider)
        if len(history) < config["count"]
        else None
    )
    row = m.InterviewAnswer(question=data.question_id, answer=data.answer)
    session.add(row)
    session.flush()
    session.add(m.Evaluation(answer=row.id, details=result))
    record(
        session,
        uid,
        current["slug"],
        "interview",
        current["level"],
        result["score"],
        False,
        data.request_id,
        current["text"],
        result["gap"] or result["feedback"],
    )
    if following:
        session.add(m.InterviewQuestion(interview=iid, **following))
    else:
        session.get(m.Interview, iid).score = round(
            sum(h["evaluation"]["score"] for h in history) / len(history)
        )
    return view(session, uid, iid)


def dialogue(
    session: Session,
    uid: int,
    scenario: str,
    lang: str,
    provider: Provider,
    attempt: SpokenIn | None = None,
) -> dict:
    if scenario not in conversation.SCENARIOS:
        raise HTTPException(404, "Unknown conversation")
    past = list(
        reversed(
            session.scalars(
                select(m.Dialogue.turn)
                .where(m.Dialogue.user_id == uid, m.Dialogue.scenario == scenario)
                .order_by(m.Dialogue.id.desc())
                .limit(8)
            ).all()
        )
    )
    opening = conversation.respond(scenario, lang, [], "", provider)["reply"]
    if attempt:
        ensure_new(session, uid, attempt.request_id)
        result = conversation.respond(scenario, lang, past, attempt.answer, provider)
        prompt = past[-1]["reply"] if past else opening
        record(
            session,
            uid,
            "communication",
            "english",
            result["level"],
            result["score"],
            False,
            attempt.request_id,
            prompt,
            result["explanation"],
        )
        turn = dict(**result, answer=attempt.answer)
        session.add(m.Dialogue(user_id=uid, scenario=scenario, turn=turn))
        past.append(turn)
    return {"opening": opening, "history": past}
