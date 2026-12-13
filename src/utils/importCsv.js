// "ön;arka" biçimindeki satırları kartlara çevirir.
// Ayraç olarak sekme (TAB), noktalı virgül veya virgül kabul edilir.

const DELIMITERS = ['\t', ';', ',']

export function parseCards(text) {
  const cards = []
  let skipped = 0

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line) continue

    const delim = DELIMITERS.find((d) => line.includes(d))
    if (!delim) {
      skipped++
      continue
    }
    const idx = line.indexOf(delim)
    const front = line.slice(0, idx).trim().replace(/^"|"$/g, '')
    const back = line.slice(idx + 1).trim().replace(/^"|"$/g, '')
    if (!front || !back) {
      skipped++
      continue
    }
    cards.push({ front, back })
  }

  return { cards, skipped }
}
