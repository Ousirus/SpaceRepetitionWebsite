import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Decks from './pages/Decks'
import DeckDetail from './pages/DeckDetail'
import Study from './pages/Study'
import Stats from './pages/Stats'
import Settings from './pages/Settings'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="desteler" element={<Decks />} />
        <Route path="desteler/:deckId" element={<DeckDetail />} />
        <Route path="calis" element={<Study />} />
        <Route path="calis/:deckId" element={<Study />} />
        <Route path="istatistik" element={<Stats />} />
        <Route path="ayarlar" element={<Settings />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
