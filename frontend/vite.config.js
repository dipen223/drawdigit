import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Pass /predict calls on to the Python server
  server: { proxy: { '/predict': 'http://127.0.0.1:8000' } },
})
