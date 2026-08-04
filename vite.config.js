import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  // GitHub Pages 部署在子路径下,需要对应的 base;Vercel 部署在根路径
  base: process.env.GITHUB_ACTIONS ? '/my-knowledege-base/' : '/',
})
