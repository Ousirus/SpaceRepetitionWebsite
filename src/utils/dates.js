// Tüm tarihler yerel saate göre "YYYY-MM-DD" biçiminde tutulur.

const pad = (n) => String(n).padStart(2, '0')

export function toDateStr(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function todayStr() {
  return toDateStr(new Date())
}

export function addDays(dateStr, days) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  date.setDate(date.getDate() + days)
  return toDateStr(date)
}

export function lastNDays(n, endStr = todayStr()) {
  const out = []
  for (let i = n - 1; i >= 0; i--) out.push(addDays(endStr, -i))
  return out
}

export function shortLabel(dateStr) {
  const [, m, d] = dateStr.split('-')
  return `${d}.${m}`
}

export function formatInterval(days) {
  if (days <= 0) return 'Bugün'
  if (days === 1) return '1 gün'
  if (days < 30) return `${days} gün`
  if (days < 365) return `${Math.round(days / 30)} ay`
  return `${(days / 365).toFixed(1).replace('.', ',')} yıl`
}

export function formatDueDate(dateStr, today = todayStr()) {
  if (dateStr <= today) return 'Bugün'
  if (dateStr === addDays(today, 1)) return 'Yarın'
  const [y, m, d] = dateStr.split('-')
  return `${d}.${m}.${y}`
}
