import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { defineConfig } from 'vite'

// `--mode preview` builds one HTML file that shows the interface without a
// backend. Production builds never include that code.
export default defineConfig(({ mode }) => {
  const preview = mode === 'preview'
  return {
    plugins: [react(), tailwindcss(), preview && viteSingleFile()],
    define: { __PREVIEW__: JSON.stringify(preview) },
    build: { outDir: preview ? 'dist-preview' : 'dist' },
    server: { proxy: { '/api': 'http://127.0.0.1:8000' } },
    test: {
      environment: 'jsdom',
      globals: true,
      include: ['src/**/*.test.{js,jsx}'],
      setupFiles: './src/test/setup.js',
    },
  }
})
