import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Eyni təhlükəsizlik başlıqları public/_headers faylında Netlify üçün də var.
const csp = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  "connect-src 'self' blob: data:",
  'frame-src https://elustu.netlify.app',
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  "object-src 'none'",
].join('; ')

export default defineConfig({
  plugins: [react()],
  preview: { headers: { 'Content-Security-Policy': csp } },
})
