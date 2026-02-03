/**
 * Cesium 量算工具类
 * 完全按照 vue-cesium 的 use-drawing-* 实现方式
 * 支持点、距离、面积、三角量算
 */

// DrawStatus 状态枚举（与 vue-cesium 一致）
const DrawStatus = {
  BeforeDraw: 0,
  Drawing: 1,
  AfterDraw: 2
};

/**
 * 获取世界坐标位置（完全按照 vue-cesium 的 getWorldPosition 实现）
 */
function getWorldPosition(scene, windowPosition, result) {
  const { Cesium3DTileFeature, Cesium3DTileset, Cartesian3, defined, Model, Ray } = Cesium;
  
  // SuperMap 特殊处理
  if (Cesium.SuperMapVersion) {
    return scene.pickPosition(windowPosition);
  }
  
  let position;
  const cartesianScratch = {};
  const rayScratch = new Ray();
  
  // 优先使用 pickPosition（支持 3D Tiles、Model 等）
  if (scene.pickPositionSupported) {
    // 临时隐藏某些对象以提高拾取精度（vue-cesium 的实现）
    const hideObjects = [];
    const primitives = scene.primitives;
    for (let i = 0; i < primitives.length; i++) {
      const primitive = primitives.get(i);
      if (primitive.show === false) continue;
      if (primitive instanceof Cesium.BillboardCollection || 
          primitive instanceof Cesium.LabelCollection || 
          primitive instanceof Cesium.PointPrimitiveCollection) {
        hideObjects.push({ primitive, show: primitive.show });
        primitive.show = false;
      }
    }
    
    const pickObj = scene.pick(windowPosition, 1, 1);
    
    // 恢复隐藏的对象
    hideObjects.forEach(item => {
      item.primitive.show = item.show;
    });
    
    if (defined(pickObj)) {
      if (pickObj instanceof Cesium3DTileFeature || 
          pickObj.primitive instanceof Cesium3DTileset || 
          pickObj.primitive instanceof Model || 
          (Cesium.S3MTilesLayer && pickObj.primitive instanceof Cesium.S3MTilesLayer)) {
        position = scene.pickPosition(windowPosition, cartesianScratch);
        if (defined(position)) {
          return Cartesian3.clone(position, result);
        }
      }
    }
  }
  
  // 回退到椭球面拾取
  if (defined(scene.globe)) {
    const ray = scene.camera.getPickRay(windowPosition, rayScratch);
    position = scene.globe.pick(ray, scene, cartesianScratch);
    return defined(position) ? Cartesian3.clone(position, result) : undefined;
  }
  
  return undefined;
}

/**
 * 计算椭球面距离（与 vue-cesium 的 getGeodesicDistance 一致）
 */
function getGeodesicDistance(pos1, pos2, ellipsoid) {
  const cartographic1 = Cesium.Cartographic.fromCartesian(pos1, ellipsoid);
  const cartographic2 = Cesium.Cartographic.fromCartesian(pos2, ellipsoid);
  const geodesic = new Cesium.EllipsoidGeodesic(cartographic1, cartographic2);
  return geodesic.surfaceDistance;
}

/**
 * 计算多边形面积（与 vue-cesium 的 calculateAreaByPostions 一致）
 */
function calculateAreaByPostions(positions) {
  if (positions.length < 3) return 0;
  
  const ellipsoid = Cesium.Ellipsoid.WGS84;
  const cartographics = positions.map(pos => 
    Cesium.Cartographic.fromCartesian(pos, ellipsoid)
  );
  
  let area = 0;
  for (let i = 0; i < cartographics.length; i++) {
    const j = (i + 1) % cartographics.length;
    const p1 = cartographics[i];
    const p2 = cartographics[j];
    area += Cesium.Math.toRadians(p2.longitude - p1.longitude) * 
            (2 + Math.sin(Cesium.Math.toRadians(p1.latitude)) + 
             Math.sin(Cesium.Math.toRadians(p2.latitude)));
  }
  
  area = area * ellipsoid.maximumRadius * ellipsoid.maximumRadius / 2.0;
  return Math.abs(area);
}

/**
 * 格式化距离
 */
function formatDistance(meters) {
  if (meters >= 1000) {
    return (meters / 1000).toFixed(2) + ' km';
  }
  return meters.toFixed(2) + ' m';
}

/**
 * 格式化面积
 */
function formatArea(squareMeters) {
  if (squareMeters >= 1000000) {
    return (squareMeters / 1000000).toFixed(2) + ' km²';
  } else if (squareMeters >= 10000) {
    return (squareMeters / 10000).toFixed(2) + ' ha';
  }
  return squareMeters.toFixed(2) + ' m²';
}

/**
 * 主量算工具类
 */
class MeasurementTool {
  constructor(viewer, options = {}) {
    this.viewer = viewer;
    this.options = {
      lineColor: options.lineColor || Cesium.Color.YELLOW,
      lineWidth: options.lineWidth || 2,
      fillColor: options.fillColor || Cesium.Color.YELLOW.withAlpha(0.3),
      pointColor: options.pointColor || Cesium.Color.RED,
      pointSize: options.pointSize || 10,
      labelColor: options.labelColor || Cesium.Color.WHITE,
      labelOutlineColor: options.labelOutlineColor || Cesium.Color.BLACK,
      clampToGround: options.clampToGround !== false,
      showLabels: options.showLabels !== false,
      ...options
    };

    // 核心状态（与 vue-cesium 一致）
    this.renderDatas = []; // 存储所有已完成的测量结果
    this.drawStatus = DrawStatus.BeforeDraw; // 当前绘制状态
    this.handler = null; // 事件处理器
    this.currentMode = null; // 当前测量模式
    this.onComplete = null; // 完成回调
  }

