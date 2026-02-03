<template>
  <Layout>
    <div ref="containerRef" class="example-detail-container">
      <div 
        class="code-panel" 
        :class="{ hidden: !showCode, resizing: isResizing }"
        :style="{ width: showCode ? codePanelWidth + 'px' : '0' }"
      >
        <CodeEditor 
          :code="currentExampleCode" 
          :original-code="originalExampleCode"
          :mode="currentExampleType"
          @update:code="handleCodeUpdate"
          @run="handleRun"
        />
      </div>
      <div 
        v-if="showCode"
        class="resizer"
        @mousedown="handleResizeStart"
      ></div>
      <div class="preview-panel" :class="{ resizing: isResizing }" :style="{ width: showCode ? 'calc(100% - ' + codePanelWidth + 'px)' : '100%' }">
        <div class="preview-toolbar">
          <a-button @click="toggleCode">
            {{ showCode ? '隐藏代码' : '显示代码' }}
          </a-button>
        </div>
        <CesiumViewer 
          :code="executedCode" 
          :file="currentExampleFile"
          :type="currentExampleType" 
        />
      </div>
    </div>
  </Layout>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRoute } from 'vue-router'
import Layout from '../components/Layout.vue'
import CodeEditor from '../components/CodeEditor.vue'
import CesiumViewer from '../components/CesiumViewer.vue'
import { examples } from '../data/examples'

const route = useRoute()
const showCode = ref(true)
const currentExampleCode = ref('')
const originalExampleCode = ref('') // 保存原始代码，用于重置
const executedCode = ref('')
const codePanelWidth = ref(600) // 默认代码面板宽度
const isResizing = ref(false)
const containerRef = ref(null)

const currentExample = computed(() => {
  const id = route.params.id
  return examples.find(ex => ex.id === id) || examples[0]
})

const currentExampleType = computed(() => {
  return currentExample.value?.type || 'js'
})

const currentExampleFile = computed(() => {
  return currentExample.value?.file || ''
})

const loadExample = async () => {
  if (currentExample.value) {
    if (currentExample.value.type === 'html' && currentExample.value.file) {
      // HTML 文件模式，从文件加载内容
      try {
        const response = await fetch(currentExample.value.file)
        if (response.ok) {
          const htmlContent = await response.text()
          currentExampleCode.value = htmlContent
          originalExampleCode.value = htmlContent // 保存原始代码
          executedCode.value = htmlContent
        } else {
          console.error('Failed to load HTML file:', response.statusText)
          const errorCode = `// 无法加载文件: ${currentExample.value.file}`
          currentExampleCode.value = errorCode
          originalExampleCode.value = errorCode
          executedCode.value = ''
        }
      } catch (error) {
        console.error('Error loading HTML file:', error)
        const errorCode = `// 加载文件出错: ${error.message}`
        currentExampleCode.value = errorCode
        originalExampleCode.value = errorCode
        executedCode.value = ''
      }
    } else {
      // JavaScript 模式或内联 HTML
      const code = currentExample.value.code || ''
      currentExampleCode.value = code
      originalExampleCode.value = code // 保存原始代码
      executedCode.value = code
    }
  }
}

onMounted(() => {
  loadExample()
})

// 监听路由变化
watch(() => route.params.id, () => {
  loadExample()
})

const toggleCode = () => {
  showCode.value = !showCode.value
}

const handleCodeUpdate = (code) => {
  currentExampleCode.value = code
}

const handleRun = (code) => {
  executedCode.value = code
}

const handleResizeStart = (e) => {
  isResizing.value = true
  const startX = e.clientX
  const startWidth = codePanelWidth.value
  
  const handleMouseMove = (e) => {
    if (!isResizing.value) return
    const diff = e.clientX - startX
    const newWidth = startWidth + diff
    // 限制最小宽度和最大宽度
    const minWidth = 300
    const containerWidth = containerRef.value ? containerRef.value.offsetWidth : window.innerWidth
    const maxWidth = containerWidth - 300 // 预留预览面板最小宽度
    codePanelWidth.value = Math.max(minWidth, Math.min(maxWidth, newWidth))
  }
  
  const handleMouseUp = () => {
    isResizing.value = false
    document.removeEventListener('mousemove', handleMouseMove)
    document.removeEventListener('mouseup', handleMouseUp)
    document.body.style.cursor = ''
    document.body.style.userSelect = ''
  }
  
  document.addEventListener('mousemove', handleMouseMove)
  document.addEventListener('mouseup', handleMouseUp)
  document.body.style.cursor = 'col-resize'
  document.body.style.userSelect = 'none'
  e.preventDefault()
}

onBeforeUnmount(() => {
  // 清理事件监听器
  document.removeEventListener('mousemove', () => {})
  document.removeEventListener('mouseup', () => {})
})
</script>

<style scoped>
.example-detail-container {
  display: flex;
  height: 100%;
  overflow: hidden;
  position: relative;
}

.code-panel {
  height: 100%;
  transition: width 0.1s;
  overflow: hidden;
  flex-shrink: 0;
}

.code-panel.hidden {
  width: 0 !important;
  overflow: hidden;
}

.code-panel.resizing {
  transition: none;
}

.resizer {
  width: 4px;
  height: 100%;
  background-color: #e8e8e8;
  cursor: col-resize;
  flex-shrink: 0;
  position: relative;
  z-index: 10;
  transition: background-color 0.2s;
}

.resizer:hover {
  background-color: #1890ff;
}

.preview-panel {
  height: 100%;
  position: relative;
  transition: width 0.1s;
  background-color: #f5f5f5;
  flex: 1;
  min-width: 0;
}

.preview-panel.resizing {
  transition: none;
}

.preview-toolbar {
  position: absolute;
  /* top: 10px; */
  top: 500px;
  right: 10px;
  z-index: 1000;
}
</style>
