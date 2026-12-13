import { useEffect, useRef, useState } from 'react'

// Hem yeni kart eklemek hem de var olanı düzenlemek için kullanılır.
export default function CardForm({ initial, onSubmit, onCancel, submitLabel = 'Kart ekle' }) {
  const [front, setFront] = useState(initial?.front || '')
  const [back, setBack] = useState(initial?.back || '')
  const frontRef = useRef(null)

  useEffect(() => {
    if (initial) frontRef.current?.focus()
  }, [initial])

  const canSubmit = front.trim() && back.trim()

  function handleSubmit(e) {
    e.preventDefault()
    if (!canSubmit) return
    onSubmit(front, back)
    if (!initial) {
      setFront('')
      setBack('')
      frontRef.current?.focus()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-slate-500">Ön yüz</span>
          <textarea
            ref={frontRef}
            className="input min-h-20"
            value={front}
            onChange={(e) => setFront(e.target.value)}
            placeholder="Soru veya kelime"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-slate-500">Arka yüz</span>
          <textarea
            className="input min-h-20"
            value={back}
            onChange={(e) => setBack(e.target.value)}
            placeholder="Cevap veya anlam"
          />
        </label>
      </div>
      <div className="flex gap-2">
        <button type="submit" className="btn-primary" disabled={!canSubmit}>
          {submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Vazgeç
          </button>
        )}
      </div>
    </form>
  )
}
