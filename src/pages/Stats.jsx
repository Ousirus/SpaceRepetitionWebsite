import { useMemo } from 'react'
import { useStore } from '../context/StoreContext'
import StatCard from '../components/StatCard'
import StatsChart from '../components/StatsChart'
import { computeStreak, totals } from '../utils/stats'
import { isNew } from '../utils/scheduler'
import { todayStr } from '../utils/dates'

export default function Stats() {
  const { cards, log } = useStore()
  const today = todayStr()

  const { reviewed, rate } = useMemo(() => totals(log), [log])
  const breakdown = useMemo(() => {
    let fresh = 0
    let learning = 0
    let mature = 0
    for (const c of cards) {
      if (isNew(c)) fresh++
      else if (c.interval >= 21) mature++
      else learning++
    }
    return { fresh, learning, mature }
  }, [cards])

  const todayEntry = log[today]
  const todayRate = todayEntry?.reviewed ? Math.round((todayEntry.correct / todayEntry.reviewed) * 100) : 0

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">İstatistikler</h1>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Bugün" value={todayEntry?.reviewed || 0} hint={todayEntry ? `%${todayRate} başarı` : 'Henüz çalışılmadı'} />
        <StatCard label="Seri" value={`${computeStreak(log)} gün`} accent="text-orange-500" />
        <StatCard label="Toplam tekrar" value={reviewed} accent="text-emerald-600 dark:text-emerald-400" />
        <StatCard label="Genel başarı" value={reviewed ? `%${rate}` : '–'} accent="text-sky-600 dark:text-sky-400" />
      </div>

      <section className="panel">
        <h2 className="mb-4 font-semibold">Son 14 gün</h2>
        <StatsChart log={log} days={14} />
      </section>

      <section className="panel">
        <h2 className="mb-4 font-semibold">Kart durumu ({cards.length})</h2>
        {cards.length === 0 ? (
          <p className="text-sm text-slate-500">Henüz kart yok.</p>
        ) : (
          <>
            <div className="flex h-4 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div className="bg-sky-500" style={{ width: `${(breakdown.fresh / cards.length) * 100}%` }} />
              <div className="bg-amber-500" style={{ width: `${(breakdown.learning / cards.length) * 100}%` }} />
              <div className="bg-emerald-500" style={{ width: `${(breakdown.mature / cards.length) * 100}%` }} />
            </div>
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-slate-600 dark:text-slate-400">
              <li><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm bg-sky-500" />Yeni: {breakdown.fresh}</li>
              <li><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm bg-amber-500" />Öğreniliyor: {breakdown.learning}</li>
              <li><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm bg-emerald-500" />Olgun (21+ gün): {breakdown.mature}</li>
            </ul>
          </>
        )}
      </section>
    </div>
  )
}
