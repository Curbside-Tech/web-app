import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import basicSsl from '@vitejs/plugin-basic-ssl';
import { createHealthieConfig } from './src/config/healthieConfig.ts'

/**
 * Link previews (og:image) need an absolute URL. Use VITE_SITE_URL if set, otherwise the
 * production domain Vercel exposes at build time; locally it falls back to a relative path.
 */
function siteUrl(mode: string): string {
  const env = loadEnv(mode, process.cwd(), '')
  const explicit = env.VITE_SITE_URL
  const vercel = env.VERCEL_PROJECT_PRODUCTION_URL
  return (explicit || (vercel ? `https://${vercel}` : '')).replace(/\/+$/, '')
}

function siteUrlPlugin(url: string): Plugin {
  return {
    name: 'curbside-site-url',
    transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', url),
  }
}

export default defineConfig(({ mode }) => {
  // Fail the build (e.g. on Vercel) if the VITE_HEALTHIE_* variables are invalid or
  // mix accounts, instead of deploying a site with broken booking forms.
  const healthie = createHealthieConfig(loadEnv(mode, process.cwd(), 'VITE_HEALTHIE_'))
  console.log(`Healthie: ${healthie.baseUrl}${healthie.isStaging ? ' (STAGING)' : ''}`)

  return {
    plugins: [react(), tailwindcss(), basicSsl(), siteUrlPlugin(siteUrl(mode))],
  }
})
