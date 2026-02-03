// 按分组组织的示例数据
export const exampleGroups = [
  {
    id: 'basic',
    title: '基础示例',
    subGroups: [
      {
        id: 'create-scene',
        title: '创建场景',
        examples: [
          {
            id: 'create-scene',
            title: '创建场景',
            description: '创建一个简单的 Cesium 场景',
            type: 'html',
            file: '/examples/html/html-create-scene.html'
          }
        ]
      },
      {
        id: 'earth',
        title: "地球",
        examples: [
          
          {
            id: 'three-dimensional-switch',
            title: '二三维切换',
            description: '二三维切换',
            type: 'html',
            file: '/examples/html/html-three-dimensional-switch.html'
          }
        ]
      },
      // 定位示例
      {
        id: 'location-example',
        title: '定位',
        examples: [
          {
            id: 'fly-to',
            title: 'flyTo 内嵌代码定位',
            description: 'flyTo 内嵌代码定位场景',
            type: 'js',
            code: `
              viewer.camera.flyTo({
                destination: Cesium.Cartesian3.fromDegrees(116.39, 39.9, 10000000),
                duration: 3.0
              });
            `
          },
          {
            id: 'camera-positioning',
            title: '相机定位方式',
            description: '演示 Cesium 的 5 种相机定位方式：flyTo、setView、lookAt、flyToBoundingSphere、zoomTo',
            type: 'html',
            file: '/examples/html/html-camera-positioning.html'
          },
          {
            id: 'click-coordinates',
            title: '点击显示经纬度并复制',
            description: '点击地图任意位置获取经纬度坐标，支持一键复制到剪贴板',
            type: 'html',
            file: '/examples/html/html-click-coordinates.html'
          }
        ]
      },
      {
        id: 'camera-example',
        title: "相机",
        examples: [
          {
            id: 'camera-keyboard-control',
            title: '相机键盘控制',
            description: '使用键盘控制相机移动：Q/E/W/S/A/D 键控制上下左右前后移动',
            type: 'html',
            file: '/examples/html/html-camera-keyboard-control.html'
          },
          {
            id: 'camera-zoom-control',
            title: '缩放事件类型配置',
            description: '配置不同的缩放方式：右键拖拽、滚轮、双指缩放',
            type: 'html',
            file: '/examples/html/html-camera-zoom-control.html'
          },
          {
            id: 'camera-rotation-control',
            title: '点选旋转与指北旋转',
            description: '点选场景中的点进行旋转，以及指北旋转功能',
            type: 'html',
            file: '/examples/html/html-camera-rotation-control.html'
          }
        ]
      },
      {
        id: 'post-processing',
        title: "后期处理",
        examples: [
          
          {
            id: 'color-correction',
            title: '颜色矫正',
            description: '使用颜色矫正功能，调整场景的颜色，亮度，对比度，色调，饱和度，伽马',
            type: 'html',
            file: '/examples/html/html-color-correction.html'
          },
          {
            id: 'volumetric-clouds',
            title: '全球体积云',
            description: '使用 RayMarching 算法实现全球体积云渲染，支持球壳范围限定、多频率噪声采样、动态参数调整',
            type: 'html',
            file: '/examples/html/html-volumetric-clouds.html'
          },
          {
            id: 'height-fog',
            title: '高度雾',
            description: '基于高度的大气模拟效果，模拟低海拔区域更浓的雾气，随着高度升高雾气逐渐变淡',
            type: 'html',
            file: '/examples/html/html-height-fog.html'
          }
        ]
      }
    ]
  },
  {
    id: 'layers',
    title: '图层',
    subGroups: [
      // 影像，矢量，地形，模型
      {
        id: 'online-map',
        title: '在线地图',
        examples: [
          {
            id: 'local-image',
            title: '本地图片',
            description: '加载本地图片作为影像图层',
            type: 'html',
            file: '/examples/html/html-local-image.html'
          },
          {
            id: 'tianditu',
            title: '天地图',
            description: '加载天地图影像服务（需要申请key）',
            type: 'html',
            file: '/examples/html/html-tianditu.html'
          },
          {
            id: 'gaode-map',
            title: '高德地图',
            description: '加载高德地图影像服务',
            type: 'html',
            file: '/examples/html/html-gaode-map.html'
          },
          // {
          //   id: 'baidu-map',
          //   title: '百度地图',
          //   description: '加载百度地图服务，支持街道、道路标记、卫星影像',
          //   type: 'html',
          //   file: '/examples/html/html-baidu-map.html'
          // },
          {
            id: 'arcgis-map',
            title: 'ArcGIS 地图',
            description: '加载 ArcGIS 地图服务，支持卫星影像和街道地图',
            type: 'html',
            file: '/examples/html/html-arcgis-map.html'
          },
          {
            id: 'bing-map',
            title: 'Bing 地图',
            description: '加载 Bing 地图服务，支持卫星影像、街道、暗色街道',
            type: 'html',
            file: '/examples/html/html-bing-map.html'
          }
        ]
      },
      {
        id: 'imagery',
        title: '影像',
        examples: [
          {
            id: 'imagery-layer',
            title: '影像图层',
            description: '添加和管理影像图层，支持高德地图、天地图等中国可访问的服务，可调整透明度、亮度、对比度、色调、饱和度、伽马等参数',
            type: 'html',
            file: '/examples/html/html-imagery.html'
          }
        ]
      },
      {
        id: 'vector',
        title: '矢量',
        examples: [
          {
            id: 'vector-data',
            title: '矢量地图',
            description: '加载和显示矢量地图数据，支持GeoJSON格式的矢量数据源，可切换不同的矢量服务',
            type: 'html',
            file: '/examples/html/html-vector.html'
          }
        ]
      },
      {
        id: 'terrain',
        title: '地形',
        examples: [
          {
            id: 'terrain',
            title: '地形影像',
            description: '显示世界地形和影像',
            type: 'html', // 'js' 或 'html'
            file: '/examples/html/html-terrain.html'
          },
          {
            id: 'terrain-exaggeration',
            title: '地形夸大',
            description: '控制地形夸大参数，增强地形起伏效果',
            type: 'html',
            file: '/examples/html/html-terrain-exaggeration.html'
          },
          {
            id: 'terrain-tianditu',
            title: '天地图地形',
            description: '使用天地图地形服务，展示真实的三维地形数据',
            type: 'html',
            file: '/examples/html/html-terrain-tianditu.html'
          }
        ]
      },
      {
        id: 'model',
        title: '模型',
        examples: [
          {
            id: '3d-tiles',
            title: '3D Tiles 模型',
            description: '加载和显示 3D Tiles 格式的三维模型，支持大规模场景渲染',
            type: 'html',
            file: '/examples/html/html-3d-tiles.html'
          },
          {
            id: '3d-tiles-scene',
            title: '3D Tiles 场景',
            description: '加载和显示 3D Tiles 格式的三维场景，支持透明度、细节级别等控制',
            type: 'html',
            file: '/examples/html/html-3d-tiles-scene.html'
          },
          {
            id: 'gltf-model',
            title: 'glTF 模型',
            description: '加载和显示 glTF 格式的三维模型，支持位置、缩放、旋转等参数调整',
            type: 'html',
            file: '/examples/html/html-gltf-model.html'
          },
          {
            id: 'glb-model',
            title: 'GLB 模型',
            description: '加载和显示 GLB 格式的三维模型，支持多个模型文件切换和参数调整',
            type: 'html',
            file: '/examples/html/html-glb-model.html'
          }
        ]
      },
      {
        id: 'service-type',
        title: '服务类型',
        examples: [
          // wms,wmts,wfs
          {
            id: 'wms',
            title: 'WMS-4326',
            description: '加载和显示 WMS 服务，支持多种WMS服务类型',
            type: 'html',
            file: '/examples/html/html-wms.html'
          },
          {
            id: 'wmts',
            title: 'WMTS-4326',
            description: '加载和显示 WMTS 服务，支持多种WMTS服务类型',
            type: 'html',
            file: '/examples/html/html-wmts.html'
          },
      {
        id: 'wfs',
        title: 'WFS-4326',
        description: '加载和显示 WFS 服务，支持多种WFS服务类型',
        type: 'html',
        file: '/examples/html/html-wfs.html'
      }
        ]
      },
    ],
    examples: []
  },
  // {
  //   id: 'vector-tiles',
  //   title: '矢量瓦片',
  //   examples: [
  //     {
  //       id: 'mvt-geojson',
  //       title: 'MVT(GeoJson)',
  //       description: '基于 GeoJSON 的矢量瓦片',
  //       code: `
  //     // 设置相机位置
  //     viewer.camera.setView({
  //       destination: Cesium.Cartesian3.fromDegrees(116.39, 39.9, 50000)
  //     });

  //     // 添加多边形实体
  //     viewer.entities.add({
  //       polygon: {
  //         hierarchy: Cesium.Cartesian3.fromDegreesArray([
  //           116.2, 39.7,
  //           116.6, 39.7,
  //           116.6, 40.1,
  //           116.2, 40.1
  //         ]),
  //         material: Cesium.Color.BLUE.withAlpha(0.5),
  //         outline: true,
  //         outlineColor: Cesium.Color.BLUE
  //       }
  //     });
  //   `
  //     }
  //   ]
  // },
  {
    id: 'dynamic-layers',
    title: '动态图层',
    examples: []
  },
  {
    id: 'query',
    title: '查询',
    examples: [
      {
        id: 'path-navigation',
        title: 'A*路径导航',
        description: '使用 A* 算法实现地图路径导航，支持起点、终点和途径点设置，自动计算最优路径',
        type: 'html',
        file: '/examples/html/html-nav-a.html'
      },
      {
        id: 'wcs',
        title: 'WCS 服务查询',
        description: 'WCS 查询服务，支持根据点击位置查询所有时间点的覆盖数据，可叠加 WMS 图层',
        type: 'html',
        file: '/examples/html/html-wcs-query.html'
      },
      {
        id: 'wfs-query',
        title: 'WFS 服务查询',
        description: 'WFS 服务查询，支持点选查询和范围查询（绘制多边形）',
        type: 'html',
        file: '/examples/html/html-wfs-query.html'
      }
    ]
  },
  {
    id: 'measurement',
    title: '量算',
    examples: []
  },
  {
    id: 'analysis',
    title: '分析',
    examples: [
      {
        id: 'terrain-slope-aspect',
        title: '地形坡度坡向分析',
        description: '绘制区域网格，计算坡度坡向并可视化箭头与分级色带',
        type: 'html',
        file: '/examples/html/html-terrain-sampling.html'
      },
      {
        id: 'terrain-height-sample',
        title: '地形高度采样',
        description: '绘制区域网格，采样地形高程并按高程分级着色',
        type: 'html',
        file: '/examples/html/html-terrain-height-sample.html'
      }
    ]
  },
  {
    id: 'flight',
    title: '飞行',
    examples: []
  },
  {
    id: 'kml-model',
    title: 'KML&模型',
    examples: []
  },
  {
    id: 'online-drawing',
    title: '在线绘制',
    examples: []
  },
  {
    id: 'visualization',
    title: '可视化',
    subGroups: [
      {
        id: 'air-quality',
        title: '空气质量',
        examples: []
      },
      {
        id: 'echarts',
        title: 'Echarts',
        examples: []
      },
      {
        id: 'mapv',
        title: 'MapV',
        examples: []
      },
      {
        id: 'swipe-comparison',
        title: '卷帘对比',
        examples: [
          {
            id: 'swipe-comparison',
            title: '卷帘对比',
            description: '左右拖动分割线对比两个图层，支持垂直和水平卷帘方向，可配置左右两侧的 WMS 图层',
            type: 'html',
            file: '/examples/html/html-swipe-comparison.html'
          },
          {
            id: 'split-screen',
            title: '分屏对比',
            description: '左右分屏显示两个图层进行对比，支持相机同步，可独立配置左右两侧的 WMS 图层',
            type: 'html',
            file: '/examples/html/html-split-screen.html'
          }
        ]
      },
      {
        id: 'heatmap',
        title: '热力图',
        examples: [
          {
            id: 'voxel-heatmap-3d',
            title: '三维热力图',
            description: '使用 heatmap.js 纹理+顶点抬升实现 3D 热力图（气象回波示例，可调半径/高度）',
            type: 'html',
            file: '/examples/html/html-voxel-heatmap.html'
          },
          {
            id: 'voxel-radar',
            title: '气象雷达体素渲染',
            description: '使用 Cesium VoxelPrimitive 实现气象雷达数据的体积渲染，支持反射率、速度等元数据可视化，模拟降水强度分布',
            type: 'html',
            file: '/examples/html/html-voxel-radar.html'
          }
        ]
      },
      {
        id: 'cluster',
        title: '聚合',
        examples: []
      },
      {
        id: 'thematic-map',
        title: '专题图',
        examples: []
      },
      {
        id: 'particle',
        title: '粒子',
        examples: []
      },
      {
        id: 'flow-map',
        title: '流地图',
        examples: []
      },
      {
        id: 'effects',
        title: '特效',
        examples: [
          // {
          //   id: 'volumetric-clouds',
          //   title: '体积云 - PostProcess',
          //   description: '使用 PostProcessStage 和 RayMarching 算法实现全球体积云渲染，支持动态噪声和光照效果',
          //   type: 'html',
          //   file: '/examples/html/html-volumetric-clouds.html'
          // },
          // {
          //   id: 'volumetric-clouds-voxel',
          //   title: '体积云 - VoxelPrimitive',
          //   description: '使用 VoxelPrimitive 实现全球体积云渲染，支持 LOD 和动态细节层次，性能更优',
          //   type: 'html',
          //   file: '/examples/html/html-volumetric-clouds-voxel.html'
          // }
        ]
      },
      {
        id: 'water-flow',
        title: '水流模拟',
        examples: [
          
        ]
      }
    ],
    examples: []
  },
  {
    id: 'stereoscopic',
    title: '立体显示',
    examples: []
  },
  {
    id: '3d-plotting',
    title: '三维标绘',
    examples: [
      {
        id: 'measurement',
        title: '量算工具',
        description: '距离测量、面积测量、角度测量，支持多点测量、标签显示、单位转换等功能',
        type: 'html',
        file: '/examples/html/html-measurement.html'
      }
    ]
  }
]

// 扁平化的示例列表（用于兼容性）
export const examples = exampleGroups.flatMap(group => {
  // 如果有子分组，收集子分组的示例
  if (group.subGroups && group.subGroups.length > 0) {
    return group.subGroups.flatMap(subGroup => {
      // 为每个示例添加默认 type
      return (subGroup.examples || []).map(ex => ({
        ...ex,
        type: ex.type || 'js'
      }))
    })
  }
  // 否则返回主分组的示例
  return (group.examples || []).map(ex => ({
    ...ex,
    type: ex.type || 'js'
  }))
})
