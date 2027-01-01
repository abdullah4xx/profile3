import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { seoHtml } from './src/seo/vite-plugin'

export default defineConfig({
  plugins: [react(), seoHtml()],
  build: { target: 'es2022', assetsInlineLimit: 2048 },
})
