"""Public curriculum contracts and regression cases for the disposable SQL lab."""

import pytest

from app.curriculum import CONCEPTS, COURSES, grade, lesson
from app.sql_lab import evaluate


def test_curriculum_is_a_topologically_ordered_map():
    seen = set()
    assert set(COURSES) == {"python", "sql", "ml"}
    assert len(CONCEPTS) == 30
    for slug, meta in CONCEPTS.items():
        assert set(meta["requires"]) <= seen
        assert meta["course"] in COURSES
        assert set(meta["title"]) == {"en", "bn", "hi"}
        seen.add(slug)


@pytest.mark.parametrize("lang", ["bn", "hi", "en"])
@pytest.mark.parametrize("slug", CONCEPTS)
def test_lesson_variants_roundtrip(slug, lang):
    prompts = {"practice": set(), "quiz": set()}
    for level in (1, 2, 3):
        page = lesson(slug, lang, level)
        for name in ("objective", "explanation", "analogy", "example"):
            assert page[name].strip()
        for part in ("practice", "quiz"):
            question = page[part]
            prompts[part].add(question["prompt"])
            assert question["hint"]
            assert set(question) == {"kind", "options", "hint", "prompt", "starter"}
            if part == "quiz":
                assert question["kind"] == "choice"
            miss = grade(slug, lang, level, part, "no such answer")
            assert miss["score"] == 0
            correct = miss["solution"]
            if question["kind"] == "choice":
                choices = question["options"]
                assert len(set(choices)) == len(choices) >= 3
                assert correct in choices
            hit = grade(slug, lang, level, part, correct)
            assert hit["score"] == 100, (correct, hit)
            assert hit["feedback"] and hit["feedback"] != miss["feedback"]
            if question["kind"] == "sql":
                assert hit["columns"] and hit["rows"]
    assert all(len(variants) == 3 for variants in prompts.values())


def test_no_python_is_run(tmp_path):
    marker = tmp_path / "marker"
    source = f"open({str(marker)!r}, 'w')"
    assert grade("variables", "en", 1, "practice", source)["score"] == 0
    assert not marker.exists()


@pytest.mark.parametrize(
    "query",
    [
        "DELETE FROM students",
        "SELECT * FROM students; DROP TABLE students",
        "PRAGMA database_list",
        "ATTACH ':memory:' AS extra",
        "SELECT sqlite_version()",
        "SELECT randomblob(100000000)",
        "SELECT * FROM sqlite_master",
        "SELECT * FROM pragma_database_list",
        "WITH RECURSIVE x(a) AS (VALUES(1) UNION ALL SELECT a+1 FROM x) SELECT SUM(a) FROM x",
        "SELECT char(0)",
        "SELECT 1e999",
        "SELECT x'FF'",
        "select * from " + "students," * 500 + "students",
        "SELECT " + ("(" * 3000) + "1" + (")" * 3000),
        "SELECT \x00",
    ],
)
def test_sql_rejects_unsafe_invalid_or_expensive_queries(query):
    result = evaluate(query, "SELECT name FROM students")
    assert result["error"]
    assert result["score"] == 0
    assert not result["rows"]


def test_sql_uses_equivalence_and_a_second_fixture():
    sql = "SELECT name FROM students WHERE city='Pune'"
    assert (
        evaluate("select s.name AS who from students s where s.city = 'Pune'", sql)[
            "score"
        ]
        == 100
    )
    literal = f"SELECT '{evaluate(sql, sql)['rows'][0][0]}'"
    assert evaluate(literal, sql)["score"] == 0
    assert evaluate("SELECT name FROM students", sql)["rows"]


def test_sql_order_checked_only_for_ordered_projection():
    query = "SELECT name FROM students ORDER BY name DESC"
    assert evaluate(query, "SELECT name FROM students")["score"] == 100
    assert evaluate(query, "SELECT name FROM students ORDER BY name")["score"] == 0


def test_sql_quiz_answers_match_visible_sample_data():
    from app.sql_lab import SCORES, STUDENTS, _run

    for slug, info in CONCEPTS.items():
        if info["course"] != "sql":
            continue
        for level in (1, 2, 3):
            quiz = lesson(slug, "en", level)["quiz"]
            if "\nSELECT " in quiz["prompt"] or "\nWITH " in quiz["prompt"]:
                _, rows = _run(quiz["prompt"].split("\n")[1], (STUDENTS, SCORES))
                assert len(rows) == 1 and len(rows[0]) == 1
                answer = str(rows[0][0]).removesuffix(".0")
                assert grade(slug, "en", level, "quiz", answer)["score"] == 100


def test_feedback_distinguishes_different_sql_errors():
    samples = [
        "SELECT * FROM students",
        "SELECT city FROM students",
        "SELECT name FROM students LIMIT 1",
        "SELECT name FROM students ORDER BY name DESC",
    ]
    results = [grade("order-by", "bn", 1, "practice", query) for query in samples]
    assert all(result["score"] == 0 for result in results)
    assert len({result["feedback"] for result in results}) == len(samples)


def test_native_digits_work_for_numeric_answers():
    assert grade("variables", "bn", 1, "practice", "৮")["score"] == 100
    assert grade("evaluation", "hi", 2, "practice", "९०")["score"] == 100


def test_sql_limits_rows_and_steps():
    assert evaluate(
        "SELECT * FROM scores a, scores b, scores c", "SELECT marks FROM scores"
    )["error"]
    assert evaluate(
        "SELECT COUNT(*) FROM scores a, scores b, scores c, scores d, scores e, scores f",
        "SELECT marks FROM scores",
    )["error"]
