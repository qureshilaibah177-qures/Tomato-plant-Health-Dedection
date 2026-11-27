import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import DiagnosePage from './pages/DiagnosePage'
import GuidePage from './pages/GuidePage'
import AboutPage from './pages/AboutPage'

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<DiagnosePage />} />
            <Route path="/guide" element={<GuidePage />} />
            <Route path="/architecture" element={<AboutPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <footer className="footer">
          <div className="container footer-inner">
            <span>Tomato Health</span>
            <span>EfficientNetB0 Leaf Classification</span>
          </div>
        </footer>
      </div>
    </BrowserRouter>
  )
}
