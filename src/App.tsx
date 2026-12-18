import { Route, Routes } from 'react-router'
import Layout from './components/Layout'
import AboutPage from './pages/AboutPage'
import ExaminationPage from './pages/ExaminationPage'
import HistoryPage from './pages/HistoryPage'
import PrivacyPage from './pages/PrivacyPage'
import ResultPage from './pages/ResultPage'
import TopPage from './pages/TopPage'

// Paths are defined in navigation.ts; the route paths here are the same without the leading slash.
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<TopPage />} />
        <Route path="examination" element={<ExaminationPage />} />
        <Route path="result" element={<ResultPage />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="privacy" element={<PrivacyPage />} />
        <Route path="*" element={<TopPage />} />
      </Route>
    </Routes>
  )
}
