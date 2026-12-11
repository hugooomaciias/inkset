import '@fontsource-variable/onest'
import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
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

/** La portada, la bienvenida si faltan datos de la cuenta, o los diseños si ya se ha accedido o se ha elegido seguir sin cuenta. */
function StartPage() {
  const { ready, userId, guest, needsWelcome } = useAccount()
  if (!ready) return null
  if (userId && needsWelcome) return <WelcomePage />
  return userId || guest ? <HomePage /> : <LandingPage />
}

/** Las plantillas pesan bastante y no hacen falta para empezar. */
const TemplatesPage = lazy(() => import('./pages/TemplatesPage'))

/** La biblioteca de plantillas, solo para quien ya ha entrado. */
function Library() {
  const { ready, userId, guest, needsWelcome } = useAccount()
  if (!ready) return null
  if (needsWelcome || !(userId || guest)) return <Navigate to="/" replace />
  return (
    <Suspense>
      <TemplatesPage />
    </Suspense>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <UpdateNotice />
    <BrowserRouter>
      <Routes>
        <Route path="/editor/:id" element={<EditorPage />} />
        <Route path="/plantillas" element={<Library />} />
        <Route path="/entrar" element={<LoginPage />} />
        <Route path="*" element={<StartPage />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
