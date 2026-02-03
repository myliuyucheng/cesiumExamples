# Cesium Examples

一个基于 Vue3 + ACE 编辑器的 Cesium 示例官网。

## 功能特性

- 🎨 现代化的 UI 设计
- 📝 集成 ACE 代码编辑器
- 🌍 Cesium 3D 地球可视化
- 📱 响应式布局
- 🔄 实时代码编辑和预览

## 安装依赖

```bash
npm install
```

## 开发

```bash
npm run dev
```

## 构建

```bash
npm run build
```

## 预览

```bash
npm run preview
```

## 项目结构

```
cesium-examples/
├── src/
│   ├── components/      # 组件
│   │   ├── Layout.vue    # 布局组件
│   │   ├── CodeEditor.vue # 代码编辑器
│   │   └── CesiumViewer.vue # Cesium 视图
│   ├── views/            # 页面
│   │   ├── Home.vue      # 首页
│   │   └── ExampleDetail.vue # 示例详情页
│   ├── data/             # 数据
│   │   └── examples.js  # 示例数据
│   ├── router/           # 路由
│   │   └── index.js      # 路由配置
│   ├── App.vue           # 根组件
│   └── main.js           # 入口文件
├── public/               # 静态资源
└── package.json          # 项目配置
```

## 示例列表

- Hello World - 基础示例
- 地形影像 - 显示世界地形
- 影像图层 - 添加影像图层
- 相机控制 - 控制相机飞行
- 3D Tiles - 加载 3D 模型
- 实体绘制 - 绘制几何实体
- 时态图层 - 动态数据可视化

## 技术栈

- Vue 3
- Vue Router
- ACE Editor
- Cesium
- Vite
