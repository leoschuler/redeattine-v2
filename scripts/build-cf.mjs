// Build para Cloudflare Workers: site (Vite) + API (Next.js via OpenNext) num Worker só (wrangler.jsonc).
import { execSync } from 'node:child_process'
import { cpSync, existsSync, rmSync } from 'node:fs'

const run = (cmd, cwd = '.') => execSync(cmd, { stdio: 'inherit', cwd })

if (!existsSync('server/node_modules')) run('npm ci', 'server')
run('npm run build') // site + pré-render da home
run('npx opennextjs-cloudflare build -c ../wrangler.jsonc', 'server')
// Arquivos estáticos do Next (/_next/...) junto com os do site.
cpSync('server/.open-next/assets', 'dist', { recursive: true })
// public/_redirects era do proxy antigo para a Vercel; aqui o roteamento é do worker.js.
rmSync('dist/_redirects', { force: true })
rmSync('dist/BUILD_ID', { force: true })
