import '@fontsource-variable/onest'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router'
import './data/fonts'
import './index.css'
import { EditorPage } from './pages/EditorPage'
import { HomePage } from './pages/HomePage'
import { LandingPage } from './pages/LandingPage'
import { LoginPage } from './pages/LoginPage'
import { WelcomePage } from './pages/WelcomePage'
import { UpdateNotice } from './components/UpdateNotice'
import { listenForInstallPrompt } from './lib/install'
import { initAccount, useAccount } from './store/accountStore'

if (window.location.hash.includes('error_code=')) {
  window.history.replaceState(null, '', `/entrar${window.location.hash}`)
}
listenForInstallPrompt()
initAccount()

/** La portada, la bienvenida si la cuenta aún no tiene Kindle, o los diseños si ya se ha accedido o se ha elegido seguir sin cuenta. */
function StartPage() {
  const { ready, userId, guest, needsKindle } = useAccount()
  if (!ready) return null
  if (userId && needsKindle) return <WelcomePage />
  return userId || guest ? <HomePage /> : <LandingPage />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <UpdateNotice />
    <BrowserRouter>
      <Routes>
        <Route path="/editor/:id" element={<EditorPage />} />
        <Route path="/entrar" element={<LoginPage />} />
        <Route path="*" element={<StartPage />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
