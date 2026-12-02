// Worker da Rede Attini. Arquivos que existem em dist/ saem direto dos assets, sem passar por aqui
// (inclusive a home pré-renderizada, dist/index.html).
// Aqui chegam: /api/* e /sitemap.xml (API Next.js via OpenNext) e as rotas das SPAs (blog, cadastro e painel /admin).
import next from './server/.open-next/worker.js'

const SITE = 'https://www.redeattini.com.br'
const BLOG = { title: 'Blog | Rede Attini', description: 'Conteúdo de quem vive o balcão: gestão, mercado e as novidades da Rede Attini.' }

const page = (env, req, path) => env.ASSETS.fetch(new Request(new URL(path, req.url), { headers: req.headers }))
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const abs = u => { try { return new URL(u, SITE).href } catch { return '' } }

// Texto puro do post, em parágrafos: vai num <noscript> para quem lê sem JavaScript (buscadores e assistentes de IA).
const paragraphs = html => String(html || '').replace(/<\/(p|h\d|li|blockquote)>|<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')
  .replace(/&nbsp;/g, ' ').split('\n').map(s => s.trim()).filter(Boolean).map(s => `<p>${s.replace(/[<>]/g, '')}</p>`).join('')

// Ajusta o <head> do spa.html para a página pedida: título, descrição, canonical e a prévia de compartilhamento.
function withMeta(res, m) {
  const set = (attr, value) => ({ element: el => (value ? el.setAttribute(attr, value) : el.remove()) })
  let rw = new HTMLRewriter()
    .on('link[rel="canonical"]', set('href', SITE + m.path))
    .on('meta[property="og:url"]', set('content', SITE + m.path))
  if (m.title) rw = rw.on('title', { element: el => el.setInnerContent(m.title) })
    .on('meta[property="og:title"], meta[name="twitter:title"]', set('content', m.title))
  if (m.description) rw = rw.on('meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]', set('content', m.description))
  if (m.post) {
    const p = m.post, img = abs(p.cover_url)
    if (img) rw = rw.on('meta[property="og:image"], meta[property="og:image:secure_url"], meta[name="twitter:image"]', set('content', img))
      .on('meta[property="og:image:width"], meta[property="og:image:height"], meta[property="og:image:type"]', set('content', ''))
      .on('meta[property="og:image:alt"], meta[name="twitter:image:alt"]', set('content', p.cover_alt || p.title))
    const ld = {
      '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: m.description,
      image: img || `${SITE}/og-rede-attini.jpg`, datePublished: p.published_at, dateModified: p.updated_at || p.published_at,
      inLanguage: 'pt-BR', mainEntityOfPage: SITE + m.path, articleSection: p.category?.name, keywords: (p.tags || []).join(', ') || undefined,
      author: p.author_name ? { '@type': 'Person', name: p.author_name } : { '@id': `${SITE}/#organizacao` },
      publisher: { '@id': `${SITE}/#organizacao` },
    }
    rw = rw.on('meta[property="og:type"]', set('content', 'article'))
      .on('head', { element: el => el.append(
        `<meta property="article:published_time" content="${esc(p.published_at)}" />` +
        (p.category?.name ? `<meta property="article:section" content="${esc(p.category.name)}" />` : '') +
        `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`, { html: true }) })
      .on('#root', { element: el => el.after(`<noscript><article><h1>${esc(p.title)}</h1>${paragraphs(p.content)}</article></noscript>`, { html: true }) })
  }
  return rw.transform(res)
}

async function spa(req, env, ctx, url) {
  const p = url.pathname
  // Endereço antigo do WordPress: redireciona de vez para o endereço novo (o Google transfere a relevância).
  const legacy = p.match(/^\/\d{4}\/\d{2}\/([^/]+)\/?$/)
  if (legacy) return Response.redirect(`${url.origin}/blog/${legacy[1]}${url.search}`, 301)

  // '/spa' = dist/spa.html (os assets tiram o .html). Sem os cabeçalhos do pedido: o HTML muda por página, não vale 304 do spa.html.
  const res = await env.ASSETS.fetch(new URL('/spa', url))
  if (/^\/blog\/?$/.test(p)) return withMeta(res, { path: '/blog', ...BLOG })
  if (/^\/cadastro\/?$/.test(p)) return withMeta(res, { path: '/cadastro', title: 'Cadastro | Rede Attini' })

  const slug = p.match(/^\/blog\/([^/]+)\/?$/)?.[1]
  if (!slug) return withMeta(res, { path: p })
  let api = null
  try { api = await next.fetch(new Request(new URL(`/api/posts/${slug}`, url)), env, ctx) } catch {}
  if (api?.status === 404) return withMeta(new Response(res.body, { status: 404, headers: res.headers }), { path: p, title: 'Post não encontrado | Rede Attini' })
  if (!api?.ok) return withMeta(res, { path: `/blog/${slug}` }) // API fora: a página abre e busca o post sozinha
  const post = await api.json()
  return withMeta(res, {
    path: `/blog/${post.slug}`, post,
    title: `${post.seo_title || post.title} | Blog Rede Attini`,
    description: (post.seo_description || post.excerpt || '').slice(0, 300),
  })
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url)
    if (url.pathname === '/sitemap.xml') {
      url.pathname = '/api/sitemap'
      return next.fetch(new Request(url, req), env, ctx)
    }
    if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/_next/')) return next.fetch(req, env, ctx)
    if (url.pathname === '/admin' || url.pathname.startsWith('/admin/')) return page(env, req, '/admin/')
    if (/^\/(blog(\/|$)|cadastro\/?$|\d{4}\/\d{2}\/)/.test(url.pathname)) return spa(req, env, ctx, url)
    return page(env, req, '/')
  },
}

// Classes (Durable Objects) que o OpenNext exporta, caso venham a ser configuradas no wrangler.jsonc.
export * from './server/.open-next/worker.js'
