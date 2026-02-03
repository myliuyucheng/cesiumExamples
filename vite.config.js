import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import cesium from 'vite-plugin-cesium'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), cesium()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    fs: {
      // 允许访问 node_modules 中的文件
      strict: false
    }
  },
  optimizeDeps: {
    include: ['cesium'],
    esbuildOptions: {
      target: 'esnext'
    }
  },
  build: {
    commonjsOptions: {
      include: [/cesium/, /node_modules/],
      transformMixedEsModules: true
    }
  },
  resolve: {
    alias: {
      // 确保 Cesium 可以正确解析
      cesium: 'cesium'
    }
  }
})
