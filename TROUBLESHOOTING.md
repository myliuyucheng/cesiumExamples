# 故障排除指南

## Worker 脚本加载错误

如果遇到 `Failed to execute 'importScripts' on 'WorkerGlobalScope'` 错误：

### 解决方案 1：清除缓存并重启

```bash
# 停止开发服务器
# 清除 Vite 缓存
rm -rf node_modules/.vite
# 或者在 Windows PowerShell 中：
Remove-Item -Recurse -Force node_modules\.vite

# 重新启动
npm run dev
```

### 解决方案 2：检查 vite-plugin-cesium 配置

确保 `vite.config.js` 中正确配置了 `vite-plugin-cesium`：

```javascript
import cesium from 'vite-plugin-cesium'

export default defineConfig({
  plugins: [vue(), cesium()],
  // ...
})
```

### 解决方案 3：手动设置 CESIUM_BASE_URL

如果自动配置不工作，可以在 `src/main.js` 中手动设置：

```javascript
if (typeof window !== 'undefined') {
  window.CESIUM_BASE_URL = '/node_modules/cesium/Build/Cesium/'
}
```

### 解决方案 4：使用标准 Vite（如果使用 rolldown-vite）

如果使用 `rolldown-vite` 导致问题，可以尝试切换到标准 Vite：

```bash
npm install vite@latest --save-dev
```

然后更新 `package.json`，移除 `overrides` 和 `rolldown-vite` 相关配置。

## Cesium Ion 401 错误

如果遇到 Ion API 401 错误，这是因为没有配置 Cesium Ion Token。解决方案：

1. 使用 OpenStreetMap 或其他免费影像服务（已默认配置）
2. 如果需要使用 Cesium Ion，请注册账号并获取 Token，然后在 `CesiumViewer.vue` 中设置：

```javascript
Cesium.Ion.defaultAccessToken = 'YOUR_TOKEN_HERE'
```

## 其他问题

如果问题仍然存在，请检查：
- Node.js 版本（推荐 16+）
- npm 包是否正确安装
- 浏览器控制台是否有其他错误信息


