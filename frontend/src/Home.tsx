import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowUpRight,
  ArrowRight,
  AudioLines,
  Braces,
  Mic2,
  MessagesSquare,
  Play,
  Dna,
  ShieldCheck,
} from 'lucide-react'
import { motion } from 'framer-motion'
import {
  useAction,
  useUI,
  Logo,
  Controls,
  Action,
  Title,
  languages,
  tracks,
  Status,
} from './shared'
import { api, refresh, switchProfile } from './api'
import { TutorArt } from './Illustration'
import type { FormDataUser, Profile } from './types'

export function Paths() {
  const { t, user } = useUI()
  const items = [
    {
      name: t('Technical Skills', 'প্রযুক্তিগত দক্ষতা', 'तकनीकी कौशल'),
      desc: t(
        'Write Python, query SQL and explore machine learning.',
        'Python, SQL ও মেশিন লার্নিং শিখুন।',
        'Python, SQL और मशीन लर्निंग सीखें।',
      ),
      icon: Braces,
      to: '/academy',
    },
    {
      name: t('Interview Mastery', 'ইন্টারভিউ প্রস্তুতি', 'इंटरव्यू की तैयारी'),
      desc: t(
        'Rehearse role-specific questions and get feedback.',
        'পদ অনুযায়ী প্রশ্নের উত্তর দিন ও পরামর্শ নিন।',
        'भूमिका के अनुसार सवालों का अभ्यास करें।',
      ),
      icon: Mic2,
      to: '/interview',
    },
    {
      name: t('Spoken English', 'ইংরেজি কথোপকথন', 'अंग्रेज़ी बातचीत'),
      desc: t(
        'Practise real conversations for work and daily life.',
        'কাজ ও দৈনন্দিন জীবনের কথোপকথন চর্চা করুন।',
        'काम और दैनिक जीवन की बातचीत का अभ्यास करें।',
      ),
      icon: MessagesSquare,
      to: '/english',
    },
  ]
  return (
    <div className="trio paths">
      {items.map(({ name, desc, icon: Icon, to }) => (
        <Link
          className="path card"
          key={to}
          to={user ? to : '/onboarding?next=' + to}
        >
          <span className="token">
            <Icon />
          </span>
          <ArrowUpRight className="corner" />
          <h3>{name}</h3>
          <p>{desc}</p>
        </Link>
      ))}
    </div>
  )
}
export function Home() {
  const { t, user } = useUI(),
    { run, busy } = useAction()
  const entry = user ? '/dashboard' : '/onboarding'
  const cta = user
    ? t('Open dashboard', 'ড্যাশবোর্ড খুলুন', 'डैशबोर्ड खोलें')
    : t('Get started', 'শুরু করুন', 'शुरू करें')
  const demo = () =>
    run(async () => {
      await api('demo', {})
      switchProfile(true)
      window.location.assign('/dashboard')
    })
  return (
    <div className="home">
      <nav className="top wrap">
        <Logo />
        <div className="toplinks">
          <a href="#paths">{t('Learning paths', 'শেখার পথ', 'सीखने के रास्ते')}</a>
          <a href="#how">
            {t('How it works', 'কীভাবে কাজ করে', 'कैसे काम करता है')}
          </a>
          <Link to="/about">{t('About', 'পরিচিতি', 'परिचय')}</Link>
        </div>
        <div className="row">
          <Controls />
          <Link className="btn small" to={entry}>
            {cta}
            <ArrowRight size={16} />
          </Link>
        </div>
      </nav>
      <main id="main">
        <section className="hero-bg">
          <div className="hero wrap">
            <motion.div
              className="hero-copy"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="badge">
                <AudioLines size={18} />
                {t(
                  'Voice-first AI learning',
                  'কথায় কথায় AI শেখা',
                  'बोलकर सीखें AI के साथ',
                )}
              </div>
              <h1>
                {t('Learn without', 'ভাষার বাধা', 'भाषा की सीमाओं')}
                <br />
                <span>
                  {t('language barriers.', 'পেরিয়ে শিখুন।', 'से परे सीखें।')}
                </span>
              </h1>
              <p>
                {t(
                  'Build technical skills, practise interviews and speak English with confidence. Choose a language for AI lessons and voice practice.',
                  'প্রযুক্তি শিখুন, ইন্টারভিউ দিন এবং আত্মবিশ্বাসের সঙ্গে ইংরেজি বলুন। নিজের গতিতে শিখুন বাংলা, हिन्दी বা English-এ।',
                  'तकनीकी कौशल सीखें, इंटरव्यू का अभ्यास करें और आत्मविश्वास से अंग्रेज़ी बोलें। हिन्दी, বাংলা या English में अपनी गति से सीखें।',
                )}
              </p>
              <div className="row hero-actions">
                <Action to={entry}>
                  {user
                    ? cta
                    : t('Start learning', 'শেখা শুরু করুন', 'सीखना शुरू करें')}
                </Action>
                <button className="btn outline" onClick={demo} disabled={busy}>
                  <Play size={16} fill="currentColor" />
                  {t('Explore demo', 'ডেমো দেখুন', 'डेमो देखें')}
                </button>
              </div>
              <small>
                {t(
                  'Try a sample lesson, answer a question, then open Skill DNA and your learning report. Demo progress stays separate.',
                  'নমুনা পাঠে উত্তর দিন, তারপর Skill DNA ও শেখার প্রতিবেদন দেখুন। ডেমোর অগ্রগতি আলাদা থাকে।',
                  'नमूना पाठ में उत्तर दें, फिर Skill DNA और सीखने की रिपोर्ट देखें। डेमो की प्रगति अलग रहती है।',
                )}
              </small>
            </motion.div>
            <TutorArt />
          </div>
        </section>
        <section className="wrap home-block" id="paths">
          <h2>
            {t(
              'Choose your learning path',
              'শেখার পথ বেছে নিন',
              'अपना सीखने का रास्ता चुनें',
            )}
          </h2>
          <Paths />
        </section>
        <section className="wrap home-block" id="how">
          <div className="banner">
            <Dna size={44} />
            <h2>
              {t(
                'How Skill DNA works',
                'Skill DNA কীভাবে কাজ করে',
                'Skill DNA कैसे काम करता है',
              )}
            </h2>
            <p>
              {t(
                'Try a Python lesson on loops after three starter questions. Each exercise and interview updates your concept map. Miss a concept and your next lesson takes you back to it, with a fresh example and a review date.',
                'তিনটি প্রশ্ন দিয়ে শুরু করুন। অনুশীলন ও ইন্টারভিউয়ের ফল অনুযায়ী মানচিত্র বদলায়। ভুল হলেই পাবেন সংশ্লিষ্ট পাঠ ও পুনরাবৃত্তির দিন।',
                'तीन सवालों से शुरू करें। अभ्यास और इंटरव्यू आपके कौशल का मानचित्र बदलते हैं। चूक होने पर संबंधित पाठ और दोहराने की तारीख पाएँ।',
              )}
            </p>
            <Action to={entry}>{cta}</Action>
          </div>
        </section>
      </main>
      <footer className="wrap between">
        <Logo />
        <Link to="/about">Responsible AI</Link>
        <Status />
      </footer>
    </div>
  )
}

