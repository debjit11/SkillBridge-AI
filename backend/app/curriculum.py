"""Localized lessons with private answers and stable ordering across restarts."""

import hashlib
from typing import Literal

from .content_base import Task, Unit, local, tr
from .content_ml import ML
from .content_python import PYTHON
from .content_sql import SQL
from .schemas import LANGUAGES, local_language
from .sql_lab import evaluate

COURSES = {
    "python": tr("Python fundamentals", "Python-এর ভিত্তি", "Python की बुनियाद"),
    "sql": tr("SQL for data analysis", "ডেটা বিশ্লেষণে SQL", "डेटा विश्लेषण के लिए SQL"),
    "ml": tr(
        "Machine learning fundamentals", "মেশিন লার্নিংয়ের ভিত্তি", "मशीन लर्निंग की बुनियाद"
    ),
}
_CATALOG = {"python": PYTHON, "sql": SQL, "ml": ML}
_DIGITS = str.maketrans("০১২৩৪৫৬৭৮৯०१२३४५६७८९", "01234567890123456789")
_SQL_FEEDBACK = {
    "projection": tr(
        "Your result has a different number of columns. Check the SELECT list.",
        "কলামের সংখ্যা মেলেনি। SELECT তালিকা দেখুন।",
        "कॉलम की संख्या अलग है। SELECT सूची जाँचें।",
    ),
    "count": tr(
        "Your result has a different number of rows. Check filters and duplicates.",
        "সারির সংখ্যা মেলেনি। শর্ত ও পুনরাবৃত্তি দেখুন।",
        "पंक्तियों की संख्या अलग है। शर्तें और दोहराव जाँचें।",
    ),
    "values": tr(
        "The result size is right. Check the values and column positions.",
        "ফলের আকার ঠিক। মান ও কলামের অবস্থান যাচাই করুন।",
        "परिणाम का आकार सही है। मान और कॉलम की स्थिति जाँचें।",
    ),
    "order": tr(
        "The values are right. Check the sort direction and ties.",
        "মানগুলি ঠিক। সাজানোর ক্রম ও সমান মানের অবস্থান দেখুন।",
        "मान सही हैं। क्रम और बराबर मानों की स्थिति जाँचें।",
    ),
    "generalize": tr(
        "This works on the example only. Try a query that also works with new rows.",
        "শুধু উদাহরণে মিলেছে। নতুন সারিতেও কাজ করবে এমন কুয়েরি লিখুন।",
        "उदाहरण में सही है। नई पंक्तियों पर भी काम करने वाली क्वेरी लिखें।",
    ),
}
CONCEPTS = {
    slug: {"course": course, "title": unit.title, "requires": list(unit.requires)}
    for course, units in _CATALOG.items()
    for slug, unit in units.items()
}


def _unit(slug: str, lang: str, level: int) -> Unit:
    if level not in (1, 2, 3) or lang not in LANGUAGES:
        raise ValueError("Unsupported language or level")
    return _CATALOG[CONCEPTS[slug]["course"]][slug]


def _question(task: Task, lang: str, hint: str) -> dict:
    prompt = local(task.prompt, lang)
    options = []
    if task.kind == "choice":
        options = [local(option, lang) for option in (task.answer, *task.distractors)]
        options.sort(key=lambda text: hashlib.sha256((prompt + text).encode()).digest())
    return {
        "kind": task.kind,
        "prompt": prompt,
        "options": options,
        "hint": hint,
        "starter": task.starter,
    }


def lesson(slug: str, lang: str, level: int) -> dict:
    unit = _unit(slug, lang, level)
    lang = local_language(lang)
    return {
        "objective": unit.objective[lang],
        "explanation": unit.explanation[lang],
        "analogy": unit.analogy[lang],
        "example": unit.example,
        "practice": _question(unit.practice[level - 1], lang, unit.hint[lang]),
        "quiz": _question(unit.quiz[level - 1], lang, unit.hint[lang]),
    }


def grade(
    slug: str, lang: str, level: int, part: Literal["practice", "quiz"], answer: str
) -> dict:
    unit = _unit(slug, lang, level)
    lang = local_language(lang)
    task = {"practice": unit.practice, "quiz": unit.quiz}[part][level - 1]
    solution = local(task.answer, lang)
    if task.kind == "sql":
        result = evaluate(answer, solution)
    else:
        # Python is a text prediction or a single missing token. Never evaluate learner code.
        submitted = answer.strip()
        if task.kind in ("short", "output") and solution.isdecimal():
            submitted = submitted.translate(_DIGITS)
        correct = submitted == solution
        result = {
            "score": 100 if correct else 0,
            "rows": [],
            "columns": [],
            "error": False,
        }
    if result.pop("error"):
        feedback = tr(
            "Use one short, read-only SELECT or WITH query. Check names, syntax and limits.",
            "একটি ছোট SELECT বা WITH কুয়েরি লিখুন। নাম, গঠন ও সীমা দেখুন।",
            "एक छोटी SELECT या WITH क्वेरी लिखें। नाम, सिंटैक्स और सीमा जाँचें।",
        )[lang]
    elif issue := result.pop("issue", None):
        feedback = _SQL_FEEDBACK[issue][lang]
    elif result["score"]:
        feedback = tr("Correct! ", "সঠিক! ", "सही! ")[lang] + unit.explanation[lang]
    else:
        feedback = (
            tr("Try again. ", "আবার চেষ্টা করুন। ", "फिर से कोशिश करें। ")[lang]
            + unit.hint[lang]
        )
    return {**result, "solution": solution, "feedback": feedback}
