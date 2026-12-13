import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext'

export default function Decks() {
  const { decks, cards, addDeck, deleteDeck } = useStore()
  const [name, setName] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim()) return
    addDeck(name)
    setName('')
  }

  function handleDelete(deck, count) {
    if (window.confirm(`"${deck.name}" destesi ve içindeki ${count} kart silinsin mi? Bu işlem geri alınamaz.`)) {
      deleteDeck(deck.id)
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Desteler</h1>

      <form onSubmit={handleSubmit} className="panel flex flex-col gap-3 sm:flex-row">
        <input
          className="input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Yeni deste adı (ör. İngilizce Kelimeler)"
          maxLength={60}
          aria-label="Deste adı"
        />
        <button className="btn-primary shrink-0" disabled={!name.trim()}>
          Deste oluştur
        </button>
      </form>

      {decks.length === 0 ? (
        <p className="py-8 text-center text-slate-500">Henüz deste yok. Yukarıdan ilk destenizi oluşturun.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {decks.map((deck) => {
            const count = cards.filter((c) => c.deckId === deck.id).length
            return (
              <li key={deck.id} className="panel flex flex-col justify-between gap-4">
                <div>
                  <Link to={`/desteler/${deck.id}`} className="text-lg font-semibold hover:text-indigo-600">
                    {deck.name}
                  </Link>
                  <p className="text-sm text-slate-500">{count} kart</p>
                </div>
                <div className="flex gap-2">
                  <Link to={`/desteler/${deck.id}`} className="btn-secondary flex-1">
                    Kartlar
                  </Link>
                  <Link to={`/calis/${deck.id}`} className="btn-primary flex-1">
                    Çalış
                  </Link>
                  <button className="btn-danger" onClick={() => handleDelete(deck, count)} aria-label={`${deck.name} destesini sil`}>
                    Sil
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
