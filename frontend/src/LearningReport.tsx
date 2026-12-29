import { Link } from 'react-router-dom'
import { Printer } from 'lucide-react'
import { Action, reason, route, useData, useUI, tracks } from './shared'
import { summarize } from './report'
import './report.css'

export default function LearningReport() {
  const d = useData(),
    { t } = useUI()
  const r = summarize(d)
  const days = [
    t('Study the worked example', 'উদাহরণটি দেখুন', 'हल किया उदाहरण देखें'),
    t('Try without hints', 'ইঙ্গিত ছাড়া চেষ্টা করুন', 'बिना संकेत प्रयास करें'),
    t('Explain a tricky step', 'কঠিন ধাপটি বোঝান', 'कठिन चरण समझाएँ'),
    t('Apply to a new example', 'নতুন উদাহরণে প্রয়োগ করুন', 'नए उदाहरण में लागू करें'),
    t('Recall from memory', 'মনে করে বলুন', 'याद करके बताएँ'),
    t(
      'Retry and check feedback',
      'আবার চেষ্টা করে মতামত দেখুন',
      'फिर प्रयास करें और सुझाव देखें',
    ),
    t(
      'Review Skill DNA changes',
      'Skill DNA-র পরিবর্তন দেখুন',
      'Skill DNA में बदलाव देखें',
    ),
  ]
  const latest = r.interviews[0]
  const previous = r.interviews
    .slice(1)
    .find(
      (i) =>
        i.role === latest.role &&
        i.kind === latest.kind &&
        i.difficulty === latest.difficulty &&
        i.language === latest.language,
    )
  const percent = (v: number | null) => (v === null ? '—' : v + '%')
  const metrics = [
    [t('Average mastery', 'গড় দক্ষতা', 'औसत दक्षता'), percent(d.average)],
    [
      t('Exercises submitted', 'জমা দেওয়া অনুশীলন', 'जमा किए अभ्यास'),
      r.exercises,
    ],
    [
      t('Assessment accuracy', 'সঠিক উত্তরের হার', 'सटीकता'),
      percent(r.accuracy),
    ],
    [
      t('Mistakes resolved / open', 'সংশোধিত / বাকি ভুল', 'सुधरी / बाकी गलतियाँ'),
      r.resolved + ' / ' + r.open,
    ],
  ]
  return (
    <article className="stack learning-report">
      <header className="between">
        <div>
          <div className="kicker">
            SkillBridge AI · {d.today} {d.profile.demo && ' · DEMO'}
          </div>
          <h1>{t('AI Learning Report', 'শেখার প্রতিবেদন', 'सीखने की रिपोर्ट')}</h1>
          <p>
            {d.profile.name} · {tracks[d.profile.course]}
          </p>
        </div>
        <button className="btn" onClick={() => window.print()}>
          <Printer aria-hidden />
          {t('Print / Save as PDF', 'প্রিন্ট / PDF', 'प्रिंट / PDF')}
        </button>
      </header>
      <section className="card stack tight">
        <dl>
          {metrics.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <small>
          {r.questions
            ? r.correct +
              ' / ' +
              r.questions +
              ' ' +
              t(
                'fully correct diagnostic and quiz answers, including retries.',
                'মূল্যায়ন ও কুইজে সঠিক উত্তর, পুনরায় চেষ্টা সহ।',
                'मूल्यांकन और क्विज़ में सही उत्तर, दोबारा प्रयास सहित।',
              )
            : t(
                'Take a diagnostic or quiz to see accuracy.',
                'সঠিক উত্তরের হার দেখতে কুইজ দিন।',
                'सटीकता के लिए क्विज़ दें।',
              )}{' '}
          {t(
            'Exercises count practice and quiz submissions.',
            'অনুশীলন ও কুইজ জমা দেওয়ার সংখ্যা।',
            'अभ्यास और क्विज़ के प्रयास गिने जाते हैं।',
          )}
        </small>
      </section>
      <section className="card stack tight">
        <h2>
          Skill DNA · {r.scored.length} / {d.concepts.length}{' '}
          {t('assessed', 'মূল্যায়িত', 'आँके गए')}
        </h2>
        {!r.scored.length && (
          <p>
            {t(
              'Finish your first exercise to see mastery.',
              'দক্ষতা দেখতে প্রথম অনুশীলন শেষ করুন।',
              'दक्षता देखने के लिए पहला अभ्यास करें।',
            )}
          </p>
        )}
        {r.scored.length > 0 && (
          <p>
            {r.scored[0].score === r.scored.at(-1)?.score
              ? t('Current level', 'বর্তমান স্তর', 'वर्तमान स्तर')
              : t('Strongest', 'সবচেয়ে ভালো', 'सबसे मजबूत')}{' '}
            · <b>{r.scored.at(-1)?.title}</b>{' '}
            {r.scored[0].score !== r.scored.at(-1)?.score && (
              <>
                {' '}
                / {t('Lowest', 'সর্বনিম্ন', 'सबसे कम')} ·{' '}
                <b>{r.scored[0].title}</b>
              </>
            )}
          </p>
        )}
        {r.scored
          .slice()
          .reverse()
          .map((c) => (
            <div className="skill-line" key={c.slug}>
              <Link to={route(c.slug)}>{c.title}</Link>
              <progress aria-label={c.title} max={100} value={c.score!} />
              <b>{percent(c.score)}</b>
            </div>
          ))}
        <h3>
          {t(
            'First → latest mastery',
            'প্রথম → বর্তমান দক্ষতা',
            'पहली → नवीनतम दक्षता',
          )}
        </h3>
        {r.changes.length ? (
          r.changes.map((c) => (
            <p key={c.title}>
              {c.title} · {c.start}% → {c.end}%
            </p>
          ))
        ) : (
          <p>
            {t(
              'Repeat a topic to compare scores.',
              'তুলনা করতে আবার অনুশীলন করুন।',
              'तुलना के लिए फिर अभ्यास करें।',
            )}
          </p>
        )}
        <h3>{t('Interview practice', 'ইন্টারভিউ অনুশীলন', 'साक्षात्कार अभ्यास')}</h3>
        <p>
          {latest
            ? latest.role +
              ' · ' +
              t('Latest completed score', 'সর্বশেষ স্কোর', 'नवीनतम अंक') +
              ' ' +
              percent(latest.score) +
              ' · ' +
              latest.date.slice(0, 10)
            : t(
                'Complete a mock interview to see your score.',
                'স্কোর দেখতে একটি মক ইন্টারভিউ শেষ করুন।',
                'अंक देखने के लिए मॉक इंटरव्यू पूरा करें।',
              )}
        </p>
        {previous && (
          <p>
            {t(
              'Previous score for this role, format, language and level',
              'একই পদ, ধরন, ভাষা ও স্তরে আগের স্কোর',
              'इसी भूमिका, प्रकार, भाषा और स्तर का पिछला अंक',
            )}{' '}
            · {percent(previous.score)}
          </p>
        )}
        <small>
          {t(
            'Based on saved practice. Scores do not predict hiring.',
            'সংরক্ষিত অনুশীলনের ফল চাকরির পূর্বাভাস নয়।',
            'अभ्यास के अंक नौकरी की भविष्यवाणी नहीं करते।',
          )}
        </small>
      </section>
      <section className="card stack tight">
        <h2>
          {t('Your seven-day plan', 'সাত দিনের পরিকল্পনা', 'सात दिन की योजना')}
        </h2>
        <p>
          {reason(d.reason, t)} · <b>{r.next.title}</b>
        </p>
        <ol>
          {r.week.map((c, i) => (
            <li key={i}>
              {days[i]} ·{' '}
              <Link to={i === 6 ? '/dna' : route(c.slug)}>{c.title}</Link>
            </li>
          ))}
        </ol>
        <div className="row">
          <Action to={route(r.next.slug)}>
            {t('Start practice', 'শুরু করুন', 'अभ्यास शुरू करें')}
          </Action>
          <Action secondary to="/mistakes">
            {t('Review mistakes', 'ভুল দেখুন', 'गलतियाँ देखें')}
          </Action>
        </div>
      </section>
    </article>
  )
}
