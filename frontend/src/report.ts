import type { Dashboard } from './types'

type Evidence = Pick<
  Dashboard,
  'history' | 'mistakes' | 'concepts' | 'interviews' | 'next' | 'profile'
>

export function summarize(d: Evidence) {
  // Dashboard history is newest first. Keep the earliest recorded mastery per topic.
  const first = new Map<string, number>()
  let exercises = 0,
    questions = 0,
    correct = 0
  for (const a of d.history) {
    first.set(a.slug, a.after)
    if (a.kind === 'practice' || a.kind === 'quiz') exercises++
    if (a.kind === 'diagnostic' || a.kind === 'quiz') {
      questions++
      if (a.score === 100) correct++
    }
  }
  const scored = d.concepts
    .filter((c) => c.score !== null)
    .sort((a, b) => a.score! - b.score!)
  const changes = scored
    .filter((c) => c.attempts > 1 && first.has(c.slug))
    .map((c) => ({
      title: c.title,
      start: first.get(c.slug)!,
      end: c.score!,
    }))
  const open = d.mistakes.filter((m) => !m.resolved)
  const interviews = d.interviews.filter((i) => i.score !== null)
  const available = d.concepts.filter((c) => c.status !== 'locked')
  const next = available.find((c) => c.slug === d.next)!
  const focus = available.filter((c) => c.course === d.profile.course)
  const gap =
    available.find((c) => c.slug === open[0]?.slug) ?? scored[0] ?? next
  const stretch =
    focus.find((c) => c.score === null && c !== next) ??
    focus.find((c) => c !== next) ??
    next
  const review = scored.find((c) => c !== gap) ?? gap
  return {
    exercises,
    questions,
    correct,
    accuracy: questions ? Math.round((100 * correct) / questions) : null,
    scored,
    changes,
    open: open.length,
    resolved: d.mistakes.length - open.length,
    interviews,
    next,
    week: [next, next, gap, stretch, review, gap, next],
  }
}
