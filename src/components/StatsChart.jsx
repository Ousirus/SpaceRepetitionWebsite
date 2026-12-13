import { lastNDays, shortLabel } from '../utils/dates'

// Son N günün çalışılan kart sayısını gösteren basit çubuk grafik
export default function StatsChart({ log, days = 14 }) {
  const dates = lastNDays(days)
  const rows = dates.map((d) => ({
    date: d,
    reviewed: log[d]?.reviewed || 0,
    correct: log[d]?.correct || 0,
  }))
  const max = Math.max(1, ...rows.map((r) => r.reviewed))

  return (
    <div>
      <div className="flex h-44 items-end gap-1.5" role="img" aria-label={`Son ${days} günde çalışılan kartlar`}>
        {rows.map((r) => {
          const h = (r.reviewed / max) * 100
          const ch = r.reviewed ? (r.correct / r.reviewed) * h : 0
          return (
            <div key={r.date} className="group relative flex h-full flex-1 flex-col justify-end">
              <div
                className="relative w-full overflow-hidden rounded-t bg-rose-300 dark:bg-rose-500/60"
                style={{ height: `${h}%`, minHeight: r.reviewed ? 4 : 0 }}
                title={`${shortLabel(r.date)}: ${r.reviewed} kart, ${r.correct} doğru`}
              >
                <div className="absolute bottom-0 w-full bg-indigo-500" style={{ height: h ? `${(ch / h) * 100}%` : 0 }} />
              </div>
              <span className="pointer-events-none absolute -top-5 left-1/2 hidden -translate-x-1/2 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-white group-hover:block">
                {r.reviewed}
              </span>
            </div>
          )
        })}
      </div>
      <div className="mt-2 flex gap-1.5">
        {rows.map((r, i) => (
          <span key={r.date} className="flex-1 text-center text-[10px] text-slate-400">
            {i % 2 === (days % 2 === 0 ? 1 : 0) ? shortLabel(r.date) : ''}
          </span>
        ))}
      </div>
      <div className="mt-3 flex gap-4 text-xs text-slate-500 dark:text-slate-400">
        <span className="flex items-center gap-1.5">
          <i className="inline-block h-2.5 w-2.5 rounded-sm bg-indigo-500" /> Doğru
        </span>
        <span className="flex items-center gap-1.5">
          <i className="inline-block h-2.5 w-2.5 rounded-sm bg-rose-300 dark:bg-rose-500/60" /> Tekrar gereken
        </span>
      </div>
    </div>
  )
}
