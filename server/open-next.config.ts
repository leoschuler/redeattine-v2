import { defineCloudflareConfig } from '@opennextjs/cloudflare'

// Adaptador do Next.js para Cloudflare Workers (só rotas /api, sem cache de páginas).
export default defineCloudflareConfig()
