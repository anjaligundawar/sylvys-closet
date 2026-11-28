import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Normal build for GitHub Pages (code-split, so the background-removal tool loads only when used).
// PREVIEW=1 builds one self-contained HTML file for the claude.ai preview, without background removal.
const preview = process.env.PREVIEW === '1'
export default defineConfig({
  base: './',
  define: preview ? { 'import.meta.env.VITE_PREVIEW': '"1"' } : {},
  plugins: preview ? [react(), viteSingleFile()] : [react()],
  build: preview ? { outDir: 'dist-preview' } : {},
})
