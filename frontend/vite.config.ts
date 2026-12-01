import fs from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

function readPackageVersion(): string {
  const pyproject = fs.readFileSync(path.resolve(__dirname, '../pyproject.toml'), 'utf-8')
  const match = pyproject.match(/^version\s*=\s*"([^"]+)"/m)
  return match ? match[1] : '0.0.0'
}

const pkgVersion = readPackageVersion()

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: path.resolve(__dirname, '../src/aiui_code/static'),
    emptyOutDir: true,
    cssCodeSplit: false,
    lib: {
      entry: path.resolve(__dirname, 'src/index.ts'),
      formats: ['es'],
      fileName: () => `code-${pkgVersion}.js`,
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime', '@aiui/sdk'],
      output: {
        assetFileNames: (assetInfo) => {
          if (assetInfo.name?.endsWith('.css')) return `code-${pkgVersion}.css`
          return 'assets/[name]-[hash][extname]'
        },
      },
    },
  },
})
