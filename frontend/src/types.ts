export const languageNames = {
  en: 'English',
  bn: 'বাংলা',
  hi: 'हिन्दी',
  ta: 'தமிழ்',
  te: 'తెలుగు',
  mr: 'मराठी',
  gu: 'ગુજરાતી',
  kn: 'ಕನ್ನಡ',
  ml: 'മലയാളം',
  pa: 'ਪੰਜਾਬੀ',
  od: 'ଓଡ଼ିଆ',
}
export type Lang = keyof typeof languageNames
export type Track = 'python' | 'sql' | 'ml'
export type Experience = 'beginner' | 'intermediate' | 'advanced'
export interface Settings {
  language: Lang
  theme: 'light' | 'dark'
  large: boolean
}
export interface FormDataUser extends Settings {
  name: string
  goal: string
  course: Track
  education: string
  experience: Experience
  target: number
}
export interface Profile extends FormDataUser {
  demo: boolean
  diagnosed: boolean
}
export interface Health {
  live: boolean
  limit: number
  used: number
  roles: string[]
  scenarios: Record<string, string>
}
export interface Concept {
  slug: string
  title: string
  course: Track | 'english'
  score: number | null
  status: 'locked' | 'developing' | 'mastered' | 'weak' | 'unassessed'
  requires: string[]
  level: number
  misses: number
  attempts: number
  due: string | null
  completed: boolean
}
export interface Activity {
  id: number
  slug: string
  kind: string
  date: string
  level: number
  hint: boolean
  score: number
  before: number | null
  after: number
}
export interface Config {
  language: Lang
  experience: Experience
  role: string
  difficulty: number
  count: number
  kind: 'hr' | 'technical'
  skills: string[]
}
export interface Dashboard {
  profile: Profile
  history: Activity[]
  mistakes: {
    slug: string
    kind: string
    date: string
    prompt: string
    feedback: string
    resolved: boolean
  }[]
  interviews: (Config & { date: string; id: number; score: number | null })[]
  concepts: Concept[]
  average: number | null
  count: number
  streak: number
  today: string
  next: string
  reason: string
  diagnostic: string[]
}
export interface Task {
  prompt: string
  kind: string
  starter: string
  options: string[]
  hint: string
}
export interface Lesson {
  objective: string
  analogy: string
  explanation: string
  example: string
  practice: Task
  quiz: Task
}
export interface Result {
  score: number
  feedback: string
  solution: string
  mastery: number
  columns: string[]
  rows: (string | number | null)[][]
}
export interface Evaluation {
  accuracy: number
  understanding: number
  relevance: number
  completeness: number
  score: number
  feedback: string
  improved: string
  gap: string
  strength: string
  recommendation: string
  source: string
}
export interface Question {
  slug: string
  text: string
  level: number
  source: string
}
export interface Interview {
  id: number
  config: Config
  score: number | null
  current: (Question & { id: number }) | null
  history: (Question & { answer: string; evaluation: Evaluation })[]
}
export interface Dialogue {
  opening: string
  history: {
    answer: string
    reply: string
    correction: string
    explanation: string
    vocabulary: string
    level: number
    score: number
    source: string
  }[]
}
