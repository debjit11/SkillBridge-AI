"""English role-play with multilingual explanations and bounded local fallback."""

import re
from typing import NamedTuple

from pydantic import BaseModel, ConfigDict, Field, ValidationError

from app.provider import Provider, ProviderError


class Scenario(NamedTuple):
    name: str
    opening: str
    model: str
    vocabulary: tuple[str, str]
    keywords: str
    prompts: tuple[tuple[str, str, str], ...]


# The conversation itself stays in English. A learner can switch the coaching language.
_DIALOGUES = {
    "introduction": Scenario(
        "Self-introduction",
        "Hi, I'm Mira. I'm new here. What's your name, and what are you learning?",
        "I'm Asha. I'm learning Python because I want to build useful tools.",
        (
            "Background means your past experience.",
            "Aspiration means something you hope to achieve.",
        ),
        r"\bname|i['’ ]m|i am|learn|stud|interest|skill|build|project|goal|work|enjoy|like",
        (
            (
                "What do you enjoy learning?",
                "How did you get interested in that skill?",
                "Can you pitch a project that uses that skill in two sentences?",
            ),
            (
                "What's one thing you can do now?",
                "Can you walk me through something you built?",
                "Which experience best demonstrates your strengths, and why?",
            ),
            (
                "What would you like to do next?",
                "How will you practise this week?",
                "How would you adapt your introduction for a client?",
            ),
        ),
    ),
    "interview": Scenario(
        "Job interview",
        "Welcome to the interview. Why are you interested in this role?",
        "I enjoy solving customer problems, and this role lets me use my support experience.",
        (
            "A responsibility is a task you own.",
            "Initiative means acting without being asked.",
        ),
        r"role|job|team|skill|work|learn|project|interest|support|client|experience|improv|company|customer|enjoy|strength",
        (
            (
                "Which skill would you bring?",
                "When did you use that skill?",
                "How did your work change an outcome for a client?",
            ),
            (
                "What did you do on your last project?",
                "Tell me about a difficult task on your last project.",
                "What trade-off would you reconsider on that project?",
            ),
            (
                "What do you want to learn?",
                "How would you handle your first week here?",
                "How will you measure success after your first month?",
            ),
        ),
    ),
    "colleague": Scenario(
        "Meeting a colleague",
        "Hello! I'm Arun from the design team. Which team are you joining?",
        "Hi Arun, I'm joining the data team. Could we compare our project plans?",
        (
            "Collaborate means work together.",
            "A handover is a transfer of responsibility.",
        ),
        r"join|team|work|help|meet|together|project|plan|arun|share|design|schedule|call|deadline",
        (
            (
                "What do you work on?",
                "What are you working on this week?",
                "How could our teams help each other without duplicating work?",
            ),
            (
                "When can we meet?",
                "Can you suggest a time and share an agenda?",
                "We both have deadlines. How should we prioritize our meeting?",
            ),
            (
                "What can I share with you?",
                "What information do you need from design?",
                "How can we arrange a clear handover before Friday?",
            ),
        ),
    ),
    "workplace": Scenario(
        "Workplace communication",
        "It's time for our stand-up. What did you finish yesterday and what is blocking you?",
        "I finished the report yesterday. I need access to the sales data before I can share it.",
        (
            "A blocker is something stopping progress.",
            "A dependency is something your task relies on.",
        ),
        r"finish|complet|yesterday|today|block|access|report|task|deadline|time|need|help|review|delay|wait|status",
        (
            (
                "What help do you need?",
                "Who could remove that blocker, and how?",
                "Could you propose a backup plan if we lose access again?",
            ),
            (
                "When will you finish?",
                "Can you give a realistic deadline and a reason?",
                "How would you communicate a delay to our client?",
            ),
            (
                "Who needs the update?",
                "What would you put in your progress email?",
                "How could we prevent this dependency next time?",
            ),
        ),
    ),
    "support": Scenario(
        "Customer support",
        "I'm a customer. I paid yesterday, but my order still shows as pending. Can you help?",
        "I'm sorry about the delay. Let me check the order status and explain the next step.",
        (
            "A refund is money returned to a customer.",
            "Escalate means refer an issue to the next support level.",
        ),
        r"order|check|sorry|payment|paid|refund|delay|help|status|escalat|wait|understand|update|confirm",
        (
            (
                "What will you check first?",
                "Could you explain the next step without asking for card details?",
                "What can you offer while keeping my payment information private?",
            ),
            (
                "When will you update me?",
                "What if my payment went through twice?",
                "How would you handle my request for an immediate refund before review?",
            ),
            (
                "Who can help me next?",
                "When would you pass this to another team?",
                "What would you include in a handover so I don't have to repeat the issue?",
            ),
        ),
    ),
    "presentation": Scenario(
        "Professional presentation",
        "We're ready for your presentation. What's the main point you want us to remember?",
        "Our survey shows that shorter forms save time, so I recommend a two-step sign-up.",
        (
            "A takeaway is the main idea to remember.",
            "Evidence means facts supporting a claim.",
        ),
        r"present|main|point|survey|data|result|show|audience|goal|recommend|plan|evidence|find|report|improv|time",
        (
            (
                "What is one example?",
                "Which result best supports your main point?",
                "Which assumption most limits your conclusion?",
            ),
            (
                "Why does it matter?",
                "How could you explain your result without jargon?",
                "A colleague challenges your evidence. How would you respond?",
            ),
            (
                "What should we do next?",
                "What specific action do you want from us?",
                "How would you close your talk with a measurable call to action?",
            ),
        ),
    ),
    "daily": Scenario(
        "Daily conversation",
        "Hey! How has your day been so far?",
        "It's been a busy day. I took a walk before work, and now I'm making tea.",
        ("Catch up means share recent news.", "Unwind means relax after a busy day."),
        r"day|today|fine|good|well|great|busy|work|morning|walk|feel|went|friend|week|plan|home|tea|coffee|evening",
        (
            (
                "What did you do this morning?",
                "What made your morning different today?",
                "What would you change about your routine, and why?",
            ),
            (
                "How do you feel now?",
                "What helps you unwind after a busy day?",
                "Tell me about a time a change of plans improved your day.",
            ),
            (
                "What are you doing later?",
                "Would you like to meet for tea? Suggest a time.",
                "I can't make that time. Could you propose two alternatives politely?",
            ),
        ),
    ),
}

