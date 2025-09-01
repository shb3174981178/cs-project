// 行政区域边界服务
export interface DistrictBoundary {
  name: string;
  fullname: string;
  code: string;
  center: [number, number];
  coordinates: number[][][];
}

export interface CityBoundaries {
  [districtName: string]: DistrictBoundary;
}

// 城市代码映射
const cityCodes = {
  '北京': '110000',
  '上海': '310000', 
  '广州': '440100',
  '深圳': '440300'
};

// 缓存边界数据
const boundaryCache: { [cityCode: string]: CityBoundaries } = {};

// 获取城市边界数据
export const fetchCityBoundaries = async (cityName: string): Promise<CityBoundaries> => {
  const cityCode = cityCodes[cityName as keyof typeof cityCodes];
  if (!cityCode) {
    throw new Error(`不支持的城市: ${cityName}`);
  }

  // 检查缓存
  if (boundaryCache[cityCode]) {
    return boundaryCache[cityCode];
  }

  try {
    // 使用 GeoJSON.CN API 获取边界数据
    const response = await fetch(`https://geojson.cn/api/china/${cityCode}.json`);
    if (!response.ok) {
      throw new Error(`获取边界数据失败: ${response.status}`);
    }

    const data = await response.json();
    const boundaries: CityBoundaries = {};

    // 解析 GeoJSON 数据
    data.features.forEach((feature: any) => {
      const properties = feature.properties;
      const geometry = feature.geometry;
      
      const districtName = properties.name + '区'; // 添加"区"后缀
      boundaries[districtName] = {
        name: properties.name,
        fullname: properties.fullname,
        code: properties.code,
        center: properties.center,
        coordinates: geometry.coordinates
      };
    });

    // 缓存数据
    boundaryCache[cityCode] = boundaries;
    return boundaries;

  } catch (error) {
    console.error(`获取${cityName}边界数据失败:`, error);
    // 返回空对象，使用默认坐标
    return {};
  }
};

// 获取区域中心坐标
export const getDistrictCenter = async (cityName: string, districtName: string): Promise<[number, number]> => {
  try {
    const boundaries = await fetchCityBoundaries(cityName);
    const district = boundaries[districtName];
    
    if (district && district.center) {
      return district.center;
    }
  } catch (error) {
    console.error(`获取${districtName}中心坐标失败:`, error);
  }

  // 默认坐标
  const defaultCenters: { [key: string]: [number, number] } = {
    // 北京
    '东城区': [39.928359, 116.416334],
    '西城区': [39.9126, 116.36585],
    '朝阳区': [39.921444, 116.443136],
    '海淀区': [39.9842, 116.3074],
    '丰台区': [39.8642, 116.3074],
    '石景山区': [39.9042, 116.2074],
    '昌平区': [40.1042, 116.3074],
    '大兴区': [39.7042, 116.4074],
    '通州区': [39.9042, 116.6074],
    '顺义区': [40.1042, 116.6074],
    '房山区': [39.7042, 116.1074],
    '门头沟区': [39.9842, 115.9074],
    '怀柔区': [40.3042, 116.6074],
    '平谷区': [40.1042, 116.9074],
    '密云区': [40.4042, 116.8074],
    '延庆区': [40.5042, 115.9074],
    
    // 上海
    '黄浦区': [31.2304, 121.4737],
    '徐汇区': [31.2004, 121.4437],
    '长宁区': [31.2204, 121.4237],
    '静安区': [31.2304, 121.4537],
    '普陀区': [31.2504, 121.4037],
    '虹口区': [31.2804, 121.5037],
    '杨浦区': [31.2804, 121.5537],
    '闵行区': [31.1042, 121.4037],
    '宝山区': [31.4042, 121.5037],
    '嘉定区': [31.4042, 121.3037],
    '浦东新区': [31.1042, 121.6537],
    '金山区': [30.8042, 121.3037],
    '松江区': [31.0042, 121.2037],
    '青浦区': [31.2042, 121.0037],
    '奉贤区': [30.9042, 121.5037],
    '崇明区': [31.6042, 121.4037],
    
    // 广州
    '越秀区': [23.1291, 113.2644],
    '荔湾区': [23.1291, 113.2344],
    '海珠区': [23.1091, 113.2644],
    '天河区': [23.1291, 113.3244],
    '白云区': [23.1791, 113.2644],
    '黄埔区': [23.1042, 113.5042],
    '番禺区': [23.0042, 113.4042],
    '花都区': [23.4042, 113.2042],
    '南沙区': [22.8042, 113.5042],
    '从化区': [23.6042, 113.5042],
    '增城区': [23.3042, 113.7042],
    
    // 深圳
    '罗湖区': [22.5431, 114.1179],
    '福田区': [22.5331, 114.0579],
    '南山区': [22.5231, 113.9379],
    '盐田区': [22.5631, 114.1879],
    '宝安区': [22.5531, 113.8779],
    '龙岗区': [22.7042, 114.2042],
    '龙华区': [22.7042, 114.1042],
    '坪山区': [22.8042, 114.4042],
    '光明区': [22.8042, 114.0042]
  };

  return defaultCenters[districtName] || [39.9042, 116.4074];
};

