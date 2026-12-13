import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import CardForm from '../components/CardForm'
import { parseCards } from '../utils/importCsv'
import { isNew } from '../utils/scheduler'
import { formatDueDate } from '../utils/dates'

export default function DeckDetail() {
  const { deckId } = useParams()
  const navigate = useNavigate()
  const { decks, cards, renameDeck, deleteDeck, addCard, addCards, updateCard, deleteCard, resetCardProgress } = useStore()

  const deck = decks.find((d) => d.id === deckId)
  const [query, setQuery] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [renaming, setRenaming] = useState(false)
  const [nameDraft, setNameDraft] = useState('')
  const [importText, setImportText] = useState('')
  const [importMsg, setImportMsg] = useState('')
  const [showImport, setShowImport] = useState(false)

  const deckCards = useMemo(() => cards.filter((c) => c.deckId === deckId), [cards, deckId])
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = [...deckCards].sort((a, b) => b.createdAt - a.createdAt)
    return q ? list.filter((c) => c.front.toLowerCase().includes(q) || c.back.toLowerCase().includes(q)) : list
  }, [deckCards, query])

  if (!deck) {
    return (
      <div className="panel text-center">
        <p>Deste bulunamadı.</p>
        <Link to="/desteler" className="btn-primary mt-4">
          Desteler'e dön
        </Link>
      </div>
    )
  }

  function saveName(e) {
    e.preventDefault()
    if (nameDraft.trim()) renameDeck(deck.id, nameDraft)
    setRenaming(false)
  }

  function handleImport() {
    const { cards: parsed, skipped } = parseCards(importText)
    if (parsed.length === 0) {
      setImportMsg('Geçerli satır bulunamadı. Her satır "ön;arka" biçiminde olmalı.')
      return
    }
    addCards(deck.id, parsed)
    setImportText('')
    setImportMsg(`${parsed.length} kart eklendi${skipped ? `, ${skipped} satır atlandı` : ''}.`)
  }

  function handleFile(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setImportText(String(reader.result || ''))
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div className="space-y-6">
      <div>
        <Link to="/desteler" className="text-sm text-slate-500 hover:underline">
          ← Desteler
        </Link>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          {renaming ? (
            <form onSubmit={saveName} className="flex flex-1 gap-2">
              <input className="input" value={nameDraft} onChange={(e) => setNameDraft(e.target.value)} autoFocus maxLength={60} />
              <button className="btn-primary">Kaydet</button>
              <button type="button" className="btn-secondary" onClick={() => setRenaming(false)}>
                Vazgeç
              </button>
            </form>
          ) : (
            <>
              <div>
                <h1 className="text-2xl font-bold">{deck.name}</h1>
                <p className="text-sm text-slate-500">{deckCards.length} kart</p>
              </div>
              <div className="flex gap-2">
                <button
                  className="btn-secondary"
                  onClick={() => {
                    setNameDraft(deck.name)
                    setRenaming(true)
                  }}
                >
                  Yeniden adlandır
                </button>
                <button
                  className="btn-danger"
                  onClick={() => {
                    if (window.confirm(`"${deck.name}" destesi ve tüm kartları silinsin mi?`)) {
                      deleteDeck(deck.id)
                      navigate('/desteler')
                    }
                  }}
                >
                  Sil
                </button>
                <Link to={`/calis/${deck.id}`} className="btn-primary">
                  Çalış
                </Link>
              </div>
            </>
          )}
        </div>
      </div>

      <section className="panel">
        <h2 className="mb-3 font-semibold">Yeni kart</h2>
        <CardForm onSubmit={(f, b) => addCard(deck.id, f, b)} />
      </section>

      <section className="panel">
        <button className="flex w-full items-center justify-between font-semibold" onClick={() => setShowImport((s) => !s)} aria-expanded={showImport}>
          Toplu içe aktar
          <span className="text-slate-400">{showImport ? '−' : '+'}</span>
        </button>
        {showImport && (
          <div className="mt-3 space-y-3">
            <p className="text-sm text-slate-500">
              Her satıra bir kart yaz: <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">ön;arka</code> (ayraç: noktalı virgül,
              virgül veya TAB). Excel / Google Sheets'ten kopyaladığın iki sütun da çalışır.
            </p>
            <textarea
              className="input min-h-32 font-mono"
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder={'apple;elma\nbook;kitap\nwater;su'}
            />
            <div className="flex flex-wrap items-center gap-2">
              <button className="btn-primary" onClick={handleImport} disabled={!importText.trim()}>
                İçe aktar
              </button>
              <label className="btn-secondary cursor-pointer">
                Dosyadan yükle (.csv / .txt)
                <input type="file" accept=".csv,.txt,.tsv,text/plain,text/csv" className="hidden" onChange={handleFile} />
              </label>
              {importMsg && <span className="text-sm text-emerald-600 dark:text-emerald-400">{importMsg}</span>}
            </div>
          </div>
        )}
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-semibold">Kartlar ({filtered.length})</h2>
          <input
            className="input max-w-56"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Kartlarda ara…"
            aria-label="Kartlarda ara"
          />
        </div>

        {filtered.length === 0 ? (
          <p className="py-6 text-center text-slate-500">{deckCards.length === 0 ? 'Bu destede henüz kart yok.' : 'Eşleşen kart yok.'}</p>
        ) : (
          <ul className="space-y-2">
            {filtered.map((c) => (
              <li key={c.id} className="panel py-4">
                {editingId === c.id ? (
                  <CardForm
                    initial={c}
                    submitLabel="Güncelle"
                    onSubmit={(f, b) => {
                      updateCard(c.id, f, b)
                      setEditingId(null)
                    }}
                    onCancel={() => setEditingId(null)}
                  />
                ) : (
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="whitespace-pre-wrap break-words font-medium">{c.front}</p>
                      <p className="whitespace-pre-wrap break-words text-slate-600 dark:text-slate-400">{c.back}</p>
                      <p className="mt-2 text-xs text-slate-400">
                        {isNew(c) ? 'Yeni' : `Sonraki tekrar: ${formatDueDate(c.dueDate)} · aralık ${c.interval} gün`}
                      </p>
                    </div>
                    <div className="flex gap-1.5">
                      <button className="btn-secondary px-3 py-1.5" onClick={() => setEditingId(c.id)}>
                        Düzenle
                      </button>
                      {!isNew(c) && (
                        <button
                          className="btn-secondary px-3 py-1.5"
                          title="İlerlemeyi sıfırla"
                          onClick={() => resetCardProgress(c.id)}
                        >
                          Sıfırla
                        </button>
                      )}
                      <button
                        className="btn-danger px-3 py-1.5"
                        onClick={() => {
                          if (window.confirm('Bu kart silinsin mi?')) deleteCard(c.id)
                        }}
                      >
                        Sil
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
