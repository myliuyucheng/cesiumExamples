<template>
  <div v-if="props.type === 'html'" ref="htmlContainer" class="html-viewer"></div>
  <div v-else ref="cesiumContainer" class="cesium-viewer"></div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import * as Cesium from 'cesium'

const props = defineProps({
  code: {
    type: String,
    default: ''
  },
  file: {
    type: String,
    default: '' // HTML 文件路径
  },
  type: {
    type: String,
    default: 'js', // 'js' 或 'html'
    validator: (value) => ['js', 'html'].includes(value)
  }
})

const cesiumContainer = ref(null)
const htmlContainer = ref(null)
let viewer = null

// 设置 Cesium Ion 访问令牌（如果需要）
Cesium.Ion.defaultAccessToken = ''

// vite-plugin-cesium 会自动设置 CESIUM_BASE_URL
// 如果仍有问题，可以尝试手动设置
if (typeof window !== 'undefined') {
  // 检查 vite-plugin-cesium 是否已设置
  if (!window.CESIUM_BASE_URL) {
    // 开发模式下使用 node_modules 路径
    window.CESIUM_BASE_URL = import.meta.env.DEV 
      ? '/node_modules/cesium/Build/Cesium/' 
      : '/cesium/'
  }
}

onMounted(async () => {
  if (props.type === 'html') {
    // HTML 模式：渲染 HTML 内容
    if (htmlContainer.value) {
      // 优先使用 code（可能是用户修改后的代码），否则从文件加载
      if (props.code) {
        renderHTML(props.code)
      } else if (props.file) {
        // 从文件加载
        await loadHTMLFromFile(props.file)
      }
    }
  } else {
    // JavaScript 模式：初始化 Cesium Viewer
    if (cesiumContainer.value) {
      // 清除默认的影像图层（避免使用 Ion）
      // const imageryProvider = new Cesium.OpenStreetMapImageryProvider({
      //   url: 'https://a.tile.openstreetmap.org/'
      // })
      Cesium.Ion.defaultAccessToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiI0NjZlNWJhMC0yYjgwLTRlZTMtOGIyNC1iMjczYmExNWJkODciLCJpZCI6MjUxODg1LCJpYXQiOjE3MzAzMzk5OTl9.49IB-UekOCTnRbcWmjrtJ81QQTbhvzPWnUrNvlFClZE';
      
      // 使用默认地形提供者，避免 createWorldTerrain 不存在的问题
      viewer = new Cesium.Viewer(cesiumContainer.value, {
        // terrainProvider: new Cesium.EllipsoidTerrainProvider(),
        // imageryProvider: imageryProvider,
        baseLayerPicker: false,
        vrButton: false,
        geocoder: false,
        homeButton: false,
        infoBox: false,
        sceneModePicker: false,
        selectionIndicator: false,
        timeline: false,
        navigationHelpButton: false,
        animation: false,
        fullscreenButton: false
      })

      // 执行代码
      if (props.code) {
        executeCode(props.code)
      }
    }
  }
})

onBeforeUnmount(() => {
  if (viewer) {
    viewer.destroy()
  }
})

watch(() => props.code, async (newCode) => {
  if (props.type === 'html') {
    if (htmlContainer.value) {
      // 如果用户修改了代码（newCode 有值），优先使用修改后的代码
      if (newCode) {
        renderHTML(newCode)
      } else if (props.file) {
        // 否则从文件加载
        await loadHTMLFromFile(props.file)
      }
    }
  } else {
    if (viewer && newCode) {
      executeCode(newCode)
    }
  }
})

watch(() => props.file, async (newFile) => {
  if (props.type === 'html' && htmlContainer.value && newFile) {
    await loadHTMLFromFile(newFile)
  }
})

