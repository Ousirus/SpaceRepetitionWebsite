import { useRef, useState } from 'react'
import { useStore } from '../context/StoreContext'

export default function Settings() {
  const { settings, updateSettings, exportData, importData, resetAll } = useStore()
  const fileRef = useRef(null)
  const [msg, setMsg] = useState(null)

  function handleExport() {
    const blob = new Blob([exportData()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `kartlarim-yedek-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    setMsg({ ok: true, text: 'Yedek dosyası indirildi.' })
  }

  function handleImport(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!window.confirm('Mevcut tüm veriler yedekteki verilerle değiştirilecek. Devam edilsin mi?')) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        importData(String(reader.result))
        setMsg({ ok: true, text: 'Yedek başarıyla yüklendi.' })
      } catch (err) {
        setMsg({ ok: false, text: `Yedek yüklenemedi: ${err.message}` })
      }
    }
    reader.readAsText(file)
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Ayarlar</h1>

      <section className="panel space-y-5">
        <div>
          <label htmlFor="newPerDay" className="block font-medium">
            Günlük yeni kart limiti
          </label>
          <p className="text-sm text-slate-500">Her gün çalışmaya eklenecek en fazla yeni kart sayısı.</p>
          <input
            id="newPerDay"
            type="number"
            min={0}
            max={500}
            className="input mt-2 max-w-32"
            value={settings.newPerDay}
            onChange={(e) => updateSettings({ newPerDay: Math.max(0, Math.min(500, Number(e.target.value) || 0)) })}
          />
        </div>

        <div>
          <p className="font-medium">Tema</p>
          <div className="mt-2 flex gap-2">
            {[
              ['light', 'Açık'],
              ['dark', 'Koyu'],
            ].map(([value, label]) => (
              <button
                key={value}
                className={settings.theme === value ? 'btn-primary' : 'btn-secondary'}
                onClick={() => updateSettings({ theme: value })}
                aria-pressed={settings.theme === value}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="panel space-y-3">
        <h2 className="font-semibold">Yedekleme</h2>
        <p className="text-sm text-slate-500">
          Veriler yalnızca bu tarayıcıda saklanır. Tarayıcı verilerini temizlersen kaybolur; düzenli olarak yedek almanı öneririz.
        </p>
        <div className="flex flex-wrap gap-2">
          <button className="btn-primary" onClick={handleExport}>
            Yedeği indir (JSON)
          </button>
          <button className="btn-secondary" onClick={() => fileRef.current?.click()}>
            Yedekten yükle
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={handleImport} />
        </div>
        {msg && <p className={`text-sm ${msg.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600'}`}>{msg.text}</p>}
      </section>

      <section className="panel space-y-3">
        <h2 className="font-semibold text-rose-600">Tehlikeli bölge</h2>
        <button
          className="btn-danger"
          onClick={() => {
            if (window.confirm('Tüm desteler, kartlar ve istatistikler silinecek. Emin misin?')) {
              resetAll()
              setMsg({ ok: true, text: 'Tüm veriler silindi.' })
            }
          }}
        >
          Tüm verileri sil
        </button>
      </section>
    </div>
  )
}
