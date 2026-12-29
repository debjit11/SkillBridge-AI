import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Flame,
  Dna,
  Lock,
  Target,
  BookCheck,
  ChevronRight,
  Clock3,
  ArrowRight,
} from 'lucide-react'
import {
  Action,
  Title,
  Meter,
  useData,
  useUI,
  tracks,
  Empty,
  Failure,
  Loading,
  route,
  reason,
} from './shared'
import { Paths } from './Home'
import { useGet } from './api'
import type { Concept, Lesson } from './types'

function Score({ c }: { c: Concept }) {
  return (
    <span className={'tag ' + c.status}>
      {c.status === 'locked' ? (
        <Lock size={14} />
      ) : c.score === null ? (
        '—'
      ) : (
        c.score + '%'
      )}
    </span>
  )
}
function LessonList({ items }: { items: Concept[] }) {
  const { t } = useUI()
  return items.length ? (
    <div>
      {items.map((c) => (
        <Link to={route(c.slug)} key={c.slug} className="between line">
          <b>{c.title}</b>
          <Score c={c} />
        </Link>
      ))}
    </div>
  ) : (
    <Empty>
      {t(
        'No weak topics recorded.',
        'দুর্বল বিষয় নেই।',
        'अभी कोई कमज़ोर विषय नहीं।',
      )}
    </Empty>
  )
}
export function DashboardPage() {
  const { t } = useUI(),
    d = useData(),
    p = d.profile,
    next = d.concepts.find((c) => c.slug === d.next)!
  const weak = d.concepts.filter((c) => c.status === 'weak')
  const due = d.concepts
    .filter((c) => c.due)
    .sort((a, b) => a.due!.localeCompare(b.due!))
  const stats = [
    {
      icon: Dna,
      name: t('Overall mastery', 'সামগ্রিক দক্ষতা', 'कुल दक्षता'),
      value: d.average === null ? '—' : d.average + '%',
    },
    {
      icon: Flame,
      name: t('Day streak', 'টানা দিন', 'लगातार दिन'),
      value: d.streak,
    },
    {
      icon: BookCheck,
      name: t('Lessons complete', 'সম্পূর্ণ পাঠ', 'पूरे पाठ'),
      value: d.concepts.filter((c) => c.completed).length,
    },
    {
      icon: Target,
      name: t('Daily goal', 'দৈনিক লক্ষ্য', 'दैनिक लक्ष्य'),
      value: d.count + ' / ' + p.target,
    },
  ]
  return (
    <div className="stack">
      <Title
        eyebrow={tracks[p.course] + ' · ' + p.goal}
        title={t('Welcome, ', 'স্বাগতম, ', 'स्वागत है, ') + p.name}
      >
        <div className="row">
          <Action secondary to={'/course/' + p.course}>
            {t('My roadmap', 'শেখার পথ', 'मेरी योजना')}
          </Action>
          <Action secondary to="/report">
            {t('Learning report', 'শেখার প্রতিবেদন', 'सीखने की रिपोर्ट')}
          </Action>
        </div>
      </Title>
      {d.diagnostic.length > 0 && (
        <Action secondary to="/diagnostic">
          {t('Resume assessment', 'মূল্যায়ন চালিয়ে যান', 'मूल्यांकन जारी रखें')}
        </Action>
      )}
      {p.demo && (
        <details className="card" open>
          <summary>
            {t('Try a sample lesson', 'নমুনা পাঠ শুরু করুন', 'नमूना पाठ आज़माएँ')}
          </summary>
          <p>
            {t(
              'Read the example, submit a quiz answer and check what changed in Skill DNA.',
              'উদাহরণ পড়ুন, কুইজের উত্তর দিন এবং Skill DNA-তে পরিবর্তন দেখুন।',
              'उदाहरण पढ़ें, क्विज़ का उत्तर दें और Skill DNA में बदलाव देखें।',
            )}
          </p>
          <Action to={route(next.slug)}>{next.title}</Action>{' '}
          <Link to="/dna">Skill DNA</Link> ·{' '}
          <Link to="/interview">
            {t('Mock interview', 'মক ইন্টারভিউ', 'मॉक इंटरव्यू')}
          </Link>
        </details>
      )}
      <div className="stats">
        {stats.map(({ icon: Icon, name, value }, i) => (
          <div className="card stack tight" key={name}>
            <Icon />
            <strong className="number">{value}</strong>
            <p>{name}</p>
            {i === 3 && <Meter score={(100 * d.count) / p.target} />}
          </div>
        ))}
      </div>
      <div className="duo wide-left">
        <div className="banner">
          <div className="kicker">{reason(d.reason, t)}</div>
          <h2>{next.title}</h2>
          <p>
            {next.course === 'english' ? 'English' : tracks[next.course]} ·{' '}
            {t('Level', 'স্তর', 'स्तर')} {next.level}
          </p>
          <Action to={route(d.next)}>
            {t('Continue learning', 'শেখা চালান', 'सीखना जारी रखें')}
          </Action>
        </div>
        <Link className="card stack" to="/dna">
          <div className="between">
            <h2>AI Skill DNA</h2>
            <ArrowRight />
          </div>
          <div className="cells">
            {d.concepts.map((c) => (
              <span
                key={c.slug}
                className={c.status}
                title={c.title + ' · ' + (c.score ?? '—')}
              />
            ))}
          </div>
          <p>
            {d.concepts.filter((c) => c.attempts).length} / {d.concepts.length}{' '}
            {t('concepts assessed', 'বিষয় মূল্যায়িত', 'विषयों का मूल्यांकन')}
          </p>
        </Link>
      </div>
      <Paths />
      <div className="duo">
        <section className="card stack">
          <h3>{t('Weak topics', 'দুর্বল বিষয়', 'कमज़ोर विषय')}</h3>
          <LessonList items={weak.slice(0, 4)} />
        </section>
        <section className="card stack">
          <div className="between">
            <h3>{t('Revision schedule', 'পুনরাবৃত্তি', 'पुनरावृत्ति')}</h3>
            <Link to="/revision">
              <ChevronRight aria-label="Revision" />
            </Link>
          </div>
          {due.length ? (
            <div>
              {due.slice(0, 4).map((c) => (
                <Link key={c.slug} to={route(c.slug)} className="between line">
                  {c.title}
                  <small>{c.due}</small>
                </Link>
              ))}
            </div>
          ) : (
            <Empty>
              {t('Nothing scheduled', 'কিছু নির্ধারিত নেই', 'कुछ तय नहीं')}
            </Empty>
          )}
        </section>
      </div>
      <HistoryPage short />
    </div>
  )
}
export function HistoryPage({ short = false }: { short?: boolean }) {
  const d = useData(),
    { t } = useUI()
  return (
    <div className="stack">
      {!short && (
        <Title
          eyebrow="SkillBridge AI"
          title={t('Session history', 'সেশনের ইতিহাস', 'सत्र का इतिहास')}
        />
      )}
      <div className="duo">
        <section className="stack card">
          <h3>{t('Recent answers', 'সাম্প্রতিক উত্তর', 'हाल के जवाब')}</h3>
          <div>
            {d.history.slice(0, short ? 4 : undefined).map((a) => (
              <Link className="between line" key={a.id} to={route(a.slug)}>
                <div>
                  <strong>
                    {d.concepts.find((c) => c.slug === a.slug)?.title}
                  </strong>
                  <small>
                    {a.kind} · {a.date.slice(0, 16).replace('T', ' ')} IST
                  </small>
                </div>
                <b>{a.score}%</b>
              </Link>
            ))}
          </div>
          {!d.history.length && (
            <Empty>
              {t('No answers yet', 'এখনও উত্তর নেই', 'कोई उत्तर नहीं')}
            </Empty>
          )}
        </section>
        <section className="stack card">
          <h3>{t('Interviews', 'ইন্টারভিউ', 'इंटरव्यू')}</h3>
          <div>
            {d.interviews.slice(0, short ? 4 : undefined).map((i) => (
              <Link
                key={i.id}
                className="between line"
                to={'/interview/' + i.id + (i.score === null ? '' : '/results')}
              >
                <div>
                  <strong>{i.role}</strong>
                  <small>
                    {i.date.slice(0, 10)} · {i.kind}
                  </small>
                </div>
                <b>
                  {i.score === null
                    ? t('Resume', 'চালিয়ে যান', 'जारी रखें')
                    : i.score + '%'}
                </b>
              </Link>
            ))}
          </div>
          {!d.interviews.length && (
            <Action secondary to="/interview">
              {t('Set up interview', 'ইন্টারভিউ শুরু করুন', 'इंटरव्यू चुनें')}
            </Action>
          )}
        </section>
      </div>
      {short && (
        <Link className="text" to="/analytics">
          {t('See analytics', 'বিশ্লেষণ দেখুন', 'विश्लेषण देखें')} →
        </Link>
      )}
    </div>
  )
}
export function DNA() {
  const { t } = useUI(),
    d = useData()
  const [selected, select] = useState(d.next)
  const c = d.concepts.find((v) => v.slug === selected)!,
    events = d.history.filter((a) => a.slug === c.slug)
  const states = {
    mastered: t('Mastered', 'দক্ষ', 'दक्ष'),
    developing: t('Developing', 'উন্নতি হচ্ছে', 'विकासशील'),
    weak: t('Weak', 'দুর্বল', 'कमज़ोर'),
    unassessed: t('Unassessed', 'মূল্যায়ন বাকি', 'मूल्यांकन बाकी'),
    locked: t('Locked', 'লক করা', 'लॉक'),
  }
  return (
    <div className="stack">
      <Title
        eyebrow={t('Your knowledge map', 'দক্ষতার মানচিত্র', 'आपका कौशल मानचित्र')}
        title="AI Skill DNA"
      >
        <Action to={route(d.next)}>{reason(d.reason, t)}</Action>
        <Action secondary to="/report">
          {t('Learning report', 'শেখার প্রতিবেদন', 'सीखने की रिपोर्ट')}
        </Action>
      </Title>
      <div className="row">
        {Object.entries(states).map(([k, v]) => (
          <span key={k} className={'tag ' + k}>
            {v}
          </span>
        ))}
      </div>
      <div className="duo dna">
        <div className="stack">
          <div className="row">
            {Object.entries({ ...tracks, english: 'English' }).map(([k, v]) => (
              <button
                key={k}
                className={'tab ' + (c.course === k ? 'selected' : '')}
                onClick={() =>
                  select(d.concepts.find((x) => x.course === k)!.slug)
                }
              >
                {v}
              </button>
            ))}
          </div>
          <div className="map">
            {d.concepts
              .filter((x) => x.course === c.course)
              .map((x, i) => (
                <button
                  key={x.slug}
                  aria-pressed={selected === x.slug}
                  className={'node ' + x.status}
                  onClick={() => select(x.slug)}
                >
                  <span className="index">{i + 1}</span>
                  <b>{x.title}</b>
                  {x.slug === d.next && <small>Next · {x.level}</small>}
                  <Score c={x} />
                </button>
              ))}
          </div>
        </div>
        <div className="stack sticky">
          <section className="stack card">
            <div className="between">
              <span className={'tag ' + c.status}>{states[c.status]}</span>
              <Score c={c} />
            </div>
            <h2>{c.title}</h2>
            <Meter score={c.score} />
            {events.length > 0 && (
              <div className="note stack tight">
                <b>Last practice · {events[0].date.slice(0, 10)}</b>
                <span>
                  Recent results ·{' '}
                  {events
                    .slice(0, 5)
                    .map((e) => e.score + '%')
                    .join(' ← ')}
                </span>
                {events.length > 1 && (
                  <span>
                    Mastery · {events[events.length - 1].after}% →{' '}
                    {events[0].after}%
                  </span>
                )}
                <span>
                  Level {c.level} ·{' '}
                  {c.misses >= 2
                    ? 'Rebuild the basics with a hint'
                    : c.misses
                      ? 'Try another example before changing level'
                      : 'Build consistency with another independent answer'}
                </span>
                {d.mistakes
                  .filter((m) => m.slug === c.slug)
                  .slice(0, 2)
                  .map((m, i) => (
                    <details key={i}>
                      <summary>
                        {m.resolved ? 'Reviewed' : 'Practice gap'} · {m.kind}
                      </summary>
                      {m.feedback}
                    </details>
                  ))}
              </div>
            )}
            <p>
              {t('Answers', 'উত্তর', 'उत्तर')} · {c.attempts} ·{' '}
              {t('Confidence', 'নির্ভরতা', 'भरोसा')} ·{' '}
              {c.attempts >= 5
                ? t('High', 'উচ্চ', 'अधिक')
                : c.attempts >= 3
                  ? t('Medium', 'মাঝারি', 'मध्यम')
                  : t('Low', 'কম', 'कम')}
            </p>
            {c.requires.length > 0 && (
              <div>
                <b>{t('Prerequisites', 'পূর্বশর্ত', 'पूर्वापेक्षाएँ')}</b>
                {c.requires.map((k) => (
                  <button
                    key={k}
                    onClick={() => select(k)}
                    className="text block"
                  >
                    ↳ {d.concepts.find((x) => x.slug === k)?.title}{' '}
                    {(d.concepts.find((x) => x.slug === k)?.score ?? 0) < 45
                      ? '· review first'
                      : '✓'}
                  </button>
                ))}
              </div>
            )}
            {c.due && (
              <span className="row">
                <Clock3 size={16} />
                {c.due}
              </span>
            )}
            {c.status !== 'locked' && (
              <Action to={route(c.slug)}>
                {t('Study this concept', 'বিষয়টি শিখুন', 'यह विषय पढ़ें')}
              </Action>
            )}
            {events.length > 0 && (
              <div>
                <h3>
                  {t('Mastery history', 'দক্ষতার ইতিহাস', 'दक्षता का इतिहास')}
                </h3>
                {events.slice(0, 6).map((a) => (
                  <div className="between line" key={a.id}>
                    <small>
                      {a.kind} · {a.date.slice(0, 10)}
                    </small>
                    <b>
                      {a.before ?? '—'} → {a.after}%
                    </b>
                  </div>
                ))}
              </div>
            )}
            {d.mistakes
              .filter((m) => m.slug === c.slug && !m.resolved)
              .slice(0, 2)
              .map((m, i) => (
                <div key={i} className="note">
                  {m.feedback}
                </div>
              ))}
          </section>
        </div>
      </div>
    </div>
  )
}
function RevisionResources() {
  const d = useData()
  const [audio, setAudio] = useState(''),
    [error, setError] = useState('')
  useEffect(
    () => () => {
      if (audio) URL.revokeObjectURL(audio)
    },
    [audio],
  )
  const weak = d.concepts
    .filter((c) => c.status === 'weak')
    .map((c) => c.title)
    .slice(0, 5)
  const due = d.concepts
    .filter((c) => c.due && c.due <= d.today)
    .map((c) => c.title)
    .slice(0, 5)
  const brief = [
    'Create a five-day study plan with one exercise and one review each day.',
    'Learning language: ' + d.profile.language,
    'Course: ' + d.profile.course,
    'Recent practice scores: ' +
      (d.history
        .slice(0, 3)
        .map((e) => e.score + '%')
        .join(', ') || 'No attempts yet'),
    'Weak topics: ' + (weak.join(', ') || 'None identified'),
    'Due for review: ' + (due.join(', ') || 'None today'),
    'Next concept: ' + d.next,
    'Include one interview rehearsal toward the end of the week.',
  ].join('\n')
  return (
    <details className="card stack">
      <summary>Study plan and revision audio</summary>
      <label>
        Study brief for Cowork
        <textarea
          readOnly
          value={brief}
          rows={7}
          onFocus={(e) => e.target.select()}
        />
      </label>
      <small>
        Select and copy the brief into your own Cowork chat. Review the learning
        information before sharing.
      </small>
      <label>
        Listen to a Content Studio WAV export
        <input
          type="file"
          accept=".wav,audio/wav"
          onChange={async (e) => {
            const file = e.target.files?.[0]
            setError('')
            setAudio('')
            if (!file) return
            if (file.size > 25_000_000) {
              setError('Choose a WAV under 25 MB.')
              return
            }
            const header = await file.slice(0, 12).text()
            if (!header.startsWith('RIFF') || header.slice(8, 12) !== 'WAVE') {
              setError('Choose a WAV audio export.')
              return
            }
            setAudio(URL.createObjectURL(file))
          }}
        />
      </label>
      <small>
        Choose an authorized educational recording. Playback stays in this
        browser.
      </small>
      {audio && (
        <audio
          controls
          src={audio}
          onError={() => setError('The browser could not play this audio.')}
        />
      )}
      {error && <p role="alert">{error}</p>}
    </details>
  )
}
export function Revision() {
  const { t } = useUI(),
    d = useData()
  const due = d.concepts
    .filter((c) => c.due)
    .sort((a, b) => a.due!.localeCompare(b.due!))
  const today = due.filter((c) => c.due! <= d.today)
  return (
    <div className="stack">
      <Title
        eyebrow={d.today + ' · IST'}
        title={t('Revision center', 'পুনরাবৃত্তি', 'पुनरावृत्ति')}
      />
      <RevisionResources />
      <div className="duo">
        <div className="card stack">
          <h2>{t('Due today', 'আজকের কাজ', 'आज के कार्य')}</h2>
          {today.length ? (
            <LessonList items={today} />
          ) : (
            <Empty>
              {t('All caught up.', 'আজকের কাজ শেষ।', 'आज के कार्य पूरे हैं।')}
            </Empty>
          )}
        </div>
        <div className="card stack">
          <h2>{t('Weak topics', 'দুর্বল বিষয়', 'कमज़ोर विषय')}</h2>
          <LessonList items={due.filter((c) => c.status === 'weak')} />
        </div>
      </div>
      <h2>{t('Personal flashcards', 'নিজস্ব ফ্ল্যাশকার্ড', 'आपके फ़्लैशकार्ड')}</h2>
      <div className="duo">
        {due.map((c) => (
          <div className="card stack" key={c.slug}>
            <div className="between">
              <strong>{c.title}</strong>
              <small>{c.due}</small>
            </div>
            {c.slug !== 'communication' && <Flash c={c} />}
            <Link className="text" to={route(c.slug)}>
              {t('Review', 'ঝালিয়ে নিন', 'दोहराएँ')} →
            </Link>
          </div>
        ))}
      </div>
    </div>
  )
}
function Flash({ c }: { c: Concept }) {
  const { lang, t } = useUI(),
    [open, set] = useState(false)
  const { data, error, refetch } = useGet<Lesson>(
    'lessons/' + c.slug + '?language=' + lang + '&level=' + c.level,
    open,
  )
  return (
    <>
      <button className="option" aria-pressed={open} onClick={() => set(!open)}>
        {t(
          'Recall an example. Flip to check.',
          'উদাহরণ মনে করে কার্ড উল্টান।',
          'उदाहरण याद करें और पलटें।',
        )}
      </button>
      {open &&
        (error ? (
          <Failure error={error} retry={refetch} />
        ) : data ? (
          <>
            <p>{data.explanation}</p>
            <pre>{data.example}</pre>
          </>
        ) : (
          <Loading />
        ))}
    </>
  )
}
export function Mistakes() {
  const { t } = useUI(),
    d = useData()
  return (
    <div className="stack">
      <Title
        title={t('Mistake notebook', 'ভুলের খাতা', 'गलतियों की कॉपी')}
        eyebrow={t('Learn from your mistakes', 'ভুল থেকে শিখুন', 'गलतियों से सीखें')}
      />
      {!d.mistakes.length && (
        <Empty>
          {t(
            'Missed questions will appear here.',
            'ভুল হলে এখানে দেখাবে।',
            'गलत जवाब यहाँ दिखेंगे।',
          )}
        </Empty>
      )}
      {d.mistakes.map((m, i) => (
        <div className="stack card" key={i}>
          <div className="between">
            <strong>{d.concepts.find((c) => c.slug === m.slug)?.title}</strong>
            <span className={'tag ' + (m.resolved ? 'mastered' : 'weak')}>
              {m.resolved ? t('Improved', 'উন্নত', 'सुधार') : m.kind} ·{' '}
              {m.date.slice(0, 10)}
            </span>
          </div>
          <h3 className="multiline">{m.prompt}</h3>
          <p>{m.feedback}</p>
          <Action secondary to={route(m.slug)}>
            {t('Revisit lesson', 'আবার শিখুন', 'पाठ दोहराएँ')}
          </Action>
        </div>
      ))}
    </div>
  )
}
