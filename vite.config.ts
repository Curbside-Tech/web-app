import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import basicSsl from '@vitejs/plugin-basic-ssl';
import { createHealthieConfig } from './src/config/healthieConfig.ts'

export default defineConfig(({ mode }) => {
  // Fail the build (e.g. on Vercel) if the VITE_HEALTHIE_* variables are invalid or
  // mix accounts, instead of deploying a site with broken booking forms.
  const healthie = createHealthieConfig(loadEnv(mode, process.cwd(), 'VITE_HEALTHIE_'))
  console.log(`Healthie: ${healthie.baseUrl}${healthie.isStaging ? ' (STAGING)' : ''}`)

  return {
    plugins: [react(), tailwindcss(), basicSsl()],
  }
})
