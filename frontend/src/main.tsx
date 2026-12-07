import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(  // index.html 一定有 #root，用 ! 告訴 TS 不是 null
  <StrictMode>
  <App></App>
  </StrictMode>,
)
