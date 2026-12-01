import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import "@fontsource/noto-sans/400.css"
import "@fontsource/noto-sans/500.css"
import "@fontsource/noto-sans/700.css"
import "@fontsource/noto-sans/900.css"
// Coastal Stone fonts include the Cyrillic and Swedish glyphs used by the UI.
import '@fontsource/source-sans-3/400.css'
import '@fontsource/source-sans-3/500.css'
import '@fontsource/source-sans-3/600.css'
import '@fontsource/source-sans-3/700.css'
import '@fontsource/source-serif-4/400.css'
import '@fontsource/source-serif-4/600.css'
import '@fontsource/source-serif-4/700.css'
import { GlobalStyles, ThemeProvider } from '@mui/material'
import App from './App.tsx'
import PwaUpdatePrompt from './components/PwaUpdatePrompt.tsx'
import { AuthProvider } from './context/AuthContext.tsx'
import { coastal, coastalTheme } from './theme/coastalStone'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={coastalTheme}>
      <GlobalStyles styles={{ ":root": { ...Object.fromEntries(Object.entries(coastal.colors).map(([name, value]) => [`--coastal-${name}`, value])), "--coastal-heading-font": coastal.fonts.heading, "--coastal-ui-font": coastal.fonts.ui, "--primary-color": coastal.colors.success } }} />
      <AuthProvider>
        <App />
        <PwaUpdatePrompt />
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>,
)
