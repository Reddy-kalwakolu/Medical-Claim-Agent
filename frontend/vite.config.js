// File: frontend/vite.config.js (c:/Users/Kcpre/OneDrive/Desktop/Erisa_Agent/frontend/vite.config.js)
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite' // 1. Import the plugin

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(), // 2. Add the plugin to the plugins array
  ],
})