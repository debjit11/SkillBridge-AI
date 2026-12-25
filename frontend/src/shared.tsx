import { createContext, useContext, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Globe2,
  Moon,
  Sun,
  AudioLines,
  CheckCircle,
  AlertCircle,
  LoaderCircle,
} from 'lucide-react'
import { languageNames as languages } from './types'
import type { Health, Lang, Settings, Profile, Dashboard } from './types'

export type T = (en: string, bn: string, hi: string) => string
export { languages }
export const tracks = { python: 'Python', sql: 'SQL', ml: 'Machine Learning' }
export const UI = createContext<{
  t: T
  lang: Lang
  settings: Settings
  user: Profile | null
  health: Health
  change: (v: Partial<Settings>) => void
  notify: (s: string, error?: boolean) => void
}>(null!)
export const useUI = () => useContext(UI)
export const Progress = createContext<Dashboard>(null!)
export const useData = () => useContext(Progress)
export function useAction() {
  const [busy, set] = useState(false)
  const { notify } = useUI()
  async function run(fn: () => Promise<void>) {
    if (busy) return
    set(true)
    try {
      await fn()
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Try again', true)
    } finally {
      set(false)
    }
  }
  return { run, busy }
}
export function Logo() {
  return (
    <Link className="logo" to="/" aria-label="SkillBridge AI home">
      <svg width="38" height="38" viewBox="0 0 40 40" fill="none" aria-hidden>
        <rect x="1" y="1" width="38" height="38" rx="12" fill="#6848ee" />
        <path d="M8 14v13q5-2 10 2V16q-5-4-10-2Z" fill="white" />
        <path d="M32 14v13q-5-2-10 2V16q5-4 10-2Z" fill="#dad5ff" />
        <path
          d="m21 5 1.9 4.1L27 11l-4.1 1.9L21 17l-1.9-4.1L15 11l4.1-1.9Z"
          fill="white"
        />
      </svg>
      <span>
        SkillBridge <b>AI</b>
      </span>
    </Link>
  )
}
export function Controls() {
  const { lang, t, change, settings } = useUI()
  return (
    <div className="controls">
      <label className="language">
        <Globe2 size={17} />
        <select
          aria-label="Language"
          value={lang}
          onChange={(e) => change({ language: e.target.value as Lang })}
        >
          {Object.entries(languages).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </label>
      <button
        className="icon"
        aria-label={t('Switch theme', 'থিম বদলান', 'थीम बदलें')}
        onClick={() =>
          change({ theme: settings.theme === 'light' ? 'dark' : 'light' })
        }
      >
        {settings.theme === 'light' ? <Moon /> : <Sun />}
      </button>
    </div>
  )
}
export function Status() {
  const { health, t } = useUI()
  return (
    <span className="tag">
      <AudioLines size={15} />
      {health.live
        ? 'Sarvam · ' + health.used + ' / ' + health.limit
        : t('Local mode · AI off', 'স্থানীয় মোড · AI বন্ধ', 'लोकल मोड · AI बंद')}
    </span>
  )
}
export function Loading() {
  return (
    <div className="pulse" role="status">
      <LoaderCircle className="spin" /> Loading…
    </div>
  )
}
export function Failure({ error, retry }: { error: Error; retry: () => void }) {
  return (
    <div role="alert" className="card stack">
      <AlertCircle />
      {error.message}
      <button className="btn" onClick={retry}>
        Retry
      </button>
    </div>
  )
}
export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty">{children}</div>
}
export function Title({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string
  title: string
  children?: ReactNode
}) {
  return (
    <header className="page-title">
      <div>
        <div className="kicker">{eyebrow}</div>
        <h1>{title}</h1>
      </div>
      {children}
    </header>
  )
}
export function Meter({ score }: { score: number | null }) {
  return (
    <div
      className="meter"
      role="meter"
      aria-label="Progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={score ?? 0}
    >
      <div style={{ width: Math.min(score ?? 0, 100) + '%' }} />
    </div>
  )
}
export function Action({
  to,
  children,
  secondary = false,
}: {
  to: string
  children: ReactNode
  secondary?: boolean
}) {
  return (
    <Link to={to} className={secondary ? 'btn outline' : 'btn'}>
      {children}
      <ArrowRight size={18} />
    </Link>
  )
}
export const route = (slug: string) =>
  slug === 'communication' ? '/english' : '/lesson/' + slug
export function Source({ value }: { value: string }) {
  const { t } = useUI()
  return (
    <small>
      {value === 'sarvam'
        ? 'Sarvam AI'
        : value === 'fallback'
          ? t(
              'AI unavailable · local rubric',
              'AI উপলব্ধ নেই · স্থানীয় মূল্যায়ন',
              'AI उपलब्ध नहीं · लोकल मूल्यांकन',
            )
          : t('Local coach', 'স্থানীয় কোচ', 'लोकल कोच')}
    </small>
  )
}
export function Check() {
  return <CheckCircle size={18} className="positive" />
}
export function reason(code: string, t: T) {
  return (
    {
      mistake: t(
        'Review a recent mistake',
        'সাম্প্রতিক ভুলটি ঝালিয়ে নিন',
        'हाल की गलती दोहराएँ',
      ),
      prerequisite: t(
        'Strengthen a prerequisite after repeated misses',
        'বারবার ভুলের পরে ভিত্তি মজবুত করুন',
        'बार-बार गलती के बाद नींव मज़बूत करें',
      ),
      weak: t('Strengthen a weak topic', 'দুর্বল বিষয়টি শিখুন', 'कमज़ोर विषय सीखें'),
      due: t('Time for a spaced review', 'আজ পুনরাবৃত্তির দিন', 'दोहराने का समय है'),
      practice: t(
        'Practise your lowest-scoring skill',
        'কম নম্বরের বিষয় চর্চা করুন',
        'सबसे कम अंक वाले कौशल का अभ्यास करें',
      ),
    }[code] ?? t('Next on your roadmap', 'আপনার পরবর্তী পাঠ', 'आपका अगला पाठ')
  )
}
