// Entrada do pré-render (scripts/prerender.mjs): a home vira HTML no build, com o React do próprio pacote.
import { renderToString } from 'react-dom/server'
import App from './App'

export const render = () => renderToString(<App />)
