"""All Python tasks are fixed text. Each trace is authored, never evaluated."""

from .content_base import Task, Unit, choose, tr


def _trace(source: str) -> dict[str, str]:
    return tr(
        f"What does this print?\n{source}",
        f"কী প্রিন্ট হবে?\n{source}",
        f"क्या प्रिंट होगा?\n{source}",
    )


def output(source: str, answer: str) -> Task:
    return Task("output", _trace(source), answer)


def token(source: str, answer: str) -> Task:
    prompt = tr(
        f"Fill ___ with one token.\n{source}",
        f"___ জায়গায় একটি টোকেন লিখুন।\n{source}",
        f"___ की जगह एक टोकन लिखें।\n{source}",
    )
    return Task("code", prompt, answer)


def quiz(source: str, answer: str, *others: str) -> Task:
    return choose(_trace(source), answer, *others)


PYTHON = {
    "variables": Unit(
        tr("Variables & data types", "ভেরিয়েবল ও ডেটার ধরন", "वेरिएबल और डेटा टाइप"),
        (),
        tr(
            "Trace a name to its value and type.",
            "নাম দেখে মান ও ধরন খুঁজুন।",
            "नाम से मान और उसका टाइप पहचानें।",
        ),
        tr(
            "Assignment binds a name to a value. Quotes make text (str), even around digits. Whole numbers are int, decimals are float and True or False is bool.",
            "অ্যাসাইনমেন্ট একটি নামকে মানের সঙ্গে যুক্ত করে। উদ্ধৃতির মধ্যে অঙ্কও লেখা (str)। পূর্ণসংখ্যা int, দশমিক float আর True বা False হলো bool।",
            "असाइनमेंट नाम को मान से जोड़ता है। उद्धरण में अंक भी टेक्स्ट (str) हैं। पूर्णांक int, दशमलव float और True या False का टाइप bool है।",
        ),
        tr(
            "A parcel label points to the parcel. Changing one label leaves the others intact.",
            "একটি পার্সেলের একাধিক লেবেল থাকতে পারে। একটি সরালে বাকিগুলি থাকে।",
            "एक पार्सल पर कई लेबल हो सकते हैं। एक हटाने से बाकी नहीं बदलते।",
        ),
        "fare = 25\ncode = '25'\nprint(fare + 5)   # 30\nprint(code + '5') # 255",
        tr(
            "Read assignments top to bottom and watch the quotes.",
            "উপর থেকে পড়ুন, উদ্ধৃতি খেয়াল রাখুন।",
            "ऊपर से पढ़ें और उद्धरण पर ध्यान दें।",
        ),
        (
            output("points = 8\nprint(points)", "8"),
            Task(
                "short",
                tr(
                    "Give the Python type name of 4.5.",
                    "4.5-এর Python টাইপের নাম লিখুন।",
                    "4.5 का Python टाइप लिखें।",
                ),
                "float",
            ),
            output("a = '1'\nb = a\na = '2'\nprint(b + a)", "12"),
        ),
        (
            choose(
                tr("What is the type of '42'?", "'42' কোন টাইপ?", "'42' का टाइप क्या है?"),
                "str",
                "int",
                "bool",
            ),
            quiz("code = '4'\nprint(code + '2')", "42", "6", "TypeError"),
            quiz("a = 4\nb = a\na = 9\nprint(b)", "4", "9", "13"),
        ),
    ),
    "operators": Unit(
        tr("Operators", "অপারেটর", "ऑपरेटर"),
        ("variables",),
        tr(
            "Calculate totals and remainders.",
            "মোট ও ভাগশেষ গণনা করুন।",
            "योग और शेषफल निकालें।",
        ),
        tr(
            "Multiply before adding. For positive integers // gives full groups and % gives the remainder. Parentheses go first.",
            "যোগের আগে গুণ হয়। ধনাত্মক পূর্ণসংখ্যায় // দেয় সম্পূর্ণ দলের সংখ্যা, % দেয় অবশিষ্ট। বন্ধনী আগে।",
            "जोड़ने से पहले गुणा करें। धनात्मक पूर्णांकों में // पूरे समूह और % शेष देता है। कोष्ठक पहले हल करें।",
        ),
        tr(
            "Seat 11 students in groups of 4. Two groups are full and three students remain.",
            "১১ জনকে ৪ জনের দলে বসালে ২টি দল পূর্ণ হয়, ৩ জন থাকে।",
            "11 छात्रों के 4-4 के समूह बनाएँ तो 2 समूह भरेंगे और 3 बचेंगे।",
        ),
        "print(11 // 4, 11 % 4)  # 2 3",
        tr(
            "Group products and divisions first.",
            "আগে গুণ ও ভাগ করুন।",
            "पहले गुणा और भाग करें।",
        ),
        (
            output("print(2 + 3 * 4)", "14"),
            token("print(17 ___ 5)  # 2", "%"),
            output("print((22 - 3) // 4 + 19 % 4)", "7"),
        ),
        (
            quiz("print(8 % 3)", "2", "3", "1"),
            quiz("print(7 // 2)", "3", "3.5", "4"),
            quiz("print(12 // (2 + 2) * 3)", "9", "1", "24"),
        ),
    ),
    "conditions": Unit(
        tr("Conditional statements", "শর্ত", "शर्तें"),
        ("operators",),
        tr(
            "Choose a branch based on a condition.",
            "শর্ত দেখে পথ বাছুন।",
            "शर्त के आधार पर शाखा चुनें।",
        ),
        tr(
            "An if chain runs the first true branch. elif checks another condition. else handles all remaining cases. == compares values.",
            "if প্রথম সত্য শর্তের অংশ চালায়। elif আরেকটি শর্ত দেখে। বাকি ক্ষেত্রে else চলে। == দিয়ে তুলনা হয়।",
            "if में पहली सही शर्त की शाखा चलती है। elif अगली शर्त जाँचता है। बाकी मामलों में else चलता है। == से तुलना करें।",
        ),
        tr(
            "A ticket clerk checks age bands in order and charges one fare.",
            "টিকিট বিক্রেতা বয়স দেখে একটিই ভাড়া নেন।",
            "टिकट क्लर्क उम्र की श्रेणी देखकर एक ही किराया लेता है।",
        ),
        "age = 17\nif age < 18:\n    print('junior')\nelse:\n    print('adult')",
        tr(
            "Stop at the first match. Check equality at a boundary.",
            "প্রথম মিলেই থামুন। সীমায় সমান কিনা দেখুন।",
            "पहली सही शर्त पर रुकें। सीमा पर बराबरी जाँचें।",
        ),
        (
            output("print('yes' if 5 > 2 else 'no')", "yes"),
            token("if 3 ___ 3:  # equal\n    print('same')", "=="),
            output(
                "x = 5\nif x >= 4:\n    print('A')\nelif x >= 5:\n    print('B')", "A"
            ),
        ),
        (
            quiz("print(8 >= 8)", "True", "False", "8"),
            quiz("print('a' if 4 < 4 else 'b')", "b", "a", "False"),
            quiz("x = 6\nprint(2 < x < 6 or x == 5)", "False", "True", "6"),
        ),
    ),
    "loops": Unit(
        tr("Loops", "লুপ", "लूप"),
        ("conditions",),
        tr(
            "Trace one iteration at a time.",
            "প্রতিটি ধাপের মান লিখুন।",
            "हर चक्र का मान निकालें।",
        ),
        tr(
            "for visits each item. range(start, stop, step) excludes stop. while repeats as long as a condition stays true. Update its state to avoid an endless loop.",
            "for প্রতিটি উপাদান দেখে। range(start, stop, step) শেষ সীমা বাদ দেয়। শর্ত সত্য থাকলে while চলে। অসীম লুপ এড়াতে মান বদলান।",
            "for हर तत्व पर जाता है। range(start, stop, step) में stop शामिल नहीं है। while सही शर्त तक चलता है। अनंत लूप से बचने के लिए मान बदलें।",
        ),
        tr(
            "A cashier adds one item at a time to a running bill.",
            "ক্যাশিয়ার একে একে দাম যোগ করেন।",
            "कैशियर हर वस्तु की कीमत बिल में जोड़ता है।",
        ),
        "total = 0\nfor i in range(1, 4):\n    total += i\nprint(total)  # 6",
        tr(
            "Write the generated numbers before adding.",
            "যোগ করার আগে সংখ্যাগুলি লিখুন।",
            "जोड़ने से पहले सभी संख्याएँ लिखें।",
        ),
        (
            output("print(len(range(5)))", "5"),
            output("n = 0\nfor i in range(2, 5):\n    n += i\nprint(n)", "9"),
            output("n = 1\nwhile n < 10:\n    n *= 2\nprint(n)", "16"),
        ),
        (
            quiz("print(sum(range(3)))", "3", "6", "2"),
            quiz("print(sum(range(1, 6, 2)))", "9", "6", "12"),
            quiz("print(sum(i for i in range(8) if i % 3 == 0))", "9", "12", "6"),
        ),
    ),
    "functions": Unit(
        tr("Functions", "ফাংশন", "फ़ंक्शन"),
        ("loops",),
        tr(
            "Pass arguments and use the returned value.",
            "আর্গুমেন্ট দিন ও ফেরত আসা মান ব্যবহার করুন।",
            "आर्ग्युमेंट भेजें और लौटे मान का उपयोग करें।",
        ),
        tr(
            "def names a reusable block. A call binds arguments to parameters. return ends the call and gives a value back. Without it the result is None.",
            "def পুনর্ব্যবহারযোগ্য কোডের নাম দেয়। কল করলে প্যারামিটারে মান বসে। return কল শেষ করে মান দেয়। এটি না থাকলে ফল None।",
            "def दोबारा उपयोग होने वाले कोड को नाम देता है। कॉल पर पैरामीटर को मान मिलता है। return कॉल समाप्त करके मान लौटाता है। इसके बिना परिणाम None है।",
        ),
        tr(
            "A vending machine takes a selection and gives a drink back.",
            "ভেন্ডিং মেশিনে পছন্দ জানালে পানীয় আসে।",
            "वेंडिंग मशीन चयन लेती है और पेय देती है।",
        ),
        "def bill(price, qty=1):\n    return price * qty\nprint(bill(15, 2))  # 30",
        tr(
            "Replace each call with its returned value, starting inside.",
            "ভিতরের কল থেকে শুরু করে ফেরত মান বসান।",
            "भीतरी कॉल से शुरू करके लौटा मान रखें।",
        ),
        (
            token("___ double(x):\n    return 2 * x", "def"),
            token("def square(x):\n    ___ x * x\nprint(square(3))  # 9", "return"),
            output("def f(x, y=2):\n    return x + y\nprint(f(f(3), 4))", "9"),
        ),
        (
            quiz("def add(x):\n    return x + 1\nprint(add(4))", "5", "4", "None"),
            quiz("def f(x):\n    x += 1\nprint(f(2))", "None", "3", "2"),
            quiz(
                "def g(x, y=2):\n    return x * y\nprint(g(g(3), 3))", "18", "12", "9"
            ),
        ),
    ),
    "lists": Unit(
        tr("Lists", "লিস্ট", "लिस्ट"),
        ("variables",),
        tr(
            "Read and change items by position.",
            "অবস্থান দেখে মান পড়ুন ও বদলান।",
            "स्थान से मान पढ़ें और बदलें।",
        ),
        tr(
            "Lists keep order and allow changes. Index 0 is first, -1 is last. Slices exclude their end. append adds an item at the end.",
            "লিস্টের ক্রম থাকে ও মান বদলানো যায়। 0 প্রথম, -1 শেষ। স্লাইসে শেষ সীমা বাদ যায়। append শেষে যোগ করে।",
            "लिस्ट क्रम रखती है और बदल सकती है। 0 पहला और -1 अंतिम है। स्लाइस में अंतिम सीमा शामिल नहीं है। append अंत में जोड़ता है।",
        ),
        tr(
            "Edit a playlist while keeping the remaining songs in order.",
            "প্লেলিস্টের বাকি গানের ক্রম রেখে একটি গান বদলান।",
            "प्लेलिस्ट में बाकी गानों का क्रम रखते हुए एक गाना बदलें।",
        ),
        "items = [3, 5]\nitems.append(7)\nprint(items[-1])  # 7",
        tr(
            "Number each position from zero. Two names can share a list.",
            "শূন্য থেকে গুনুন। একটি লিস্টের দুটি নাম হতে পারে।",
            "शून्य से गिनें। एक लिस्ट के दो नाम हो सकते हैं।",
        ),
        (
            output("print([7, 8, 9][1])", "8"),
            token("a = [1]\na.___(2)\nprint(a)  # [1, 2]", "append"),
            output("x = [1, 3, 5, 7]\nprint(sum(x[1:3]))", "8"),
        ),
        (
            quiz("print([5, 6][0])", "5", "6", "0"),
            quiz("print([2, 4, 6][-2])", "4", "6", "2"),
            quiz("a = [1]\nb = a\nb.append(3)\nprint(len(a))", "2", "1", "3"),
        ),
    ),
    "tuples": Unit(
        tr("Tuples", "টাপল", "टपल"),
        ("lists",),
        tr(
            "Unpack a fixed sequence.",
            "নির্দিষ্ট ক্রমের মান আলাদা করুন।",
            "तय क्रम के मान अलग करें।",
        ),
        tr(
            "A tuple keeps a fixed order and its slots cannot be reassigned. A trailing comma makes a one-item tuple. Unpacking assigns items by position.",
            "টাপলের ক্রম স্থির, ঘরের মান বদলানো যায় না। একটি মানের পর কমা দিলে টাপল হয়। আনপ্যাকিংয়ে অবস্থান অনুযায়ী মান বসে।",
            "टपल में स्थान का मान बदला नहीं जा सकता। एक मान के बाद कॉमा लगाने पर टपल बनता है। अनपैकिंग में क्रम से मान मिलते हैं।",
        ),
        tr(
            "A map coordinate always pairs latitude with longitude in a known order.",
            "মানচিত্রে অক্ষাংশ ও দ্রাঘিমাংশ নির্দিষ্ট ক্রমে থাকে।",
            "मानचित्र पर अक्षांश और देशांतर का क्रम तय है।",
        ),
        "x, y = (4, 9)\nprint(y)  # 9",
        tr(
            "Match names to values from left to right.",
            "বাঁ থেকে ডানে নাম মেলান।",
            "बाएँ से दाएँ नाम मिलाएँ।",
        ),
        (
            output("print((5, 2)[0])", "5"),
            output("a, b = (4, 7)\nprint(b - a)", "3"),
            output("a, (b, c) = (2, (3, 4))\nprint(a * c + b)", "11"),
        ),
        (
            quiz("print(len((2, 3)))", "2", "3", "1"),
            quiz("print(type((7,)).__name__)", "tuple", "int", "list"),
            quiz("a, b = 1, 2\na, b = b, a\nprint(a)", "2", "1", "3"),
        ),
    ),
    "sets": Unit(
        tr("Sets", "সেট", "सेट"),
        ("lists",),
        tr(
            "Remove duplicates and compare groups.",
            "পুনরাবৃত্তি সরিয়ে দল তুলনা করুন।",
            "दोहराव हटाकर समूहों की तुलना करें।",
        ),
        tr(
            "A set keeps unique elements without positional indexing. & finds shared items, | combines sets and - removes the right set's items.",
            "সেটে প্রতিটি মান একবার থাকে, অবস্থান দিয়ে খোঁজা যায় না। & সাধারণ মান, | সম্মিলিত মান দেয় আর - ডান পাশের মান বাদ দেয়।",
            "सेट में हर मान एक ही बार रहता है और स्थान से नहीं मिलता। & साझा मान, | सभी मान देता है और - दाएँ सेट के मान हटाता है।",
        ),
        tr(
            "Count unique visitors even if they sign in twice.",
            "দুবার এলেও দর্শককে একবার গুনুন।",
            "दो बार आने वाले को भी एक ही बार गिनें।",
        ),
        "print(len({'A', 'B', 'A'}))  # 2",
        tr(
            "Cross out duplicates before counting.",
            "গোনার আগে পুনরাবৃত্তি বাদ দিন।",
            "गिनने से पहले दोहराव हटाएँ।",
        ),
        (
            output("print(len({1, 1, 3, 4}))", "3"),
            output("print(len({2, 3} & {3, 4}))", "1"),
            output("print(sum(({1, 2} | {2, 4}) - {1}))", "6"),
        ),
        (
            quiz("print(2 in {1, 2})", "True", "False", "2"),
            quiz("print(len({1, 2} | {2, 3}))", "3", "4", "1"),
            quiz("print(sum({2, 4, 6} - {2, 6}))", "4", "8", "12"),
        ),
    ),
    "dictionaries": Unit(
        tr("Dictionaries", "ডিকশনারি", "डिक्शनरी"),
        ("lists",),
        tr(
            "Look up and update values by key.",
            "কী দিয়ে মান খুঁজুন ও বদলান।",
            "कुंजी से मान खोजें और बदलें।",
        ),
        tr(
            "A dict maps unique keys to values. Reusing a key replaces its value. get(key, default) provides a fallback for a missing key.",
            "dict প্রতিটি কী-তে একটি মান রাখে। একই কী-তে নতুন মান বসে। কী না থাকলে get(key, default) বিকল্প মান দেয়।",
            "dict हर कुंजी को एक मान से जोड़ता है। उसी कुंजी का मान बदला जा सकता है। कुंजी न मिलने पर get(key, default) वैकल्पिक मान देता है।",
        ),
        tr(
            "Find a contact's latest number by name.",
            "নাম দেখে পরিচিতের বর্তমান নম্বর খুঁজুন।",
            "नाम से किसी का मौजूदा नंबर खोजें।",
        ),
        "stock = {'tea': 6}\nprint(stock.get('coffee', 0))  # 0",
        tr(
            "Track the latest value for each key.",
            "প্রতিটি কী-এর সর্বশেষ মান দেখুন।",
            "हर कुंजी का सबसे नया मान देखें।",
        ),
        (
            output("print({'a': 7}['a'])", "7"),
            output("d = {'x': 1}\nd['x'] = 8\nprint(len(d))", "1"),
            output(
                "d = {}\nfor c in 'aba':\n    d[c] = d.get(c, 0) + 1\nprint(d['a'])",
                "2",
            ),
        ),
        (
            quiz("print({'a': 2, 'b': 7}['b'])", "7", "2", "b"),
            quiz("print({}.get('a', 5))", "5", "None", "0"),
            quiz(
                "d = {'x': 2}\nd['y'] = d['x']\nd['x'] = 4\nprint(sum(d.values()))",
                "6",
                "8",
                "4",
            ),
        ),
    ),
    "classes": Unit(
        tr("Classes & objects", "ক্লাস ও অবজেক্ট", "क्लास और ऑब्जेक्ट"),
        ("functions", "dictionaries"),
        tr(
            "Distinguish class defaults from instance state.",
            "ক্লাসের ডিফল্ট ও অবজেক্টের নিজস্ব মান আলাদা করুন।",
            "क्लास के डिफ़ॉल्ट और ऑब्जेक्ट के अपने मान पहचानें।",
        ),
        tr(
            "A class describes objects. __init__ sets initial state. self refers to the current instance. An instance attribute takes precedence over a class default.",
            "ক্লাস অবজেক্টের গঠন বলে। __init__ শুরুর মান বসায়। self বর্তমান অবজেক্ট। নিজস্ব মান ক্লাসের ডিফল্টের আগে দেখা হয়।",
            "क्लास ऑब्जेक्ट का ढाँचा है। __init__ शुरुआती मान रखता है। self वर्तमान ऑब्जेक्ट है। उसका अपना मान क्लास के डिफ़ॉल्ट से पहले देखा जाता है।",
        ),
        tr(
            "One form template can produce many individually filled forms.",
            "একটি নমুনা থেকে অনেক আলাদা ফর্ম পূরণ হয়।",
            "एक नमूने से कई अलग-अलग फ़ॉर्म भरे जाते हैं।",
        ),
        "class Pass:\n    def __init__(self, cost):\n        self.cost = cost\nprint(Pass(12).cost)  # 12",
        tr(
            "Check the instance first, then the class.",
            "আগে অবজেক্ট, তারপর ক্লাস দেখুন।",
            "पहले ऑब्जेक्ट फिर क्लास देखें।",
        ),
        (
            token("___ Cup:\n    size = 3", "class"),
            output(
                "class Cup:\n    size = 3\nc = Cup()\nc.size = 9\nprint(c.size)", "9"
            ),
            output(
                "class Box:\n    n = 2\na, b = Box(), Box()\na.n += 1\nprint(a.n + b.n)",
                "5",
            ),
        ),
        (
            quiz("class A:\n    x = 8\nprint(A().x)", "8", "A", "None"),
            quiz(
                "class A:\n    def __init__(self, x):\n        self.x = x + 1\nprint(A(4).x)",
                "5",
                "4",
                "None",
            ),
            quiz("class A:\n    x = 2\na = A()\na.x = 9\nprint(A.x)", "2", "9", "11"),
        ),
    ),
    "exceptions": Unit(
        tr("Exception handling", "ব্যতিক্রম সামলানো", "एक्सेप्शन सँभालना"),
        ("conditions", "functions"),
        tr(
            "Recover from a specific runtime error.",
            "নির্দিষ্ট ত্রুটি সামলান।",
            "खास त्रुटि सँभालें।",
        ),
        tr(
            "try runs guarded code. A matching except handles an error and skips the rest of the try block. finally runs on exit, even after an error.",
            "try-তে কোড চলে। মিললে except ত্রুটি সামলায়, try-এর বাকি অংশ বাদ যায়। বেরোনোর সময় ত্রুটি হলেও finally চলে।",
            "try में कोड चलता है। मेल खाता except त्रुटि सँभालता है और try का बाकी भाग छूट जाता है। बाहर निकलते समय त्रुटि पर भी finally चलता है।",
        ),
        tr(
            "If a card fails, use cash. Always collect the receipt.",
            "কার্ড না চললে নগদ দিন। শেষে রসিদ নিন।",
            "कार्ड न चले तो नकद दें। अंत में रसीद लें।",
        ),
        "try:\n    int('tea')\nexcept ValueError:\n    print('Enter digits')",
        tr(
            "Identify the first failing line and its error type.",
            "প্রথম ত্রুটির লাইন ও ধরন খুঁজুন।",
            "पहली ग़लत पंक्ति और त्रुटि का प्रकार पहचानें।",
        ),
        (
            token("try:\n    int('x')\n___ ValueError:\n    print(0)", "except"),
            token(
                "try:\n    1 / 0\nexcept ___:\n    print('zero')", "ZeroDivisionError"
            ),
            output(
                "x = 1\ntry:\n    x = int('a')\nexcept ValueError:\n    x += 3\nfinally:\n    x *= 2\nprint(x)",
                "8",
            ),
        ),
        (
            quiz("try:\n    int('a')\nexcept ValueError:\n    print(3)", "3", "a", "0"),
            quiz(
                "try:\n    print(6 // 2)\nexcept ZeroDivisionError:\n    print(0)",
                "3",
                "0",
                "3.0",
            ),
            quiz(
                "x = 2\ntry:\n    x = 1 / 0\nexcept ZeroDivisionError:\n    x += 1\nfinally:\n    x += 2\nprint(x)",
                "5",
                "3",
                "2",
            ),
        ),
    ),
}
