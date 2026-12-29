import { expect, it } from 'vitest'
import { summarize } from './report'
import type { Dashboard } from './types'

function sample() {
  return {
    profile: { course: 'python' },
    next: 'a',
    concepts: [
      {
        slug: 'a',
        title: 'A',
        course: 'python',
        score: null,
        status: 'unassessed',
        attempts: 0,
      },
      {
        slug: 'b',
        title: 'B',
        course: 'python',
        score: null,
        status: 'locked',
        attempts: 0,
      },
    ],
    history: [],
    mistakes: [],
    interviews: [],
  } as unknown as Dashboard
}
it('makes a plan without inventing results or assigning locked lessons', () => {
  const r = summarize(sample())
  expect(r.accuracy).toBeNull()
  expect(r.scored).toHaveLength(0)
  expect(r.week.map((c) => c.slug)).toEqual(Array(7).fill('a'))
})
it('compares the same topic, counts retries and excludes seed and interview scores from accuracy', () => {
  const d = sample()
  Object.assign(d.concepts[0], { score: 65, attempts: 5, status: 'developing' })
  Object.assign(d, {
    history: ['practice', 'quiz', 'diagnostic', 'interview', 'demo'].map(
      (kind, i) => ({
        kind,
        slug: 'a',
        score: i === 1 ? 100 : 0,
        after: 65 - i,
      }),
    ),
    mistakes: [{ resolved: true }, { slug: 'a', resolved: false }],
    interviews: [{ score: null }, { score: 0 }],
  })
  expect(summarize(d)).toMatchObject({
    exercises: 2,
    questions: 2,
    accuracy: 50,
    open: 1,
    resolved: 1,
    changes: [{ title: 'A', start: 61, end: 65 }],
    interviews: [{ score: 0 }],
  })
})
it('retains zero accuracy and reports declines', () => {
  const d = sample()
  Object.assign(d.concepts[0], { score: 0, attempts: 2, status: 'weak' })
  Object.assign(d, {
    history: [
      { kind: 'quiz', slug: 'a', score: 0, after: 0 },
      { kind: 'practice', slug: 'a', score: 100, after: 80 },
    ],
  })
  expect(summarize(d)).toMatchObject({
    accuracy: 0,
    changes: [{ title: 'A', start: 80, end: 0 }],
  })
})
