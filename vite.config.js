import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: './' makes asset paths relative, so the build works at any URL
// (root domain, github.io/repo-name/, subfolder, etc.) without configuration
export default defineConfig({
  plugins: [react()],
  base: './',
})
