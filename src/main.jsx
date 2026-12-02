import { startTransition } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { readAud } from './Layout'
import './styles.css'
import './v2.css'

// O painel tem entrada própria em /admin/; sem a barra final, o servidor entrega a home. Corrige aqui.
if (/^\/admin$/i.test(location.pathname)) location.replace('/admin/' + location.search + location.hash)

// /blog, /blog/slug e os endereços antigos do WordPress (/2026/09/slug/) abrem o blog; o resto é a home.
const isBlog = /^\/(blog(\/|$)|\d{4}\/\d{2}\/[^/]+)/.test(location.pathname)
const isCadastro = /^\/cadastro\/?$/.test(location.pathname)
// Um import() por linha, nunca num ternário: o Vite junta o ternário num preload só (com o CSS da home) e o CSS do blog/cadastro não carrega.
let load
if (isBlog) load = import('./blog/BlogPages')
else if (isCadastro) load = import('./Cadastro')
else load = import('./App')
if (!isBlog) history.scrollRestoration = 'manual'

// A home chega pronta no HTML (pré-render do build, público "lojista"): o React só assume o que já está na tela.
// Quem escolheu "indústria" antes vê a versão dele montada do zero, como sempre.
const root = document.getElementById('root')
load.then(({ default: Page }) => {
  // Em transição o React hidrata em pedaços pequenos, sem travar a página na abertura.
  if (!isBlog && !isCadastro && root.firstElementChild && readAud() === 'lojista') startTransition(() => hydrateRoot(root, <Page />))
  else createRoot(root).render(<Page />)
})
