import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import {
  ArrowRight,
  Lightbulb,
  Lock,
  CheckCircle,
  BookOpen,
  Sparkles,
} from 'lucide-react'
import { api, client, refresh, useGet, uid } from './api'
import {
  useData,
  useUI,
  Title,
  Meter,
  tracks,
  Action,
  useAction,
  Failure,
  Loading,
  route,
  reason,
} from './shared'
import { useQuery } from '@tanstack/react-query'
import { DocumentStudy } from './Documents'
import { VoiceInput, Listen, translateEnglish } from './Voice'
import type { Concept, Task, Result, Lesson } from './types'

export function Academy() {
  const { track } = useParams(),
    d = useData(),
    { t } = useUI()
  const group = d.concepts.filter((c) => c.course === track)
  if (!track)
    return (
      <div className="stack">
        <Title
          eyebrow="SkillBridge AI"
          title={t(
            'Technical skills academy',
            'প্রযুক্তি একাডেমি',
            'तकनीकी कौशल अकादमी',
          )}
        />
        <div className="trio">
          {Object.entries(tracks).map(([k, v]) => {
            const concepts = d.concepts.filter((x) => x.course === k),
              done = concepts.filter((c) => c.completed).length
            return (
              <Link key={k} to={'/course/' + k} className="card stack">
                <span className="token">
                  <BookOpen />
                </span>
                <h2>{v}</h2>
                <Meter score={(100 * done) / concepts.length} />
                <p>
                  {done} / {concepts.length}{' '}
                  {t('lessons complete', 'পাঠ সম্পূর্ণ', 'पाठ पूरे')}
                </p>
                <span className="text">
                  {t('View roadmap', 'শেখার পথ', 'पाठ योजना')} →
                </span>
              </Link>
            )
          })}
        </div>
      </div>
    )
  if (!group.length || track === 'english') return <Navigate to="/academy" />
  return (
    <div className="stack">
      <Title
        eyebrow={t('Your roadmap', 'শেখার পথ', 'पाठ योजना')}
        title={tracks[track as keyof typeof tracks]}
      >
        <Link to="/academy" className="text">
          {t('All courses', 'সব কোর্স', 'सभी कोर्स')}
        </Link>
      </Title>
      {group.map((c, i) => {
        const blocked = c.status === 'locked'
        const need = c.requires
          .map((k) => d.concepts.find((v) => v.slug === k)?.title)
          .join(', ')
        return (
          <div key={c.slug} className="card between">
            <div className="row">
              <span className="token">
                {blocked ? <Lock /> : c.completed ? <CheckCircle /> : i + 1}
              </span>
              <div>
                <h3>{c.title}</h3>
                <p>
                  {blocked
                    ? t('First complete ', 'আগে করুন ', 'पहले पूरा करें ') + need
                    : c.score === null
                      ? t('Ready to start', 'শুরু করুন', 'तैयार')
                      : c.score +
                        '% · ' +
                        c.attempts +
                        t(' attempts', 'টি চেষ্টা', ' प्रयास')}
                </p>
              </div>
            </div>
            {!blocked && (
              <Action secondary={d.next !== c.slug} to={route(c.slug)}>
                {t('Open lesson', 'পাঠ খুলুন', 'पाठ खोलें')}
              </Action>
            )}
          </div>
        )
      })}
    </div>
  )
}
export function Diagnostic() {
  const d = useData(),
    { t, lang } = useUI()
  const slug = d.diagnostic[0]
  const { data, error, refetch } = useGet<Lesson>(
    'lessons/' + slug + '?language=' + lang,
    !!slug,
  )
  const next = new URLSearchParams(location.search).get('next')
  if (!slug)
    return (
      <div className="narrow stack">
        <Title
          eyebrow="SkillBridge AI"
          title={t(
            'Your roadmap is ready',
            'আপনার শেখার পথ তৈরি',
            'आपकी योजना तैयार है',
          )}
        />
        <div className="card stack">
          {d.concepts
            .filter((c) => c.course === d.profile.course && c.attempts)
            .map((c) => (
              <div key={c.slug} className="between">
                <strong>{c.title}</strong>
                <span>{c.score}%</span>
              </div>
            ))}
          <p>{reason(d.reason, t)}</p>
          <h2>{d.concepts.find((c) => c.slug === d.next)?.title}</h2>
          <div className="row">
            <Action
              to={
                next && ['/academy', '/interview', '/english'].includes(next)
                  ? next
                  : '/dashboard'
              }
            >
              {t('Continue', 'এগিয়ে যান', 'आगे बढ़ें')}
            </Action>
            <Action secondary to={'/course/' + d.profile.course}>
              {t('View roadmap', 'শেখার পথ', 'योजना देखें')}
            </Action>
          </div>
        </div>
      </div>
    )
  if (error) return <Failure error={error} retry={refetch} />
  return (
    <div className="narrow stack">
      <Title
        eyebrow={t(
          'Step 2 of 2 · Initial assessment',
          'ধাপ ২/২ · মূল্যায়ন',
          'चरण २/२ · मूल्यांकन',
        )}
        title={t(
          'Find your starting point',
          'কোথা থেকে শুরু করবেন',
          'कहाँ से शुरू करें',
        )}
      >
        <Action secondary to="/dashboard">
          {t('Explore features', 'ফিচার দেখুন', 'सुविधाएँ देखें')}
        </Action>
      </Title>
      <Meter score={((3 - d.diagnostic.length) * 100) / 3} />
      <p>
        {4 - d.diagnostic.length} / 3 · {tracks[d.profile.course]}
      </p>
      {data ? (
        <Exercise
          key={slug + lang}
          slug={slug}
          part="diagnostic"
          task={data.quiz}
          level={1}
        />
      ) : (
        <Loading />
      )}
    </div>
  )
}
export function Practice() {
  const d = useData(),
    { t } = useUI()
  const [key, setKey] = useState(
    d.next === 'communication' ? 'variables' : d.next,
  )
  const concept = d.concepts.find((c) => c.slug === key)!
  return (
    <div className="stack">
      <Title
        eyebrow="SkillBridge AI"
        title={t('Practice arena', 'অনুশীলন', 'अभ्यास')}
      />
      <label>
        {t('Choose a challenge', 'অনুশীলন বেছে নিন', 'अभ्यास चुनें')}
        <select value={key} onChange={(e) => setKey(e.target.value)}>
          {d.concepts
            .filter((c) => c.course !== 'english')
            .map((c) => (
              <option key={c.slug} value={c.slug}>
                {tracks[c.course as keyof typeof tracks]} · {c.title}
              </option>
            ))}
        </select>
      </label>
      <LessonBody key={key} c={concept} practice />
    </div>
  )
}
export function LessonPage() {
  const { slug } = useParams(),
    d = useData()
  const c = d.concepts.find((c) => c.slug === slug)
  return c && c.course !== 'english' ? (
    <LessonBody c={c} key={slug} />
  ) : (
    <Navigate to="/academy" />
  )
}
function LessonBody({
  c,
  practice = false,
}: {
  c: Concept
  practice?: boolean
}) {
  const { lang, t } = useUI(),
    d = useData()
  const [level, setLevel] = useState(c.level),
    [attempt, setAttempt] = useState(0)
  const missed = d.mistakes.find((m) => m.slug === c.slug && !m.resolved)
  const { data, error, refetch } = useGet<Lesson>(
    'lessons/' + c.slug + '?language=' + lang + '&level=' + level,
  )
  if (error) return <Failure error={error} retry={refetch} />
  if (!data) return <Loading />
  return (
    <div className="stack">
      <Title title={c.title} eyebrow={tracks[c.course as keyof typeof tracks]}>
        <select
          className="short"
          aria-label="Difficulty"
          value={level}
          onChange={(e) => setLevel(+e.target.value)}
        >
          {[
            t('Foundation', 'ভিত্তি', 'आधार'),
            t('Standard', 'সাধারণ', 'सामान्य'),
            t('Advanced', 'উন্নত', 'उन्नत'),
          ].map((name, i) => (
            <option value={i + 1} key={name}>
              {name} {c.level === i + 1 ? '★' : ''}
            </option>
          ))}
        </select>
      </Title>
      {missed && (
        <div className="note stack tight">
          <strong>
            {t(
              'Your focus for this lesson',
              'এই পাঠে আপনার লক্ষ্য',
              'इस पाठ में आपका लक्ष्य',
            )}
          </strong>
          <p>{missed.feedback}</p>
          <Recovery
            key={missed.date + lang + missed.prompt}
            concept={c}
            lesson={data}
            original={missed.prompt}
          />
          <details>
            <summary>
              {t(
                'Review the original question',
                'আগের প্রশ্ন দেখুন',
                'पिछला प्रश्न देखें',
              )}
            </summary>
            <p className="multiline">{missed.prompt}</p>
          </details>
        </div>
      )}
      <div className="duo wide-left">
        <div className="stack">
          <article className="card stack">
            <div className="between">
              <span className="kicker">
                {practice
                  ? t('Reference', 'উদাহরণ', 'उदाहरण')
                  : t('Learning objective', 'শেখার লক্ষ্য', 'सीखने का लक्ष्य')}
              </span>
            </div>
            <LessonText data={data} />
            <pre>{data.example}</pre>
          </article>
          <DocumentStudy key={lang + c.slug} slug={c.slug} />
          <Tutor key={lang + c.slug} concept={c} lesson={data} />
        </div>
        <div className="stack" key={lang + level + ':' + attempt}>
          <h3 id="scored-practice">Scored practice · Skill DNA</h3>
          <Exercise
            slug={c.slug}
            part="practice"
            task={data.practice}
            level={level}
          />
          <Exercise slug={c.slug} part="quiz" task={data.quiz} level={level} />
          <div className="between">
            <button
              className="text"
              onClick={() => {
                setAttempt((a) => a + 1)
                setLevel(c.level)
              }}
            >
              {t(
                'Try recommended level',
                'প্রস্তাবিত স্তরে চর্চা',
                'सुझाया स्तर आज़माएँ',
              )}{' '}
              · {c.level}
            </button>
            <Link
              to={d.next === c.slug ? '/course/' + c.course : route(d.next)}
              className="text"
            >
              {t('Next step', 'পরবর্তী ধাপ', 'अगला कदम')} →
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
function Recovery({
  concept,
  lesson,
  original,
}: {
  concept: Concept
  lesson: Lesson
  original: string
}) {
  const { lang } = useUI()
  const [started, start] = useState(false)
  const [level, change] = useState(concept.level)
  const { data, error } = useGet<Lesson>(
    'lessons/' + concept.slug + '?language=' + lang + '&level=' + level,
    started,
  )
  const clean = (value: string) =>
    value.trim().toLowerCase().replace(/\s+/g, ' ')
  const part =
    data &&
    (['practice', 'quiz'] as const).find(
      (k) => clean(data[k].prompt) !== clean(original),
    )
  return (
    <div className="stack recovery">
      <strong>Mistake to mastery · {concept.title}</strong>
      <p>{lesson.analogy}</p>
      <pre>{lesson.example}</pre>
      {concept.misses >= 2 && <p>{lesson.practice.hint}</p>}
      {!started ? (
        <button className="btn outline" onClick={() => start(true)}>
          Try a different question
        </button>
      ) : error ? (
        <p role="alert">Could not load practice.</p>
      ) : !data ? (
        <Loading />
      ) : part ? (
        <Exercise
          slug={concept.slug}
          level={level}
          task={data[part]}
          part={part}
          recovery
        />
      ) : (
        <button onClick={() => change((level % 3) + 1)}>
          Find a different level
        </button>
      )}
    </div>
  )
}

function LessonText({ data }: { data: Lesson }) {
  const { lang, health } = useUI()
  const regional = !['en', 'bn', 'hi'].includes(lang)
  const original = [data.objective, data.explanation, data.analogy].join(' ')
  const source = original.length <= 1000 ? original : data.explanation
  const translation = useQuery({
    queryKey: ['lessonTranslation', lang, source],
    queryFn: () => translateEnglish(source, lang),
    enabled: regional && health.live && health.used < health.limit,
    staleTime: Infinity,
    retry: false,
    retryOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })
  const local = (
    <>
      <h2>{data.objective}</h2>
      <p>{data.explanation}</p>
      <div className="note">
        <Lightbulb size={20} />
        {data.analogy}
      </div>
    </>
  )
  if (!regional)
    return (
      <>
        <Listen text={original} />
        {local}
      </>
    )
  if (translation.data)
    return (
      <>
        <p className="multiline">{translation.data}</p>
        <Listen text={translation.data} />
        <details>
          <summary>English original</summary>
          {local}
        </details>
      </>
    )
  return (
    <>
      <small role="status">
        {translation.isFetching
          ? 'Translating lesson…'
          : translation.error?.message ||
            'Translation needs live Sarvam and available requests. Showing English.'}
      </small>
      {translation.isError &&
        !translation.isFetching &&
        health.used < health.limit && (
          <button
            className="btn outline"
            onClick={() => void translation.refetch()}
          >
            Retry translation
          </button>
        )}
      {local}
    </>
  )
}

function Translate({ text }: { text: string }) {
  const { health, lang } = useUI()
  const { run, busy } = useAction()
  const [translated, setTranslated] = useState('')
  if (!health.live || ['en', 'bn', 'hi'].includes(lang) || text.length > 1000)
    return null
  if (translated)
    return (
      <div className="note">
        <p>{translated}</p>
        <Listen text={translated} />
      </div>
    )
  return (
    <button
      className="btn small outline"
      disabled={busy || health.used >= health.limit}
      onClick={() =>
        run(async () => {
          setTranslated(await translateEnglish(text, lang))
        })
      }
    >
      {busy ? 'Translating…' : 'Translate from English · Mayura'}
    </button>
  )
}

function Review({ slug, task }: { slug: string; task: string }) {
  const { lang, health } = useUI()
  const { run, busy } = useAction()
  const [answer, setAnswer] = useState('')
  const [focus, setFocus] = useState('')
  const [feedback, setFeedback] = useState<{
    explanation: string
    example: string
    next_step: string
  }>()
  return (
    <div className="stack tight ai-practice">
      <b>AI practice</b>
      <p>{task}</p>
      <VoiceInput
        value={answer}
        change={(v) => {
          setAnswer(v)
          setFeedback(undefined)
          setFocus('')
        }}
      />
      <button
        className="btn"
        disabled={busy || !answer.trim() || health.used >= health.limit}
        onClick={() =>
          run(async () => {
            setFeedback(
              await api<NonNullable<typeof feedback>>('lessons/review', {
                slug,
                task,
                answer,
                language: lang,
              }).finally(() =>
                client.invalidateQueries({ queryKey: ['health'] }),
              ),
            )
          })
        }
      >
        {busy ? 'Reviewing…' : 'Send answer to Sarvam for feedback'}
      </button>
      {feedback && (
        <div role="status">
          <p>{feedback.explanation}</p>
          <Listen text={feedback.explanation} />
          {focus ? (
            <p>{focus}</p>
          ) : (
            <button
              className="btn small outline"
              disabled={busy || health.used >= health.limit}
              onClick={() =>
                run(async () => {
                  try {
                    const result = await api<{ suggestion: string }>(
                      'lessons/focus',
                      { slug, task, answer, language: lang },
                    )
                    setFocus('Prism suggestion · ' + result.suggestion)
                  } catch {
                    setFocus(
                      'Local practice · Explain the worked example in your own words.',
                    )
                  } finally {
                    void client.invalidateQueries({ queryKey: ['health'] })
                  }
                })
              }
            >
              Suggest a practice focus · Prism
            </button>
          )}
          <pre>{feedback.example}</pre>
          <p>{feedback.next_step}</p>
        </div>
      )}
      <small>
        Complete the <a href="#scored-practice">scored exercise</a> in this
        lesson to update Skill DNA and your next recommendation.
      </small>
    </div>
  )
}

function Alternative({ slug, previous }: { slug: string; previous: string }) {
  const { lang, health } = useUI()
  const { busy, run } = useAction()
  const [text, show] = useState('')
  return (
    <div className="stack tight">
      <button
        className="btn outline"
        disabled={busy || !!text || health.used >= health.limit}
        onClick={() =>
          run(async () => {
            const result = await api<{ text: string }>('lessons/alternative', {
              slug,
              language: lang,
              query: previous.slice(0, 400),
            }).finally(() => client.invalidateQueries({ queryKey: ['health'] }))
            show(result.text)
          })
        }
      >
        {busy
          ? 'Preparing another example…'
          : 'Explain differently · GLM Flash'}
      </button>
      {text && (
        <div role="status">
          <p>{text}</p>
          <Listen text={text} />
        </div>
      )}
    </div>
  )
}

function Tutor({ concept, lesson }: { concept: Concept; lesson: Lesson }) {
  const { health, t, lang } = useUI(),
    { run, busy } = useAction()
  const exhausted = health.used >= health.limit
  const [problem, setProblem] = useState('')
  const [history, remember] = useState<
    { question: string; explanation: string }[]
  >([])
  const [q, set] = useState(''),
    [reply, receive] = useState<{
      explanation: string
      example: string
      next_step: string
    }>()
  if (!health.live)
    return (
      <div className="help">
        {t(
          'Local lesson · Enable Sarvam to listen or ask a tutor.',
          'স্থানীয় পাঠ · শুনতে বা প্রশ্ন করতে Sarvam সক্রিয় করুন।',
          'स्थानीय पाठ · सुनने या सवाल पूछने के लिए Sarvam चालू करें।',
        )}
      </div>
    )
  return (
    <div className="card stack">
      <h3>
        <Sparkles size={18} /> Sarvam AI
      </h3>
      {exhausted ? (
        <p role="status">
          {t(
            'Daily Sarvam limit reached. New AI answers are available after midnight IST. Refresh then to continue.',
            'আজকের Sarvam সীমা শেষ। ভারতীয় সময় রাত ১২টার পর পৃষ্ঠা রিফ্রেশ করুন।',
            'आज की Sarvam सीमा पूरी हुई। भारतीय समय रात 12 बजे के बाद पेज रीफ़्रेश करें।',
          )}
        </p>
      ) : (
        <p>
          {t(
            'Your question, goal and topic score go to Sarvam.',
            'প্রশ্ন, লক্ষ্য ও স্কোর Sarvam-এ যাবে।',
            'प्रश्न, लक्ष्य और अंक Sarvam को मिलेंगे।',
          )}
        </p>
      )}
      {!exhausted && (
        <VoiceInput
          value={q}
          change={(v) => set(v.slice(0, 400))}
          placeholder={t(
            'Ask a question or request a new example',
            'প্রশ্ন করুন',
            'सवाल पूछें',
          )}
        />
      )}
      {reply && !exhausted && (
        <div className="row">
          {[
            'Explain more simply',
            'Give a real-world example',
            'Quiz me',
            'Explain my last mistake',
          ].map((label) => (
            <button
              className="btn outline small"
              key={label}
              onClick={() => set(label)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      {exhausted && q && <p className="multiline">{q}</p>}
      {!exhausted && (
        <button
          className="btn"
          disabled={busy}
          onClick={() =>
            run(async () => {
              setProblem('')
              receive(undefined)
              try {
                const response = await api<NonNullable<typeof reply>>(
                  'lessons/generate',
                  {
                    slug: concept.slug,
                    language: lang,
                    query: q,
                    context: history,
                  },
                )
                receive(response)
                remember((turns) =>
                  [
                    ...turns,
                    {
                      question: q,
                      explanation: response.explanation.slice(0, 600),
                    },
                  ].slice(-3),
                )
              } catch (error) {
                setProblem(
                  error instanceof Error
                    ? error.message
                    : 'Sarvam is unavailable.',
                )
              } finally {
                await client.invalidateQueries({ queryKey: ['health'] })
              }
            })
          }
        >
          {busy
            ? t('Generating…', 'তৈরি হচ্ছে…', 'जवाब बन रहा है…')
            : t('Generate explanation', 'ব্যাখ্যা চাই', 'समझाएँ')}
        </button>
      )}
      {problem && <p role="alert">{problem}</p>}
      {!reply && (exhausted || problem) && (
        <div className="note stack tight">
          <b>
            {t('Local study guide', 'স্থানীয় পাঠ সহায়িকা', 'स्थानीय अध्ययन गाइड')}{' '}
            · {concept.title}
          </b>
          {concept.course === 'python' && (
            <p>
              {t(
                'Python is a programming language. The Python interpreter reads your instructions and runs them.',
                'Python একটি প্রোগ্রামিং ভাষা। Python ইন্টারপ্রেটার আপনার নির্দেশ পড়ে চালায়।',
                'Python एक प्रोग्रामिंग भाषा है। Python इंटरप्रेटर आपके निर्देश पढ़कर उन्हें चलाता है।',
              )}
            </p>
          )}
          {concept.slug === 'loops' ? (
            <>
              <pre>{'for number in range(3):\n    print(number)'}</pre>
              <p>
                {t(
                  'The loop runs three times, printing 0, 1 and 2 on separate lines. The stop value 3 is excluded. What changes if you use range(5)?',
                  'লুপটি তিনবার চলে। আলাদা লাইনে 0, 1 ও 2 দেখা যায়। শেষ মান 3 বাদ যায়। range(5) দিলে কী বদলাবে?',
                  'लूप तीन बार चलता है और अलग-अलग पंक्तियों में 0, 1 और 2 दिखाता है। अंतिम मान 3 शामिल नहीं होता। range(5) करने पर क्या बदलेगा?',
                )}
              </p>
            </>
          ) : (
            <>
              <p>{lesson.practice.hint}</p>
              <pre>{lesson.example}</pre>
              <p className="multiline">{lesson.practice.prompt}</p>
            </>
          )}
        </div>
      )}
      {reply && (
        <div className="note stack" role="status">
          <b>{t('Sarvam answer', 'Sarvam-এর উত্তর', 'Sarvam का जवाब')}</b>
          <p className="multiline">{reply.explanation}</p>
          <pre>{reply.example}</pre>
          <Listen text={reply.explanation} />
          <Alternative
            key={reply.explanation}
            slug={concept.slug}
            previous={reply.explanation}
          />
          <Review slug={concept.slug} task={reply.next_step} />
        </div>
      )}
    </div>
  )
}
export function Exercise({
  slug,
  part,
  task,
  level,
  recovery = false,
}: {
  recovery?: boolean
  slug: string
  part: string
  task: Task
  level: number
}) {
  const { lang, t, notify } = useUI(),
    { run, busy } = useAction()
  const [answer, set] = useState(task.starter),
    [hint, toggle] = useState(false),
    [result, show] = useState<Result>()
  const diag = part === 'diagnostic'
  function submit(value: string) {
    run(async () => {
      const r = await api<Result>('assessments', {
        request_id: uid(),
        slug,
        part,
        level,
        answer: value,
        hint,
        language: lang,
      })
      if (!diag) {
        show(r)
        if (r.score >= 70 && recovery)
          notify(r.feedback + ' · Skill DNA ' + r.mastery + '%')
      }
      await refresh()
    })
  }
  return (
    <article className="card stack">
      <div className="between">
        <span className="kicker">
          {part === 'practice'
            ? t('Practical exercise', 'অনুশীলন', 'अभ्यास')
            : t('Knowledge check', 'জ্ঞান যাচাই', 'ज्ञान की जाँच')}
        </span>
        <Listen
          text={task.prompt}
          englishSource={!['en', 'bn', 'hi'].includes(lang)}
        />
      </div>
      <h3 className="multiline">{task.prompt}</h3>
      {task.options.length ? (
        <div className="stack tight">
          {task.options.map((v, i) => (
            <button
              key={i}
              disabled={!!result || busy}
              aria-pressed={answer === v}
              onClick={() => set(v)}
              className="option"
            >
              <b>{i + 1}</b>
              <span>{v}</span>
            </button>
          ))}
        </div>
      ) : task.kind === 'sql' || task.kind === 'code' ? (
        <textarea
          spellCheck={false}
          aria-label="Code"
          className="code"
          value={answer}
          disabled={!!result}
          onChange={(e) => set(e.target.value)}
          maxLength={1200}
        />
      ) : result ? (
        <pre>{answer}</pre>
      ) : (
        <VoiceInput value={answer} change={set} />
      )}
      {hint && <div className="note">{task.hint}</div>}
      {result ? (
        <div className="stack tight" role="status">
          <strong className={result.score ? 'positive' : 'danger-text'}>
            {result.feedback}
          </strong>
          <p>
            {t('Mastery', 'দক্ষতা', 'दक्षता')} · {result.mastery}%
          </p>
          <Translate key={lang + result.feedback} text={result.feedback} />
          {!!result.columns.length && (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    {result.columns.map((c, i) => (
                      <th key={i}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.rows.map((row, i) => (
                    <tr key={i}>
                      {row.map((v, j) => (
                        <td key={j}>{v ?? 'NULL'}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {!result.score && (
            <>
              <details>
                <summary>{t('Show solution', 'সমাধান দেখুন', 'हल देखें')}</summary>
                <pre>{result.solution}</pre>
              </details>
              <button
                className="btn outline"
                onClick={() => {
                  show(undefined)
                  set(task.starter)
                }}
              >
                {t('Try again', 'আবার চেষ্টা করুন', 'फिर प्रयास करें')}
              </button>
            </>
          )}
        </div>
      ) : (
        <div className="between">
          {!diag ? (
            <button
              className="text"
              onClick={() => toggle(true)}
              disabled={hint}
            >
              {t('Use hint', 'ইঙ্গিত', 'संकेत')}
            </button>
          ) : (
            <button
              className="text"
              disabled={busy}
              onClick={() => submit('__unsure__')}
            >
              {t('Not sure', 'জানি না', 'पता नहीं')}
            </button>
          )}
          <button
            className="btn"
            disabled={!answer.trim() || busy}
            onClick={() => submit(answer)}
          >
            {busy
              ? '…'
              : diag
                ? t('Continue', 'এগিয়ে যান', 'आगे बढ़ें')
                : t('Check answer', 'উত্তর যাচাই', 'उत्तर जाँचें')}
            <ArrowRight size={17} />
          </button>
        </div>
      )}
    </article>
  )
}
