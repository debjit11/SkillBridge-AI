import { StrictMode, useEffect, useState, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Navigate,
  Outlet,
  useLocation,
  Link,
} from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import {
  BookOpen,
  LayoutDashboard,
  Dna,
  Mic2,
  MessagesSquare,
  Target,
  RotateCw,
  NotebookPen,
  ChartNoAxesCombined,
  FileText,
  History,
  Settings2,
  Info,
  Menu,
  X,
} from 'lucide-react'
import { Home, ProfileForm, About } from './Home'
import { HelpChat } from './HelpChat'
const Academy = lazy(() =>
  import('./Academy').then((m) => ({ default: m.Academy })),
)
const LessonPage = lazy(() =>
  import('./Academy').then((m) => ({ default: m.LessonPage })),
)
const Diagnostic = lazy(() =>
  import('./Academy').then((m) => ({ default: m.Diagnostic })),
)
const Practice = lazy(() =>
  import('./Academy').then((m) => ({ default: m.Practice })),
)
const LearningReport = lazy(() => import('./LearningReport'))
const Configure = lazy(() =>
  import('./Interview').then((m) => ({ default: m.Configure })),
)
const InterviewPage = lazy(() =>
  import('./Interview').then((m) => ({ default: m.InterviewPage })),
)
const English = lazy(() =>
  import('./Interview').then((m) => ({ default: m.English })),
)
import { DashboardPage, DNA, Revision, Mistakes, HistoryPage } from './Progress'
import {
  UI,
  useUI,
  Logo,
  Controls,
  Status,
  Progress,
  Failure,
  Loading,
} from './shared'
import {
  api,
  useGet,
  useProfile,
  useDashboard,
  client,
  refresh,
  switchProfile,
} from './api'
import type { Health, Settings } from './types'
import '@fontsource-variable/manrope/index.css'
import '@fontsource/noto-sans-bengali/bengali-400.css'
import '@fontsource/noto-sans-bengali/bengali-700.css'
import '@fontsource/noto-sans-devanagari/devanagari-400.css'
import '@fontsource/noto-sans-devanagari/devanagari-700.css'
import { regional } from './regional'
import './styles.css'
import './plain.css'

