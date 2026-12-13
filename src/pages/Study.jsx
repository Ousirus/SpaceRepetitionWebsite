import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import StudyCard from '../components/StudyCard'
import { RATINGS, buildQueue, previewLabel } from '../utils/scheduler'
import { todayStr } from '../utils/dates'

export default function Study() {
  const { deckId } = useParams()
  const { decks, cards, log, settings, reviewCard } = useStore()
  const deck = deckId ? decks.find((d) => d.id === deckId) : null

  // Oturum başında kuyruk bir kez oluşturulur (kart kimlikleri tutulur)
  const [queue, setQueue] = useState(() => {
    const today = todayStr()
    const newRemaining = Math.max(0, settings.newPerDay - (log[today]?.newSeen || 0))
    return buildQueue(cards, { deckId: deckId || null, newRemaining, today }).map((c) => c.id)
  })
  const [initialCount] = useState(queue.length)
  const [flipped, setFlipped] = useState(false)
  const [session, setSession] = useState({ answered: 0, correct: 0 })

  const current = cards.find((c) => c.id === queue[0])

  const rate = useCallback(
    (rating) => {
      if (!current) return
      reviewCard(current.id, rating)
      setSession((s) => ({ answered: s.answered + 1, correct: s.correct + (rating === 'again' ? 0 : 1) }))
      // "Tekrar" denen kart oturum sonuna eklenir; diğerleri kuyruktan çıkar
      setQueue((q) => (rating === 'again' ? [...q.slice(1), q[0]] : q.slice(1)))
      setFlipped(false)
    },
    [current, reviewCard],
  )

  // Klavye kısayolları: Boşluk = çevir, 1-4 = puanla
  useEffect(() => {
    function onKey(e) {
      if (e.target.closest?.('input, textarea')) return
      if (e.code === 'Space') {
        e.preventDefault()
        setFlipped((f) => !f)
      } else if (flipped) {
        const r = RATINGS.find((x) => x.hotkey === e.key)
        if (r) rate(r.key)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [flipped, rate])

  if (deckId && !deck) {
    return (
      <div className="panel text-center">
        <p>Deste bulunamadı.</p>
        <Link to="/desteler" className="btn-primary mt-4">
          Desteler'e dön
        </Link>
      </div>
    )
  }

  const title = deck ? deck.name : 'Tüm desteler'

  if (!current) {
    const finished = session.answered > 0
    return (
      <div className="panel mx-auto max-w-lg py-10 text-center">
        <p className="text-5xl">{finished ? '🎉' : '✅'}</p>
        <h1 className="mt-3 text-2xl font-bold">{finished ? 'Harika iş!' : 'Çalışılacak kart yok'}</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          {finished
            ? `${title} için bugünlük bitti. ${session.answered} cevap verdin, ${session.correct} tanesi doğruydu.`
            : `${title} için bugün bekleyen kart yok. Yeni kart ekleyebilir veya yarın gelebilirsin.`}
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <Link to="/" className="btn-primary">
            Panele dön
          </Link>
          {deck && (
            <Link to={`/desteler/${deck.id}`} className="btn-secondary">
              Kartları gör
            </Link>
          )}
        </div>
      </div>
    )
  }

  const progress = initialCount ? Math.min(100, Math.round(((initialCount - queue.length) / initialCount) * 100)) : 0

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <div className="flex items-center justify-between text-sm text-slate-500">
        <Link to="/" className="hover:underline">
          ← Çıkış
        </Link>
        <span className="truncate px-2 font-medium">{title}</span>
        <span>{queue.length} kaldı</span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full bg-indigo-500 transition-all" style={{ width: `${progress}%` }} />
      </div>

      <StudyCard front={current.front} back={current.back} flipped={flipped} onFlip={() => setFlipped((f) => !f)} />

      {!flipped ? (
        <button className="btn-primary w-full py-3 text-base" onClick={() => setFlipped(true)}>
          Cevabı göster <kbd className="rounded bg-indigo-500/40 px-1.5 text-xs">Boşluk</kbd>
        </button>
      ) : (
        <div className="grid grid-cols-4 gap-2">
          {RATINGS.map((r) => (
            <button key={r.key} className={`btn flex-col gap-0 py-3 ${r.style}`} onClick={() => rate(r.key)}>
              <span className="text-base font-semibold">{r.label}</span>
              <span className="text-[11px] font-normal opacity-90">{previewLabel(current, r.key)}</span>
              <kbd className="mt-1 hidden rounded bg-black/20 px-1.5 text-[10px] sm:inline">{r.hotkey}</kbd>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