// 检查点是否在区域内
export const isPointInDistrict = (point: [number, number], coordinates: number[][][]): boolean => {
  // 简化的点在多边形内检测算法
  const [lat, lng] = point;
  
  for (const polygon of coordinates) {
    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const [xi, yi] = polygon[i];
      const [xj, yj] = polygon[j];
      
      if (((yi > lat) !== (yj > lat)) && (lng < (xj - xi) * (lat - yi) / (yj - yi) + xi)) {
        inside = !inside;
      }
    }
    if (inside) return true;
  }
  
  return false;
};

// 在区域内生成随机点
export const generateRandomPointInDistrict = (coordinates: number[][][]): [number, number] => {
  // 计算边界框
  let minLat = Infinity, maxLat = -Infinity;
  let minLng = Infinity, maxLng = -Infinity;
  
  for (const polygon of coordinates) {
    for (const [lng, lat] of polygon) {
      minLat = Math.min(minLat, lat);
      maxLat = Math.max(maxLat, lat);
      minLng = Math.min(minLng, lng);
      maxLng = Math.max(maxLng, lng);
    }
  }
  
  // 在边界框内生成随机点，直到找到在区域内的点
  for (let i = 0; i < 100; i++) {
    const lat = minLat + Math.random() * (maxLat - minLat);
    const lng = minLng + Math.random() * (maxLng - minLng);
    
    if (isPointInDistrict([lat, lng], coordinates)) {
      return [lat, lng];
    }
  }
  
  // 如果100次尝试都失败，返回边界框中心
  return [(minLat + maxLat) / 2, (minLng + maxLng) / 2];
};

// 获取可用的城市列表
export const getAvailableCities = async (): Promise<string[]> => {
  try {
    const response = await fetch('/api/boundary/cities');
    if (response.ok) {
      const result = await response.json();
      if (result.success) {
        return result.data;
      }
    }
  } catch (error) {
    console.error('获取可用城市列表失败:', error);
  }
  
  // 返回默认城市列表
  return ['北京', '上海', '广州', '深圳'];
};

// 刷新城市边界数据
export const refreshCityBoundaries = async (cityName: string): Promise<boolean> => {
  try {
    const response = await fetch(`/api/boundary/refresh/${encodeURIComponent(cityName)}`, {
      method: 'POST'
    });
    
    if (response.ok) {
      const result = await response.json();
      if (result.success) {
        // 清除缓存
        delete boundaryCache[cityName];
        return true;
      }
    }
  } catch (error) {
    console.error(`刷新${cityName}边界数据失败:`, error);
  }
  
  return false;
};
