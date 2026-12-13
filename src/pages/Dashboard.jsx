import { Link, useNavigate } from 'react-router-dom'
import { useMemo } from 'react'
import { useStore } from '../context/StoreContext'
import StatCard from '../components/StatCard'
import { buildQueue, isNew } from '../utils/scheduler'
import { computeStreak } from '../utils/stats'
import { todayStr } from '../utils/dates'

export default function Dashboard() {
  const { decks, cards, log, settings, addSampleDeck } = useStore()
  const navigate = useNavigate()
  const today = todayStr()

  const newRemaining = Math.max(0, settings.newPerDay - (log[today]?.newSeen || 0))

  const { dueTotal, perDeck } = useMemo(() => {
    const total = buildQueue(cards, { newRemaining, today }).length
    const rows = decks.map((d) => {
      const q = buildQueue(cards, { deckId: d.id, newRemaining, today })
      const fresh = q.filter(isNew).length
      return {
        deck: d,
        total: cards.filter((c) => c.deckId === d.id).length,
        due: q.length,
        fresh,
        review: q.length - fresh,
      }
    })
    return { dueTotal: total, perDeck: rows }
  }, [cards, decks, newRemaining, today])

  const reviewedToday = log[today]?.reviewed || 0
  const streak = computeStreak(log)

  if (decks.length === 0) {
    return (
      <div className="panel mx-auto max-w-lg py-10 text-center">
        <h1 className="text-2xl font-bold">Hoş geldin! 👋</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          Kartlarım ile kendi flashcard'larını yükle, aralıklı tekrar sayesinde her gün doğru zamanda tekrar et.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <Link to="/desteler" className="btn-primary">
            İlk destemi oluştur
          </Link>
          <button
            className="btn-secondary"
            onClick={() => {
              const deck = addSampleDeck()
              navigate(`/desteler/${deck.id}`)
            }}
          >
            Örnek deste ekle
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <section className="panel flex flex-col items-start justify-between gap-4 bg-gradient-to-br from-indigo-600 to-violet-600 text-white sm:flex-row sm:items-center dark:border-indigo-900">
        <div>
          <p className="text-sm text-indigo-100">Bugün</p>
          <h1 className="text-3xl font-bold">
            {dueTotal > 0 ? `${dueTotal} kart seni bekliyor` : 'Bugünlük hepsi tamam 🎉'}
          </h1>
          <p className="mt-1 text-sm text-indigo-100">
            {dueTotal > 0
              ? 'Hazır olduğunda başla, birkaç dakika yeter.'
              : 'Yeni kart ekleyebilir ya da yarın tekrar gelebilirsin.'}
          </p>
        </div>
        {dueTotal > 0 && (
          <Link to="/calis" className="btn bg-white px-6 py-3 text-base text-indigo-700 hover:bg-indigo-50">
            Çalışmaya başla
          </Link>
        )}
      </section>

      <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Bugün çalışılan" value={reviewedToday} />
        <StatCard label="Seri" value={`${streak} gün`} accent="text-orange-500" />
        <StatCard label="Toplam kart" value={cards.length} accent="text-emerald-600 dark:text-emerald-400" />
        <StatCard label="Deste" value={decks.length} accent="text-sky-600 dark:text-sky-400" />
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Desteler</h2>
          <Link to="/desteler" className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400">
            Tümünü yönet
          </Link>
        </div>
        <ul className="space-y-2">
          {perDeck.map(({ deck, total, due, fresh, review }) => (
            <li key={deck.id} className="panel flex flex-wrap items-center justify-between gap-3 py-4">
              <div className="min-w-0">
                <Link to={`/desteler/${deck.id}`} className="block truncate font-medium hover:text-indigo-600">
                  {deck.name}
                </Link>
                <p className="text-xs text-slate-500">{total} kart</p>
              </div>
              <div className="flex items-center gap-2">
                {review > 0 && <span className="badge bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">{review} tekrar</span>}
                {fresh > 0 && <span className="badge bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300">{fresh} yeni</span>}
                {due === 0 && <span className="badge bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">Tamam</span>}
                <Link to={`/calis/${deck.id}`} className={due > 0 ? 'btn-primary' : 'btn-secondary'} aria-disabled={due === 0}>
                  Çalış
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
