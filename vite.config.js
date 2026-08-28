import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const cmcProxy = {
  '/api/eth': {
    target: 'https://api.coinmarketcap.com',
    changeOrigin: true,
    rewrite: () => '/data-api/v3/cryptocurrency/detail?id=1027',
    headers: {
      'User-Agent': 'Mozilla/5.0 SpendTheirMoney',
    },
  },
}

export default defineConfig({
  plugins: [react()],
  server: { proxy: cmcProxy },
  preview: { proxy: cmcProxy },
})
