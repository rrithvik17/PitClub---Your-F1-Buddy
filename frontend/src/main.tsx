import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// Global uncaught error handler — prevents silent white screen
window.addEventListener('error', (e) => {
  const root = document.getElementById('root')
  if (root && root.innerHTML === '') {
    root.innerHTML = `
      <div style="position:fixed;inset:0;background:#050505;color:white;display:flex;align-items:center;justify-content:center;font-family:monospace;padding:40px;z-index:9999;">
        <div style="max-width:700px;border-left:4px solid #E10600;padding:32px;background:rgba(255,255,255,0.03);">
          <h1 style="font-size:28px;font-weight:900;font-style:italic;text-transform:uppercase;margin-bottom:8px;">
            Neural Interface <span style="color:#E10600">Crash</span>
          </h1>
          <p style="font-size:11px;color:#666;text-transform:uppercase;letter-spacing:0.2em;margin-bottom:24px;">
            Critical Runtime Error
          </p>
          <div style="background:#000;padding:16px;border:1px solid rgba(255,255,255,0.05);font-size:12px;color:#ff6b6b;overflow:auto;max-height:200px;margin-bottom:24px;">
            ${e.message}<br/>${e.filename}:${e.lineno}
          </div>
          <button onclick="window.location.reload()" style="background:#E10600;color:white;border:none;padding:12px 24px;font-weight:900;text-transform:uppercase;cursor:pointer;font-size:11px;letter-spacing:0.2em;">
            Restart Interface
          </button>
        </div>
      </div>
    `
  }
})

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
