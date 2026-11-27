// Worker da Rede Attini. Arquivos que existem em dist/ saem direto dos assets, sem passar por aqui.
// Aqui chegam: /api/* e /sitemap.xml (API Next.js via OpenNext) e as rotas das SPAs (site e painel /admin).
import next from './server/.open-next/worker.js'

const page = (env, req, path) => env.ASSETS.fetch(new Request(new URL(path, req.url), { headers: req.headers }))

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url)
    if (url.pathname === '/sitemap.xml') {
      url.pathname = '/api/sitemap'
      return next.fetch(new Request(url, req), env, ctx)
    }
    if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/_next/')) return next.fetch(req, env, ctx)
    if (url.pathname === '/admin' || url.pathname.startsWith('/admin/')) return page(env, req, '/admin/')
    return page(env, req, '/')
  },
}

// Classes (Durable Objects) que o OpenNext exporta, caso venham a ser configuradas no wrangler.jsonc.
export * from './server/.open-next/worker.js'
