import pytest

from app.adaptive import difficulty, interval, status, update


def test_learning_after_a_gap():
    score = update(None, 0, 1, False, 0)
    assert status(score) == "weak"
    better = update(score, 100, 1, False, 0)
    assert score < better < 80
    assert update(score, 100, 1, True, 0) < better
    assert update(score, 100, 3, False, 0) > better
    assert update(score, 100, 1, False, 2) < better


def test_single_correct_answer_is_not_mastery():
    first = update(None, 100, 3, False, 0)
    assert status(first) == "developing"
    assert status(update(first, 100, 2, False, 0)) == "mastered"
    assert status(None) == "unassessed"


@pytest.mark.parametrize(
    "score,days,level",
    [(0, 1, 1), (44, 1, 1), (45, 3, 2), (79, 3, 2), (80, 7, 3), (100, 7, 3)],
)
def test_intervals(score, days, level):
    assert interval(score, 1) == days
    assert difficulty(score) == level
    assert interval(95, 3) == 14
    assert interval(31, 0) == 1
