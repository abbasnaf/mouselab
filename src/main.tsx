import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { installMouseGuards } from './utils/mouseGuards'
import './index.css'

// install before React mounts so the guards win over every app listener
installMouseGuards()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)