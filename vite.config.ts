import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // Relative paths, so the built site works from any folder or sub-path.
  base: './',
  // Keep every province file a real file, however small, instead of inlining it.
  build: { assetsInlineLimit: 0 },
})