  /**
   * 开始新的测量（与 vue-cesium 的 startNew 一致）
   */
  startNew(type) {
    this.stop(); // 先停止当前的交互
    this.currentMode = type;
    
    switch(type) {
      case 'point':
        this._startPointMeasurement();
        break;
      case 'distance':
        this._startDistanceMeasurement();
        break;
      case 'component-distance':
        this._startComponentDistanceMeasurement();
        break;
      case 'polyline':
        this._startPolylineMeasurement();
        break;
      case 'horizontal':
        this._startHorizontalMeasurement();
        break;
      case 'vertical':
        this._startVerticalMeasurement();
        break;
      case 'height':
        this._startHeightMeasurement();
        break;
      case 'area':
        this._startAreaMeasurement();
        break;
      case 'rectangle':
        this._startRectangleMeasurement();
        break;
      case 'regular':
        this._startRegularMeasurement();
        break;
      case 'circle':
        this._startCircleMeasurement();
        break;
      case 'triangle':
        this._startTriangleMeasurement();
        break;
    }
  }

  /**
   * 停止当前交互（但保留结果，与 vue-cesium 的 stop 一致）
   */
  stop(removeLatest = false) {
    // 销毁事件处理器
    if (this.handler) {
      this.handler.destroy();
      this.handler = null;
    }

    // 如果正在绘制且需要移除最新项
    if (removeLatest && this.drawStatus === DrawStatus.Drawing && this.renderDatas.length > 0) {
      const latest = this.renderDatas[this.renderDatas.length - 1];
      if (latest.entities) {
        latest.entities.forEach(entity => {
          this.viewer.entities.remove(entity);
        });
      }
      this.renderDatas.pop();
    }

    // 更新最后一项的状态为 AfterDraw
    if (this.renderDatas.length > 0) {
      const latest = this.renderDatas[this.renderDatas.length - 1];
      if (latest) {
        latest.drawStatus = DrawStatus.AfterDraw;
      }
    }

    this.drawStatus = DrawStatus.AfterDraw;
  }

  /**
   * 清除所有测量结果（与 vue-cesium 的 clear 一致）
   */
  clear() {
    // 移除所有实体
    this.renderDatas.forEach(data => {
      if (data.entities) {
        data.entities.forEach(entity => {
          this.viewer.entities.remove(entity);
        });
      }
    });
    this.renderDatas = [];
    this.stop();
  }

