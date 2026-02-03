<template>
  <div class="code-editor-container">
    <div class="editor-toolbar">
      <span class="editor-title">源代码编辑器</span>
      <a-space>
        <a-button @click="handleReset">重置</a-button>
        <a-button type="primary" @click="handleRun">运行</a-button>
      </a-space>
    </div>
    <div ref="editorRef" class="editor"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'

const props = defineProps({
  code: {
    type: String,
    default: ''
  },
  originalCode: {
    type: String,
    default: ''
  },
  mode: {
    type: String,
    default: 'js', // 'js' 或 'html'
    validator: (value) => ['js', 'html'].includes(value)
  }
})

const emit = defineEmits(['update:code', 'run'])

const editorRef = ref(null)
let editor = null

onMounted(async () => {
  // 动态导入 ACE 编辑器
  const ace = await import('ace-builds/src-noconflict/ace')
  await import('ace-builds/src-noconflict/mode-html')
  await import('ace-builds/src-noconflict/mode-javascript')
  await import('ace-builds/src-noconflict/theme-textmate')
  
  editor = ace.edit(editorRef.value)
  editor.setTheme('ace/theme/textmate')
  
  // 根据 mode 设置编辑器模式
  updateEditorMode(props.mode)
  
  editor.getSession().setUseWrapMode(true)
  editor.setShowPrintMargin(false)
  editor.setValue(props.code || '')
  editor.clearSelection()
  editor.moveCursorTo(0, 0)

  // 监听代码变化
  editor.on('change', () => {
    const code = editor.getValue()
    emit('update:code', code)
  })
})

const updateEditorMode = (mode) => {
  if (!editor) return
  if (mode === 'html') {
    editor.getSession().setMode('ace/mode/html')
  } else {
    editor.getSession().setMode('ace/mode/javascript')
  }
}

watch(() => props.mode, (newMode) => {
  updateEditorMode(newMode)
})

onBeforeUnmount(() => {
  if (editor) {
    editor.destroy()
  }
})

watch(() => props.code, (newCode) => {
  if (editor && editor.getValue() !== newCode) {
    editor.setValue(newCode || '')
  }
})

const handleReset = () => {
  if (editor) {
    // 使用原始代码重置，如果没有则使用当前 props.code
    const resetCode = props.originalCode || props.code || ''
    editor.setValue(resetCode)
    editor.clearSelection()
    editor.moveCursorTo(0, 0)
    // 触发更新事件，确保父组件也重置
    emit('update:code', resetCode)
    // 重置后自动运行代码
    emit('run', resetCode)
  }
}

const handleRun = () => {
  if (editor) {
    const code = editor.getValue()
    emit('run', code)
  }
}
</script>

<style scoped>
.code-editor-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #ffffff;
  box-shadow: 2px 0 6px rgba(0, 0, 0, 0.1);
}

.editor-toolbar {
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 22px;
  background-color: #ffffff;
  border-bottom: 1px solid #e8e8e8;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.editor-title {
  font-size: 16px;
  font-weight: 500;
  color: #333333;
}

.editor {
  flex: 1;
  width: 100%;
  font-family: Consolas, monaco, 'Courier New', Courier, monospace;
  font-size: 13px;
  line-height: 18px;
}
</style>
