"""Illustrative data only. Exercises teach decisions, error analysis and leakage checks."""

from .content_base import Task, Unit, choose, tr

CLASSIFY = ("Classification", "Regression", "Clustering")
REGRESS = ("Regression", "Classification", "Clustering")
CLUSTER = ("Clustering", "Classification", "Regression")
SUPERVISED = ("Supervised", "Unsupervised", "Random sampling")
UNSUPERVISED = ("Unsupervised", "Supervised", "Random sampling")
OVER = ("Overfitting", "Underfitting", "Good fit")
UNDER = ("Underfitting", "Overfitting", "Good fit")
TRAIN = tr("Training set", "ট্রেনিং সেট", "ट्रेनिंग सेट")
VALID = tr("Validation set", "ভ্যালিডেশন সেট", "वैलिडेशन सेट")
TEST = tr("Test set", "টেস্ট সেট", "टेस्ट सेट")


def number(en: str, bn: str, hi: str, answer: str) -> Task:
    return Task("short", tr(en, bn, hi), answer)


ML = {
    "learning-types": Unit(
        tr(
            "Supervised & unsupervised learning",
            "লেবেল সহ ও ছাড়া শেখা",
            "लेबल के साथ और बिना सीखना",
        ),
        (),
        tr(
            "Choose an approach by checking for labels.",
            "লেবেল দেখে পদ্ধতি বাছুন।",
            "लेबल देखकर तरीका चुनें।",
        ),
        tr(
            "Supervised learning uses examples with known targets, called labels. Unsupervised learning discovers patterns without target labels. Start by naming the decision a prediction will inform.",
            "Supervised learning-এ লক্ষ্যের পরিচিত মান বা লেবেল থাকে। Unsupervised learning লেবেল ছাড়া মিল খোঁজে। আগে ঠিক করুন কোন সিদ্ধান্তে ফল লাগবে।",
            "Supervised learning में लक्ष्य के ज्ञात मान या लेबल होते हैं। Unsupervised learning बिना लक्ष्य लेबल के पैटर्न ढूँढता है। पहले तय करें कि परिणाम किस निर्णय में काम आएगा।",
        ),
        tr(
            "Study with an answer key or arrange books into groups by similarity.",
            "উত্তর দেখে শিখুন বা মিল দেখে বই ভাগ করুন।",
            "उत्तर कुंजी से सीखें या समानता से किताबें बाँटें।",
        ),
        "Hours → score\n2 → 60, 4 → 75, 6 → 81\nX = [2, 4, 6]   y = [60, 75, 81]",
        tr(
            "Can you point to the correct output for each training example?",
            "প্রতি ট্রেনিং উদাহরণের সঠিক ফল কি জানা আছে?",
            "क्या हर प्रशिक्षण उदाहरण का सही परिणाम पता है?",
        ),
        (
            choose(
                tr(
                    "Learn from email marked spam or safe.",
                    "স্প্যাম বা নিরাপদ চিহ্নিত ইমেল থেকে শেখা।",
                    "स्पैम या सुरक्षित चिह्नित ईमेल से सीखना।",
                ),
                *SUPERVISED,
            ),
            choose(
                tr(
                    "Group shoppers by purchases with no categories provided.",
                    "কোনো শ্রেণি ছাড়া কেনাকাটার মিল দেখে ক্রেতা ভাগ।",
                    "बिना श्रेणी दिए खरीद के आधार पर ग्राहक समूह बनाएँ।",
                ),
                *UNSUPERVISED,
            ),
            choose(
                tr(
                    "Predict demand using past orders as targets, even if labels are noisy.",
                    "কিছু ভুল থাকলেও পুরোনো অর্ডারকে লক্ষ্য করে চাহিদা অনুমান।",
                    "कुछ त्रुटियों के बावजूद पिछले ऑर्डर को लक्ष्य बनाकर माँग का अनुमान।",
                ),
                *SUPERVISED,
            ),
        ),
        (
            choose(
                tr(
                    "Which approach uses target labels?",
                    "কোন পদ্ধতিতে লক্ষ্য লেবেল লাগে?",
                    "किसमें लक्ष्य लेबल लगते हैं?",
                ),
                *SUPERVISED,
            ),
            choose(
                tr(
                    "Discover natural groups of unlabeled songs.",
                    "লেবেলবিহীন গানের দল খুঁজুন।",
                    "बिना लेबल वाले गानों में समूह खोजें।",
                ),
                *UNSUPERVISED,
            ),
            choose(
                tr(
                    "Using hours to predict scores, which is the target?",
                    "ঘণ্টা থেকে নম্বর অনুমানে লক্ষ্য কোনটি?",
                    "घंटों से अंक का अनुमान लगाने में लक्ष्य क्या है?",
                ),
                "Score",
                "Hours",
                "Row ID",
            ),
        ),
    ),
    "regression": Unit(
        tr("Regression", "রিগ্রেশন", "रिग्रेशन"),
        ("learning-types",),
        tr(
            "Estimate a quantity and compute error.",
            "পরিমাণ ও ত্রুটি হিসাব করুন।",
            "मात्रा और त्रुटि निकालें।",
        ),
        tr(
            "Regression predicts a numerical quantity. Absolute error is the distance between actual and predicted values. MAE averages these distances in the original units.",
            "Regression সংখ্যায় পরিমাণ অনুমান করে। আসল ও অনুমিত মানের দূরত্ব পরম ত্রুটি। MAE একই এককে এই দূরত্বগুলির গড়।",
            "Regression संख्यात्मक मात्रा का अनुमान लगाता है। असली और अनुमानित मान का अंतर बिना चिह्न के निरपेक्ष त्रुटि है। MAE मूल इकाई में इसका औसत है।",
        ),
        tr(
            "Estimate a taxi fare and compare it with the meter.",
            "ভাড়ার অনুমান মিটারের সঙ্গে মেলান।",
            "किराए का अनुमान मीटर से मिलाएँ।",
        ),
        "Fare = 30 + 10 × km\n4 km → ₹70\nActual ₹75 → |75 − 70| = ₹5",
        tr(
            "Use positive distances before averaging.",
            "গড়ের আগে দূরত্ব ধনাত্মক নিন।",
            "औसत से पहले अंतर का चिह्न हटाएँ।",
        ),
        (
            choose(
                tr(
                    "Predict tomorrow's temperature in degrees.",
                    "আগামীকালের তাপমাত্রা ডিগ্রিতে অনুমান।",
                    "कल का तापमान डिग्री में अनुमानित करें।",
                ),
                *REGRESS,
            ),
            number(
                "Fare = 20 + 8 × km. Give the number for 5 km.",
                "ভাড়া = 20 + 8 × km। 5 km-এর সংখ্যা দিন।",
                "किराया = 20 + 8 × km। 5 km की संख्या दें।",
                "60",
            ),
            number(
                "Actual [20, 50], predicted [25, 43]. Give MAE.",
                "আসল [20, 50], অনুমান [25, 43]। MAE দিন।",
                "असली [20, 50], अनुमान [25, 43]। MAE दें।",
                "6",
            ),
        ),
        (
            choose(
                tr(
                    "Which method predicts monthly rent in rupees?",
                    "টাকায় মাসিক ভাড়া অনুমান কোন পদ্ধতিতে?",
                    "मासिक किराया रुपये में कैसे अनुमानित करें?",
                ),
                *REGRESS,
            ),
            choose(
                tr(
                    "Actual 18, prediction 21. Absolute error?",
                    "আসল 18, অনুমান 21। পরম ত্রুটি?",
                    "असली 18, अनुमान 21। निरपेक्ष त्रुटि?",
                ),
                "3",
                "-3",
                "39",
            ),
            choose(
                tr(
                    "Two errors are +4 and −4. MAE?",
                    "দুটি ত্রুটি +4 ও −4। MAE?",
                    "दो त्रुटियाँ +4 और −4 हैं। MAE?",
                ),
                "4",
                "0",
                "8",
            ),
        ),
    ),
    "classification": Unit(
        tr("Classification", "শ্রেণিবিন্যাস", "वर्गीकरण"),
        ("learning-types",),
        tr(
            "Apply a decision threshold to a probability.",
            "সম্ভাবনার উপর সিদ্ধান্তের সীমা প্রয়োগ করুন।",
            "संभावना पर निर्णय सीमा लगाएँ।",
        ),
        tr(
            "Classification predicts a category. In a binary classifier, mark a case positive if its probability reaches the threshold. Lowering that threshold can flag more true and false positives.",
            "Classification একটি শ্রেণি অনুমান করে। দুই শ্রেণিতে সম্ভাবনা সীমায় পৌঁছালে পজিটিভ। সীমা কমালে সঠিক ও ভুল দু ধরনের পজিটিভই বাড়তে পারে।",
            "Classification श्रेणी का अनुमान लगाता है। दो वर्गों में संभावना सीमा तक पहुँचे तो पॉज़िटिव मानें। सीमा घटाने से सही और ग़लत दोनों पॉज़िटिव बढ़ सकते हैं।",
        ),
        tr(
            "A parcel is marked express or standard.",
            "পার্সেলে এক্সপ্রেস বা সাধারণ লেখা থাকে।",
            "पार्सल को एक्सप्रेस या सामान्य का लेबल मिलता है।",
        ),
        "P(spam) = 0.68\n0.68 ≥ 0.50 → spam\n0.68 < 0.80 → inbox",
        tr(
            "Include values exactly equal to the threshold.",
            "সীমার সমান মানও গুনুন।",
            "सीमा के बराबर मान भी गिनें।",
        ),
        (
            choose(
                tr(
                    "Predict pass or fail from labeled records.",
                    "লেবেল থেকে পাস বা ফেল অনুমান।",
                    "लेबल से पास या फ़ेल का अनुमान।",
                ),
                *CLASSIFY,
            ),
            number(
                "Count positives at 0.5 for [0.2, 0.5, 0.8].",
                "[0.2, 0.5, 0.8]-এ 0.5 সীমায় পজিটিভ কটি?",
                "[0.2, 0.5, 0.8] में 0.5 सीमा पर कितने पॉज़िटिव?",
                "2",
            ),
            number(
                "Scores [0.2, 0.4, 0.7, 0.8]. How many extra positives at 0.4 instead of 0.8?",
                "[0.2, 0.4, 0.7, 0.8]-এ সীমা 0.8 থেকে 0.4 করলে কত পজিটিভ বাড়ে?",
                "[0.2, 0.4, 0.7, 0.8] में सीमा 0.8 से 0.4 करने पर कितने पॉज़िटिव बढ़ते हैं?",
                "2",
            ),
        ),
        (
            choose(
                tr(
                    "Predict a labeled fruit type.",
                    "লেবেল দেখে ফলের জাত অনুমান।",
                    "लेबल से फल के प्रकार का अनुमान।",
                ),
                *CLASSIFY,
            ),
            choose(
                tr(
                    "0.59 against a 0.60 threshold?",
                    "0.60 সীমায় 0.59?",
                    "0.60 सीमा पर 0.59?",
                ),
                "Negative",
                "Positive",
                "Unknown",
            ),
            choose(
                tr(
                    "At fixed scores, lowering a threshold cannot reduce which count?",
                    "একই স্কোরে সীমা কমালে কোনটি কমতে পারে না?",
                    "समान स्कोर पर सीमा घटाने से कौन सी संख्या कम नहीं हो सकती?",
                ),
                "Predicted positives",
                "True negatives",
                "False negatives",
            ),
        ),
    ),
    "clustering": Unit(
        tr("Clustering", "ক্লাস্টারিং", "क्लस्टरिंग"),
        ("learning-types",),
        tr(
            "Assign an observation to its nearest centre.",
            "নিকটতম কেন্দ্রে একটি মান রাখুন।",
            "मान को निकटतम केंद्र दें।",
        ),
        tr(
            "Clustering finds groups without predefined labels. K-means alternates between assigning each point to its nearest centre and moving centres to the group means. Scale features comparably.",
            "Clustering লেবেল ছাড়া দল খোঁজে। K-means নিকটতম কেন্দ্রে মান রাখে, তারপর কেন্দ্রকে দলের গড়ে সরায়। বৈশিষ্ট্যগুলির স্কেল তুলনীয় রাখুন।",
            "Clustering बिना लेबल के समूह खोजता है। K-means हर बिंदु को निकटतम केंद्र देता है और केंद्र को समूह के औसत पर ले जाता है। फ़ीचर का पैमाना तुलनीय रखें।",
        ),
        tr(
            "People gather around the closest bus stop.",
            "লোকজন কাছের বাসস্টপে জড়ো হন।",
            "लोग निकटतम बस स्टॉप पर जुटते हैं।",
        ),
        "Centres A = 2, B = 10\nx = 8 → distances 6, 2 → B",
        tr(
            "Compare absolute distances. Recompute each centre with its own points.",
            "দূরত্ব তুলনা করুন। প্রতি কেন্দ্রের নিজের মান নিয়ে গড় করুন।",
            "दूरियाँ मिलाएँ। हर केंद्र के अपने बिंदुओं का औसत लें।",
        ),
        (
            choose(
                tr(
                    "Group unlabeled customer baskets.",
                    "লেবেল ছাড়া বাজারের ঝুড়ি ভাগ করুন।",
                    "बिना लेबल वाली खरीद टोकरी के समूह बनाएँ।",
                ),
                *CLUSTER,
            ),
            number(
                "Centres 1 and 8. Which centre gets 6?",
                "কেন্দ্র 1 ও 8। 6 কোন কেন্দ্রে?",
                "केंद्र 1 और 8। 6 किस केंद्र में?",
                "8",
            ),
            number(
                "After assignment, centre A has [2, 3, 7]. Its new value?",
                "A-এর দল [2, 3, 7]। নতুন কেন্দ্র?",
                "A का समूह [2, 3, 7]। नया केंद्र?",
                "4",
            ),
        ),
        (
            choose(
                tr(
                    "Which approach finds unlabeled segments?",
                    "লেবেলবিহীন ভাগ খুঁজবে কোনটি?",
                    "बिना लेबल के समूह कौन खोजेगा?",
                ),
                *CLUSTER,
            ),
            choose(
                tr(
                    "In K-means, what is k?", "K-means-এ k কোনটি?", "K-means में k क्या है?"
                ),
                "Cluster count",
                "Row count",
                "Accuracy",
            ),
            choose(
                tr(
                    "Which centre is nearest to 13?",
                    "13-এর নিকটতম কেন্দ্র?",
                    "13 का निकटतम केंद्र?",
                ),
                "15",
                "10",
                "18",
            ),
        ),
    ),
    "evaluation": Unit(
        tr("Model evaluation", "মডেল মূল্যায়ন", "मॉडल मूल्यांकन"),
        ("classification", "regression"),
        tr(
            "Use clean splits and a meaningful baseline.",
            "আলাদা ডেটা ভাগ ও তুলনার ভিত্তি ব্যবহার করুন।",
            "अलग डेटा हिस्से और सार्थक आधार चुनें।",
        ),
        tr(
            "Fit on training data, choose settings on validation, then evaluate once on untouched test data. Compare against a simple baseline. Accuracy is correct predictions divided by all cases. Check minority-class recall too.",
            "ট্রেনিংয়ে শিখুন, ভ্যালিডেশনে সেটিং বাছুন, শেষে আলাদা টেস্টে একবার যাচাই করুন। সহজ মডেলের সঙ্গে তুলনা করুন। Accuracy হলো সঠিক অনুমান ভাগ মোট। বিরল শ্রেণির recall-ও দেখুন।",
            "ट्रेनिंग पर सीखें, वैलिडेशन पर सेटिंग चुनें और अलग टेस्ट पर अंत में एक बार जाँचें। सरल आधार से तुलना करें। Accuracy सही अनुमान भाग कुल है। दुर्लभ वर्ग का recall भी देखें।",
        ),
        tr(
            "Practice exams help you prepare. Save the final exam for the end.",
            "প্রস্তুতির পরীক্ষা দিয়ে শিখুন। চূড়ান্ত পরীক্ষা শেষে রাখুন।",
            "अभ्यास परीक्षा से तैयारी करें। अंतिम परीक्षा अंत में रखें।",
        ),
        "90 safe + 10 spam\nAlways safe → accuracy 90%\nSpam recall = 0 / 10 = 0%",
        tr(
            "Keep test results out of tuning. Recall counts recovered positives among actual positives.",
            "টিউনিংয়ে টেস্ট ফল দেখবেন না। আসল পজিটিভের কতগুলি মেলে তা recall।",
            "ट्यूनिंग में टेस्ट परिणाम न देखें। असली पॉज़िटिव में मिले सही पॉज़िटिव का अनुपात recall है।",
        ),
        (
            choose(
                tr(
                    "Which split trains model weights?",
                    "কোন ভাগে মডেলের ওজন শেখে?",
                    "किस हिस्से में मॉडल के भार सीखते हैं?",
                ),
                TRAIN,
                VALID,
                TEST,
            ),
            number(
                "18 of 20 correct. Accuracy as a number from 0 to 100?",
                "20-তে 18 সঠিক। 0 থেকে 100-তে accuracy?",
                "20 में 18 सही। 0 से 100 में accuracy?",
                "90",
            ),
            number(
                "8 of 10 spam messages caught. Spam recall from 0 to 100?",
                "10টি স্প্যামের 8টি মিলেছে। 0 থেকে 100-তে recall?",
                "10 में से 8 स्पैम मिले। 0 से 100 में recall?",
                "80",
            ),
        ),
        (
            choose(
                tr(
                    "Which split is reserved for the final report?",
                    "শেষ রিপোর্টের জন্য কোন ভাগ?",
                    "अंतिम रिपोर्ट के लिए कौन सा हिस्सा रखें?",
                ),
                TEST,
                TRAIN,
                VALID,
            ),
            choose(
                tr(
                    "Which split selects the best settings?",
                    "সেটিং বাছবেন কোন ভাগে?",
                    "सेटिंग किस हिस्से से चुनें?",
                ),
                VALID,
                TRAIN,
                TEST,
            ),
            choose(
                tr(
                    "95 safe, 5 spam. Always safe. Spam recall?",
                    "95 নিরাপদ, 5 স্প্যাম। সব নিরাপদ বললে স্প্যাম recall?",
                    "95 सुरक्षित, 5 स्पैम। सभी सुरक्षित कहने पर स्पैम recall?",
                ),
                "0%",
                "95%",
                "5%",
            ),
        ),
    ),
    "overfitting": Unit(
        tr(
            "Overfitting & underfitting", "ওভারফিটিং ও আন্ডারফিটিং", "ओवरफ़िटिंग और अंडरफ़िटिंग"
        ),
        ("evaluation",),
        tr(
            "Diagnose generalization from two scores.",
            "দুই স্কোর দেখে নতুন ডেটায় কাজের মান বুঝুন।",
            "दो स्कोर से नए डेटा पर प्रदर्शन समझें।",
        ),
        tr(
            "Overfitting means learning training details that fail to generalize. A high training score and much lower validation score on comparable data are a warning. Underfitting means even training performance is poor. Try a simpler model or regularization for overfitting.",
            "Overfitting হলে মডেল ট্রেনিং ডেটার খুঁটিনাটি মুখস্থ করে, নতুন ডেটায় ভুল করে। একই ধরনের ডেটায় ট্রেনিং স্কোর বেশি অথচ ভ্যালিডেশন অনেক কম হলে সতর্ক হোন। Underfitting হলে ট্রেনিংয়েও ফল খারাপ। Overfitting কমাতে সহজ মডেল বা regularization চেষ্টা করুন।",
            "Overfitting में मॉडल ट्रेनिंग की बारीकियाँ याद करके नए डेटा पर चूकता है। समान डेटा में ऊँचा ट्रेनिंग और बहुत कम वैलिडेशन स्कोर चेतावनी है। Underfitting में ट्रेनिंग पर भी प्रदर्शन खराब है। Overfitting घटाने के लिए सरल मॉडल या regularization आज़माएँ।",
        ),
        tr(
            "Memorizing past exam answers can leave you stuck on a new question.",
            "পুরোনো উত্তর মুখস্থ করলে নতুন প্রশ্নে আটকে যেতে পারেন।",
            "पुराने उत्तर रटने पर नए प्रश्न में अटक सकते हैं।",
        ),
        "Training 99% → Validation 65%   Δ 34\nTraining 88% → Validation 86%   Δ 2",
        tr(
            "Compare validation scores first, then check the gap. A small gap alone is insufficient.",
            "আগে ভ্যালিডেশন স্কোর, তারপর ফারাক দেখুন। শুধু কম ফারাক যথেষ্ট নয়।",
            "पहले वैलिडेशन स्कोर फिर अंतर देखें। केवल छोटा अंतर पर्याप्त नहीं है।",
        ),
        (
            choose(
                tr(
                    "Training 98%, validation 60%. What is the likely problem?",
                    "ট্রেনিং 98%, ভ্যালিডেশন 60%। সম্ভাব্য সমস্যা কী?",
                    "ट्रेनिंग 98%, वैलिडेशन 60%। संभावित समस्या क्या है?",
                ),
                *OVER,
            ),
            choose(
                tr(
                    "A simple model scores 52% on training and 51% on validation. A stronger baseline gets 82% on both. Likely issue?",
                    "সহজ মডেলে ট্রেনিং 52%, ভ্যালিডেশন 51%। অন্য মডেলে উভয়েই 82%। সম্ভাব্য সমস্যা?",
                    "सरल मॉडल में ट्रेनिंग 52%, वैलिडेशन 51%। दूसरे में दोनों 82%। संभावित समस्या?",
                ),
                *UNDER,
            ),
            number(
                "A model falls from 97% training to 75% validation. Give the gap in percentage points.",
                "ট্রেনিং 97%, ভ্যালিডেশন 75%। ফারাক কত শতাংশ পয়েন্ট?",
                "ट्रेनिंग 97%, वैलिडेशन 75%। अंतर कितने प्रतिशत अंक है?",
                "22",
            ),
        ),
        (
            choose(
                tr(
                    "Which model has the best validation score? (training / validation)\nA 100 / 62   B 90 / 88   C 54 / 53",
                    "কোন মডেলের ভ্যালিডেশন স্কোর সেরা? (ট্রেনিং / ভ্যালিডেশন)\nA 100 / 62   B 90 / 88   C 54 / 53",
                    "किसका वैलिडेशन स्कोर सबसे अच्छा है? (ट्रेनिंग / वैलिडेशन)\nA 100 / 62   B 90 / 88   C 54 / 53",
                ),
                "B",
                "A",
                "C",
            ),
            choose(
                tr(
                    "Which pair most suggests overfitting? Training / validation",
                    "কোন জোড়ায় overfitting বেশি বোঝা যায়? ট্রেনিং / ভ্যালিডেশন",
                    "किस जोड़ी में overfitting का संकेत सबसे अधिक है? ट्रेनिंग / वैलिडेशन",
                ),
                "99 / 61",
                "90 / 88",
                "51 / 50",
            ),
            choose(
                tr(
                    "To reduce overfitting, what would you try first?",
                    "Overfitting কমাতে আগে কী করবেন?",
                    "Overfitting घटाने के लिए पहले क्या करेंगे?",
                ),
                tr("Limit tree depth", "গাছের গভীরতা কমাব", "ट्री की गहराई घटाएँ"),
                tr("Tune on test", "টেস্টে টিউন করব", "टेस्ट पर ट्यून करें"),
                tr("Add noisy columns", "অপ্রাসঙ্গিক কলাম যোগ করব", "अनावश्यक कॉलम जोड़ें"),
            ),
        ),
    ),
    "regularization": Unit(
        tr("Regularization", "রেগুলারাইজেশন", "रेगुलराइज़ेशन"),
        ("overfitting",),
        tr(
            "Balance fit against complexity.",
            "ফিট ও জটিলতার ভারসাম্য রাখুন।",
            "फ़िट और जटिलता में संतुलन रखें।",
        ),
        tr(
            "Regularization adds a complexity penalty to training loss. L1 sums absolute weights, L2 sums squared weights. A large penalty may underfit. Choose the strength λ on validation data.",
            "Regularization প্রশিক্ষণের ক্ষতির সঙ্গে জটিলতার জরিমানা যোগ করে। L1 পরম ওজনের যোগফল, L2 বর্গের যোগফল। বেশি জরিমানায় underfitting হতে পারে। ভ্যালিডেশনে λ বাছুন।",
            "Regularization प्रशिक्षण की हानि में जटिलता का दंड जोड़ता है। L1 निरपेक्ष भारों का योग, L2 वर्गों का योग है। अधिक दंड से underfitting हो सकता है। वैलिडेशन पर λ चुनें।",
        ),
        tr(
            "A word limit pushes a writer to keep essential details.",
            "শব্দসীমা লেখককে জরুরি অংশ রাখতে বলে।",
            "शब्द सीमा लेखक को ज़रूरी अंश रखने को कहती है।",
        ),
        "w = [2, −3]\nL1 = 2 + 3 = 5\nL2 = 4 + 9 = 13\nLoss + λ × L2",
        tr(
            "Square each weight before adding for L2.",
            "L2-তে প্রতিটি ওজন আগে বর্গ করুন।",
            "L2 में हर भार का पहले वर्ग करें।",
        ),
        (
            choose(
                tr(
                    "Which penalty uses squared weights?",
                    "কোন জরিমানায় ওজনের বর্গ লাগে?",
                    "कौन सा दंड भार के वर्ग लेता है?",
                ),
                "L2",
                "L1",
                "MAE",
            ),
            number(
                "L1 sum for [−3, 4]?", "[−3, 4]-এর L1 যোগফল?", "[−3, 4] का L1 योग?", "7"
            ),
            number(
                "Loss 4, λ = 2 and weights [1, −2]. Total loss + λ × L2?",
                "ক্ষতি 4, λ = 2, ওজন [1, −2]। ক্ষতি + λ × L2?",
                "हानि 4, λ = 2, भार [1, −2]। हानि + λ × L2?",
                "14",
            ),
        ),
        (
            choose(
                tr(
                    "Which penalty sums absolute weights?",
                    "পরম ওজন যোগ করে কোনটি?",
                    "निरपेक्ष भार कौन जोड़ता है?",
                ),
                "L1",
                "L2",
                "Accuracy",
            ),
            choose(
                tr(
                    "An excessive penalty can cause what?",
                    "বেশি জরিমানায় কী হতে পারে?",
                    "अत्यधिक दंड से क्या हो सकता है?",
                ),
                *UNDER,
            ),
            choose(
                tr(
                    "Where do you compare λ values?",
                    "λ-এর মান কোথায় তুলনা করবেন?",
                    "λ के मान कहाँ मिलाएँगे?",
                ),
                VALID,
                TEST,
                TRAIN,
            ),
        ),
    ),
    "features": Unit(
        tr("Feature engineering", "ফিচার তৈরি", "फ़ीचर इंजीनियरिंग"),
        ("evaluation",),
        tr(
            "Build useful inputs without leaking future information.",
            "ভবিষ্যতের তথ্য বাদ দিয়ে ইনপুট বানান।",
            "भविष्य की जानकारी के बिना इनपुट बनाएँ।",
        ),
        tr(
            "Features are model inputs. Create them from information available at prediction time. Fit transformations on training data only. For forecasts, train on earlier observations and evaluate on later ones.",
            "ফিচার হলো ইনপুট। অনুমানের সময় যে তথ্য আছে তা থেকেই বানান। রূপান্তর শুধু ট্রেনিং ডেটায় শেখান। পূর্বাভাসে আগের ডেটায় শিখে পরের ডেটায় যাচাই করুন।",
            "फ़ीचर मॉडल के इनपुट हैं। केवल अनुमान के समय उपलब्ध डेटा लें। रूपांतरण सिर्फ़ ट्रेनिंग पर सीखें। पूर्वानुमान के लिए पुराने डेटा से सीखें और बाद के डेटा पर जाँचें।",
        ),
        tr(
            "Plan tomorrow's stock using past sales. Tomorrow's receipt is unavailable.",
            "আগের বিক্রি দেখে কালকের মজুত ঠিক করুন। কালকের রসিদ আজ নেই।",
            "कल का स्टॉक पिछली बिक्री से तय करें। कल की रसीद अभी नहीं है।",
        ),
        "Sales: Mon 10, Tue 20, Wed 15\nThu feature = (10 + 20 + 15) / 3 = 15",
        tr(
            "Set a prediction timestamp and exclude anything learned later.",
            "অনুমানের সময় ঠিক করে পরের তথ্য সরান।",
            "अनुमान का समय तय करें और बाद की जानकारी हटाएँ।",
        ),
        (
            choose(
                tr(
                    "Forecast day 5 before it starts. Latest safe sales day?",
                    "দিন 5 শুরুর আগে পূর্বাভাস। কোন দিনের বিক্রি সর্বশেষ ব্যবহারযোগ্য?",
                    "दिन 5 से पहले पूर्वानुमान। किस दिन तक की बिक्री उपयोगी है?",
                ),
                "4",
                "5",
                "6",
            ),
            number(
                "Three previous sales totals are 10, 12 and 20. Mean feature?",
                "আগের তিন দিনের বিক্রি 10, 12, 20। গড় ফিচার?",
                "पिछली तीन बिक्री 10, 12, 20 हैं। औसत फ़ीचर?",
                "14",
            ),
            choose(
                tr(
                    "Which training years are safe for forecasting 2025 at its start?",
                    "2025 শুরুর পূর্বাভাসে কোন বছরের ট্রেনিং নিরাপদ?",
                    "2025 की शुरुआत में पूर्वानुमान के लिए कौन से प्रशिक्षण वर्ष सुरक्षित हैं?",
                ),
                "2021–2024",
                "2021–2025",
                "2024–2026",
            ),
        ),
        (
            choose(
                tr(
                    "What is a model input called?",
                    "মডেলের ইনপুটের নাম কী?",
                    "मॉडल का इनपुट क्या कहलाता है?",
                ),
                "Feature",
                "Loss",
                "Prediction",
            ),
            choose(
                tr(
                    "Which split should fit a scaler?",
                    "কোন ভাগ দিয়ে স্কেলার শেখাবেন?",
                    "स्केलर किस हिस्से पर सीखना चाहिए?",
                ),
                TRAIN,
                TEST,
                VALID,
            ),
            choose(
                tr(
                    "Using tomorrow's completed sales to forecast them today is…",
                    "আগামীকালের বিক্রি আজ অনুমান করতে কালকের চূড়ান্ত বিক্রি ব্যবহার করা কী?",
                    "कल की बिक्री का आज अनुमान लगाने में कल की अंतिम बिक्री का उपयोग क्या है?",
                ),
                "Target leakage",
                "Regularization",
                "Clustering",
            ),
        ),
    ),
}
