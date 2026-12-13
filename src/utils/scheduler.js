// Basitleştirilmiş SM-2 (aralıklı tekrar) algoritması.
// Her cevaba göre kartın bir sonraki tekrar tarihi hesaplanır.

import { addDays, todayStr, formatInterval } from './dates'

export const RATINGS = [
  { key: 'again', label: 'Tekrar', hotkey: '1', style: 'bg-rose-500 hover:bg-rose-600 text-white' },
  { key: 'hard', label: 'Zor', hotkey: '2', style: 'bg-amber-500 hover:bg-amber-600 text-white' },
  { key: 'good', label: 'İyi', hotkey: '3', style: 'bg-emerald-500 hover:bg-emerald-600 text-white' },
  { key: 'easy', label: 'Kolay', hotkey: '4', style: 'bg-sky-500 hover:bg-sky-600 text-white' },
]

export const MIN_EASE = 1.3
export const DEFAULT_EASE = 2.5

export function newCardFields() {
  return {
    interval: 0, // gün
    ease: DEFAULT_EASE,
    repetitions: 0,
    dueDate: todayStr(),
    lastReviewed: null, // null = hiç çalışılmadı (yeni kart)
  }
}

export function isNew(card) {
  return card.lastReviewed == null
}

export function schedule(card, rating, today = todayStr()) {
  let { interval, ease, repetitions } = card

  switch (rating) {
    case 'again':
      repetitions = 0
      interval = 0 // bugün yeniden çıkar
      ease = Math.max(MIN_EASE, ease - 0.2)
      break
    case 'hard':
      interval = Math.max(1, Math.round(interval * 1.2))
      ease = Math.max(MIN_EASE, ease - 0.15)
      break
    case 'good':
      if (repetitions === 0) interval = 1
      else if (repetitions === 1) interval = 6
      else interval = Math.max(interval + 1, Math.round(interval * ease))
      repetitions += 1
      break
    case 'easy':
      if (repetitions === 0) interval = 3
      else interval = Math.max(interval + 2, Math.round(interval * ease * 1.3))
      ease = ease + 0.15
      repetitions += 1
      break
    default:
      throw new Error(`Bilinmeyen puan: ${rating}`)
  }

  return {
    ...card,
    interval,
    ease: Math.round(ease * 100) / 100,
    repetitions,
    dueDate: addDays(today, interval),
    lastReviewed: today,
  }
}

// Butonların altında "bir sonraki tekrar" önizlemesi göstermek için
export function previewLabel(card, rating) {
  return formatInterval(schedule(card, rating).interval)
}

// Bugün çalışılacak kartların sırası: önce tekrarlar, sonra limit kadar yeni kart
export function buildQueue(cards, { deckId = null, newRemaining = 20, today = todayStr() } = {}) {
  const pool = deckId ? cards.filter((c) => c.deckId === deckId) : cards
  const reviews = pool
    .filter((c) => !isNew(c) && c.dueDate <= today)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
  const fresh = pool
    .filter(isNew)
    .sort((a, b) => a.createdAt - b.createdAt)
    .slice(0, Math.max(0, newRemaining))
  return [...reviews, ...fresh]
}
