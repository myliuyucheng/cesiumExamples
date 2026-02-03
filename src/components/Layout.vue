<template>
  <a-layout class="layout">
    <!-- 头部导航 -->
    <a-layout-header class="header">
      <div class="header-content">
        <div class="logo">
          <h1>Cesium Examples</h1>
        </div>
        <a-menu
          mode="horizontal"
          :selected-keys="[]"
          class="nav-menu"
        >
          <a-menu-item key="home">
            <router-link to="/" @click="handleHomeClick">
              <HomeOutlined />
              <span>首页</span>
            </router-link>
          </a-menu-item>
          <a-menu-item key="website">
            <a href="https://cesium.com" target="_blank">
              <GlobalOutlined />
              <span>Cesium 官网</span>
            </a>
          </a-menu-item>
          <a-menu-item key="docs">
            <a href="https://cesium.com/learn/cesiumjs/ref-doc/" target="_blank">
              <FileTextOutlined />
              <span>API 文档</span>
            </a>
          </a-menu-item>
        </a-menu>
      </div>
    </a-layout-header>

    <!-- 主体内容 -->
    <a-layout class="main-container">
      <!-- 侧边栏 -->
      <a-layout-sider
        v-model:collapsed="sidebarCollapsed"
        :width="230"
        :collapsed-width="60"
        collapsible
        class="sidebar"
        theme="dark"
      >
        <a-menu
          v-model:open-keys="openKeys"
          v-model:selected-keys="selectedKeys"
          mode="inline"
          theme="dark"
          class="sidebar-menu"
          :multiple="true"
          @select="handleMenuSelect"
        >
          <template v-for="category in menuCategories" :key="category.name">
            <!-- 有子分组的，显示为子菜单 -->
            <a-sub-menu 
              v-if="category.subGroups && category.subGroups.length > 0"
              :key="category.name"
            >
              <template #title>
                <span class="main-group-title" @click.stop="navigateToGroup(category.name)">
                  {{ category.title }}
                </span>
              </template>
              <template #icon>
                <FolderOutlined />
              </template>
              <a-menu-item
                v-for="subGroup in category.subGroups"
                :key="subGroup.id"
                @click="navigateToSubGroup(subGroup.id, category.name)"
              >
                {{ subGroup.title }}
              </a-menu-item>
            </a-sub-menu>
            <!-- 没有子分组的，显示为普通菜单项 -->
            <a-menu-item
              v-else
              :key="category.name"
              @click="navigateToGroup(category.name)"
            >
              <template #icon>
                <FolderOutlined />
              </template>
              <span>{{ category.title }}</span>
            </a-menu-item>
          </template>
        </a-menu>
      </a-layout-sider>

      <!-- 内容区域 -->
      <a-layout-content class="content">
        <slot />
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  HomeOutlined,
  GlobalOutlined,
  FileTextOutlined,
  FolderOutlined
} from '@ant-design/icons-vue'
import { exampleGroups } from '../data/examples'

const route = useRoute()
const router = useRouter()

const sidebarCollapsed = ref(false)
// 默认展开有子分组的主分组
// const openKeys = ref(
//   exampleGroups
//     .filter(g => g.subGroups && g.subGroups.length > 0)
//     .map(g => g.id)
// )
const openKeys = ref([])
const selectedKeys = ref([])

// 当前选中的分组
const currentGroupId = ref(null)

// 监听路由变化，更新选中的菜单项（根据当前所在的分组）
watch(() => route.path, (newPath) => {
  if (newPath === '/') {
    // 在首页时，保持当前选中的分组（如果有）
    if (currentGroupId.value) {
      selectedKeys.value = [currentGroupId.value]
    } else {
      selectedKeys.value = []
    }
  } else {
    // 在示例详情页时，找到该示例所属的分组并选中
    const exampleId = route.params.id
    if (exampleId) {
      // 先查找子分组
      let foundGroup = null
      let foundSubGroup = null
      
      for (const group of exampleGroups) {
        if (group.subGroups && group.subGroups.length > 0) {
          const subGroup = group.subGroups.find(sg => 
            sg.examples && sg.examples.some(ex => ex.id === exampleId)
          )
          if (subGroup) {
            foundGroup = group
            foundSubGroup = subGroup
            break
          }
        } else if (group.examples && group.examples.some(ex => ex.id === exampleId)) {
          foundGroup = group
          break
        }
      }
      
      if (foundSubGroup) {
        currentGroupId.value = foundSubGroup.id
        selectedKeys.value = [foundSubGroup.id]
        // 只添加当前分组到 openKeys，不覆盖其他已展开的节点
        if (!openKeys.value.includes(foundGroup.id)) {
          openKeys.value.push(foundGroup.id)
        }
      } else if (foundGroup) {
        currentGroupId.value = foundGroup.id
        selectedKeys.value = [foundGroup.id]
      }
    }
  }
}, { immediate: true })

