import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    // Only include Electron plugins when in electron mode
    ...(mode === 'electron' ? [
      require('vite-plugin-electron')([
        {
          entry: 'electron/main.ts',
        },
        {
          entry: 'electron/preload.ts',
          onstart({ reload }) {
            reload()
          },
        },
      ]),
      require('vite-plugin-electron-renderer')(),
    ] : [])
  ],
  server: {
    port: 5173
  }
}))
