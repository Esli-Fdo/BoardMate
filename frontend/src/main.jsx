import '@fontsource-variable/inter'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { Module3Provider } from './context/Module3Context.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Module3Provider>
      <App />
    </Module3Provider>
  </StrictMode>,
)