const menuCategories = computed(() => {
  return exampleGroups.map(group => ({
    name: group.id,
    title: group.title,
    subGroups: group.subGroups || []
  }))
})

const navigateToExample = (id) => {
  router.push(`/example/${id}`)
}

const navigateToGroup = (groupId) => {
  // 更新当前选中的分组
  console.log(groupId)
  currentGroupId.value = groupId
  selectedKeys.value = [groupId]
  
  // 如果不在首页，先跳转到首页
  if (route.path !== '/') {
    router.push('/').then(() => {
      // 等待路由切换后滚动到对应分组
      setTimeout(() => {
        scrollToGroup(groupId)
      }, 100)
    })
  } else {
    // 如果已在首页，直接滚动
    scrollToGroup(groupId)
  }
}

const navigateToSubGroup = (subGroupId, parentGroupId) => {
  // 更新当前选中的子分组
  currentGroupId.value = subGroupId
  selectedKeys.value = [subGroupId]
  
  // 确保主分组保持展开状态（不收起）
  if (parentGroupId && !openKeys.value.includes(parentGroupId)) {
    openKeys.value.push(parentGroupId)
  }
  
  // 如果不在首页，先跳转到首页
  if (route.path !== '/') {
    router.push('/').then(() => {
      // 等待路由切换后滚动到对应子分组
      setTimeout(() => {
        scrollToGroup(subGroupId)
      }, 100)
    })
  } else {
    // 如果已在首页，直接滚动
    scrollToGroup(subGroupId)
  }
}

const scrollToGroup = (groupId) => {
  const element = document.getElementById(`group-${groupId}`)
  if (element) {
    const contentElement = document.querySelector('.content')
    if (contentElement) {
      const headerHeight = 72
      const elementTop = element.offsetTop
      contentElement.scrollTo({
        top: elementTop - headerHeight,
        behavior: 'smooth'
      })
    } else {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }
}

const handleHomeClick = () => {
  if (route.path === '/') {
    router.replace('/')
  }
}

// 处理菜单选择事件，确保只选中一个菜单项
const handleMenuSelect = ({ key }) => {
  // 只保留当前选中的项，清除其他选中状态
  selectedKeys.value = [key]
}
</script>

<style scoped>
.layout {
  min-height: 100vh;
}

.header {
  background: #2c3e50;
  padding: 0;
  height: 72px;
  line-height: 72px;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 40px;
  height: 100%;
}

.logo h1 {
  color: #fff;
  font-size: 24px;
  font-weight: 500;
  margin: 0;
}

.nav-menu {
  background: transparent;
  border: none;
  line-height: 72px;
}

.nav-menu :deep(.ant-menu-item) {
  color: rgba(255, 255, 255, 0.85);
  border-bottom: none;
}

.nav-menu :deep(.ant-menu-item:hover),
.nav-menu :deep(.ant-menu-item-selected) {
  color: #ff4840;
  border-bottom: none;
}

.nav-menu :deep(.ant-menu-item a) {
  color: inherit;
}

.main-container {
  margin-top: 72px;
  min-height: calc(100vh - 72px);
}

.sidebar {
  position: fixed;
  left: 0;
  top: 72px;
  bottom: 0;
  overflow: auto;
}

.sidebar-menu {
  border-right: none;
}

.sidebar-menu :deep(.ant-menu-submenu-title) {
  cursor: pointer;
}

.sidebar-menu :deep(.ant-menu-submenu-title:hover) {
  background-color: rgba(255, 255, 255, 0.1);
}

.main-group-title {
  cursor: pointer;
  user-select: none;
}

.main-group-title:hover {
  color: #40a9ff;
}

.content {
  margin-left: 230px;
  transition: margin-left 0.2s;
  padding: 0;
  overflow-y: auto;
  overflow-x: hidden;
  height: calc(100vh - 72px);
}

:deep(.ant-layout-sider-collapsed) ~ .content {
  margin-left: 60px;
}

/* 滚动条样式 */
.sidebar::-webkit-scrollbar {
  width: 6px;
}

.sidebar::-webkit-scrollbar-thumb {
  background-color: rgba(255, 255, 255, 0.2);
  border-radius: 3px;
}

.sidebar::-webkit-scrollbar-thumb:hover {
  background-color: rgba(255, 255, 255, 0.3);
}
</style>
