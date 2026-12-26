"""Explainable estimates. Scores measure practice evidence, not ability."""


def update(previous: int | None, raw: int, level: int, hint: bool, retries: int) -> int:
    prior = 40 if previous is None else previous
    evidence = min(100, max(0, raw) * (0.92 + 0.05 * (level - 1)))
    evidence *= (0.8 if hint else 1) * (1 - 0.08 * min(retries, 3))
    weight = 0.58 if previous is None else 0.42
    return round(prior * (1 - weight) + evidence * weight)


def difficulty(score: int | None) -> int:
    return 1 if score is None or score < 45 else 2 if score < 80 else 3


def recommended_level(score, last_level, streak, misses):
    target = difficulty(score)
    if misses >= 2:
        return max(1, min(target, last_level - 1))
    if misses == 1:
        return last_level
    # A successful recovery can unlock intermediate practice. Reserve advanced for a streak.
    return min(target, last_level + 1, 3 if streak >= 2 else 2)


def status(score: int | None) -> str:
    if score is None:
        return "unassessed"
    return ("weak", "developing", "mastered")[difficulty(score) - 1]


def interval(score: int, streak: int) -> int:
    return (1, 3, 14 if streak >= 3 else 7)[difficulty(score) - 1]
