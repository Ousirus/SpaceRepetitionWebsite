import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="panel mx-auto max-w-md py-10 text-center">
      <p className="text-5xl font-bold text-indigo-500">404</p>
      <p className="mt-2 text-slate-600 dark:text-slate-400">Aradığın sayfa bulunamadı.</p>
      <Link to="/" className="btn-primary mt-6">
        Panele dön
      </Link>
    </div>
  )
}
