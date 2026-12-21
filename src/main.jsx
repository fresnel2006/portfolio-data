import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Portfolio from './portfolio.jsx'

// Les feuilles externes (police, icônes) s'activent une fois chargées, sans retarder la page
document.querySelectorAll('link[data-late]').forEach((link) => {
  const activate = () => { link.media = 'all' }
  if (link.sheet) activate()
  else link.addEventListener('load', activate, { once: true })
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Portfolio />
  </StrictMode>,
)
