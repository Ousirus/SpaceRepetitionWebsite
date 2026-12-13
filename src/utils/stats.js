import { addDays, todayStr } from './dates'

// Üst üste çalışılan gün sayısı. Bugün henüz çalışılmadıysa dünden geriye sayar.
export function computeStreak(log, today = todayStr()) {
  let day = log[today]?.reviewed > 0 ? today : addDays(today, -1)
  let streak = 0
  while (log[day]?.reviewed > 0) {
    streak++
    day = addDays(day, -1)
  }
  return streak
}

export function totals(log) {
  let reviewed = 0
  let correct = 0
  for (const entry of Object.values(log)) {
    reviewed += entry.reviewed || 0
    correct += entry.correct || 0
  }
  return { reviewed, correct, rate: reviewed ? Math.round((correct / reviewed) * 100) : 0 }
}
