import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// 경로에 한글/공백이 있으므로 절대경로 하드코딩 금지. base는 상대경로.
export default defineConfig({
  plugins: [react()],
  base: './',
})
