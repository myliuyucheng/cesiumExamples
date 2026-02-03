import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'
import Antd from 'ant-design-vue'
import 'ant-design-vue/dist/reset.css'

// 导入 Cesium CSS
import 'cesium/Build/Cesium/Widgets/widgets.css'

// vite-plugin-cesium 会自动设置 CESIUM_BASE_URL
// 如果需要手动设置，取消下面的注释
// if (typeof window !== 'undefined') {
//   window.CESIUM_BASE_URL = import.meta.env.BASE_URL + 'node_modules/cesium/Build/Cesium/'
// }

const app = createApp(App)
app.use(router)
app.use(Antd)
app.mount('#app')
