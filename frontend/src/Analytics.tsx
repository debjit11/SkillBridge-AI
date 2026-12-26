import {
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
  LineChart,
  Line,
} from 'recharts'
import { useUI, useData, Title, Empty } from './shared'
type Point = { label: string; value: number }
function Chart({
  title,
  points,
  line = false,
}: {
  title: string
  points: Point[]
  line?: boolean
}) {
  const { t } = useUI()
  const axes = (
    <>
      <CartesianGrid vertical={false} stroke="var(--border)" />
      <XAxis
        dataKey="label"
        tick={{ fill: 'var(--muted)', fontSize: 11 }}
        tickLine={false}
        axisLine={false}
      />
      <YAxis
        width={32}
        tick={{ fill: 'var(--muted)', fontSize: 11 }}
        axisLine={false}
        tickLine={false}
      />
      <Tooltip
        contentStyle={{
          background: 'var(--panel)',
          border: '1px solid var(--border)',
          borderRadius: 12,
        }}
      />
    </>
  )
  return (
    <section className="card stack">
      <h3>{title}</h3>
      {points.length ? (
        <>
          <div style={{ height: 210 }}>
            <ResponsiveContainer width="100%" height="100%">
              {line ? (
                <LineChart data={points}>
                  {axes}
                  <Line
                    type="monotone"
                    dataKey="value"
                    name={title}
                    stroke="var(--accent)"
                    strokeWidth={3}
                    isAnimationActive={false}
                  />
                </LineChart>
              ) : (
                <BarChart data={points}>
                  {axes}
                  <Bar
                    dataKey="value"
                    name={title}
                    fill="var(--accent)"
                    maxBarSize={36}
                    radius={[6, 6, 0, 0]}
                    isAnimationActive={false}
                  />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
          <details>
            <summary>{t('View data', 'তথ্য দেখুন', 'डेटा देखें')}</summary>
            {points.map((p, i) => (
              <div className="between" key={i}>
                <span>{p.label}</span>
                <b>{p.value}</b>
              </div>
            ))}
          </details>
        </>
      ) : (
        <Empty>{t('No evidence yet', 'এখনও তথ্য নেই', 'अभी डेटा नहीं')}</Empty>
      )}
    </section>
  )
}
export default function Analytics() {
  const { t } = useUI(),
    d = useData(),
    h = d.history.slice().reverse()
  const current = new Map<string, number>(),
    days: Record<string, number> = {}
  const mastery = h.map((a, i) => {
    current.set(a.slug, a.after)
    const day = a.date.slice(0, 10)
    days[day] = (days[day] || 0) + 1
    return {
      label: '#' + (i + 1),
      value: Math.round(
        [...current.values()].reduce((x, y) => x + y, 0) / current.size,
      ),
    }
  })
  const gaps: Point[] = []
  for (const c of d.concepts) {
    const first = h.find((a) => a.slug === c.slug && a.after < 45)
    if (first && c.attempts > 1)
      gaps.push({ label: c.title, value: c.score! - first.after })
  }
  return (
    <div className="stack">
      <Title
        eyebrow={t('Recorded practice', 'অনুশীলন', 'अभ्यास')}
        title={t('Learning analytics', 'শেখার বিশ্লেষণ', 'सीखने का विश्लेषण')}
      />
      <div className="duo">
        <Chart
          title={t(
            'Mastery over time (%)',
            'সময়ের সঙ্গে দক্ষতা (%)',
            'समय के साथ दक्षता (%)',
          )}
          points={mastery.slice(-30)}
          line
        />
        <Chart
          title="Subject mastery · assessed topics (%)"
          points={Array.from(new Set(d.concepts.map((c) => c.course))).flatMap(
            (course) => {
              const scored = d.concepts.filter(
                (c) => c.course === course && c.score !== null,
              )
              return scored.length
                ? [
                    {
                      label: course,
                      value: Math.round(
                        scored.reduce((total, c) => total + (c.score ?? 0), 0) /
                          scored.length,
                      ),
                    },
                  ]
                : []
            },
          )}
        />
        <Chart
          title={t(
            'Topic mastery (%)',
            'বিষয়ভিত্তিক দক্ষতা (%)',
            'विषय दक्षता (%)',
          )}
          points={d.concepts
            .filter((c) => c.attempts)
            .map((c) => ({ label: c.title, value: c.score! }))}
        />
        <Chart
          title={t('Assessment scores', 'মূল্যায়নের ফল', 'मूल्यांकन अंक')}
          points={h
            .map((a, i) => ({
              label: '#' + (i + 1) + ' ' + a.slug,
              value: a.score,
            }))
            .slice(-20)}
          line
        />
        <Chart
          title={t('Answers per active day', 'দৈনিক উত্তর', 'दैनिक जवाब')}
          points={Object.entries(days)
            .slice(-14)
            .map(([label, value]) => ({ label, value }))}
        />
        <Chart
          title={t('Interview scores', 'ইন্টারভিউয়ের ফল', 'इंटरव्यू अंक')}
          points={d.interviews
            .filter((i) => i.score !== null)
            .reverse()
            .map((i) => ({
              label: '#' + i.id + ' ' + i.role,
              value: i.score!,
            }))}
          line
        />
        <Chart
          title={t(
            'Change since first weak score (points)',
            'প্রথম দুর্বল স্কোর থেকে পরিবর্তন',
            'पहले कमज़ोर अंक से बदलाव',
          )}
          points={gaps}
        />
      </div>
    </div>
  )
}
