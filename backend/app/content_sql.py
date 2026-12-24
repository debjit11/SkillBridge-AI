"""Sample class records support all SQL levels without accessing learner data."""

from .content_base import Task, Unit, choose, tr
from .sql_lab import SCHEMA


def lab(sql: str, en: str, bn: str, hi: str) -> Task:
    return Task("sql", tr(en, bn, hi), sql)


def predict(sql: str, answer: str, *others: str) -> Task:
    return choose(
        tr(
            f"What value does this query return?\n{sql}",
            f"এই কুয়েরি কোন মান দেবে?\n{sql}",
            f"क्वेरी कौन सा मान लौटाएगी?\n{sql}",
        ),
        answer,
        *others,
    )


SQL = {
    "databases": Unit(
        tr("Tables & keys", "টেবিল ও কী", "टेबल और कुंजियाँ"),
        (),
        tr(
            "Identify rows, columns and keys.",
            "সারি, কলাম ও কী চিনুন।",
            "पंक्ति, कॉलम और कुंजी पहचानें।",
        ),
        tr(
            "A relational database stores rows in tables. A primary key identifies each row. scores.student_id points to students.id, so one learner can have many scores.",
            "রিলেশনাল ডেটাবেসে টেবিলের সারিতে তথ্য থাকে। প্রাইমারি কী প্রতিটি সারি চেনায়। scores.student_id দিয়ে students.id বোঝায়, তাই একজনের একাধিক নম্বর থাকতে পারে।",
            "रिलेशनल डेटाबेस में टेबल की पंक्तियों में डेटा रहता है। प्राइमरी कुंजी हर पंक्ति की पहचान है। scores.student_id से students.id मिलता है, इसलिए एक छात्र के कई अंक हो सकते हैं।",
        ),
        tr(
            "A roll number links attendance to exam records.",
            "রোল নম্বর দিয়ে হাজিরা ও পরীক্ষার খাতা মেলান।",
            "रोल नंबर हाज़िरी और परीक्षा के रिकॉर्ड जोड़ता है।",
        ),
        "SELECT * FROM students;\n-- * = id, name, city\n\n" + SCHEMA,
        tr(
            "Use SELECT * FROM table_name for every column, or list column names.",
            "সব কলামের জন্য SELECT * FROM table_name লিখুন বা কলামের নাম দিন।",
            "सब कॉलम के लिए SELECT * FROM table_name लिखें या नाम दें।",
        ),
        (
            lab(
                "SELECT * FROM students",
                "Read every row and column of students.",
                "students-এর সব সারি ও কলাম দেখান।",
                "students की सभी पंक्तियाँ और कॉलम दिखाएँ।",
            ),
            lab(
                "SELECT student_id FROM scores",
                "List the learner key from every score, including repeats.",
                "প্রতিটি নম্বরের শিক্ষার্থী কী দেখান, পুনরাবৃত্তি রাখুন।",
                "हर अंक से छात्र की कुंजी दिखाएँ, दोहराव रखें।",
            ),
            lab(
                "SELECT DISTINCT student_id FROM scores",
                "Use DISTINCT to list each tested learner ID once.",
                "DISTINCT দিয়ে প্রতিটি পরীক্ষার্থীর আইডি একবার দেখান।",
                "DISTINCT से हर परीक्षार्थी का आईडी एक बार दिखाएँ।",
            ),
        ),
        (
            choose(
                tr(
                    "Which column uniquely identifies a student?",
                    "কোন কলাম দিয়ে একজন শিক্ষার্থী চেনা যায়?",
                    "कौन सा कॉलम छात्र की अलग पहचान है?",
                ),
                "id",
                "city",
                "marks",
            ),
            choose(
                tr(
                    "Which scores column refers to students?",
                    "scores-এর কোন কলাম students-কে নির্দেশ করে?",
                    "scores का कौन सा कॉलम students से जुड़ता है?",
                ),
                "student_id",
                "subject",
                "marks",
            ),
            choose(
                tr(
                    "Which pair identifies a score if each learner takes each subject once?",
                    "প্রতিটি বিষয় একবার নিলে কোন জোড়া দিয়ে নম্বর চেনা যায়?",
                    "हर विषय एक बार लेने पर कौन सी जोड़ी अंक की पहचान करेगी?",
                ),
                "student_id, subject",
                "subject, marks",
                "student_id, marks",
            ),
        ),
    ),
    "select": Unit(
        tr("SELECT & DISTINCT", "SELECT ও DISTINCT", "SELECT और DISTINCT"),
        ("databases",),
        tr(
            "Retrieve exactly the columns you need.",
            "প্রয়োজনীয় কলাম বাছুন।",
            "ज़रूरी कॉलम चुनें।",
        ),
        tr(
            "SELECT lists the columns in the order you want. FROM chooses a table. DISTINCT removes duplicate result rows.",
            "SELECT-এ পছন্দের ক্রমে কলাম দিন। FROM টেবিল বাছে। DISTINCT একই রকম সারি একবার রাখে।",
            "SELECT में कॉलम वांछित क्रम में दें। FROM टेबल चुनता है। DISTINCT समान पंक्तियाँ एक बार रखता है।",
        ),
        tr(
            "Copy only phone numbers from an address book.",
            "ঠিকানার খাতা থেকে শুধু ফোন নম্বর নিন।",
            "पता पुस्तिका से केवल फ़ोन नंबर लिखें।",
        ),
        "SELECT id, city FROM students;\nSELECT DISTINCT subject FROM scores;\n\n"
        + SCHEMA,
        tr(
            "Separate column names with commas. Keep duplicates unless asked.",
            "কমা দিয়ে কলাম আলাদা করুন। না বললে পুনরাবৃত্তি রাখুন।",
            "कॉलम में कॉमा लगाएँ। निर्देश न हो तो दोहराव रखें।",
        ),
        (
            lab(
                "SELECT name FROM students",
                "List all student names in one column.",
                "শুধু সব শিক্ষার্থীর নাম দেখান।",
                "केवल सभी छात्रों के नाम दिखाएँ।",
            ),
            lab(
                "SELECT city, name FROM students",
                "List city, then name, for each student.",
                "প্রত্যেকের আগে শহর, তারপর নাম দেখান।",
                "हर छात्र का पहले शहर फिर नाम दिखाएँ।",
            ),
            lab(
                "SELECT DISTINCT city FROM students",
                "Return each city once.",
                "প্রতি শহর একবার দেখান।",
                "हर शहर एक बार दिखाएँ।",
            ),
        ),
        (
            choose(
                tr(
                    "Which query returns just names?",
                    "কোনটি শুধু নাম দেবে?",
                    "कौन सी क्वेरी केवल नाम देगी?",
                ),
                "SELECT name FROM students",
                "SELECT * FROM students",
                "SELECT id FROM students",
            ),
            choose(
                tr(
                    "Which keyword removes duplicates?",
                    "পুনরাবৃত্তি কোনটি সরায়?",
                    "दोहराव कौन हटाता है?",
                ),
                "DISTINCT",
                "AS",
                "FROM",
            ),
            predict("SELECT COUNT(DISTINCT city) FROM students", "3", "4", "2"),
        ),
    ),
    "where": Unit(
        tr("Filtering with WHERE", "WHERE দিয়ে বাছাই", "WHERE से छँटाई"),
        ("select",),
        tr(
            "Keep rows that meet a condition.",
            "শর্ত মেলে এমন সারি রাখুন।",
            "शर्त पूरी करने वाली पंक्तियाँ रखें।",
        ),
        tr(
            "WHERE tests each row before grouping. Quote text with single quotes. AND requires both tests, OR requires at least one.",
            "গ্রুপ করার আগে WHERE সারি যাচাই করে। লেখায় একক উদ্ধৃতি দিন। AND-এ দুটি শর্তই, OR-এ অন্তত একটি মিলতে হয়।",
            "WHERE समूह बनाने से पहले हर पंक्ति जाँचता है। टेक्स्ट एकल उद्धरण में रखें। AND में दोनों और OR में कम से कम एक शर्त सही होनी चाहिए।",
        ),
        tr(
            "A scholarship form checks both marks and location.",
            "বৃত্তির ফর্মে নম্বর ও ঠিকানা দুটোই দেখা হয়।",
            "छात्रवृत्ति फ़ॉर्म में अंक और पता दोनों जाँचे जाते हैं।",
        ),
        "SELECT name FROM students WHERE city = 'Pune';\n-- Asha\n\n" + SCHEMA,
        tr(
            "At least means >=. Strictly above means >.",
            "অন্তত মানে >=। বেশি মানে >।",
            "कम से कम का अर्थ >= है। अधिक का अर्थ > है।",
        ),
        (
            lab(
                "SELECT name FROM students WHERE city = 'Delhi'",
                "List names from Delhi.",
                "Delhi-র শিক্ষার্থীদের নাম দেখান।",
                "Delhi के छात्रों के नाम दिखाएँ।",
            ),
            lab(
                "SELECT student_id FROM scores WHERE marks >= 80",
                "Return student_id for every score of at least 80, including repeats.",
                "অন্তত 80 নম্বরের প্রতি সারির student_id দিন। পুনরাবৃত্তি রাখুন।",
                "कम से कम 80 अंक की हर पंक्ति का student_id दें। दोहराव रखें।",
            ),
            lab(
                "SELECT student_id, marks FROM scores WHERE subject='SQL' AND marks > 80",
                "List student_id and marks for SQL scores above 80.",
                "SQL-এ 80-এর বেশি হলে student_id ও marks দিন।",
                "SQL में 80 से अधिक पर student_id और marks दें।",
            ),
        ),
        (
            choose(
                tr(
                    "Which clause filters individual rows?",
                    "সারি বাছাই করে কোনটি?",
                    "अलग पंक्तियाँ कौन छाँटता है?",
                ),
                "WHERE",
                "GROUP BY",
                "ORDER BY",
            ),
            predict("SELECT COUNT(*) FROM scores WHERE marks > 80", "2", "3", "4"),
            predict(
                "SELECT COUNT(*) FROM scores WHERE subject='SQL' OR marks=80",
                "4",
                "3",
                "5",
            ),
        ),
    ),
    "order-by": Unit(
        tr("Sorting with ORDER BY", "ORDER BY দিয়ে সাজানো", "ORDER BY से क्रम"),
        ("where",),
        tr(
            "Rank rows and break ties.",
            "সারি সাজান ও সমতা ভাঙুন।",
            "पंक्तियाँ क्रम में रखें और बराबरी का क्रम तय करें।",
        ),
        tr(
            "ORDER BY sorts the result. ASC is increasing, DESC decreasing. A second column breaks ties. LIMIT n keeps the first n rows.",
            "ORDER BY ফল সাজায়। ASC ছোট থেকে বড়, DESC বড় থেকে ছোট। সমান হলে পরের কলাম লাগে। LIMIT n প্রথম n সারি রাখে।",
            "ORDER BY परिणाम क्रम में रखता है। ASC बढ़ता क्रम, DESC घटता क्रम है। बराबरी पर अगला कॉलम देखें। LIMIT n पहली n पंक्तियाँ रखता है।",
        ),
        tr(
            "A leaderboard sorts scores first, then names.",
            "লিডারবোর্ডে আগে নম্বর, তারপর নাম দিয়ে সাজান।",
            "लीडरबोर्ड पर पहले अंक फिर नाम से क्रम बनता है।",
        ),
        "SELECT name FROM students ORDER BY name DESC LIMIT 1;\n-- Ravi\n\n" + SCHEMA,
        tr(
            "Specify the direction for each sort key separately.",
            "প্রতিটি কলামে আলাদা করে ক্রম দিন।",
            "हर कॉलम की दिशा अलग लिखें।",
        ),
        (
            lab(
                "SELECT name FROM students ORDER BY name",
                "Sort all names from A to Z.",
                "নাম A থেকে Z ক্রমে দিন।",
                "नाम A से Z के क्रम में दें।",
            ),
            lab(
                "SELECT marks FROM scores ORDER BY marks DESC LIMIT 2",
                "Show the two highest marks, highest first.",
                "সর্বোচ্চ থেকে প্রথম দুটি নম্বর দিন।",
                "दो सबसे बड़े अंक घटते क्रम में दें।",
            ),
            lab(
                "SELECT student_id, marks FROM scores ORDER BY marks DESC, student_id ASC",
                "Show student_id and marks by descending marks, then smaller ID first.",
                "student_id ও marks দিন, নম্বর বেশি আগে, সমান হলে ছোট আইডি আগে।",
                "student_id और marks दें। अधिक अंक पहले, बराबर पर छोटा आईडी पहले।",
            ),
        ),
        (
            choose(
                tr(
                    "Which order shows highest first?",
                    "কোন ক্রমে বড় আগে?",
                    "बड़ा मान पहले किसमें आता है?",
                ),
                "DESC",
                "ASC",
                "DISTINCT",
            ),
            predict(
                "SELECT marks FROM scores ORDER BY marks LIMIT 1", "70", "94", "80"
            ),
            predict(
                "SELECT name FROM students ORDER BY city, name LIMIT 1",
                "Mira",
                "Ravi",
                "Asha",
            ),
        ),
    ),
    "aggregates": Unit(
        tr("Aggregate functions", "সমষ্টি ফাংশন", "समेकन फ़ंक्शन"),
        ("where",),
        tr(
            "Summarize many rows in one result.",
            "অনেক সারি থেকে এক ফল পান।",
            "कई पंक्तियों का सार निकालें।",
        ),
        tr(
            "COUNT(*) counts rows. SUM adds values. AVG finds their mean. MIN and MAX find extremes. These column functions skip NULL values.",
            "COUNT(*) সারি গোনে। SUM যোগ করে। AVG গড় আর MIN ও MAX সর্বনিম্ন ও সর্বোচ্চ দেয়। কলাম ফাংশনগুলি NULL বাদ দেয়।",
            "COUNT(*) पंक्तियाँ गिनता है। SUM जोड़ता है। AVG औसत और MIN व MAX सबसे छोटा और बड़ा मान देते हैं। कॉलम फ़ंक्शन NULL छोड़ते हैं।",
        ),
        tr(
            "A report card gives a total from many subject scores.",
            "অনেক বিষয়ের নম্বর থেকে রিপোর্ট কার্ডে মোট আসে।",
            "रिपोर्ट कार्ड पर कई विषयों का कुल आता है।",
        ),
        "SELECT MIN(marks), MAX(marks) FROM scores;\n-- 70  94\n\n" + SCHEMA,
        tr(
            "Filter before aggregating. Wrap the chosen column in the function.",
            "আগে সারি বাছুন। ফাংশনের মধ্যে কলাম দিন।",
            "पहले पंक्तियाँ छाँटें। फ़ंक्शन में कॉलम दें।",
        ),
        (
            lab(
                "SELECT COUNT(*) FROM scores",
                "Count all score rows.",
                "scores-এর সারি গুনুন।",
                "scores की सभी पंक्तियाँ गिनें।",
            ),
            lab(
                "SELECT AVG(marks) FROM scores WHERE subject='Python'",
                "Find the average Python mark.",
                "Python-এর গড় নম্বর দিন।",
                "Python का औसत अंक दें।",
            ),
            lab(
                "SELECT COUNT(DISTINCT student_id), SUM(marks) FROM scores WHERE marks >= 80",
                "For scores of at least 80 return the unique learner count and sum of marks.",
                "অন্তত 80 নম্বরের সারিতে স্বতন্ত্র শিক্ষার্থী সংখ্যা ও নম্বরের যোগফল দিন।",
                "कम से कम 80 अंक वाली पंक्तियों में अलग छात्रों की संख्या और अंकों का योग दें।",
            ),
        ),
        (
            predict("SELECT MAX(marks) FROM scores", "94", "92", "70"),
            predict(
                "SELECT AVG(marks) FROM scores WHERE student_id=1", "86", "80", "172"
            ),
            predict("SELECT COUNT(DISTINCT marks) FROM scores", "4", "5", "3"),
        ),
    ),
    "group-by": Unit(
        tr("GROUP BY", "GROUP BY দিয়ে দল", "GROUP BY से समूह"),
        ("aggregates",),
        tr(
            "Calculate a summary for each group.",
            "প্রতি দলের হিসাব দিন।",
            "हर समूह का सार निकालें।",
        ),
        tr(
            "GROUP BY forms one result per unique group. Select grouping keys and aggregate expressions so every value is well defined.",
            "GROUP BY প্রতি আলাদা দলের জন্য এক সারি দেয়। নির্দিষ্ট ফল পেতে দলের কী ও সমষ্টি ফাংশন বাছুন।",
            "GROUP BY हर अलग समूह का एक परिणाम देता है। स्पष्ट मान के लिए समूह कुंजियाँ और समेकन चुनें।",
        ),
        tr(
            "Sort receipts by month and add each pile.",
            "মাস অনুযায়ী রসিদ সাজিয়ে প্রতিটি গাদা যোগ করুন।",
            "महीने के हिसाब से रसीदों के हर ढेर को जोड़ें।",
        ),
        "SELECT subject, MAX(marks) FROM scores GROUP BY subject;\n-- Python 92, SQL 94\n\n"
        + SCHEMA,
        tr(
            "The phrase ‘for each’ usually points to the grouping key.",
            "‘প্রতিটি’ কথার পরে দলের কী খুঁজুন।",
            "‘हर’ के बाद समूह की कुंजी खोजें।",
        ),
        (
            lab(
                "SELECT city, COUNT(*) FROM students GROUP BY city",
                "For each city show city and student count.",
                "প্রতি শহরের নাম ও শিক্ষার্থী সংখ্যা দেখান।",
                "हर शहर का नाम और छात्र संख्या दिखाएँ।",
            ),
            lab(
                "SELECT subject, AVG(marks) FROM scores GROUP BY subject",
                "Show subject and average marks per subject.",
                "বিষয় ও তার গড় নম্বর দেখান।",
                "हर विषय और उसका औसत अंक दें।",
            ),
            lab(
                "SELECT student_id, SUM(marks) FROM scores WHERE marks >= 80 GROUP BY student_id",
                "For marks of at least 80, return each student_id and their qualifying total.",
                "অন্তত 80 নম্বরের সারি নিয়ে প্রতিটি student_id ও তার যোগফল দিন।",
                "कम से कम 80 अंक वाली पंक्तियों का हर student_id और उसका योग दें।",
            ),
        ),
        (
            choose(
                tr("Which clause creates groups?", "কোনটি দল বানায়?", "समूह कौन बनाता है?"),
                "GROUP BY",
                "WHERE",
                "LIMIT",
            ),
            predict(
                "SELECT COUNT(*) FROM students GROUP BY city ORDER BY COUNT(*) DESC LIMIT 1",
                "2",
                "3",
                "4",
            ),
            predict(
                "SELECT MAX(marks) FROM scores GROUP BY subject ORDER BY subject LIMIT 1",
                "92",
                "94",
                "80",
            ),
        ),
    ),
    "having": Unit(
        tr("Filtering groups with HAVING", "HAVING দিয়ে দল বাছাই", "HAVING से समूह चुनना"),
        ("group-by",),
        tr(
            "Separate row filters from group filters.",
            "সারি ও দলের শর্ত আলাদা করুন।",
            "पंक्ति और समूह की शर्तें अलग करें।",
        ),
        tr(
            "WHERE removes rows before grouping. HAVING tests the aggregate after GROUP BY, so it can compare COUNT or AVG.",
            "দল করার আগে WHERE সারি সরায়। GROUP BY-এর পরে HAVING দিয়ে COUNT বা AVG যাচাই হয়।",
            "WHERE समूह से पहले पंक्तियाँ हटाता है। GROUP BY के बाद HAVING से COUNT या AVG की जाँच कर सकते हैं।",
        ),
        tr(
            "Count enrolled students before deciding which classes can run.",
            "ভর্তি গুনে তারপর ঠিক করুন কোন ক্লাস চলবে।",
            "दाखिले गिनकर तय करें कि कौन सी कक्षाएँ चलेंगी।",
        ),
        "SELECT city FROM students GROUP BY city HAVING COUNT(*) > 1;\n-- Delhi\n\n"
        + SCHEMA,
        tr(
            "Put the aggregate condition after GROUP BY.",
            "সমষ্টির শর্ত GROUP BY-এর পরে দিন।",
            "समूह की शर्त GROUP BY के बाद रखें।",
        ),
        (
            lab(
                "SELECT student_id FROM scores GROUP BY student_id HAVING COUNT(*) > 1",
                "Return IDs with more than one score.",
                "একাধিক নম্বর আছে এমন আইডি দিন।",
                "एक से अधिक अंक वाले आईडी दें।",
            ),
            lab(
                "SELECT subject, AVG(marks) FROM scores GROUP BY subject HAVING AVG(marks) > 83",
                "List subjects and their means only where the mean exceeds 83.",
                "গড় 83-এর বেশি হলে বিষয় ও গড় দিন।",
                "औसत 83 से अधिक होने पर विषय और औसत दें।",
            ),
            lab(
                "SELECT student_id, COUNT(*) FROM scores WHERE marks >= 80 GROUP BY student_id HAVING COUNT(*) >= 2",
                "Return IDs and counts with at least two scores of 80 or more.",
                "অন্তত দুবার 80 বা বেশি হলে আইডি ও সেই সংখ্যা দিন।",
                "कम से कम दो बार 80 या अधिक पर आईडी और वह संख्या दें।",
            ),
        ),
        (
            choose(
                tr(
                    "Where can SUM(marks) > 100 filter groups?",
                    "SUM(marks) > 100 দিয়ে দল কোথায় বাছবেন?",
                    "SUM(marks) > 100 से समूह कहाँ छाँटें?",
                ),
                "HAVING",
                "WHERE",
                "FROM",
            ),
            predict(
                "SELECT subject FROM scores GROUP BY subject HAVING COUNT(*)=3",
                "SQL",
                "Python",
                "NULL",
            ),
            predict(
                "SELECT student_id FROM scores GROUP BY student_id HAVING SUM(marks)>173",
                "3",
                "1",
                "2",
            ),
        ),
    ),
    "joins": Unit(
        tr("Joining tables", "টেবিল জোড়া", "टेबल जोड़ना"),
        ("where",),
        tr(
            "Match related rows by key.",
            "কী দিয়ে সংশ্লিষ্ট সারি মেলান।",
            "कुंजी से जुड़ी पंक्तियाँ मिलाएँ।",
        ),
        tr(
            "JOIN pairs rows matching ON. LEFT JOIN also keeps unmatched left rows, filling right columns with NULL. Prefix columns with a table alias.",
            "JOIN-এ ON শর্তে সারি মেলে। LEFT JOIN বাম দিকের না মেলা সারিও রাখে, ডানে NULL বসায়। কলামের আগে টেবিলের ছোট নাম দিন।",
            "JOIN में ON से पंक्तियाँ मिलती हैं। LEFT JOIN बाईं ओर की बिना मेल वाली पंक्तियाँ भी रखता है और दाईं ओर NULL भरता है। कॉलम से पहले टेबल का छोटा नाम दें।",
        ),
        tr(
            "Match report cards with a class list by roll number.",
            "রোল নম্বর দিয়ে রিপোর্ট কার্ড ও তালিকা মেলান।",
            "रोल नंबर से रिपोर्ट कार्ड और सूची मिलाएँ।",
        ),
        "SELECT s.name, r.subject FROM students s JOIN scores r ON s.id = r.student_id;\n\n"
        + SCHEMA,
        tr(
            "One student can match several marks. Use the right key IS NULL to detect missing rows after a left join.",
            "একজনের একাধিক নম্বর হতে পারে। LEFT JOIN-এর পরে ডান কী-তে IS NULL দিয়ে অমিল দেখুন।",
            "एक छात्र के कई अंक हो सकते हैं। LEFT JOIN के बाद दाईं कुंजी पर IS NULL से बिना मेल की पंक्ति पहचानें।",
        ),
        (
            lab(
                "SELECT s.name, r.marks FROM students s JOIN scores r ON s.id=r.student_id",
                "Show name and marks for each score.",
                "প্রতি নম্বরের জন্য নাম ও নম্বর দিন।",
                "हर अंक के लिए नाम और अंक दें।",
            ),
            lab(
                "SELECT s.name,r.marks FROM students s JOIN scores r ON s.id=r.student_id WHERE r.subject='SQL'",
                "List names and SQL marks only.",
                "শুধু নাম ও SQL নম্বর দিন।",
                "केवल नाम और SQL अंक दें।",
            ),
            lab(
                "SELECT s.name FROM students s LEFT JOIN scores r ON s.id=r.student_id WHERE r.student_id IS NULL",
                "Return names of students with no scores.",
                "যাদের কোনো নম্বর নেই তাদের নাম দিন।",
                "जिनके कोई अंक नहीं हैं उनके नाम दें।",
            ),
        ),
        (
            choose(
                tr(
                    "Which preserves every left row?",
                    "কোনটি বামের সব সারি রাখে?",
                    "बाईं सभी पंक्तियाँ कौन रखता है?",
                ),
                "LEFT JOIN",
                "INNER JOIN",
                "WHERE",
            ),
            predict(
                "SELECT COUNT(*) FROM students s JOIN scores r ON s.id=r.student_id",
                "5",
                "4",
                "3",
            ),
            predict(
                "SELECT COUNT(*) FROM students s LEFT JOIN scores r ON s.id=r.student_id",
                "6",
                "5",
                "4",
            ),
        ),
    ),
    "subqueries": Unit(
        tr("Subqueries", "সাবকুয়েরি", "सबक्वेरी"),
        ("aggregates",),
        tr(
            "Use one query's result inside another.",
            "এক কুয়েরির ফল আরেকটিতে ব্যবহার করুন।",
            "एक क्वेरी का परिणाम दूसरी में लगाएँ।",
        ),
        tr(
            "A parenthesized SELECT can supply one value for comparison or a list for IN. A scalar comparison needs one value.",
            "বন্ধনীর SELECT তুলনার জন্য একটি মান বা IN-এর জন্য তালিকা দিতে পারে। সরাসরি তুলনায় একটি মান দরকার।",
            "कोष्ठक में SELECT तुलना के लिए एक मान या IN के लिए सूची देता है। सीधी तुलना के लिए एक मान चाहिए।",
        ),
        tr(
            "Find the class average before counting who beat it.",
            "আগে গড় বার করে তার উপরে কজন দেখুন।",
            "पहले औसत निकालें फिर उससे ऊपर वालों को गिनें।",
        ),
        "SELECT marks FROM scores WHERE marks > (SELECT AVG(marks) FROM scores);\n-- 92, 94\n\n"
        + SCHEMA,
        tr(
            "Write the inner SELECT first. Use IN for multiple IDs.",
            "আগে ভিতরের SELECT লিখুন। একাধিক আইডি হলে IN দিন।",
            "पहले भीतर का SELECT लिखें। कई आईडी पर IN लगाएँ।",
        ),
        (
            lab(
                "SELECT student_id FROM scores WHERE marks=(SELECT MAX(marks) FROM scores)",
                "Find IDs for the highest score, including ties.",
                "সর্বোচ্চ নম্বর পাওয়া সব আইডি দিন।",
                "सर्वोच्च अंक वाले सभी आईडी दें।",
            ),
            lab(
                "SELECT marks FROM scores WHERE marks<(SELECT AVG(marks) FROM scores)",
                "Return all marks below the overall mean, retaining repeats.",
                "সামগ্রিক গড়ের নিচের সব নম্বর পুনরাবৃত্তি সহ দিন।",
                "कुल औसत से कम सभी अंक दोहराव सहित दें।",
            ),
            lab(
                "SELECT name FROM students WHERE id IN (SELECT student_id FROM scores WHERE marks>=90)",
                "Return each learner name once if any mark is at least 90.",
                "কোনো নম্বর অন্তত 90 হলে সেই নাম একবার দিন।",
                "कोई अंक कम से कम 90 होने पर नाम एक बार दें।",
            ),
        ),
        (
            choose(
                tr(
                    "Which operator tests list membership?",
                    "তালিকায় আছে কিনা কোনটি দেখে?",
                    "सूची में मौजूदगी कौन जाँचता है?",
                ),
                "IN",
                "AS",
                "DESC",
            ),
            predict(
                "SELECT COUNT(*) FROM scores WHERE marks>(SELECT AVG(marks) FROM scores)",
                "2",
                "3",
                "4",
            ),
            predict(
                "SELECT name FROM students WHERE id=(SELECT student_id FROM scores WHERE marks=70)",
                "Ravi",
                "Mira",
                "Asha",
            ),
        ),
    ),
    "cte": Unit(
        tr("Common table expressions", "কমন টেবিল এক্সপ্রেশন", "कॉमन टेबल एक्सप्रेशन"),
        ("subqueries", "group-by"),
        tr(
            "Name a query step using WITH.",
            "WITH দিয়ে একটি ধাপের নাম দিন।",
            "WITH से एक चरण को नाम दें।",
        ),
        tr(
            "WITH name AS (...) creates a named result for one statement. Query it like a table. Use AS to give computed columns readable names.",
            "WITH name AS (...) একটি স্টেটমেন্টের জন্য ফলের নাম দেয়। টেবিলের মতো ব্যবহার করুন। AS দিয়ে হিসাবের কলামের নাম দিন।",
            "WITH name AS (...) एक स्टेटमेंट के लिए परिणाम को नाम देता है। इसे टेबल की तरह पढ़ें। AS से गणना वाले कॉलम का नाम दें।",
        ),
        tr(
            "A temporary worksheet helps organize a longer calculation.",
            "লম্বা হিসাবের জন্য একটি খসড়া পাতা ব্যবহার করুন।",
            "लंबी गणना में अस्थायी शीट काम आती है।",
        ),
        "WITH totals AS (SELECT student_id, SUM(marks) AS total FROM scores GROUP BY student_id)\nSELECT * FROM totals;\n\n"
        + SCHEMA,
        tr(
            "Close the parentheses, then select from the named step.",
            "বন্ধনী শেষ করে ওই নাম থেকে SELECT করুন।",
            "कोष्ठक बंद करके उस नाम से SELECT करें।",
        ),
        (
            lab(
                "WITH top AS (SELECT * FROM scores WHERE marks>=90) SELECT marks FROM top",
                "Use a CTE to list marks of 90 or more.",
                "CTE দিয়ে অন্তত 90 নম্বরগুলি দিন।",
                "CTE से 90 या अधिक अंक दिखाएँ।",
            ),
            lab(
                "WITH totals AS (SELECT student_id, SUM(marks) AS total FROM scores GROUP BY student_id) SELECT MAX(total) FROM totals",
                "Compute totals per learner in a CTE and return the largest total.",
                "CTE-তে প্রত্যেকের মোট করে সর্বোচ্চ মোটটি দিন।",
                "CTE में हर छात्र का कुल निकालकर सबसे बड़ा कुल दें।",
            ),
            lab(
                "WITH av AS (SELECT subject, AVG(marks) AS a FROM scores GROUP BY subject) SELECT subject FROM av WHERE a>(SELECT AVG(marks) FROM scores)",
                "Use a CTE to find subjects whose mean exceeds the overall mark average.",
                "CTE দিয়ে সামগ্রিক গড়ের চেয়ে বেশি গড়ের বিষয় দিন।",
                "CTE से कुल औसत से अधिक औसत वाले विषय दें।",
            ),
        ),
        (
            choose(
                tr(
                    "Which keyword starts a CTE?",
                    "CTE কোন শব্দে শুরু হয়?",
                    "CTE किस शब्द से शुरू होता है?",
                ),
                "WITH",
                "SAVE",
                "JOIN",
            ),
            predict(
                "WITH x AS (SELECT * FROM scores WHERE marks>=90) SELECT COUNT(*) FROM x",
                "2",
                "3",
                "4",
            ),
            predict(
                "WITH x AS (SELECT subject, MAX(marks) m FROM scores GROUP BY subject) SELECT MIN(m) FROM x",
                "92",
                "94",
                "70",
            ),
        ),
    ),
    "windows": Unit(
        tr("Window functions", "উইন্ডো ফাংশন", "विंडो फ़ंक्शन"),
        ("cte", "order-by"),
        tr(
            "Compare each row with its peers without collapsing groups.",
            "দল ভেঙে না ফেলে প্রতি সারি তুলনা করুন।",
            "पंक्तियाँ मिलाए बिना हर मान की समूह से तुलना करें।",
        ),
        tr(
            "OVER keeps individual rows. PARTITION BY restarts a calculation per group. RANK gives ties equal positions and leaves gaps. ROW_NUMBER gives each row a unique number.",
            "OVER আলাদা সারি রাখে। PARTITION BY প্রতি দলে হিসাব নতুন করে শুরু করে। RANK সমান মানে একই স্থান দিয়ে পরের স্থান ছাড়ে। ROW_NUMBER আলাদা নম্বর দেয়।",
            "OVER अलग पंक्तियाँ रखता है। PARTITION BY हर समूह में गणना फिर शुरू करता है। RANK बराबरी पर एक स्थान देकर अगला छोड़ता है। ROW_NUMBER अलग संख्या देता है।",
        ),
        tr(
            "Each race has its own ranking while every runner stays visible.",
            "প্রতি দৌড়ের আলাদা ক্রম থাকে, সবার নামও থাকে।",
            "हर दौड़ में अलग क्रम है और सभी धावक दिखते हैं।",
        ),
        "SELECT marks, RANK() OVER (ORDER BY marks DESC) FROM scores;\n-- 94 1, 92 2, 80 3, 80 3, 70 5\n\n"
        + SCHEMA,
        tr(
            "Use OVER () for all rows. Specify a final ORDER BY separately for display order.",
            "সব সারির জন্য OVER ()। ফল সাজাতে শেষে আলাদা ORDER BY দিন।",
            "सभी पंक्तियों के लिए OVER ()। परिणाम के क्रम के लिए अंत में अलग ORDER BY दें।",
        ),
        (
            lab(
                "SELECT marks, AVG(marks) OVER () FROM scores",
                "Show each mark beside the overall mean.",
                "প্রতি নম্বরের পাশে সামগ্রিক গড় দিন।",
                "हर अंक के साथ कुल औसत दें।",
            ),
            lab(
                "SELECT marks, RANK() OVER (ORDER BY marks DESC) FROM scores ORDER BY marks DESC",
                "Show marks and RANK, highest first, sorted by descending marks.",
                "বেশি নম্বর আগে রেখে নম্বর ও RANK দিন।",
                "अधिक अंक पहले रखते हुए अंक और RANK दें।",
            ),
            lab(
                "SELECT subject, marks, RANK() OVER (PARTITION BY subject ORDER BY marks DESC) FROM scores ORDER BY subject, marks DESC",
                "Show subject, marks and rank within each subject. Sort by subject A–Z, then marks descending.",
                "বিষয়, নম্বর ও বিষয়ভিত্তিক র‍্যাঙ্ক দিন। বিষয় A–Z, তারপর বেশি নম্বর আগে।",
                "विषय, अंक और विषय के भीतर रैंक दें। विषय A–Z फिर अंक घटते क्रम में रखें।",
            ),
        ),
        (
            choose(
                tr(
                    "Which clause defines a window?",
                    "কোনটি উইন্ডো নির্ধারণ করে?",
                    "विंडो कौन बनाता है?",
                ),
                "OVER",
                "GROUP BY",
                "HAVING",
            ),
            predict("SELECT COUNT(*) OVER () FROM scores LIMIT 1", "5", "1", "3"),
            predict(
                "SELECT RANK() OVER (ORDER BY marks DESC) FROM scores ORDER BY marks LIMIT 1",
                "5",
                "4",
                "1",
            ),
        ),
    ),
}
