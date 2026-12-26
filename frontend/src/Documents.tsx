import { useState } from 'react'
import { api, client, refresh } from './api'
import { useAction, useUI, useData } from './shared'
import { Listen, translateEnglish } from './Voice'
import { languageNames, type Lang } from './types'

type Sections = Record<string, string[]>
type Quiz = {
  summary: string
  explanation: string
  question: string
  options: string[]
  token: string
  relevant: boolean
}

export function DocumentUpload({
  onText,
  onResume,
}: {
  onText?: (v: string) => void
  onResume?: (v: Sections) => void
}) {
  const { lang, health } = useUI()
  const { run, busy } = useAction()
  const [file, setFile] = useState<File>()
  const [language, setLanguage] = useState<Lang>(lang)
  const [consent, agree] = useState(false)
  const [completed, finish] = useState(false)
  if (!health.live) return null
  return (
    <fieldset className="stack tight" disabled={busy}>
      <legend>{onResume ? 'Cloud résumé extraction' : 'Study material'}</legend>
      <input
        type="file"
        aria-label="Cloud document"
        accept=".pdf,.png,.jpg,.jpeg"
        onChange={(e) => {
          setFile(e.target.files?.[0])
          agree(false)
          finish(false)
          onText?.('')
          onResume?.({})
        }}
      />
      <label>
        Document language{' '}
        <select
          value={language}
          onChange={(e) => {
            setLanguage(e.target.value as Lang)
            finish(false)
          }}
        >
          {Object.entries(languageNames).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </label>
      <label>
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => agree(e.target.checked)}
        />
        I agree to send this file to Sarvam Document AI. It may contain personal
        information.
      </label>
      <button
        type="button"
        className="btn outline"
        disabled={!consent || !file || completed || health.used >= health.limit}
        onClick={() =>
          run(async () => {
            if (!file || file.size > 3000000)
              throw Error('Choose a PDF, JPEG or PNG up to 3 MB.')
            const form = new FormData()
            form.append('file', file)
            const path =
              'documents?consent=true&language=' +
              language +
              '&resume=' +
              Boolean(onResume)
            try {
              if (onResume) onResume(await api<Sections>(path, form))
              else onText?.((await api<{ text: string }>(path, form)).text)
              finish(true)
              setFile(undefined)
            } finally {
              void client.invalidateQueries({ queryKey: ['health'] })
            }
          })
        }
      >
        Extract document
      </button>
      <small role="status">
        {busy
          ? 'Uploading and waiting for Sarvam to finish parsing…'
          : completed
            ? 'Extraction complete.'
            : 'PDF, JPEG or PNG · up to 3 MB'}
      </small>
    </fieldset>
  )
}

export function DocumentStudy({ slug }: { slug: string }) {
  const { lang, health } = useUI()
  const { busy, run } = useAction()
  const [text, setText] = useState(''),
    [quiz, setQuiz] = useState<Quiz>(),
    [feedback, show] = useState(''),
    [translation, setTranslation] = useState('')
  const { concepts } = useData()
  const [chapter, choose] = useState(-1)
  const chapters = text
    .split(/\n(?=(?:#{1,4} |chapter\s+\d|unit\s+\d))/i)
    .filter(Boolean)
  const excerpt = chapters[chapter] ?? text
  const matches = concepts.filter(
    (c) =>
      c.course !== 'english' &&
      (excerpt.toLowerCase().includes(c.title.toLowerCase()) ||
        excerpt.toLowerCase().includes(c.slug.replaceAll('-', ' '))),
  )
  const [english, setEnglish] = useState(false)
  if (!health.live) return null
  return (
    <section className="card stack">
      <h3>Learn from a document</h3>
      <DocumentUpload
        onText={(v) => {
          choose(-1)
          setText(v)
          setQuiz(undefined)
          show('')
          setTranslation('')
        }}
      />
      {text && (
        <>
          <details>
            <summary>Preview extracted text · first 6,000 characters</summary>
            <p className="multiline">{text}</p>
          </details>
          {chapters.length > 1 && (
            <label>
              Study section
              <select
                disabled={busy}
                value={chapter}
                onChange={(e) => {
                  choose(Number(e.target.value))
                  setQuiz(undefined)
                  setTranslation('')
                }}
              >
                <option value={-1}>Whole excerpt</option>
                {chapters.map((part, i) => (
                  <option key={i} value={i}>
                    {part.slice(0, 60)}
                  </option>
                ))}
              </select>
            </label>
          )}
          {matches.length > 0 && (
            <details>
              <summary>Suggested topics in course order</summary>
              <ol>
                {matches.map((c) => (
                  <li key={c.slug}>
                    {c.title} · {c.status}
                  </li>
                ))}
              </ol>
            </details>
          )}
          {lang !== 'en' && (
            <label>
              <input
                type="checkbox"
                checked={english}
                onChange={(e) => {
                  setEnglish(e.target.checked)
                  setQuiz(undefined)
                  setTranslation('')
                }}
              />{' '}
              Generate in English for bilingual study
            </label>
          )}
          <button
            className="btn"
            disabled={busy || health.used >= health.limit}
            onClick={() =>
              run(async () => {
                const q = await api<Quiz>('documents/lesson', {
                  text: excerpt,
                  slug,
                  language: english ? 'en' : lang,
                }).finally(() =>
                  client.invalidateQueries({ queryKey: ['health'] }),
                )
                setQuiz(q)
                show('')
                setTranslation('')
              })
            }
          >
            {busy ? 'Working…' : 'Generate summary, lesson and quiz'}
          </button>
        </>
      )}
      {quiz && (
        <>
          <h4>Summary</h4>
          <details>
            <summary>Recall the main idea · reveal summary</summary>
            <p>{quiz.summary}</p>
          </details>
          <p>{quiz.explanation}</p>
          <Listen text={quiz.explanation} language={english ? 'en' : lang} />
          {english && lang !== 'en' && (
            <button
              className="btn outline"
              disabled={busy || Boolean(translation)}
              onClick={() =>
                run(async () =>
                  setTranslation(await translateEnglish(quiz.summary, lang)),
                )
              }
            >
              Translate summary · Mayura
            </button>
          )}
          {translation && (
            <>
              <p>{translation}</p>
              <Listen text={translation} />
            </>
          )}
          <b>{quiz.question}</b>
          {quiz.options.map((option, choice) => (
            <button
              key={option}
              className="btn outline"
              disabled={busy || Boolean(feedback)}
              onClick={() =>
                run(async () => {
                  const r = await api<{
                    correct: boolean
                    feedback: string
                    updated: boolean
                  }>('documents/answer', { token: quiz.token, choice })
                  show(
                    (r.correct ? 'Correct. ' : 'Review this answer. ') +
                      r.feedback +
                      (r.updated
                        ? ' Skill DNA updated.'
                        : ' This question is outside the selected concept.'),
                  )
                  await refresh()
                })
              }
            >
              {option}
            </button>
          ))}
          <p role="status">{feedback}</p>
        </>
      )}
    </section>
  )
}
