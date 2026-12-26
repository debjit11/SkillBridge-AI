import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Mic2, UploadCloud, ArrowRight, Send } from 'lucide-react'
import { api, useGet, uid, refresh, client, demo } from './api'
import {
  Title,
  Action,
  Failure,
  Loading,
  useUI,
  useData,
  useAction,
  languages,
  route,
  Meter,
  Source,
} from './shared'
import {DocumentUpload} from './Documents'
import { VoiceInput, Listen } from './Voice'
import type { Config, Dialogue, Interview, Evaluation } from './types'

function Notice() {
  const { health, t } = useUI()
  return (
    <p className="help">
      {health.live
        ? t(
            'Live AI · Questions, skill labels and answers are shared with Sarvam. Leave out sensitive details.',
            'লাইভ AI · প্রশ্ন, দক্ষতা ও উত্তর Sarvam-এ যাবে। ব্যক্তিগত তথ্য দেবেন না।',
            'लाइव AI · सवाल, कौशल और जवाब Sarvam को भेजे जाएँगे। निजी जानकारी न दें।',
          )
        : t(
            'Local coach · Uses a phrase checklist. Paraphrases and negations can be misread.',
            'স্থানীয় কোচ · নির্দিষ্ট শব্দ মেলায়। অন্যভাবে বললে ভুল হতে পারে।',
            'लोकल कोच · शब्दों से जाँच होती है। अलग शब्दों में उत्तर गलत समझा जा सकता है।',
          )}
    </p>
  )
}
export function Configure() {
  const { t, health, lang } = useUI(),
    { profile } = useData(),
    navigate = useNavigate(),
    { busy, run } = useAction()
  const [cv, setCV] = useState<Record<string, string[]>>()
  const [form, set] = useState<Config>({
    language: lang,
    experience: profile.experience,
    role: health.roles.includes(profile.goal) ? profile.goal : health.roles[0],
    difficulty: 2,
    count: profile.demo ? 1 : 3,
    kind: 'technical',
    skills: [],
  })
  useEffect(() => {
    set((previous) => ({ ...previous, language: lang }))
  }, [lang])
  function choice(
    k: keyof Config,
    label: string,
    options: Record<string, string>,
  ) {
    return (
      <label>
        {label}
        <select
          value={form[k]}
          onChange={(e) =>
            set({
              ...form,
              [k]: ['difficulty', 'count'].includes(k)
                ? +e.target.value
                : e.target.value,
            })
          }
        >
          {Object.entries(options).map(([key, v]) => (
            <option key={key} value={key}>
              {v}
            </option>
          ))}
        </select>
      </label>
    )
  }
  function upload(file?: File) {
    setCV(undefined)
    if (!file) return
    run(async () => {
      const f = new FormData()
      f.append('file', file)
      setCV(await api('resume', f))
    })
  }
  function start() {
    run(async () => {
      const i = await api<Interview>('interviews', {
        ...form,
        skills: cv?.skills ?? [],
      })
      await refresh()
      navigate('/interview/' + i.id)
    })
  }
  return (
    <div className="stack narrow">
      <Title
        eyebrow="SkillSet AI"
        title={t('Interview mastery', 'ইন্টারভিউ প্রস্তুতি', 'इंटरव्यू की तैयारी')}
      />
      <div className="stack card">
        <div className="duo">
          {choice(
            'role',
            t('Target role', 'পদ', 'भूमिका'),
            Object.fromEntries(health.roles.map((x) => [x, x])),
          )}
          {choice(
            'language',
            t('Interview language', 'ইন্টারভিউয়ের ভাষা', 'इंटरव्यू की भाषा'),
            languages,
          )}
          {choice('kind', t('Interview type', 'ধরন', 'प्रकार'), {
            technical: t('Technical', 'প্রযুক্তি', 'तकनीकी'),
            hr: 'HR',
          })}
          {choice('experience', t('Experience', 'অভিজ্ঞতা', 'अनुभव'), {
            beginner: t('Beginner', 'নতুন', 'शुरुआती'),
            intermediate: t('Intermediate', 'মাঝারি', 'मध्यम'),
            advanced: t('Advanced', 'উন্নত', 'उन्नत'),
          })}
          {choice(
            'difficulty',
            t('Starting difficulty', 'কঠিনতার স্তর', 'कठिनाई'),
            {
              1: t('Foundation', 'সহজ', 'आसान'),
              2: t('Standard', 'মাঝারি', 'मध्यम'),
              3: t('Advanced', 'কঠিন', 'कठिन'),
            },
          )}
          {choice('count', t('Questions', 'প্রশ্ন সংখ্যা', 'सवाल'), {
            1: '1',
            2: '2',
            3: '3',
            4: '4',
            5: '5',
          })}
        </div>
        {['localhost', '127.0.0.1'].includes(location.hostname) && (
          <>
            <label className="upload">
              <UploadCloud />
              {t('Optional résumé', 'ঐচ্ছিক জীবনবৃত্তান্ত', 'वैकल्पिक रिज़्यूमे')} · PDF ≤
              3 MB
              <input
                type="file"
                disabled={busy}
                accept=".pdf,application/pdf"
                onChange={(e) => upload(e.target.files?.[0])}
              />
            </label>
            <small>
              {t(
                'Your PDF stays local. Only recognized skills inform interview questions.',
                'PDF স্থানীয় থাকে। শুধু চেনা দক্ষতা নিয়ে প্রশ্ন হবে।',
                'PDF स्थानीय रहेगी। सिर्फ पहचाने गए कौशल से प्रश्न बनेंगे।',
              )}
            </small>
          </>
        )}
        <DocumentUpload onResume={v=>{
          setCV(v)
          const years=(v.experience || []).join(' ').match(/\b(\d{1,2})\+?\s+years?\b/i)
          if(years)set(prev=>({...prev,experience:Number(years[1])>=5?'advanced':Number(years[1])>=2?'intermediate':'beginner'}))
        }}/>
        {cv && (
          <details open>
            <summary>{t('Résumé preview', 'জীবনবৃত্তান্ত', 'रिज़्यूमे')}</summary>
            {Object.entries(cv).map(([k, v]) => (
              <p key={k}>
                <strong>{k}</strong> · {v.join(' · ') || '—'}
              </p>
            ))}
          </details>
        )}
        <Notice />
        <button className="btn" disabled={busy} onClick={start}>
          <Mic2 size={18} />
          {busy ? '…' : t('Start interview', 'ইন্টারভিউ শুরু করুন', 'इंटरव्यू शुरू करें')}
        </button>
      </div>
    </div>
  )
}
export function InterviewPage() {
  const { id } = useParams(),
    navigate = useNavigate(),
    { t } = useUI(),
    { run, busy } = useAction()
  const path = 'interviews/' + id,
    { data, error, refetch } = useGet<Interview>(path)
  const [answer, set] = useState('')
  if (error) return <Failure error={error} retry={refetch} />
  if (!data) return <Loading />
  if (!data.current) return <Results data={data} />
  const { current: q, config: c, history } = data
  function submit() {
    run(async () => {
      const i = await api<Interview>(path + '/answers', {
        answer,
        request_id: uid(),
        question_id: q.id,
      })
      await refresh()
      client.setQueryData([path, demo()], i)
      set('')
      if (!i.current)
        navigate('/interview/' + id + '/results', { replace: true })
    })
  }
  return (
    <div className="narrow stack">
      <Title
        eyebrow={t('Mock interview', 'মক ইন্টারভিউ', 'मॉक इंटरव्यू')}
        title={c.role}
      />
      <div className="between">
        <strong>
          {history.length + 1} / {c.count} · {languages[c.language]}
        </strong>
        <Source value={q.source} />
      </div>
      <Meter score={(100 * history.length) / c.count} />
      <div className="card stack" key={q.id}>
        <div className="row">
          <span className="token">
            <Mic2 />
          </span>
          <b>
            {t('Question', 'প্রশ্ন', 'सवाल')} {history.length + 1} ·{' '}
            {t('Level', 'স্তর', 'स्तर')} {q.level}
          </b>
          <Listen
            text={q.text}
            language={c.language}
            englishSource={
              q.source !== 'sarvam' && !['en', 'bn', 'hi'].includes(c.language)
            }
          />
        </div>
        <h2>{q.text}</h2>
        <VoiceInput value={answer} change={set} language={c.language} />
        <Notice />
        <button
          className="btn"
          disabled={!answer.trim() || busy}
          onClick={submit}
        >
          {busy
            ? t('Reviewing…', 'মূল্যায়ন হচ্ছে…', 'जाँच जारी…')
            : t('Submit answer', 'উত্তর জমা দিন', 'जवाब भेजें')}
          <ArrowRight size={17} />
        </button>
      </div>
    </div>
  )
}
function Results({ data }: { data: Interview }) {
  const { t } = useUI(),
    d = useData()
  const dims = {
    accuracy: t('Accuracy', 'সঠিকতা', 'सटीकता'),
    understanding: t('Understanding', 'ধারণা', 'समझ'),
    relevance: t('Relevance', 'প্রাসঙ্গিকতা', 'प्रासंगिकता'),
    completeness: t('Completeness', 'সম্পূর্ণতা', 'पूर्णता'),
  }
  const roadmap = [...data.history].sort(
    (a, b) => a.evaluation.score - b.evaluation.score,
  )
  const link = (slug: string) => d.concepts.find((c) => c.slug === slug)?.title
  const mark = (k: keyof typeof dims) =>
    Math.round(
      data.history.reduce((sum, v) => sum + v.evaluation[k], 0) /
        data.history.length,
    )
  return (
    <div className="stack">
      <Title
        eyebrow={data.config.role}
        title={t('Interview results', 'ইন্টারভিউয়ের ফল', 'इंटरव्यू परिणाम')}
      >
        <Action to="/dna">AI Skill DNA</Action>
      </Title>
      <div className="duo">
        <section className="card stack">
          <div className="kicker">
            {t('Practice score', 'অনুশীলনের স্কোর', 'अभ्यास अंक')}
          </div>
          <strong className="number">{data.score}/100</strong>
          {Object.entries(dims).map(([k, name]) => (
            <div key={k}>
              <div className="between">
                {name}
                <b>{mark(k as keyof typeof dims)}%</b>
              </div>
              <Meter score={mark(k as keyof typeof dims)} />
            </div>
          ))}
          <details>
            <summary>
              {t('How this is scored', 'স্কোর পদ্ধতি', 'अंक कैसे मिले')}
            </summary>
            <p>
              {t(
                'Each dimension counts for 25%. Local grading looks for three key ideas. Accuracy uses the first two, understanding the last two, relevance up to two matches and completeness all three. Practice only. Accent and hiring suitability are never assessed.',
                'চারটি অংশের ওজন ২৫% করে। স্থানীয় কোচ তিনটি মূল ধারণা খোঁজে। শুধু অনুশীলনের জন্য। উচ্চারণ বা চাকরির যোগ্যতা মাপা হয় না।',
                'चारों भाग 25% के हैं। स्थानीय कोच तीन मुख्य विचार खोजता है। केवल अभ्यास के लिए। उच्चारण या नौकरी की योग्यता नहीं मापी जाती।',
              )}
            </p>
          </details>
        </section>
        <section className="card stack">
          <h2>
            {t('Your study plan', 'আপনার পড়ার পরিকল্পনা', 'आपकी पढ़ाई की योजना')}
          </h2>
          {roadmap.map((q, i) => (
            <div key={i} className="stack tight">
              <span className="kicker">
                {q.evaluation.score < 70
                  ? t('Needs practice', 'চর্চা প্রয়োজন', 'अभ्यास ज़रूरी')
                  : t('Build on this', 'আরও শিখুন', 'आगे बढ़ें')}
              </span>
              <Link className="text" to={route(q.slug)}>
                {link(q.slug)} →
              </Link>
              <p>{q.evaluation.recommendation}</p>
            </div>
          ))}
          <Action to={route(roadmap[0].slug)}>
            {t('Practise now', 'এখন চর্চা করুন', 'अभी अभ्यास करें')}
          </Action>
        </section>
      </div>
      {data.history.map((q, i) => (
        <section key={i} className="card stack">
          <div className="between">
            <Source value={q.evaluation.source} />
            <strong>{q.evaluation.score}/100</strong>
          </div>
          <h3>{q.text}</h3>
          <p>{q.answer}</p>
          <strong>{q.evaluation.feedback}</strong>
          {Object.entries({
            strength: t('Strength', 'শক্তি', 'खूबी'),
            gap: t('Gap', 'ঘাটতি', 'कमी'),
            improved: t('Example answer', 'নমুনা উত্তর', 'उदाहरण उत्तर'),
          }).map(
            ([k, v]) =>
              q.evaluation[k as keyof Evaluation] && (
                <div className="note stack tight" key={k}>
                  <b>{v}</b>
                  {q.evaluation[k as keyof Evaluation]}
                </div>
              ),
          )}
          <Listen
            text={q.evaluation.improved}
            language={data.config.language}
          />
        </section>
      ))}
      <Action secondary to="/interview">
        {t('New interview', 'নতুন ইন্টারভিউ', 'नया इंटरव्यू')}
      </Action>
    </div>
  )
}
export function English() {
  const { health, t } = useUI()
  const [key, select] = useState('introduction')
  return (
    <div className="stack narrow">
      <Title
        eyebrow={t(
          'Workplace communication',
          'কাজের কথোপকথন',
          'कार्यस्थल पर बातचीत',
        )}
        title={t('Spoken English', 'ইংরেজি কথোপকথন', 'अंग्रेज़ी बातचीत')}
      />
      <label>
        {t('Conversation', 'পরিস্থিতি', 'स्थिति')}
        <select value={key} onChange={(e) => select(e.target.value)}>
          {Object.entries(health.scenarios).map(([v, s]) => (
            <option key={v} value={v}>
              {s}
            </option>
          ))}
        </select>
      </label>
      <Chat scenario={key} key={key} />
    </div>
  )
}
function Chat({ scenario }: { scenario: string }) {
  const { lang, t } = useUI(),
    { run, busy } = useAction()
  const path = 'english/' + scenario + '?language=' + lang
  const { data, error, refetch } = useGet<Dialogue>(path)
  const [answer, set] = useState('')
  if (error) return <Failure error={error} retry={refetch} />
  if (!data) return <Loading />
  const last = data.history.at(-1)
  function submit() {
    run(async () => {
      const reply = await api<Dialogue>('english', {
        request_id: uid(),
        scenario,
        answer,
        language: lang,
      })
      client.setQueryData([path, demo()], reply)
      set('')
      await refresh()
    })
  }
  return (
    <div className="stack">
      {data.history.length > 0 && (
        <details>
          <summary>
            {t('Conversation history', 'আগের কথা', 'बातचीत का इतिहास')}
          </summary>
          <p>{data.opening}</p>
          {data.history.map((r, i) => (
            <div key={i} className="stack tight">
              <strong>{r.answer}</strong>
              <p>{r.reply}</p>
            </div>
          ))}
        </details>
      )}
      {last && (
        <div className="note stack">
          <div className="between">
            <Source value={last.source} />
            <b>{last.score}/100</b>
          </div>
          <p>{last.answer}</p>
          <h3>{last.correction}</h3>
          <Listen text={last.correction} language="en" />
          <p>{last.explanation}</p>
          <b>{last.vocabulary}</b>
        </div>
      )}
      <div className="card stack">
        <h2>{last?.reply || data.opening}</h2>
        <Listen text={last?.reply || data.opening} language="en" />
        <VoiceInput
          value={answer}
          change={set}
          language="en"
          placeholder="Reply in English…"
        />
        <Notice />
        <button
          className="btn"
          disabled={busy || !answer.trim()}
          onClick={submit}
        >
          {busy ? '…' : t('Send reply', 'উত্তর দিন', 'भेजें')}
          <Send size={17} />
        </button>
      </div>
    </div>
  )
}
