import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        devtools: resolve(import.meta.dirname!, 'devtools.html'),
        panel: resolve(import.meta.dirname!, 'panel.html'),
        options: resolve(import.meta.dirname!, 'options.html'),
        background: resolve(import.meta.dirname!, 'src/background/index.ts'),
        content: resolve(import.meta.dirname!, 'src/content/index.ts'),
      },
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]',
      },
    },
  },
})
