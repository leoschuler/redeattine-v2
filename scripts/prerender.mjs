// Pré-render da home (roda depois do `vite build`): o dist/index.html já sai com todo o conteúdo da página.
// Google, assistentes de IA e prévias de link leem o texto sem rodar JavaScript, e a tela pinta antes do JS chegar.
// dist/spa.html fica com o HTML vazio de sempre, para o blog e o cadastro (o worker.js entrega cada um).
import { build } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync, writeFileSync, rmSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

process.env.NODE_ENV = 'production'
const out = 'node_modules/.cache/prerender'

await build({
  configFile: false,
  logLevel: 'warn',
  plugins: [react()],
  ssr: { noExternal: true }, // um React só (o do pacote), sem depender de como cada lib se exporta no Node
  build: { ssr: 'src/prerender.jsx', outDir: out, emptyOutDir: true },
})

const { render } = await import(pathToFileURL(`${out}/prerender.js`).href)
const html = readFileSync('dist/index.html', 'utf8')
const EMPTY = '<div id="root"></div>'
if (!html.includes(EMPTY)) throw new Error('dist/index.html sem <div id="root"></div>')

writeFileSync('dist/spa.html', html)
writeFileSync('dist/index.html', html.replace(EMPTY, `<div id="root">${render()}</div>`))
rmSync(out, { recursive: true, force: true })
console.log('Pré-render: dist/index.html com a home pronta, dist/spa.html para blog e cadastro.')
