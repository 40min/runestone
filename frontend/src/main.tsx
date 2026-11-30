import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
// Coastal Stone fonts include the Cyrillic and Swedish glyphs used by the UI.
import '@fontsource/source-serif-4/400.css'
import '@fontsource/source-serif-4/600.css'
import '@fontsource/source-serif-4/700.css'
import '@fontsource/source-sans-3/400.css'
import '@fontsource/source-sans-3/500.css'
import '@fontsource/source-sans-3/600.css'
import '@fontsource/source-sans-3/700.css'
import App from './App.tsx'
import PwaUpdatePrompt from './components/PwaUpdatePrompt.tsx'
import { AuthProvider } from './context/AuthContext.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <App />
      <PwaUpdatePrompt />
    </AuthProvider>
  </StrictMode>,
)