SCENARIOS = {slug: scene.name for slug, scene in _DIALOGUES.items()}
_LANGUAGES = {"en": "English", "bn": "Bengali", "hi": "Hindi"}
Text = tuple[str, str, str]


class Rule(NamedTuple):
    pattern: str
    replacement: str
    note: Text


_RULES = (
    Rule(
        r"\b(I|we|you|they) has\b",
        r"\1 have",
        (
            "Use “have” with I, we, you or they. Use “has” with he, she or it.",
            "I, we, you বা they-এর সঙ্গে “have” বসে। He, she বা it-এর সঙ্গে “has” বসে।",
            "I, we, you या they के साथ “have” लगाएँ। He, she या it के साथ “has” लगाएँ।",
        ),
    ),
    Rule(
        r"\b(he|she|it) have\b",
        r"\1 has",
        (
            "A singular third-person subject takes “has” here.",
            "এখানে he, she বা it-এর সঙ্গে “has” ব্যবহার করুন।",
            "यहाँ he, she या it के साथ “has” लगाएँ।",
        ),
    ),
    Rule(
        r"\bI (?:is|are)\b",
        "I am",
        (
            "Use “am” after “I” in the present tense.",
            "বর্তমান কালে “I”-এর পরে “am” বসে।",
            "वर्तमान काल में “I” के बाद “am” लगाएँ।",
        ),
    ),
    Rule(
        r"\b(we|they|you) is\b",
        r"\1 are",
        (
            "Use “are” after we, they or you.",
            "We, they বা you-এর পর “are” বসে।",
            "We, they या you के बाद “are” लगाएँ।",
        ),
    ),
    Rule(
        r"\b(he|she|it) don['’]t\b",
        r"\1 doesn't",
        (
            "Use “doesn't” before the base verb after he, she or it.",
            "He, she বা it-এর পরে মূল ক্রিয়ার আগে “doesn't” বসে।",
            "He, she या it के बाद मूल क्रिया से पहले “doesn't” लगाएँ।",
        ),
    ),
    Rule(
        r"\b(did(?: not|n['’]t)?) went\b",
        r"\1 go",
        (
            "“Did” already marks past time. Use the base verb “go”.",
            "“Did” অতীত বোঝায়। এর পরে মূল ক্রিয়া “go” হবে।",
            "“Did” से भूतकाल पता चलता है। उसके बाद मूल क्रिया “go” लगाएँ।",
        ),
    ),
    Rule(
        r"\bgoed\b",
        "went",
        (
            "The past tense of “go” is “went”.",
            "“Go”-এর অতীত রূপ “went”।",
            "“Go” का भूतकाल “went” है।",
        ),
    ),
    Rule(
        r"\b(I am|I['’]m) (work|learn|study|do)\b",
        r"\1 \2ing",
        (
            "For an action in progress use “am” and the verb ending in “-ing”.",
            "এখন চলা কাজ বোঝাতে “am”-এর পর ক্রিয়ায় “-ing” যোগ করুন।",
            "अभी जारी काम के लिए “am” के बाद क्रिया में “-ing” जोड़ें।",
        ),
    ),
    Rule(
        r"^myself (?=[A-Z][a-z])",
        "My name is ",
        (
            "Start a personal introduction with “My name is” or “I'm”.",
            "পরিচয় দিতে “My name is” বা “I'm” দিয়ে শুরু করুন।",
            "परिचय देने के लिए “My name is” या “I'm” से शुरू करें।",
        ),
    ),
    Rule(
        r"\b(I|we|you|they) (?:am|are) having (?=(?:\d+|one|two|three|four|five) years? (?:of )?experience)",
        r"\1 have ",
        (
            "Use “have” to describe experience you already hold.",
            "অভিজ্ঞতা বোঝাতে এখানে “have” ব্যবহার করুন।",
            "अपने अनुभव के बारे में बताने के लिए यहाँ “have” लगाएँ।",
        ),
    ),
    Rule(
        r"\b(I|we|you|they) (?:am|are) (completed)\b(?! by)",
        r"\1 \2",
        (
            "For a completed action you took, use the past verb on its own.",
            "নিজের শেষ করা কাজ বোঝাতে এখানে ক্রিয়ার অতীত রূপটিই যথেষ্ট।",
            "अपने पूरे किए गए काम के लिए यहाँ अकेली भूतकाल की क्रिया लगाएँ।",
        ),
    ),
    Rule(
        r"\b(discuss(?:ed|ing)?) about\b",
        r"\1",
        (
            "Put the topic directly after “discuss”.",
            "“Discuss”-এর পর বিষয়টি সরাসরি বলুন।",
            "“Discuss” के बाद सीधे विषय बताएँ।",
        ),
    ),
    Rule(
        r"\b(looking forward to) meet\b",
        r"\1 meeting",
        (
            "After “looking forward to”, use a noun or an “-ing” form.",
            "“Looking forward to”-এর পরে বিশেষ্য বা “-ing” রূপ ব্যবহার করুন।",
            "“Looking forward to” के बाद संज्ञा या “-ing” रूप लगाएँ।",
        ),
    ),
)