watch(() => props.type, async (newType) => {
  if (newType === 'html') {
    if (htmlContainer.value) {
      // 优先使用 code，否则从文件加载
      if (props.code) {
        renderHTML(props.code)
      } else if (props.file) {
        await loadHTMLFromFile(props.file)
      }
    }
  } else {
    // 重新初始化 Cesium Viewer
    if (cesiumContainer.value) {
      if (viewer) {
        viewer.destroy()
      }
      const imageryProvider = new Cesium.OpenStreetMapImageryProvider({
        url: 'https://a.tile.openstreetmap.org/'
      })
      viewer = new Cesium.Viewer(cesiumContainer.value, {
        terrainProvider: new Cesium.EllipsoidTerrainProvider(),
        imageryProvider: imageryProvider,
        baseLayerPicker: false,
        vrButton: false,
        geocoder: false,
        homeButton: false,
        infoBox: false,
        sceneModePicker: false,
        selectionIndicator: false,
        timeline: false,
        navigationHelpButton: false,
        animation: false,
        fullscreenButton: false
      })
      if (props.code) {
        executeCode(props.code)
      }
    }
  }
})

const executeCode = (code) => {
  if (!viewer || !code) return

  try {
    // 清除之前的实体
    viewer.entities.removeAll()
    viewer.dataSources.removeAll()

    // 使用 Function 构造函数执行代码
    const func = new Function('viewer', 'Cesium', code)
    func(viewer, Cesium)
  } catch (error) {
    console.error('代码执行错误:', error)
    alert('代码执行出错: ' + error.message)
  }
}

const loadHTMLFromFile = async (filePath) => {
  if (!htmlContainer.value || !filePath) return
  
  try {
    // 使用动态 import 加载 HTML 文件
    const response = await fetch(filePath)
    if (!response.ok) {
      throw new Error(`Failed to load HTML file: ${response.statusText}`)
    }
    const html = await response.text()
    renderHTML(html)
  } catch (error) {
    console.error('加载 HTML 文件错误:', error)
    htmlContainer.value.innerHTML = `<div style="padding: 20px; color: red;">加载 HTML 文件出错: ${error.message}</div>`
  }
}

const renderHTML = (html) => {
  if (!htmlContainer.value || !html) return
  
  try {
    // 每次渲染都清空容器并重新创建 iframe，避免重复执行导致变量重复声明
    htmlContainer.value.innerHTML = ''
    
    // 创建新的 iframe
    const iframe = document.createElement('iframe')
    iframe.style.width = '100%'
    iframe.style.height = '100%'
    iframe.style.border = 'none'
    // 设置 iframe 可以接收焦点，这对于键盘事件很重要
    iframe.setAttribute('tabindex', '0')
    iframe.setAttribute('allowfullscreen', 'true')
    htmlContainer.value.appendChild(iframe)
    
    // 等待 iframe 加载完成后再写入内容
    iframe.onload = () => {
      try {
        const iframeDoc = iframe.contentDocument || iframe.contentWindow.document
        iframeDoc.open()
        iframeDoc.write(html)
        iframeDoc.close()
        
        // iframe 内容加载后，尝试让 iframe 获得焦点（用于键盘事件）
        // 注意：由于安全限制，可能需要用户交互才能设置焦点
        setTimeout(() => {
          try {
            // 尝试让 iframe 窗口获得焦点
            if (iframe.contentWindow) {
              iframe.contentWindow.focus()
            }
            // 尝试让 iframe 元素本身获得焦点
            iframe.focus()
          } catch (e) {
            // 某些浏览器可能不允许程序化设置焦点
            console.log('无法自动设置 iframe 焦点，用户需要点击 iframe 才能使用键盘控制')
          }
        }, 100)
      } catch (error) {
        console.error('HTML 写入错误:', error)
        htmlContainer.value.innerHTML = `<div style="padding: 20px; color: red;">HTML 写入出错: ${error.message}</div>`
      }
    }
    
    // 设置 src 为 about:blank 来触发 onload 事件
    iframe.src = 'about:blank'
    
    // 点击 iframe 容器时，尝试让 iframe 获得焦点
    htmlContainer.value.addEventListener('click', () => {
      try {
        iframe.focus()
        if (iframe.contentWindow) {
          iframe.contentWindow.focus()
        }
      } catch (e) {
        console.log('无法设置 iframe 焦点')
      }
    })
  } catch (error) {
    console.error('HTML 渲染错误:', error)
    htmlContainer.value.innerHTML = `<div style="padding: 20px; color: red;">HTML 渲染出错: ${error.message}</div>`
  }
}
</script>

<style scoped>
.cesium-viewer {
  width: 100%;
  height: 100%;
}

.html-viewer {
  width: 100%;
  height: 100%;
  background-color: #ffffff;
}
</style>

