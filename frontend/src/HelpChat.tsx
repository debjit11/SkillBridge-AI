import { useEffect, useRef, useState } from 'react'
import { MessageCircle, X, Send } from 'lucide-react'
import { api, client } from './api'
import { useUI } from './shared'

interface Turn {
  question: string
  answer: string
}
export function HelpChat() {
  const { t, lang, health, user } = useUI()
  const [open, setOpen] = useState(false),
    [question, setQuestion] = useState('')
  const [turns, setTurns] = useState<Turn[]>([]),
    [busy, setBusy] = useState(false),
    [error, setError] = useState('')
  const input = useRef<HTMLInputElement>(null),
    bottom = useRef<HTMLDivElement>(null)
  const lock = useRef(false),
    generation = useRef(0)
  useEffect(() => {
    if (open) input.current?.focus()
  }, [open])
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: 'nearest' })
  }, [turns, busy, error])
  useEffect(() => {
    generation.current++
    setTurns([])
    setError('')
    setQuestion('')
  }, [lang, user?.demo, user?.name])
  const unavailable = !health.live || health.used >= health.limit
  async function send() {
    const query = question.trim()
    if (!query || lock.current || unavailable) return
    lock.current = true
    setBusy(true)
    setError('')
    const version = generation.current
    try {
      const result = await api<{ answer: string }>('help', {
        question: query,
        language: lang,
        history: turns.slice(-4),
      })
      if (version === generation.current) {
        setTurns((v) =>
          [...v, { question: query, answer: result.answer }].slice(-20),
        )
        setQuestion('')
      }
    } catch (e) {
      if (version === generation.current)
        setError(e instanceof Error ? e.message : 'Please try again.')
    } finally {
      lock.current = false
      setBusy(false)
      void client.invalidateQueries({ queryKey: ['health'] })
    }
  }
  return (
    <div className="help-widget">
      {open && (
        <section
          className="help-panel"
          role="dialog"
          aria-modal="false"
          aria-labelledby="help-title"
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setOpen(false)
              document.getElementById('help-launcher')?.focus()
            }
          }}
        >
          <header className="between">
            <h2 id="help-title">
              {t(
                'SkillBridge help',
                'SkillBridge সহায়তা',
                'SkillBridge सहायता',
              )}
            </h2>
            <button
              className="icon"
              aria-label={t('Close help', 'বন্ধ করুন', 'बंद करें')}
              onClick={() => {
                setOpen(false)
                document.getElementById('help-launcher')?.focus()
              }}
            >
              <X size={18} />
            </button>
          </header>
          <div
            className="help-messages"
            role="log"
            aria-live="polite"
            aria-relevant="additions"
          >
            <p>
              {t(
                'Ask about features or where to find them. For example, “How do mock interviews work?”',
                'ফিচার ও সেগুলি কোথায় পাবেন জিজ্ঞাসা করুন। যেমন, “মক ইন্টারভিউ কীভাবে করব?”',
                'सुविधाओं और उन्हें कहाँ पाएँ, पूछें। जैसे, “मॉक इंटरव्यू कैसे करें?”',
              )}
            </p>
            {turns.map((turn, i) => (
              <div key={i} className="help-turn">
                <p className="help-question">{turn.question}</p>
                <p>{turn.answer}</p>
              </div>
            ))}
            {busy && (
              <p role="status">
                {t(
                  'Sarvam is answering…',
                  'Sarvam উত্তর দিচ্ছে…',
                  'Sarvam जवाब दे रहा है…',
                )}
              </p>
            )}
            {error && (
              <p role="alert" className="danger-text">
                {error}
              </p>
            )}
            <div ref={bottom} />
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              void send()
            }}
          >
            <small>
              {t(
                'Your question goes to Sarvam and counts toward the daily limit.',
                'প্রশ্ন Sarvam-এ যাবে ও দৈনিক সীমায় গণনা হবে।',
                'आपका सवाल Sarvam को भेजा जाएगा और दैनिक सीमा में गिना जाएगा।',
              )}
            </small>
            {unavailable && (
              <p role="status">
                {health.live
                  ? t(
                      'Daily limit reached. Try again after midnight IST.',
                      'আজকের সীমা শেষ। ভারতীয় সময় রাত ১২টার পরে চেষ্টা করুন।',
                      'आज की सीमा पूरी है। भारतीय समय रात 12 बजे के बाद कोशिश करें।',
                    )
                  : t(
                      'AI help needs live Sarvam. The About page explains the features.',
                      'AI সহায়তার জন্য লাইভ Sarvam দরকার। পরিচিতি পৃষ্ঠায় ফিচার দেখুন।',
                      'AI सहायता के लिए लाइव Sarvam चाहिए। परिचय पेज पर सुविधाएँ देखें।',
                    )}
              </p>
            )}
            <label className="sr-only" htmlFor="help-question">
              {t(
                'Ask about SkillBridge',
                'SkillBridge নিয়ে প্রশ্ন',
                'SkillBridge के बारे में पूछें',
              )}
            </label>
            <div className="row">
              <input
                id="help-question"
                ref={input}
                autoComplete="off"
                maxLength={600}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder={t(
                  'Ask about a feature…',
                  'ফিচার নিয়ে প্রশ্ন…',
                  'किसी सुविधा के बारे में पूछें…',
                )}
                disabled={busy || unavailable}
              />
              <button
                className="btn"
                disabled={!question.trim() || busy || unavailable}
                aria-label={t('Send question', 'প্রশ্ন পাঠান', 'सवाल भेजें')}
              >
                <Send size={18} />
              </button>
            </div>
          </form>
        </section>
      )}
      <button
        id="help-launcher"
        className="btn help-launcher"
        aria-expanded={open}
        aria-controls={open ? 'help-title' : undefined}
        onClick={() => setOpen((v) => !v)}
      >
        <MessageCircle size={19} />
        {t('Help', 'সহায়তা', 'सहायता')}
      </button>
    </div>
  )
}