const Analytics = lazy(() => import('./Analytics'))
function Shell() {
  const { user, t } = useUI()
  const { data, error, refetch } = useDashboard()
  const [open, setOpen] = useState(false)
  const location = useLocation()
  useEffect(() => {
    setOpen(false)
    window.scrollTo(0, 0)
  }, [location.pathname])
  if (!user) return <Navigate to="/onboarding" replace />
  if (error) return <Failure error={error} retry={refetch} />
  if (!data) return <Loading />
  const links = [
    ['/dashboard', LayoutDashboard, t('Dashboard', 'ড্যাশবোর্ড', 'डैशबोर्ड')],
    ['/academy', BookOpen, t('Skills academy', 'দক্ষতা একাডেমি', 'कौशल अकादमी')],
    ['/practice', Target, t('Practice arena', 'অনুশীলন', 'अभ्यास')],
    ['/interview', Mic2, t('Interview mastery', 'ইন্টারভিউ', 'इंटरव्यू')],
    [
      '/english',
      MessagesSquare,
      t('Spoken English', 'ইংরেজি চর্চা', 'अंग्रेज़ी बातचीत'),
    ],
    ['/dna', Dna, 'AI Skill DNA'],
    ['/revision', RotateCw, t('Revision center', 'পুনরাবৃত্তি', 'पुनरावृत्ति')],
    [
      '/mistakes',
      NotebookPen,
      t('Mistake notebook', 'ভুলের খাতা', 'गलतियों की कॉपी'),
    ],
    ['/analytics', ChartNoAxesCombined, t('Analytics', 'বিশ্লেষণ', 'विश्लेषण')],
    [
      '/report',
      FileText,
      t('Learning report', 'শেখার প্রতিবেদন', 'सीखने की रिपोर्ट'),
    ],
    ['/history', History, t('Session history', 'ইতিহাস', 'इतिहास')],
    ['/settings', Settings2, t('Settings', 'সেটিংস', 'सेटिंग्स')],
    ['/about', Info, t('About', 'পরিচিতি', 'परिचय')],
  ] as const
  return (
    <Progress.Provider value={data}>
      <div
        className="app-shell"
        onKeyDown={(e) => {
          if (e.key === 'Escape') setOpen(false)
        }}
      >
        {open && (
          <button
            className="veil"
            aria-label="Close"
            onClick={() => setOpen(false)}
          />
        )}
        <aside className={open ? 'open' : ''}>
          <div className="between">
            <Logo />
            <button
              className="icon mobile"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
            >
              <X />
            </button>
          </div>
          <nav>
            {links.map(([to, Icon, name]) => (
              <NavLink key={to} to={to} onClick={() => setOpen(false)}>
                <Icon size={19} />
                {name}
              </NavLink>
            ))}
          </nav>
          <Status />
        </aside>
        <div className="workspace">
          <header className="app-bar between">
            <button
              className="icon mobile"
              aria-label="Menu"
              onClick={() => setOpen(true)}
            >
              <Menu />
            </button>
            <span className="desktop">{user.goal}</span>
            <div className="row">
              <Controls />
              <Link className="avatar" to="/settings" aria-label={user.name}>
                {user.name.slice(0, 1).toUpperCase()}
              </Link>
            </div>
          </header>
          {user.demo && (
            <div className="demo">
              {t('Demo · Seeded data', 'ডেমো · নমুনা তথ্য', 'डेमो · नमूना डेटा')}{' '}
              <button
                onClick={() => {
                  switchProfile(false)
                  window.location.assign('/')
                }}
              >
                {t('Exit demo', 'ডেমো থেকে বের হন', 'डेमो बंद करें')} ×
              </button>
            </div>
          )}
          {data && (
            <main id="main" className="content">
              <Suspense fallback={<Loading />}>
                <Outlet />
              </Suspense>
            </main>
          )}
        </div>
      </div>
    </Progress.Provider>
  )
}
function Public() {
  return (
    <div className="wrap">
      <header className="top">
        <Logo />
        <Controls />
      </header>
      <main className="content" id="main">
        <Outlet />
      </main>
    </div>
  )
}
function App() {
  const profile = useProfile(),
    health = useGet<Health>('health')
  const user = profile.data ?? null
  const [local, set] = useState<Settings>(
    () =>
      JSON.parse(localStorage.getItem('skillbridge-prefs') || 'null') || {
        language: 'en',
        theme: 'light',
        large: false,
      },
  )
  const [toast, show] = useState<{ message: string; error: boolean }>()
  const settings: Settings = user
    ? { theme: user.theme, language: user.language, large: user.large }
    : local
  const lang = settings.language
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dataset.theme = settings.theme
    document.documentElement.style.fontSize = settings.large ? '115%' : ''
  }, [lang, settings.theme, settings.large])
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => show(undefined), 5000)
    return () => clearTimeout(timer)
  }, [toast])
  function notify(message: string, error = false) {
    show({ message, error })
  }
  async function change(v: Partial<Settings>) {
    const next = { ...settings, ...v }
    if (!user) {
      localStorage.setItem('skillbridge-prefs', JSON.stringify(next))
      set(next)
      return
    }
    try {
      await api('settings', next, 'PUT')
      await refresh()
    } catch {
      notify('Could not save settings.', true)
    }
  }
  if (profile.error || health.error)
    return (
      <Failure
        error={(profile.error || health.error)!}
        retry={() => window.location.reload()}
      />
    )
  if (profile.isPending || !health.data) return <Loading />
  return (
    <UI.Provider
      value={{
        user,
        health: health.data,
        settings,
        lang,
        change,
        notify,
        t: (a, b, c) =>
          lang === 'hi' ? c : lang === 'bn' ? b : regional(lang, a),
      }}
    >
      <a className="skip" href="#main">
        Skip to content
      </a>
      {toast && (
        <div
          role={toast.error ? 'alert' : 'status'}
          className={'toast ' + (toast.error ? 'danger' : '')}
        >
          {toast.message}
        </div>
      )}
      <Routes>
        <Route index element={<Home />} />
        <Route element={<Public />}>
          <Route path="onboarding" element={<ProfileForm />} />
          <Route path="about" element={<About />} />
        </Route>
        <Route
          element={user ? <Shell /> : <Navigate to="/onboarding" replace />}
        >
          <Route path="diagnostic" element={<Diagnostic />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="academy" element={<Academy />} />
          <Route path="course/:track" element={<Academy />} />
          <Route path="lesson/:slug" element={<LessonPage />} />
          <Route path="practice" element={<Practice />} />
          <Route path="interview" element={<Configure />} />
          <Route path="interview/:id" element={<InterviewPage />} />
          <Route path="interview/:id/results" element={<InterviewPage />} />
          <Route path="english" element={<English />} />
          <Route path="dna" element={<DNA />} />
          <Route path="revision" element={<Revision />} />
          <Route path="mistakes" element={<Mistakes />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="report" element={<LearningReport />} />
          <Route path="history" element={<HistoryPage />} />
          <Route path="settings" element={<ProfileForm edit />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <HelpChat key={user?.demo ? 'demo' : 'personal'} />
    </UI.Provider>
  )
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={client}>
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </MotionConfig>
    </QueryClientProvider>
  </StrictMode>,
)
