import { createContext, useCallback, useContext, useEffect, useMemo } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { newCardFields, schedule, isNew } from '../utils/scheduler'
import { todayStr } from '../utils/dates'

const StoreContext = createContext(null)

const DEFAULT_SETTINGS = { newPerDay: 20, theme: 'light' }

const uid = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

const SAMPLE_CARDS = [
  ['Merhaba', 'Hello'],
  ['Teşekkür ederim', 'Thank you'],
  ['Kitap', 'Book'],
  ['Su', 'Water'],
  ['Güzel', 'Beautiful'],
  ['Arkadaş', 'Friend'],
  ['Öğrenmek', 'To learn'],
  ['Hatırlamak', 'To remember'],
]

export function StoreProvider({ children }) {
  const [decks, setDecks] = useLocalStorage('fc.decks', [])
  const [cards, setCards] = useLocalStorage('fc.cards', [])
  const [log, setLog] = useLocalStorage('fc.log', {})
  const [settings, setSettings] = useLocalStorage('fc.settings', DEFAULT_SETTINGS)

  // Tema: <html> üzerine "dark" sınıfı eklenir
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark')
  }, [settings.theme])

  // ---- Desteler ----
  const addDeck = useCallback(
    (name) => {
      const deck = { id: uid(), name: name.trim(), createdAt: Date.now() }
      setDecks((d) => [...d, deck])
      return deck
    },
    [setDecks],
  )

  const renameDeck = useCallback(
    (id, name) => setDecks((d) => d.map((x) => (x.id === id ? { ...x, name: name.trim() } : x))),
    [setDecks],
  )

  const deleteDeck = useCallback(
    (id) => {
      setDecks((d) => d.filter((x) => x.id !== id))
      setCards((c) => c.filter((x) => x.deckId !== id))
    },
    [setDecks, setCards],
  )

  // ---- Kartlar ----
  const addCard = useCallback(
    (deckId, front, back) =>
      setCards((c) => [
        ...c,
        { id: uid(), deckId, front: front.trim(), back: back.trim(), createdAt: Date.now(), ...newCardFields() },
      ]),
    [setCards],
  )

  const addCards = useCallback(
    (deckId, list) => {
      const base = Date.now()
      setCards((c) => [
        ...c,
        ...list.map((x, i) => ({
          id: uid(),
          deckId,
          front: x.front,
          back: x.back,
          createdAt: base + i,
          ...newCardFields(),
        })),
      ])
    },
    [setCards],
  )

  const updateCard = useCallback(
    (id, front, back) =>
      setCards((c) => c.map((x) => (x.id === id ? { ...x, front: front.trim(), back: back.trim() } : x))),
    [setCards],
  )

  const deleteCard = useCallback((id) => setCards((c) => c.filter((x) => x.id !== id)), [setCards])

  const resetCardProgress = useCallback(
    (id) => setCards((c) => c.map((x) => (x.id === id ? { ...x, ...newCardFields() } : x))),
    [setCards],
  )

  // ---- Çalışma ----
  const reviewCard = useCallback(
    (id, rating) => {
      const today = todayStr()
      const current = cards.find((c) => c.id === id)
      if (!current) return
      const wasNew = isNew(current)
      setCards((all) => all.map((c) => (c.id === id ? schedule(c, rating, today) : c)))
      setLog((l) => {
        const prev = l[today] || { reviewed: 0, correct: 0, newSeen: 0 }
        return {
          ...l,
          [today]: {
            reviewed: prev.reviewed + 1,
            correct: prev.correct + (rating === 'again' ? 0 : 1),
            newSeen: prev.newSeen + (wasNew ? 1 : 0),
          },
        }
      })
    },
    [cards, setCards, setLog],
  )

  // ---- Ayarlar / yedekleme ----
  const updateSettings = useCallback((patch) => setSettings((s) => ({ ...s, ...patch })), [setSettings])

  const addSampleDeck = useCallback(() => {
    const deck = addDeck('Örnek: İngilizce Kelimeler')
    addCards(
      deck.id,
      SAMPLE_CARDS.map(([front, back]) => ({ front, back })),
    )
    return deck
  }, [addDeck, addCards])

  const exportData = useCallback(
    () => JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), decks, cards, log, settings }, null, 2),
    [decks, cards, log, settings],
  )

  const importData = useCallback(
    (json) => {
      const data = JSON.parse(json)
      if (!Array.isArray(data.decks) || !Array.isArray(data.cards)) {
        throw new Error('Geçersiz yedek dosyası')
      }
      setDecks(data.decks)
      setCards(data.cards)
      setLog(data.log && typeof data.log === 'object' ? data.log : {})
      if (data.settings) setSettings({ ...DEFAULT_SETTINGS, ...data.settings })
    },
    [setDecks, setCards, setLog, setSettings],
  )

  const resetAll = useCallback(() => {
    setDecks([])
    setCards([])
    setLog({})
  }, [setDecks, setCards, setLog])

  const value = useMemo(
    () => ({
      decks,
      cards,
      log,
      settings,
      addDeck,
      renameDeck,
      deleteDeck,
      addCard,
      addCards,
      updateCard,
      deleteCard,
      resetCardProgress,
      reviewCard,
      updateSettings,
      addSampleDeck,
      exportData,
      importData,
      resetAll,
    }),
    [
      decks, cards, log, settings,
      addDeck, renameDeck, deleteDeck, addCard, addCards, updateCard, deleteCard,
      resetCardProgress, reviewCard, updateSettings, addSampleDeck, exportData, importData, resetAll,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore, StoreProvider içinde kullanılmalı')
  return ctx
}
