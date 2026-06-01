import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react()],

    // ── Base path — app served under /geospeak/ ─────────────
    base: '/geospeak/',

    // ── Dev server ──────────────────────────────────────────
    server: {
      port: 5176,
    },

    // ── Preview server ──────────────────────────────────────
    preview: {
      port: 4176,
    },

    // ── Production build ────────────────────────────────────
    build: {
      outDir: 'dist',
      sourcemap: false,
      minify: 'esbuild',
      target: 'es2020',
      rollupOptions: {
        output: {
          manualChunks: {
            'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          }
        }
      },
      chunkSizeWarningLimit: 500,
    },

    define: {
      __APP_VERSION__: JSON.stringify(process.env.npm_package_version),
    },
  }
})
