import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './motion/boot'

const root = document.getElementById('root')
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
