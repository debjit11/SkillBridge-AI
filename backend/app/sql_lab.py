"""Read-only SQLite exercises. No files, user database, host UDFs or extensions."""

import math
import re
import sqlite3
from collections import Counter
from contextlib import closing
from time import monotonic

STUDENTS = (
    (1, "Asha", "Pune"),
    (2, "Ravi", "Delhi"),
    (3, "Mira", "Delhi"),
    (4, "Kabir", "Kochi"),
)
SCORES = (
    (1, "SQL", 80),
    (1, "Python", 92),
    (2, "SQL", 70),
    (3, "Python", 80),
    (3, "SQL", 94),
)
# A different class prevents a hard-coded copy of the visible results passing.
_SECOND = (
    (
        (1, "Hari", "Pune"),
        (2, "Tara", "Kochi"),
        (3, "Zoya", "Delhi"),
        (4, "Neha", "Pune"),
    ),
    (
        (1, "SQL", 64),
        (2, "SQL", 91),
        (3, "Python", 78),
        (2, "Python", 76),
        (4, "SQL", 91),
        (4, "Python", 83),
    ),
)
SCHEMA = "\n".join(
    f"{table}\n" + "\n".join("  ".join(map(str, row)) for row in data)
    for table, data in (
        ("students(id, name, city)", STUDENTS),
        ("scores(student_id, subject, marks)", SCORES),
    )
)

_SAFE_FUNCTIONS = frozenset(
    [
        "avg",
        "count",
        "min",
        "max",
        "sum",
        "total",
        "round",
        "rank",
        "dense_rank",
        "row_number",
        "lag",
        "lead",
        "abs",
        "length",
        "upper",
        "lower",
        "coalesce",
        "nullif",
        "ifnull",
        "like",
        "substr",
        "trim",
    ]
)


def _authorize(
    action: int, name: str, function: str, database: str, source: str
) -> int:
    if action == sqlite3.SQLITE_SELECT:
        return sqlite3.SQLITE_OK
    if action == sqlite3.SQLITE_READ and name in {"students", "scores"}:
        return sqlite3.SQLITE_OK
    if action == sqlite3.SQLITE_FUNCTION and function in _SAFE_FUNCTIONS:
        return sqlite3.SQLITE_OK
    return sqlite3.SQLITE_DENY


def _run(sql: str, fixture: tuple) -> tuple[list[str], list[tuple]]:
    if (
        len(sql.encode()) > 1200
        or sql.count("(") > 24
        or len(re.findall(r"\bSELECT\b", sql, re.IGNORECASE)) > 5
        or not re.match(r"\s*(SELECT|WITH)\b", sql, re.IGNORECASE)
    ):
        raise ValueError
    with closing(sqlite3.connect(":memory:", cached_statements=0)) as db:
        db.executescript(
            "PRAGMA temp_store=MEMORY; PRAGMA trusted_schema=OFF;"
            "CREATE TABLE students(id INTEGER PRIMARY KEY, name TEXT, city TEXT);"
            "CREATE TABLE scores(student_id INTEGER, subject TEXT, marks INTEGER);"
        )
        db.executemany("INSERT INTO students VALUES (?,?,?)", fixture[0])
        db.executemany("INSERT INTO scores VALUES (?,?,?)", fixture[1])
        db.execute("PRAGMA query_only=ON")
        for category, bound in (
            (sqlite3.SQLITE_LIMIT_LENGTH, 1024),
            (sqlite3.SQLITE_LIMIT_SQL_LENGTH, 1200),
            (sqlite3.SQLITE_LIMIT_COLUMN, 10),
            (sqlite3.SQLITE_LIMIT_EXPR_DEPTH, 16),
            (sqlite3.SQLITE_LIMIT_COMPOUND_SELECT, 3),
            (sqlite3.SQLITE_LIMIT_VDBE_OP, 1000),
            (sqlite3.SQLITE_LIMIT_FUNCTION_ARG, 6),
            (sqlite3.SQLITE_LIMIT_ATTACHED, 0),
            (sqlite3.SQLITE_LIMIT_VARIABLE_NUMBER, 0),
        ):
            db.setlimit(category, bound)
        deadline = monotonic() + 0.1
        budget = 200

        def exhausted() -> bool:
            nonlocal budget
            budget -= 1
            return budget <= 0 or monotonic() >= deadline

        db.set_authorizer(_authorize)
        db.set_progress_handler(exhausted, 100)
        cursor = db.execute(sql)
        rows = cursor.fetchmany(51)
        if len(rows) > 50:
            raise ValueError
        for row in rows:
            for value in row:
                if (
                    isinstance(value, bytes)
                    or isinstance(value, float)
                    and not math.isfinite(value)
                ):
                    raise ValueError
        return [c[0] for c in cursor.description], rows


def evaluate(answer: str, solution: str) -> dict:
    """Check values including duplicate counts and requested ordering, ignoring aliases."""
    ordered = "ORDER BY" in solution.upper()
    try:
        for index, dataset in enumerate(((STUDENTS, SCORES), _SECOND)):
            columns, rows = _run(answer, dataset)
            expected_columns, expected = _run(solution, dataset)
            if index == 0:
                visible = {"columns": columns, "rows": [list(row) for row in rows]}
            if len(columns) != len(expected_columns):
                issue = "projection"
            elif len(rows) != len(expected):
                issue = "count"
            elif Counter(rows) != Counter(expected):
                issue = "values"
            elif ordered and rows != expected:
                issue = "order"
            else:
                continue
            return {
                **visible,
                "error": False,
                "score": 0,
                "issue": "generalize" if index else issue,
            }
    except (sqlite3.Error, ValueError, OverflowError, MemoryError):
        return {"score": 0, "columns": [], "rows": [], "error": True}
    return {**visible, "error": False, "score": 100}