export function ProfileForm({ edit = false }: { edit?: boolean }) {
  const { settings, user, t, notify } = useUI(),
    { busy, run } = useAction(),
    navigate = useNavigate()
  const [form, set] = useState<FormDataUser>(() => ({
    name: user?.name ?? '',
    goal: user?.goal ?? 'Data Scientist',
    education: user?.education ?? 'Undergraduate',
    course: user?.course ?? 'python',
    experience: user?.experience ?? 'beginner',
    target: user?.target ?? 5,
    ...settings,
  }))
  const [confirm, setConfirm] = useState(false)
  const save = () =>
    run(async () => {
      const p = await api<Profile>('profile', { ...form, ...settings }, 'PUT')
      await refresh()
      if (edit) notify(t('Preferences saved', 'সংরক্ষিত', 'सहेजा गया'))
      else
        navigate(p.diagnosed ? '/dashboard' : '/diagnostic' + location.search)
    })
  function select(
    key: 'education' | 'course' | 'experience' | 'target',
    label: string,
    values: Record<string, string>,
  ) {
    return (
      <label>
        {label}
        <select
          value={form[key]}
          onChange={(e) =>
            set({
              ...form,
              [key]: key === 'target' ? Number(e.target.value) : e.target.value,
            })
          }
        >
          {Object.entries(values).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </label>
    )
  }
  return (
    <div className="narrow stack">
      <Title
        eyebrow={
          edit
            ? 'SkillBridge AI'
            : t(
                'Step 1 of 2 · Your profile',
                'ধাপ ১/২ · প্রোফাইল',
                'चरण १/२ · प्रोफ़ाइल',
              )
        }
        title={
          edit
            ? t('Settings', 'সেটিংস', 'सेटिंग्स')
            : t('Make it yours', 'আপনার মতো করে শিখুন', 'अपने तरीके से सीखें')
        }
      />
      <form
        className="card stack"
        onSubmit={(e) => {
          e.preventDefault()
          save()
        }}
      >
        <label>
          {t('Your name', 'আপনার নাম', 'आपका नाम')}
          <input
            required
            maxLength={70}
            placeholder={t('First name', 'নাম', 'नाम')}
            value={form.name}
            onChange={(e) => set({ ...form, name: e.target.value })}
          />
        </label>
        <div className="duo">
          {select('education', t('Education', 'শিক্ষা', 'शिक्षा'), {
            School: t('School', 'স্কুল', 'स्कूल'),
            Undergraduate: t('Undergraduate', 'স্নাতক স্তর', 'स्नातक छात्र'),
            Graduate: t('Graduate', 'স্নাতক', 'स्नातक'),
            Postgraduate: t('Postgraduate', 'স্নাতকোত্তর', 'स्नातकोत्तर'),
            Other: t('Other', 'অন্যান্য', 'अन्य'),
          })}
          <label>
            {t('Career goal', 'পেশার লক্ষ্য', 'करियर लक्ष्य')}
            <input
              required
              maxLength={90}
              value={form.goal}
              onChange={(e) => set({ ...form, goal: e.target.value })}
            />
          </label>
          {select('course', t('Focus skill', 'কী শিখবেন', 'मुख्य कौशल'), tracks)}
          {select('experience', t('Experience', 'অভিজ্ঞতা', 'अनुभव'), {
            beginner: t('Beginner', 'নতুন', 'शुरुआती'),
            intermediate: t('Intermediate', 'মাঝারি', 'मध्यम'),
            advanced: t('Advanced', 'উন্নত', 'उन्नत'),
          })}
          {select(
            'target',
            t('Daily practice goal', 'দৈনিক লক্ষ্য', 'दैनिक लक्ष्य'),
            Object.fromEntries(
              [1, 3, 5, 10, 15, 20].map((n) => [
                n,
                n + t(' answers', 'টি উত্তর', ' उत्तर'),
              ]),
            ),
          )}
          <label>
            {t('Learning language', 'শেখার ভাষা', 'सीखने की भाषा')}
            <LanguageField />
          </label>
        </div>
        <LargeText />
        <p className="help">
          {!['localhost', '127.0.0.1'].includes(location.hostname)
            ? t(
                'Your progress is saved for this browser. Use the same browser to return to your profile.',
                'আপনার অগ্রগতি এই ব্রাউজারের জন্য সংরক্ষিত হয়।',
                'आपकी प्रगति इस ब्राउज़र के लिए सहेजी जाती है।',
              )
            : t(
                'One learner per device. Progress is stored in a local SQLite database.',
                'এক ডিভাইসে এক জন শিক্ষার্থী। তথ্য স্থানীয় SQLite-এ থাকবে।',
                'एक डिवाइस पर एक विद्यार्थी। प्रगति स्थानीय SQLite में रहेगी।',
              )}
        </p>
        <button
          className="btn"
          disabled={busy || !form.name.trim() || !form.goal.trim()}
        >
          {edit
            ? t('Save profile', 'সংরক্ষণ', 'सहेजें')
            : t('Start diagnostic', 'মূল্যায়ন শুরু করুন', 'मूल्यांकन शुरू करें')}
          <ArrowRight size={18} />
        </button>
      </form>
      {edit && (
        <section className="card stack">
          <Status />
          <p>
            {t(
              'Deleting this profile removes all its answers, scores and session history permanently.',
              'প্রোফাইল মুছলে উত্তর, স্কোর এবং সমস্ত ইতিহাস মুছে যাবে।',
              'प्रोफ़ाइल हटाने से सभी उत्तर, अंक और इतिहास मिट जाएँगे।',
            )}
          </p>
          {confirm ? (
            <div className="row">
              <button
                className="btn danger"
                onClick={() =>
                  run(async () => {
                    await api('profile', {}, 'DELETE')
                    switchProfile(false)
                    location.assign('/')
                  })
                }
              >
                {t('Permanently delete', 'চিরতরে মুছুন', 'हमेशा के लिए हटाएँ')}
              </button>
              <button className="btn outline" onClick={() => setConfirm(false)}>
                {t('Cancel', 'বাতিল', 'रद्द करें')}
              </button>
            </div>
          ) : (
            <button
              className="text danger-text"
              onClick={() => setConfirm(true)}
            >
              {t(
                'Delete profile and history',
                'প্রোফাইল ও ইতিহাস মুছুন',
                'प्रोफ़ाइल और इतिहास हटाएँ',
              )}
            </button>
          )}
        </section>
      )}
    </div>
  )
}
function LanguageField() {
  const { lang, change } = useUI()
  return (
    <select
      value={lang}
      onChange={(e) =>
        change({ language: e.target.value as Profile['language'] })
      }
    >
      {Object.entries(languages).map(([k, v]) => (
        <option value={k} key={k}>
          {v}
        </option>
      ))}
    </select>
  )
}
function LargeText() {
  const { settings, change, t } = useUI()
  return (
    <label className="row">
      <input
        type="checkbox"
        checked={settings.large}
        onChange={(e) => change({ large: e.target.checked })}
      />
      {t('Larger text', 'বড় অক্ষর', 'बड़ा टेक्स्ट')}
    </label>
  )
}
export function About() {
  const { t } = useUI()
  return (
    <article className="card stack narrow">
      <ShieldCheck size={36} />
      <h1>
        {t(
          'About SkillBridge AI',
          'SkillBridge AI পরিচিতি',
          'SkillBridge AI का परिचय',
        )}
      </h1>
      <Status />
      <p>
        {!['localhost', '127.0.0.1'].includes(location.hostname)
          ? t(
              'Your progress is saved for this browser. Use the same browser to return to your profile.',
              'আপনার অগ্রগতি এই ব্রাউজারের জন্য সংরক্ষিত হয়।',
              'आपकी प्रगति इस ब्राउज़र के लिए सहेजी जाती है।',
            )
          : t(
              'Built for Indian students and job seekers. This local, single-learner tool uses practice evidence to suggest what to study next. Anyone with access to this computer can view the profile.',
              'ভারতীয় ছাত্রছাত্রী ও চাকরিপ্রার্থীদের জন্য। অনুশীলনের ফলে পরের পাঠ নির্ধারিত হয়। এই কম্পিউটারে অন্যরাও তথ্য দেখতে পারেন।',
              'भारतीय छात्रों और नौकरी चाहने वालों के लिए। अभ्यास से अगला पाठ तय होता है। इस कंप्यूटर का उपयोग करने वाले अन्य लोग भी प्रोफ़ाइल देख सकते हैं।',
            )}
      </p>
      <h3>{t('Privacy and voice', 'গোপনীয়তা ও কণ্ঠ', 'गोपनीयता और आवाज़')}</h3>
      <p>
        {t(
          'With live mode enabled, Sarvam receives requested speech text, recordings for transcription, tutoring context, interview answers and selected résumé skills. PDFs stay local. Recordings are discarded after the request. You can type instead and delete your profile in Settings.',
          'লাইভ মোডে কণ্ঠ, পাঠের প্রসঙ্গ, ইন্টারভিউয়ের উত্তর ও নির্বাচিত দক্ষতা Sarvam পায়। PDF স্থানীয় থাকে। রেকর্ডিং রাখা হয় না। টাইপও করতে পারেন। সেটিংসে তথ্য মুছতে পারেন।',
          'लाइव मोड में Sarvam को ऑडियो, पाठ का संदर्भ, इंटरव्यू के जवाब और चुने कौशल मिलते हैं। PDF स्थानीय रहती है। रिकॉर्डिंग सहेजी नहीं जाती। टाइप भी कर सकते हैं। सेटिंग्स में डेटा हटा सकते हैं।',
        )}
      </p>
      <p>
        {t(
          'Practice scores can be wrong. They do not assess pronunciation, accent or job suitability. Check generated explanations against trusted teaching materials.',
          'স্কোরে ভুল হতে পারে। উচ্চারণ বা চাকরির যোগ্যতা মাপা হয় না। নির্ভরযোগ্য উৎসে উত্তর যাচাই করুন।',
          'अंक गलत हो सकते हैं। उच्चारण या नौकरी की योग्यता नहीं मापी जाती। उत्तर भरोसेमंद सामग्री से जाँचें।',
        )}
      </p>
      <Link className="text" to="/">
        SkillBridge AI →
      </Link>
    </article>
  )
}