  /**
   * 点测量（按照 use-drawing-point 的逻辑）
   */
  _startPointMeasurement() {
    this.handler = new Cesium.ScreenSpaceEventHandler(this.viewer.scene.canvas);

    this.handler.setInputAction((click) => {
      const position = getWorldPosition(this.viewer.scene, click.position, {});
      if (!Cesium.defined(position)) return;

      // 创建点数据
      const pointData = {
        drawStatus: DrawStatus.AfterDraw,
        show: true,
        position: position,
        entities: []
      };

      // 添加点实体
      const point = this.viewer.entities.add({
        position: position,
        point: {
          pixelSize: this.options.pointSize,
          color: this.options.pointColor,
          outlineColor: Cesium.Color.WHITE,
          outlineWidth: 2,
          heightReference: this.options.clampToGround ? 
            Cesium.HeightReference.CLAMP_TO_GROUND : 
            Cesium.HeightReference.NONE,
          disableDepthTestDistance: Number.POSITIVE_INFINITY
        }
      });
      pointData.entities.push(point);

      // 添加标签
      if (this.options.showLabels) {
        const cartographic = Cesium.Cartographic.fromCartesian(position, this.viewer.scene.globe.ellipsoid);
        const lon = Cesium.Math.toDegrees(cartographic.longitude);
        const lat = Cesium.Math.toDegrees(cartographic.latitude);
        const height = cartographic.height;

        const label = this.viewer.entities.add({
          position: position,
          label: {
            text: `经度: ${lon.toFixed(6)}°\n纬度: ${lat.toFixed(6)}°\n高度: ${height.toFixed(2)} m`,
            font: '14px sans-serif',
            fillColor: this.options.labelColor,
            outlineColor: this.options.labelOutlineColor,
            outlineWidth: 2,
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            pixelOffset: new Cesium.Cartesian2(0, -30),
            heightReference: this.options.clampToGround ? 
              Cesium.HeightReference.CLAMP_TO_GROUND : 
              Cesium.HeightReference.NONE,
            disableDepthTestDistance: Number.POSITIVE_INFINITY
          }
        });
        pointData.entities.push(label);
      }

      // 保存到 renderDatas
      this.renderDatas.push(pointData);

      if (this.onComplete) {
        const cartographic = Cesium.Cartographic.fromCartesian(position, this.viewer.scene.globe.ellipsoid);
        this.onComplete({
          type: 'point',
          position: position,
          longitude: Cesium.Math.toDegrees(cartographic.longitude),
          latitude: Cesium.Math.toDegrees(cartographic.latitude),
          height: cartographic.height,
          completed: true
        });
      }
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);
  }

  /**
   * 距离测量（完全按照 use-drawing-segment 的逻辑）
   */
  _startDistanceMeasurement() {
    this.handler = new Cesium.ScreenSpaceEventHandler(this.viewer.scene.canvas);

    // 鼠标点击事件
    this.handler.setInputAction((click) => {
      const position = getWorldPosition(this.viewer.scene, click.position, {});
      if (!Cesium.defined(position)) return;

      if (this.drawStatus === DrawStatus.AfterDraw) {
        // 如果已完成上一个，开始新的
        this._startNewDistanceSegment();
      }

      const index = this.renderDatas.length - 1;
      const segment = this.renderDatas[index];

      if (this.drawStatus === DrawStatus.BeforeDraw) {
        // 第一次点击：设置起点和终点（相同），进入 Drawing 状态
        segment.positions[0] = position;
        segment.positions[1] = position;
        segment.show = true;
        segment.drawStatus = DrawStatus.Drawing;
        this.drawStatus = DrawStatus.Drawing;
      } else if (this.drawStatus === DrawStatus.Drawing) {
        // 第二次点击：完成当前段，进入 AfterDraw 状态
        segment.drawStatus = DrawStatus.AfterDraw;
        this.drawStatus = DrawStatus.AfterDraw;

        // 计算距离
        const distance = getGeodesicDistance(
          segment.positions[0], 
          segment.positions[1], 
          this.viewer.scene.globe.ellipsoid
        );
        segment.distance = distance;

        if (this.onComplete) {
          this.onComplete({
            type: 'distance',
            positions: [...segment.positions],
            totalDistance: distance,
            segments: 1,
            completed: true
          });
        }
      }
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

    // 鼠标移动事件（完全按照 vue-cesium 的实现）
    this.handler.setInputAction((movement) => {
      const position = getWorldPosition(this.viewer.scene, movement.endPosition, {});
      if (!Cesium.defined(position)) return;

      if (this.drawStatus !== DrawStatus.Drawing) {
        return;
      }

      const index = this.renderDatas.length - 1;
      const segment = this.renderDatas[index];
      if (!segment) return;

      // 关键：按照 vue-cesium 的方式，创建新数组并赋值（确保 CallbackProperty 检测到变化）
      const positions = segment.positions.slice();
      positions[1] = position;
      segment.positions = positions;
    }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);

    // 初始化第一个段
    this._startNewDistanceSegment();
  }

  /**
   * 开始新的距离段
   */
  _startNewDistanceSegment() {
    const segment = {
      drawStatus: DrawStatus.BeforeDraw,
      show: false,
      positions: [new Cesium.Cartesian3(), new Cesium.Cartesian3()],
      distance: 0,
      entities: []
    };

    this.renderDatas.push(segment);
    this.drawStatus = DrawStatus.BeforeDraw;

    // 创建预览线实体（使用 CallbackProperty，完全按照 vue-cesium 的方式）
    const defaultPos = new Cesium.Cartesian3();
    const defaultPositions = [defaultPos, defaultPos];
    
    const polylineEntity = this.viewer.entities.add({
      polyline: {
        positions: new Cesium.CallbackProperty(() => {
          // 返回数组的副本，确保每次都是新引用
          // 确保 positions 存在且是数组，且有足够的元素
          if (segment.positions && Array.isArray(segment.positions) && segment.positions.length >= 2) {
            return segment.positions.slice();
          }
          // 返回一个默认的有效数组（两个相同的点）
          return defaultPositions;
        }, false),
        width: this.options.lineWidth,
        material: this.options.lineColor,
        clampToGround: this.options.clampToGround,
        // 使用 show 属性控制显示/隐藏
        show: new Cesium.CallbackProperty(() => {
          return segment.show && segment.positions && Array.isArray(segment.positions) && 
                 segment.positions.length >= 2 && 
                 !Cesium.Cartesian3.equals(segment.positions[0], segment.positions[1]);
        }, false)
      }
    });
    segment.polylineEntity = polylineEntity;
    segment.entities.push(polylineEntity);

    // 创建起点和终点
    const startPoint = this.viewer.entities.add({
      position: new Cesium.CallbackProperty(() => {
        return segment.positions && Array.isArray(segment.positions) && segment.positions[0] 
          ? segment.positions[0] 
          : new Cesium.Cartesian3();
      }, false),
      point: {
        pixelSize: this.options.pointSize,
        color: this.options.pointColor,
        outlineColor: Cesium.Color.WHITE,
        outlineWidth: 2,
        heightReference: this.options.clampToGround ? 
          Cesium.HeightReference.CLAMP_TO_GROUND : 
          Cesium.HeightReference.NONE,
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
        show: new Cesium.CallbackProperty(() => segment.show, false)
      }
    });
    segment.entities.push(startPoint);

    const endPoint = this.viewer.entities.add({
      position: new Cesium.CallbackProperty(() => {
        return segment.positions && Array.isArray(segment.positions) && segment.positions[1] 
          ? segment.positions[1] 
          : new Cesium.Cartesian3();
      }, false),
      point: {
        pixelSize: this.options.pointSize,
        color: this.options.pointColor,
        outlineColor: Cesium.Color.WHITE,
        outlineWidth: 2,
        heightReference: this.options.clampToGround ? 
          Cesium.HeightReference.CLAMP_TO_GROUND : 
          Cesium.HeightReference.NONE,
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
        show: new Cesium.CallbackProperty(() => segment.show, false)
      }
    });
    segment.entities.push(endPoint);

    // 创建标签（使用 CallbackProperty 实现动态更新）
    if (this.options.showLabels) {
      const midpoint = Cesium.Cartesian3.midpoint(segment.positions[0], segment.positions[1], new Cesium.Cartesian3());
      const labelEntity = this.viewer.entities.add({
        position: new Cesium.CallbackProperty(() => {
          if (segment.positions && Array.isArray(segment.positions) && 
              segment.positions[0] && segment.positions[1] && 
              !Cesium.Cartesian3.equals(segment.positions[0], segment.positions[1])) {
            return Cesium.Cartesian3.midpoint(segment.positions[0], segment.positions[1], new Cesium.Cartesian3());
          }
          return midpoint;
        }, false),
        label: {
          text: new Cesium.CallbackProperty(() => {
            if (segment.positions && Array.isArray(segment.positions) && 
                segment.positions[0] && segment.positions[1] && 
                !Cesium.Cartesian3.equals(segment.positions[0], segment.positions[1])) {
              const distance = getGeodesicDistance(
                segment.positions[0], 
                segment.positions[1], 
                this.viewer.scene.globe.ellipsoid
              );
              return formatDistance(distance);
            }
            return '0 m';
          }, false),
          font: '14px sans-serif',
          fillColor: this.options.labelColor,
          outlineColor: this.options.labelOutlineColor,
          outlineWidth: 2,
          style: Cesium.LabelStyle.FILL_AND_OUTLINE,
          verticalOrigin: Cesium.VerticalOrigin.CENTER,
          heightReference: this.options.clampToGround ? 
            Cesium.HeightReference.CLAMP_TO_GROUND : 
            Cesium.HeightReference.NONE,
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
          show: new Cesium.CallbackProperty(() => segment.show, false)
        }
      });
      segment.labelEntity = labelEntity;
      segment.entities.push(labelEntity);
    }
  }

  /**
   * 面积测量（完全按照 use-drawing-polyline 的逻辑）
   */
  _startAreaMeasurement() {
    this.handler = new Cesium.ScreenSpaceEventHandler(this.viewer.scene.canvas);

    // 鼠标点击事件
    this.handler.setInputAction((click) => {
      const position = getWorldPosition(this.viewer.scene, click.position, {});
      if (!Cesium.defined(position)) return;

      if (this.drawStatus === DrawStatus.AfterDraw) {
        // 如果已完成上一个，开始新的
        this._startNewAreaPolyline();
      }

      const index = this.renderDatas.length - 1;
      const polyline = this.renderDatas[index];

      // 添加点到 tempPositions（已确定的点）
      polyline.tempPositions.push(position);

      // 更新 positions（包含预览点）
      polyline.positions = [...polyline.tempPositions];
      polyline.show = true;
      polyline.drawStatus = DrawStatus.Drawing;
      this.drawStatus = DrawStatus.Drawing;

      // 初始化/更新实体（只在 tempPositions 变化时）
      this._initAreaEntities(polyline);

      if (this.onComplete) {
        const area = polyline.tempPositions.length >= 3 ? calculateAreaByPostions(polyline.tempPositions) : 0;
        this.onComplete({
          type: 'area',
          positions: [...polyline.tempPositions],
          area: area,
          completed: false
        });
      }
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

    // 双击完成
    this.handler.setInputAction((click) => {
      if (this.drawStatus === DrawStatus.Drawing) {
        const index = this.renderDatas.length - 1;
        const polyline = this.renderDatas[index];
        
        // 完成绘制：将 tempPositions 复制到 positions，移除预览点
        polyline.positions = [...polyline.tempPositions];
        polyline.drawStatus = DrawStatus.AfterDraw;
        this.drawStatus = DrawStatus.AfterDraw;

        if (polyline.tempPositions.length >= 3) {
          const area = calculateAreaByPostions(polyline.tempPositions);
          polyline.area = area;

          if (this.onComplete) {
            this.onComplete({
              type: 'area',
              positions: [...polyline.tempPositions],
              area: area,
              completed: true
            });
          }
        }
      }
    }, Cesium.ScreenSpaceEventType.LEFT_DOUBLE_CLICK);

    // 鼠标移动事件（完全按照 vue-cesium 的实现）
    this.handler.setInputAction((movement) => {
      const position = getWorldPosition(this.viewer.scene, movement.endPosition, {});
      if (!Cesium.defined(position)) return;

      if (this.drawStatus !== DrawStatus.Drawing) {
        return;
      }

      const index = this.renderDatas.length - 1;
      const polyline = this.renderDatas[index];
      if (!polyline || polyline.tempPositions.length === 0) return;

      // 关键：按照 vue-cesium 的方式，创建新数组（确保 CallbackProperty 检测到变化）
      const tempPositions = polyline.tempPositions.slice();
      tempPositions.push(position);
      polyline.positions = tempPositions;
    }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);

    // 初始化第一个多边形
    this._startNewAreaPolyline();
  }

  /**
   * 开始新的面积多边形
   */
  _startNewAreaPolyline() {
    const polyline = {
      drawStatus: DrawStatus.BeforeDraw,
      show: false,
      positions: [],
      tempPositions: [], // 已确定的点
      area: 0,
      entities: []
    };

    this.renderDatas.push(polyline);
    this.drawStatus = DrawStatus.BeforeDraw;
  }

  /**
   * 初始化面积测量的实体（使用 CallbackProperty 实现动态更新）
   */
  _initAreaEntities(polyline) {
    // 创建线实体（使用 CallbackProperty）
    if (!polyline.polylineEntity) {
      const defaultPos = new Cesium.Cartesian3();
      const defaultPositions = [defaultPos, defaultPos];
      
      const polylineEntity = this.viewer.entities.add({
        polyline: {
          positions: new Cesium.CallbackProperty(() => {
            // 返回数组的副本，确保每次都是新引用
            // 确保 positions 存在且是数组，且有足够的元素
            if (polyline.positions && Array.isArray(polyline.positions) && polyline.positions.length >= 2) {
              return polyline.positions.slice();
            }
            // 返回一个默认的有效数组（两个相同的点，不会显示）
            return defaultPositions;
          }, false),
          width: this.options.lineWidth,
          material: this.options.lineColor,
          clampToGround: this.options.clampToGround,
          // 使用 show 属性控制显示/隐藏
          show: new Cesium.CallbackProperty(() => {
            return polyline.positions && Array.isArray(polyline.positions) && polyline.positions.length >= 2;
          }, false)
        }
      });
      polyline.polylineEntity = polylineEntity;
      polyline.entities.push(polylineEntity);
    }

    // 创建多边形实体（使用 CallbackProperty）
    if (!polyline.polygonEntity) {
      // 创建一个默认的无效 hierarchy（三个相同的点，不会显示）
      const defaultPos = new Cesium.Cartesian3();
      const defaultHierarchy = [defaultPos, defaultPos, defaultPos];
      
      const polygonEntity = this.viewer.entities.add({
        polygon: {
          hierarchy: new Cesium.CallbackProperty(() => {
            // 至少3个点才返回有效的 hierarchy，否则返回默认值
            if (polyline.positions && Array.isArray(polyline.positions) && polyline.positions.length >= 3) {
              return polyline.positions.slice();
            }
            return defaultHierarchy;
          }, false),
          material: this.options.fillColor,
          outline: true,
          outlineColor: this.options.lineColor,
          outlineWidth: this.options.lineWidth,
          clampToGround: this.options.clampToGround,
          // 使用 show 属性控制显示/隐藏，而不是返回空数组
          show: new Cesium.CallbackProperty(() => {
            return polyline.positions && Array.isArray(polyline.positions) && polyline.positions.length >= 3;
          }, false)
        }
      });
      polyline.polygonEntity = polygonEntity;
      polyline.entities.push(polygonEntity);
    }

    // 创建面积标签（使用 CallbackProperty）
    if (this.options.showLabels && !polyline.areaLabel) {
      const areaLabel = this.viewer.entities.add({
        position: new Cesium.CallbackProperty(() => {
          if (polyline.positions && Array.isArray(polyline.positions) && polyline.positions.length >= 3) {
            return Cesium.BoundingSphere.fromPoints(polyline.positions).center;
          }
          return new Cesium.Cartesian3();
        }, false),
        label: {
          text: new Cesium.CallbackProperty(() => {
            if (polyline.positions && Array.isArray(polyline.positions) && polyline.positions.length >= 3) {
              const area = calculateAreaByPostions(polyline.positions);
              return `面积: ${formatArea(area)}`;
            }
            return '';
          }, false),
          font: '16px sans-serif',
          fillColor: this.options.labelColor,
          outlineColor: this.options.labelOutlineColor,
          outlineWidth: 2,
          style: Cesium.LabelStyle.FILL_AND_OUTLINE,
          verticalOrigin: Cesium.VerticalOrigin.CENTER,
          heightReference: this.options.clampToGround ? 
            Cesium.HeightReference.CLAMP_TO_GROUND : 
            Cesium.HeightReference.NONE,
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
          show: new Cesium.CallbackProperty(() => {
            return polyline.positions && Array.isArray(polyline.positions) && polyline.positions.length >= 3;
          }, false)
        }
      });
      polyline.areaLabel = areaLabel;
      polyline.entities.push(areaLabel);
    }

    // 更新点实体（只在 tempPositions 变化时更新）
    if (!polyline.pointEntities) {
      polyline.pointEntities = [];
    }

    // 移除多余的点实体
    while (polyline.pointEntities.length > polyline.tempPositions.length) {
      const entity = polyline.pointEntities.pop();
      this.viewer.entities.remove(entity);
      const index = polyline.entities.indexOf(entity);
      if (index > -1) polyline.entities.splice(index, 1);
    }

    // 添加新的点实体
    for (let i = polyline.pointEntities.length; i < polyline.tempPositions.length; i++) {
      const pos = polyline.tempPositions[i];
      const point = this.viewer.entities.add({
        position: pos,
        point: {
          pixelSize: this.options.pointSize,
          color: this.options.pointColor,
          outlineColor: Cesium.Color.WHITE,
          outlineWidth: 2,
          heightReference: this.options.clampToGround ? 
            Cesium.HeightReference.CLAMP_TO_GROUND : 
            Cesium.HeightReference.NONE,
          disableDepthTestDistance: Number.POSITIVE_INFINITY
        }
      });
      polyline.pointEntities.push(point);
      polyline.entities.push(point);
    }
  }

  /**
   * 三角量算
   */
  _startTriangleMeasurement() {
    this.handler = new Cesium.ScreenSpaceEventHandler(this.viewer.scene.canvas);

    // 鼠标点击事件
    this.handler.setInputAction((click) => {
      const position = getWorldPosition(this.viewer.scene, click.position, {});
      if (!Cesium.defined(position)) return;

      if (this.drawStatus === DrawStatus.AfterDraw || this.renderDatas.length === 0) {
        // 开始新的三角测量
        this._startNewTriangle();
      }

      const index = this.renderDatas.length - 1;
      const triangle = this.renderDatas[index];

      if (triangle.positions.length >= 3) {
        return; // 已完成
      }

      triangle.positions.push(position);
      triangle.show = true;

      // 更新实体
      this._updateTriangleEntities(triangle);

      if (triangle.positions.length === 3) {
        // 完成
        triangle.drawStatus = DrawStatus.AfterDraw;
        this.drawStatus = DrawStatus.AfterDraw;

        // 计算角度和边长
        const v1 = Cesium.Cartesian3.subtract(triangle.positions[0], triangle.positions[1], new Cesium.Cartesian3());
        const v2 = Cesium.Cartesian3.subtract(triangle.positions[2], triangle.positions[1], new Cesium.Cartesian3());
        Cesium.Cartesian3.normalize(v1, v1);
        Cesium.Cartesian3.normalize(v2, v2);
        const dot = Cesium.Cartesian3.dot(v1, v2);
        const angle = Cesium.Math.toDegrees(Math.acos(Math.max(-1, Math.min(1, dot))));
        
        triangle.angle = angle;
        triangle.sides = {
          side1: getGeodesicDistance(triangle.positions[0], triangle.positions[1], this.viewer.scene.globe.ellipsoid),
          side2: getGeodesicDistance(triangle.positions[1], triangle.positions[2], this.viewer.scene.globe.ellipsoid),
          side3: getGeodesicDistance(triangle.positions[0], triangle.positions[2], this.viewer.scene.globe.ellipsoid)
        };

        if (this.onComplete) {
          this.onComplete({
            type: 'triangle',
            positions: [...triangle.positions],
            angle: angle,
            sides: triangle.sides,
            completed: true
          });
        }
      }
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

    // 初始化第一个三角形
    this._startNewTriangle();
  }

  /**
   * 开始新的三角测量
   */
  _startNewTriangle() {
    const triangle = {
      drawStatus: DrawStatus.BeforeDraw,
      show: false,
      positions: [],
      angle: 0,
      sides: {},
      entities: []
    };

    this.renderDatas.push(triangle);
    this.drawStatus = DrawStatus.BeforeDraw;
  }

  /**
   * 更新三角测量的实体
   */
  _updateTriangleEntities(triangle) {
    // 清除旧实体
    triangle.entities.forEach(entity => {
      this.viewer.entities.remove(entity);
    });
    triangle.entities = [];

    if (triangle.positions.length === 0) return;

    // 添加点
    triangle.positions.forEach((pos, index) => {
      const point = this.viewer.entities.add({
        position: pos,
        point: {
          pixelSize: this.options.pointSize,
          color: this.options.pointColor,
          outlineColor: Cesium.Color.WHITE,
          outlineWidth: 2,
          heightReference: this.options.clampToGround ? 
            Cesium.HeightReference.CLAMP_TO_GROUND : 
            Cesium.HeightReference.NONE,
          disableDepthTestDistance: Number.POSITIVE_INFINITY
        }
      });
      triangle.entities.push(point);
    });

    // 添加线
    if (triangle.positions.length >= 2) {
      const line1 = this.viewer.entities.add({
        polyline: {
          positions: [triangle.positions[0], triangle.positions[1]],
          width: this.options.lineWidth,
          material: this.options.lineColor,
          clampToGround: this.options.clampToGround
        }
      });
      triangle.entities.push(line1);
    }

    if (triangle.positions.length >= 3) {
      const line2 = this.viewer.entities.add({
        polyline: {
          positions: [triangle.positions[1], triangle.positions[2]],
          width: this.options.lineWidth,
          material: this.options.lineColor,
          clampToGround: this.options.clampToGround
        }
      });
      triangle.entities.push(line2);

      const line3 = this.viewer.entities.add({
        polyline: {
          positions: [triangle.positions[2], triangle.positions[0]],
          width: this.options.lineWidth,
          material: this.options.lineColor,
          clampToGround: this.options.clampToGround
        }
      });
      triangle.entities.push(line3);

      // 添加角度标签
      if (this.options.showLabels && triangle.angle > 0) {
        const angleLabel = this.viewer.entities.add({
          position: triangle.positions[1],
          label: {
            text: `${triangle.angle.toFixed(2)}°`,
            font: '16px sans-serif',
            fillColor: this.options.labelColor,
            outlineColor: this.options.labelOutlineColor,
            outlineWidth: 2,
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            pixelOffset: new Cesium.Cartesian2(0, -40),
            heightReference: this.options.clampToGround ? 
              Cesium.HeightReference.CLAMP_TO_GROUND : 
              Cesium.HeightReference.NONE,
            disableDepthTestDistance: Number.POSITIVE_INFINITY
          }
        });
        triangle.entities.push(angleLabel);
      }
    }
  }

  /**
   * 折线测量（多点距离，类似 area 但不显示面积）
   */
  _startPolylineMeasurement() {
    // 与 area 类似，但不显示面积，只显示每段距离和总距离
    this._startAreaMeasurement(); // 暂时复用 area 的实现，后续可以优化
  }

  /**
   * 高度测量（两点间高度差）
   */
  _startHeightMeasurement() {
    this.handler = new Cesium.ScreenSpaceEventHandler(this.viewer.scene.canvas);

    // 鼠标点击事件
    this.handler.setInputAction((click) => {
      const position = getWorldPosition(this.viewer.scene, click.position, {});
      if (!Cesium.defined(position)) return;

      if (this.drawStatus === DrawStatus.AfterDraw || this.renderDatas.length === 0) {
        this._startNewHeightSegment();
      }

      const index = this.renderDatas.length - 1;
      const segment = this.renderDatas[index];

      if (this.drawStatus === DrawStatus.BeforeDraw) {
        // 第一次点击：设置起点
        Cesium.Cartesian3.clone(position, segment.positions[0]);
        Cesium.Cartesian3.clone(position, segment.positions[1]);
        segment.show = true;
        segment.drawStatus = DrawStatus.Drawing;
        this.drawStatus = DrawStatus.Drawing;
      } else if (this.drawStatus === DrawStatus.Drawing) {
        // 第二次点击：完成
        segment.drawStatus = DrawStatus.AfterDraw;
        this.drawStatus = DrawStatus.AfterDraw;

        // 计算高度差
        const startCartographic = Cesium.Cartographic.fromCartesian(segment.positions[0], this.viewer.scene.globe.ellipsoid);
        const endCartographic = Cesium.Cartographic.fromCartesian(segment.positions[1], this.viewer.scene.globe.ellipsoid);
        const heightDiff = endCartographic.height - startCartographic.height;
        segment.heightDiff = heightDiff;

        if (this.onComplete) {
          this.onComplete({
            type: 'height',
            positions: [...segment.positions],
            heightDiff: heightDiff,
            startHeight: startCartographic.height,
            endHeight: endCartographic.height,
            completed: true
          });
        }
      }
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

    // 鼠标移动事件（预览效果）
    this.handler.setInputAction((movement) => {
      const position = getWorldPosition(this.viewer.scene, movement.endPosition, {});
      if (!Cesium.defined(position)) return;

      if (this.drawStatus !== DrawStatus.Drawing) {
        return;
      }

      const index = this.renderDatas.length - 1;
      const segment = this.renderDatas[index];
      if (!segment) return;

      // 更新终点位置
      Cesium.Cartesian3.clone(position, segment.positions[1]);
    }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);

    // 初始化第一个段
    this._startNewHeightSegment();
  }

  /**
   * 开始新的高度段
   */
  _startNewHeightSegment() {
    const segment = {
      drawStatus: DrawStatus.BeforeDraw,
      show: false,
      positions: [new Cesium.Cartesian3(), new Cesium.Cartesian3()],
      heightDiff: 0,
      entities: []
    };

    this.renderDatas.push(segment);
    this.drawStatus = DrawStatus.BeforeDraw;

    // 创建预览线实体
    const defaultPos = new Cesium.Cartesian3();
    const defaultPositions = [defaultPos, defaultPos];
    
    const polylineEntity = this.viewer.entities.add({
      polyline: {
        positions: new Cesium.CallbackProperty(() => {
          if (segment.positions && Array.isArray(segment.positions) && segment.positions.length >= 2) {
            return segment.positions.slice();
          }
          return defaultPositions;
        }, false),
        width: this.options.lineWidth,
        material: this.options.lineColor,
        clampToGround: false, // 高度测量不贴地
        show: new Cesium.CallbackProperty(() => {
          return segment.show && segment.positions && Array.isArray(segment.positions) && 
                 segment.positions.length >= 2 && 
                 !Cesium.Cartesian3.equals(segment.positions[0], segment.positions[1]);
        }, false)
      }
    });
    segment.polylineEntity = polylineEntity;
    segment.entities.push(polylineEntity);

    // 创建起点和终点
    const startPoint = this.viewer.entities.add({
      position: new Cesium.CallbackProperty(() => {
        return segment.positions && Array.isArray(segment.positions) && segment.positions[0] 
          ? segment.positions[0] 
          : new Cesium.Cartesian3();
      }, false),
      point: {
        pixelSize: this.options.pointSize,
        color: this.options.pointColor,
        outlineColor: Cesium.Color.WHITE,
        outlineWidth: 2,
        heightReference: Cesium.HeightReference.NONE,
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
        show: new Cesium.CallbackProperty(() => segment.show, false)
      }
    });
    segment.entities.push(startPoint);

    const endPoint = this.viewer.entities.add({
      position: new Cesium.CallbackProperty(() => {
        return segment.positions && Array.isArray(segment.positions) && segment.positions[1] 
          ? segment.positions[1] 
          : new Cesium.Cartesian3();
      }, false),
      point: {
        pixelSize: this.options.pointSize,
        color: this.options.pointColor,
        outlineColor: Cesium.Color.WHITE,
        outlineWidth: 2,
        heightReference: Cesium.HeightReference.NONE,
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
        show: new Cesium.CallbackProperty(() => segment.show, false)
      }
    });
    segment.entities.push(endPoint);

    // 创建标签（显示高度差）
    if (this.options.showLabels) {
      const labelEntity = this.viewer.entities.add({
        position: new Cesium.CallbackProperty(() => {
          if (segment.positions && Array.isArray(segment.positions) && 
              segment.positions[0] && segment.positions[1] && 
              !Cesium.Cartesian3.equals(segment.positions[0], segment.positions[1])) {
            return Cesium.Cartesian3.midpoint(segment.positions[0], segment.positions[1], new Cesium.Cartesian3());
          }
          return new Cesium.Cartesian3();
        }, false),
        label: {
          text: new Cesium.CallbackProperty(() => {
            if (segment.positions && Array.isArray(segment.positions) && 
                segment.positions[0] && segment.positions[1] && 
                !Cesium.Cartesian3.equals(segment.positions[0], segment.positions[1])) {
              const startCartographic = Cesium.Cartographic.fromCartesian(segment.positions[0], this.viewer.scene.globe.ellipsoid);
              const endCartographic = Cesium.Cartographic.fromCartesian(segment.positions[1], this.viewer.scene.globe.ellipsoid);
              const heightDiff = endCartographic.height - startCartographic.height;
              const sign = heightDiff >= 0 ? '+' : '';
              return `高度差: ${sign}${this.formatDistance(heightDiff)}`;
            }
            return '';
          }, false),
          font: '14px sans-serif',
          fillColor: this.options.labelColor,
          outlineColor: this.options.labelOutlineColor,
          outlineWidth: 2,
          style: Cesium.LabelStyle.FILL_AND_OUTLINE,
          verticalOrigin: Cesium.VerticalOrigin.CENTER,
          heightReference: Cesium.HeightReference.NONE,
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
          show: new Cesium.CallbackProperty(() => {
            return segment.show && segment.positions && Array.isArray(segment.positions) && 
                   segment.positions.length >= 2 && 
                   !Cesium.Cartesian3.equals(segment.positions[0], segment.positions[1]);
          }, false)
        }
      });
      segment.labelEntity = labelEntity;
      segment.entities.push(labelEntity);
    }
  }

  /**
   * 矩形测量（4个点的矩形）
   */
  _startRectangleMeasurement() {
    // 矩形是 edge=4 的正多边形
    this._startRegularMeasurement(4);
  }

  /**
   * 正多边形测量（可设置边数）
   */
  _startRegularMeasurement(edge = 4) {
    this.handler = new Cesium.ScreenSpaceEventHandler(this.viewer.scene.canvas);

    // 鼠标点击事件
    this.handler.setInputAction((click) => {
      const position = getWorldPosition(this.viewer.scene, click.position, {});
      if (!Cesium.defined(position)) return;

      if (this.drawStatus === DrawStatus.AfterDraw || this.renderDatas.length === 0) {
        this._startNewRegularPolygon(edge);
      }

      const index = this.renderDatas.length - 1;
      const regular = this.renderDatas[index];

      if (this.drawStatus === DrawStatus.BeforeDraw) {
        // 第一次点击：设置中心点
        Cesium.Cartesian3.clone(position, regular.centerPosition);
        Cesium.Cartesian3.clone(position, regular.edgePosition);
        regular.show = true;
        regular.drawStatus = DrawStatus.Drawing;
        this.drawStatus = DrawStatus.Drawing;
      } else if (this.drawStatus === DrawStatus.Drawing) {
        // 第二次点击：完成
        regular.drawStatus = DrawStatus.AfterDraw;
        this.drawStatus = DrawStatus.AfterDraw;

        // 计算多边形顶点
        this._updateRegularPolygon(regular, edge);

        if (this.onComplete) {
          const area = calculateAreaByPostions(regular.polygonPositions || []);
          this.onComplete({
            type: 'regular',
            positions: regular.polygonPositions || [],
            area: area,
            edge: edge,
            completed: true
          });
        }
      }
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

    // 鼠标移动事件（预览效果）
    this.handler.setInputAction((movement) => {
      const position = getWorldPosition(this.viewer.scene, movement.endPosition, {});
      if (!Cesium.defined(position)) return;

      if (this.drawStatus !== DrawStatus.Drawing) {
        return;
      }

      const index = this.renderDatas.length - 1;
      const regular = this.renderDatas[index];
      if (!regular) return;

      // 更新边缘位置
      Cesium.Cartesian3.clone(position, regular.edgePosition);
      this._updateRegularPolygon(regular, edge);
    }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);

    // 初始化第一个正多边形
    this._startNewRegularPolygon(edge);
  }

  /**
   * 开始新的正多边形
   */
  _startNewRegularPolygon(edge) {
    const regular = {
      drawStatus: DrawStatus.BeforeDraw,
      show: false,
      centerPosition: new Cesium.Cartesian3(),
      edgePosition: new Cesium.Cartesian3(),
      polygonPositions: [],
      edge: edge,
      entities: []
    };

    this.renderDatas.push(regular);
    this.drawStatus = DrawStatus.BeforeDraw;
  }

  /**
   * 更新正多边形顶点
   */
  _updateRegularPolygon(regular, edge) {
    if (!regular.centerPosition || !regular.edgePosition) return;

    const center = regular.centerPosition;
    const edgePos = regular.edgePosition;
    const ellipsoid = this.viewer.scene.globe.ellipsoid;

    // 计算距离和方向
    const distance = Cesium.Cartesian3.distance(center, edgePos);
    const centerCartographic = Cesium.Cartographic.fromCartesian(center, ellipsoid);
    const edgeCartographic = Cesium.Cartographic.fromCartesian(edgePos, ellipsoid);

    // 计算方位角
    const heading = Math.atan2(
      edgeCartographic.longitude - centerCartographic.longitude,
      edgeCartographic.latitude - centerCartographic.latitude
    );

    // 生成多边形顶点
    const polygonPositions = [];
    for (let i = 0; i < edge; i++) {
      const angle = heading + (i * 2 * Math.PI / edge);
      const lat = centerCartographic.latitude + (distance / ellipsoid.maximumRadius) * Math.cos(angle);
      const lon = centerCartographic.longitude + (distance / ellipsoid.maximumRadius) * Math.sin(angle);
      const height = centerCartographic.height;
      const pos = Cesium.Cartesian3.fromRadians(lon, lat, height, ellipsoid);
      polygonPositions.push(pos);
    }

    regular.polygonPositions = polygonPositions;

    // 更新实体
    this._initRegularEntities(regular);
  }

  /**
   * 初始化正多边形实体
   */
  _initRegularEntities(regular) {
    // 移除旧实体
    regular.entities.forEach(entity => {
      this.viewer.entities.remove(entity);
    });
    regular.entities = [];

    if (regular.polygonPositions.length === 0) return;

    // 创建多边形实体
    const defaultPos = new Cesium.Cartesian3();
    const defaultHierarchy = [defaultPos, defaultPos, defaultPos];
    
    const polygonEntity = this.viewer.entities.add({
      polygon: {
        hierarchy: new Cesium.CallbackProperty(() => {
          if (regular.polygonPositions && Array.isArray(regular.polygonPositions) && regular.polygonPositions.length >= 3) {
            return regular.polygonPositions.slice();
          }
          return defaultHierarchy;
        }, false),
        material: this.options.fillColor,
        outline: true,
        outlineColor: this.options.lineColor,
        outlineWidth: this.options.lineWidth,
        clampToGround: this.options.clampToGround,
        show: new Cesium.CallbackProperty(() => {
          return regular.polygonPositions && Array.isArray(regular.polygonPositions) && regular.polygonPositions.length >= 3;
        }, false)
      }
    });
    regular.entities.push(polygonEntity);

    // 创建线实体
    const defaultPositions = [defaultPos, defaultPos];
    const polylineEntity = this.viewer.entities.add({
      polyline: {
        positions: new Cesium.CallbackProperty(() => {
          if (regular.polygonPositions && Array.isArray(regular.polygonPositions) && regular.polygonPositions.length >= 2) {
            // 闭合多边形
            const positions = regular.polygonPositions.slice();
            positions.push(positions[0]);
            return positions;
          }
          return defaultPositions;
        }, false),
        width: this.options.lineWidth,
        material: this.options.lineColor,
        clampToGround: this.options.clampToGround,
        show: new Cesium.CallbackProperty(() => {
          return regular.polygonPositions && Array.isArray(regular.polygonPositions) && regular.polygonPositions.length >= 2;
        }, false)
      }
    });
    regular.entities.push(polylineEntity);

    // 创建点实体
    regular.polygonPositions.forEach((pos, index) => {
      const point = this.viewer.entities.add({
        position: pos,
        point: {
          pixelSize: this.options.pointSize,
          color: this.options.pointColor,
          outlineColor: Cesium.Color.WHITE,
          outlineWidth: 2,
          heightReference: this.options.clampToGround ? 
            Cesium.HeightReference.CLAMP_TO_GROUND : 
            Cesium.HeightReference.NONE,
          disableDepthTestDistance: Number.POSITIVE_INFINITY
        }
      });
      regular.entities.push(point);
    });

    // 创建面积标签
    if (this.options.showLabels) {
      const areaLabel = this.viewer.entities.add({
        position: new Cesium.CallbackProperty(() => {
          if (regular.polygonPositions && Array.isArray(regular.polygonPositions) && regular.polygonPositions.length >= 3) {
            return Cesium.BoundingSphere.fromPoints(regular.polygonPositions).center;
          }
          return new Cesium.Cartesian3();
        }, false),
        label: {
          text: new Cesium.CallbackProperty(() => {
            if (regular.polygonPositions && Array.isArray(regular.polygonPositions) && regular.polygonPositions.length >= 3) {
              const area = calculateAreaByPostions(regular.polygonPositions);
              return `面积: ${this.formatArea(area)}`;
            }
            return '';
          }, false),
          font: '16px sans-serif',
          fillColor: this.options.labelColor,
          outlineColor: this.options.labelOutlineColor,
          outlineWidth: 2,
          style: Cesium.LabelStyle.FILL_AND_OUTLINE,
          verticalOrigin: Cesium.VerticalOrigin.CENTER,
          heightReference: this.options.clampToGround ? 
            Cesium.HeightReference.CLAMP_TO_GROUND : 
            Cesium.HeightReference.NONE,
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
          show: new Cesium.CallbackProperty(() => {
            return regular.polygonPositions && Array.isArray(regular.polygonPositions) && regular.polygonPositions.length >= 3;
          }, false)
        }
      });
      regular.entities.push(areaLabel);
    }
  }

  /**
   * 圆形测量（edge=360的正多边形）
   */
  _startCircleMeasurement() {
    this._startRegularMeasurement(360);
  }

  /**
   * 分量距离测量（显示 X、Y、Z 分量）
   */
  _startComponentDistanceMeasurement() {
    // 暂时复用 distance 的实现，后续可以添加分量显示
    this._startDistanceMeasurement();
  }

  /**
   * 水平距离测量（投影到水平面）
   */
  _startHorizontalMeasurement() {
    // 暂时复用 distance 的实现，后续可以添加水平投影
    this._startDistanceMeasurement();
  }

  /**
   * 垂直距离测量（投影到垂直面）
   */
  _startVerticalMeasurement() {
    // 暂时复用 distance 的实现，后续可以添加垂直投影
    this._startDistanceMeasurement();
  }

  /**
   * 点测量（对外接口）
   */
  measurePoint(onComplete) {
    this.onComplete = onComplete;
    this.startNew('point');
  }

  /**
   * 距离测量（对外接口）
   */
  measureDistance(onComplete) {
    this.onComplete = onComplete;
    this.startNew('distance');
  }

  /**
   * 面积测量（对外接口）
   */
  measureArea(onComplete) {
    this.onComplete = onComplete;
    this.startNew('area');
  }

  /**
   * 三角量算（对外接口）
   */
  measureTriangle(onComplete) {
    this.onComplete = onComplete;
    this.startNew('triangle');
  }

  /**
   * 销毁工具
   */
  destroy() {
    this.clear();
  }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
  module.exports = MeasurementTool;
}

