import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { TanStackRouterVite } from '@tanstack/router-plugin/vite'

// Stamped into the bundle and also written to dist/version.json, so a tab that
// is still running an older deploy can notice and refresh itself.
const BUILD_ID = new Date().toISOString()

const versionFile = () => ({
  name: 'ssf-version-file',
  apply: 'build',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ buildId: BUILD_ID }) })
  },
})

// https://vite.dev/config/
export default defineConfig({
  define: { __SSF_BUILD_ID__: JSON.stringify(BUILD_ID) },
  plugins: [
    versionFile(),
    // Split every file-based route into its own chunk so a visitor downloads
    // only the page they opened instead of the whole app. Also splits heavy
    // libraries out of the main bundle.
    TanStackRouterVite({ autoCodeSplitting: true }),
    react(),
    tailwindcss()
  ],
  server: {
    port: 5173,
    host: true,
    allowedHosts: true
  },
  // Preview builds can talk to the API through this origin instead of calling the
  // Render host directly, which keeps CORS out of the way on review deployments.
  preview: {
    port: 12000,
    host: true,
    allowedHosts: true,
    proxy: {
      '/api': { target: 'https://ssf-api-iyyj.onrender.com', changeOrigin: true, secure: true }
    }
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // React alone gets a stable chunk: it changes rarely, so a returning
          // visitor keeps it across deploys. Everything else (icons, motion,
          // pdf/excel helpers) is left to Vite's own per-route splitting —
          // grouping react-icons by package name here once bundled the whole
          // icon library into a 153 KB gzip file that every visitor downloaded.
          react: ['react', 'react-dom'],
        }
      }
    }
  }
})
