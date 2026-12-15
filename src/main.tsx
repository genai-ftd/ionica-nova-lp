import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

const root = document.getElementById('root')!
const page = document.documentElement
const app = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

// No build a página já chega com o HTML pronto e o React só assume o que está na tela.
// Com conteúdo editado no back-office (marcado em index.html), o HTML pronto não serve: monta do zero.
if (root.firstElementChild && !page.hasAttribute('data-cms')) {
  ReactDOM.hydrateRoot(root, app)
} else {
  root.textContent = ''
  ReactDOM.createRoot(root).render(app)
  page.removeAttribute('data-cms')
}
