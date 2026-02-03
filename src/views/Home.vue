<template>
  <Layout>
    <div class="home-container">
      <a-typography-title :level="1" class="welcome-title">
        Cesium Examples
      </a-typography-title>
      <a-typography-paragraph class="welcome-desc">
        欢迎来到 Cesium 示例集合，这里包含了各种 Cesium 的使用示例
      </a-typography-paragraph>
      
      <!-- 按分组显示示例 -->
      <template v-for="group in exampleGroups" :key="group.id">
        <!-- 有子分组的情况 -->
        <template v-if="group.subGroups && group.subGroups.length > 0">
          <!-- 大分组标题 -->
          <div 
            :id="`group-${group.id}`"
            class="main-group"
          >
            <div class="main-group-header">
              <a-divider orientation="left" class="main-group-divider">
                <span class="main-group-title">{{ group.title }}</span>
              </a-divider>
            </div>
          </div>
          <!-- 小分组 -->
          <div 
            v-for="subGroup in group.subGroups" 
            :key="subGroup.id" 
            :id="`group-${subGroup.id}`"
            class="example-group sub-group"
          >
            <div class="group-header">
              <a-divider orientation="left" class="group-divider">
                <span class="group-title">{{ subGroup.title }}</span>
              </a-divider>
            </div>
            <a-row :gutter="[20, 20]" class="group-content">
              <a-col
                v-for="example in subGroup.examples"
                :key="example.id"
                :xs="24"
                :sm="12"
                :md="8"
                :lg="6"
              >
                <a-card
                  hoverable
                  class="example-card"
                  @click="navigateToExample(example.id)"
                >
                  <template #cover>
                    <div class="card-thumbnail">
                      <div class="thumbnail-placeholder">{{ example.title }}</div>
                    </div>
                  </template>
                  <a-card-meta>
                    <template #title>
                      {{ example.title }}
                    </template>
                    <template #description>
                      {{ example.description }}
                    </template>
                  </a-card-meta>
                </a-card>
              </a-col>
            </a-row>
          </div>
        </template>
        <!-- 没有子分组的情况 -->
        <div 
          v-else
          :id="`group-${group.id}`"
          class="example-group"
        >
          <div class="group-header">
            <a-divider orientation="left" class="group-divider">
              <span class="group-title">{{ group.title }}</span>
            </a-divider>
          </div>
          <a-row :gutter="[20, 20]" class="group-content">
            <a-col
              v-for="example in group.examples"
              :key="example.id"
              :xs="24"
              :sm="12"
              :md="8"
              :lg="6"
            >
              <a-card
                hoverable
                class="example-card"
                @click="navigateToExample(example.id)"
              >
                <template #cover>
                  <div class="card-thumbnail">
                    <div class="thumbnail-placeholder">{{ example.title }}</div>
                  </div>
                </template>
                <a-card-meta>
                  <template #title>
                    {{ example.title }}
                  </template>
                  <template #description>
                    {{ example.description }}
                  </template>
                </a-card-meta>
              </a-card>
            </a-col>
          </a-row>
        </div>
      </template>
    </div>
  </Layout>
</template>

<script setup>
import { useRouter } from 'vue-router'
import Layout from '../components/Layout.vue'
import { exampleGroups } from '../data/examples'

const router = useRouter()

const navigateToExample = (id) => {
  router.push(`/example/${id}`)
}
</script>

<style scoped>
.home-container {
  padding: 40px;
  height: 100%;
}

.welcome-title {
  text-align: center;
  margin-bottom: 16px !important;
}

.welcome-desc {
  text-align: center;
  font-size: 16px;
  color: #666;
  margin-bottom: 40px;
}

/* 大分组样式 */
.main-group {
  margin-bottom: 30px;
  margin-top: 20px;
}

.main-group-header {
  margin-bottom: 10px;
}

.main-group-divider {
  margin: 24px 0;
}

.main-group-divider :deep(.ant-divider-inner-text) {
  font-size: 20px;
  font-weight: 600;
  color: #1890ff;
}

.main-group-title {
  font-size: 20px;
  font-weight: 600;
  color: #1890ff;
}

/* 小分组样式 */
.example-group {
  margin-bottom: 40px;
}

.example-group.sub-group {
  margin-left: 20px;
  margin-bottom: 30px;
}

.group-header {
  margin-bottom: 20px;
}

.group-divider {
  margin: 24px 0;
}

.group-title {
  font-size: 16px;
  font-weight: 500;
  color: #666;
}

.group-content {
  margin-top: 20px;
}

.example-card {
  cursor: pointer;
  transition: all 0.3s;
}

.example-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.card-thumbnail {
  width: 100%;
  height: 160px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.thumbnail-placeholder {
  color: white;
  font-size: 18px;
  font-weight: 500;
}

/* 描述文本样式：固定高度，最多一行，超出省略 */
.example-card :deep(.ant-card-meta-description) {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
  line-clamp: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.5;
  max-height: 1.5em; /* 一行的高度，假设行高为1.5 */
  word-break: break-word;
}
</style>
