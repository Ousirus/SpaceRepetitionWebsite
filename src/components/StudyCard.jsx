// Ön yüzü gösterir; "flipped" olunca 3B dönerek arka yüzü gösterir.
export default function StudyCard({ front, back, flipped, onFlip }) {
  return (
    <div className="flip-scene">
      <div
        className={`flip-card ${flipped ? 'is-flipped' : ''}`}
        onClick={onFlip}
        role="button"
        tabIndex={0}
        aria-label={flipped ? 'Kartın arka yüzü' : 'Kartı çevirmek için tıkla'}
        onKeyDown={(e) => {
          if (e.key === 'Enter') onFlip()
        }}
      >
        <Face label="Ön" text={front} className="flip-face" />
        <Face
          label="Arka"
          text={back}
          className="flip-face flip-back"
          colors="border-indigo-300 bg-indigo-50 dark:border-indigo-800 dark:bg-indigo-950"
        />
      </div>
    </div>
  )
}

const FRONT_COLORS = 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'

function Face({ label, text, className = '', colors = FRONT_COLORS }) {
  return (
    <div
      className={`flex min-h-64 cursor-pointer select-none flex-col items-center justify-center rounded-3xl border p-8 text-center shadow-lg ${colors} ${className}`}
    >
      <span className="mb-4 text-xs font-semibold uppercase tracking-widest text-slate-400">{label}</span>
      <p className="whitespace-pre-wrap break-words text-2xl font-semibold leading-snug sm:text-3xl">{text}</p>
    </div>
  )
}
