import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router'
import './data/fonts'
import './index.css'
import { EditorPage } from './pages/EditorPage'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { initAccount } from './store/accountStore'

if (window.location.hash.includes('error_code=')) {
  window.history.replaceState(null, '', `/entrar${window.location.hash}`)
}
initAccount()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/editor/:id" element={<EditorPage />} />
        <Route path="/entrar" element={<LoginPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
