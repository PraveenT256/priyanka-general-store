import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Security headers sent with every page.
const securityHeaders = {
  'X-Content-Type-Options': 'nosniff', // browsers must not guess file types
  'X-Frame-Options': 'DENY', // other sites can't show this app inside a frame
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
}

// Content Security Policy for the finished app: scripts only from this site,
// pictures and searches only from the services the app actually uses.
// (Not used by the development server, whose live-reload needs inline scripts.)
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'", // React sets a few inline styles (colours, delays)
  "img-src 'self' data: https://images.openfoodfacts.org https://upload.wikimedia.org https://thumb.wikimedia.org",
  "connect-src 'self' https://search.openfoodfacts.org",
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ')

export default defineConfig({
  plugins: [react()],
  server: {
    host: 'localhost', // only this computer can open the development server
    headers: securityHeaders,
  },
  preview: {
    host: 'localhost',
    headers: { ...securityHeaders, 'Content-Security-Policy': contentSecurityPolicy },
  },
  build: {
    sourcemap: false, // don't publish the original source code alongside the app
  },
})
