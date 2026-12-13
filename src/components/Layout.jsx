import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'

const links = [
  { to: '/', label: 'Panel', end: true },
  { to: '/desteler', label: 'Desteler' },
  { to: '/istatistik', label: 'İstatistik' },
  { to: '/ayarlar', label: 'Ayarlar' },
]

export default function Layout() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <NavLink to="/" className="flex items-center gap-2 text-lg font-bold text-indigo-600 dark:text-indigo-400">
            <img src="/favicon.svg" alt="" className="h-7 w-7" />
            Kartlarım
          </NavLink>
          <nav className="flex gap-1" aria-label="Ana menü">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6">
        <Outlet />
      </main>

      <footer className="py-6 text-center text-xs text-slate-400">
        Veriler yalnızca bu tarayıcıda (LocalStorage) saklanır.
      </footer>
    </div>
  )
}