_MORE = (
    "Expand your answer with one concrete detail. Try the example in your own words.",
    "উত্তরে একটি নির্দিষ্ট তথ্য যোগ করুন। উদাহরণটি নিজের ভাষায় বলুন।",
    "उत्तर में एक ठोस बात जोड़ें। उदाहरण अपने शब्दों में कहें।",
)
_DETAIL = (
    "Connect your point to a reason using “because”, or add a time or an example.",
    "“Because” দিয়ে কারণটি বলুন অথবা একটি সময় বা উদাহরণ যোগ করুন।",
    "“Because” से वजह बताएँ या कोई समय या उदाहरण जोड़ें।",
)
_EXTEND = (
    "Try asking a follow-up question to keep the conversation going.",
    "কথা চালিয়ে যেতে পাল্টা একটি প্রশ্ন করার চেষ্টা করুন।",
    "बातचीत आगे बढ़ाने के लिए अगला सवाल पूछकर देखें।",
)


class CoachTurn(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    reply: str = Field(min_length=3, max_length=450)
    correction: str = Field(min_length=2, max_length=800)
    explanation: str = Field(min_length=2, max_length=500)
    vocabulary: str = Field(min_length=2, max_length=250)
    score: int = Field(strict=True, ge=0, le=100)


def _local_response(scene: Scenario, lang: str, answer: str) -> dict:
    """Observe surface evidence only. Never infer voice characteristics from text."""
    corrected = re.sub(r"\bi\b", "I", answer)
    notes = []
    for rule in _RULES:
        corrected, n = re.subn(
            rule.pattern, rule.replacement, corrected, flags=re.IGNORECASE
        )
        if n:
            notes.append(rule.note)
    corrected = corrected[0].upper() + corrected[1:]
    if corrected[-1] not in ".?!":
        corrected += "."

    sentence = (
        bool(
            re.search(
                r"\b(i|we|you|they|he|she|it|my|our|this|that|could|please|let)\b",
                corrected,
                re.IGNORECASE,
            )
        )
        and len(re.findall(r"\b[a-z]+\b", corrected, re.IGNORECASE)) >= 3
    )
    specific = bool(
        re.search(
            r"\b(because|so|since|before|after|when|yesterday|today|tomorrow|for example|to help|by|at)\b|\d",
            corrected,
            re.IGNORECASE,
        )
    )
    relevant = bool(re.search(scene.keywords, corrected, re.IGNORECASE))
    score = 25 * sum((sentence, specific, relevant, sentence and not notes))
    if not notes:
        if not sentence:
            corrected = scene.model
            notes.append(_MORE)
        elif specific:
            notes.append(_EXTEND)
        else:
            notes.append(_DETAIL)
    language_index = {"en": 0, "bn": 1, "hi": 2}[lang]
    return {
        "correction": corrected[:2000],
        "explanation": " ".join(item[language_index] for item in notes[:2]),
        "score": score,
    }


def _next_level(current: int, score: int) -> int:
    return min(3, max(1, current + int(score >= 80) - int(score < 50)))


def respond(
    scenario: str, lang: str, history: list[dict], answer: str, provider: Provider
) -> dict:
    """Return one speaking turn. An opening prompt requires no provider call."""
    scene = _DIALOGUES[scenario]
    answer = answer.strip()
    if not answer:
        return {
            "reply": scene.opening,
            "correction": "",
            "explanation": "",
            "vocabulary": "",
            "level": 1,
            "score": 0,
            "source": "local",
        }
    past = [row for row in history if row.get("answer")]
    level = past[-1]["level"] if past else 1
    source = "local"
    if provider.live:
        data = {
            "scenario": scene.name,
            "opening": scene.opening,
            "current_level": level,
            "history": [
                {"answer": row["answer"][:400], "reply": row["reply"]}
                for row in past[-3:]
            ],
            "answer": answer,
        }
        try:
            result = provider.chat(
                f"Role-play this situation in English. Explain grammar in {_LANGUAGES[lang]}. "
                "Keep the learner's meaning in one natural English correction. Mention a specific "
                "correction or possible refinement. Teach one relevant English phrase. "
                "Score 0 to 25 each for sentence structure, relevance, specific detail and grammar. "
                "Return their sum as score. Never assess pronunciation or accent. "
                "Reply as the English conversation partner with one relevant follow-up question. "
                "Simplify below 50, increase challenge at 80. Never request sensitive information.",
                data,
                CoachTurn,
            )
            return {
                **result.model_dump(),
                "level": _next_level(level, result.score),
                "source": "sarvam",
            }
        except (ProviderError, ValidationError):
            source = "fallback"

    turn = _local_response(scene, lang, answer)
    level = _next_level(level, turn["score"])
    previous = {item["reply"] for item in past[-2:]}
    reply = next(
        group[level - 1] for group in scene.prompts if group[level - 1] not in previous
    )
    return {
        **turn,
        "reply": reply,
        "vocabulary": scene.vocabulary[1]
        if past and past[-1].get("vocabulary") == scene.vocabulary[0]
        else scene.vocabulary[0],
        "level": level,
        "source": source,
    }
