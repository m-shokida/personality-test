import { Route, Routes } from 'react-router'
import Layout from './components/Layout'
import AboutPage from './pages/AboutPage'
import HistoryPage from './pages/HistoryPage'
import PrivacyPage from './pages/PrivacyPage'
import TestPage from './pages/TestPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<TestPage />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="privacy" element={<PrivacyPage />} />
        <Route path="*" element={<TestPage />} />
      </Route>
    </Routes>
  )
}
