// 位置服务
import { getDistrictCenter, fetchCityBoundaries, generateRandomPointInDistrict } from './districtBoundaryService';

export interface HouseLocation {
  id: string;
  title: string;
  price: number;
  area: number;
  rooms: number;
  position: [number, number];
  address: string;
  district: string;
  city: string;
  overall_score?: number;
  price_score?: number;
  area_score?: number;
  floor_score?: number;
  transportation_score?: number;
  house_type_score?: number;
  source?: string;
}

// 城市区域映射
const cityDistrictMapping: { [key: string]: string } = {
  // 北京
  '东城区': '北京',
  '西城区': '北京',
  '朝阳区': '北京',
  '海淀区': '北京',
  '丰台区': '北京',
  '石景山区': '北京',
  '昌平区': '北京',
  '大兴区': '北京',
  '通州区': '北京',
  '顺义区': '北京',
  '房山区': '北京',
  '门头沟区': '北京',
  '怀柔区': '北京',
  '平谷区': '北京',
  '密云区': '北京',
  '延庆区': '北京',
  
  // 上海
  '黄浦区': '上海',
  '徐汇区': '上海',
  '长宁区': '上海',
  '静安区': '上海',
  '普陀区': '上海',
  '虹口区': '上海',
  '杨浦区': '上海',
  '闵行区': '上海',
  '宝山区': '上海',
  '嘉定区': '上海',
  '浦东新区': '上海',
  '金山区': '上海',
  '松江区': '上海',
  '青浦区': '上海',
  '奉贤区': '上海',
  '崇明区': '上海',
  
  // 广州
  '越秀区': '广州',
  '荔湾区': '广州',
  '海珠区': '广州',
  '天河区': '广州',
  '白云区': '广州',
  '黄埔区': '广州',
  '番禺区': '广州',
  '花都区': '广州',
  '南沙区': '广州',
  '从化区': '广州',
  '增城区': '广州',
  
  // 深圳
  '罗湖区': '深圳',
  '福田区': '深圳',
  '南山区': '深圳',
  '盐田区': '深圳',
  '宝安区': '深圳',
  '龙岗区': '深圳',
  '龙华区': '深圳',
  '坪山区': '深圳',
  '光明区': '深圳'
};

// 区域中心坐标（用于生成房源位置）
const districtCenters: { [key: string]: [number, number] } = {
  // 北京
  '东城区': [39.9042, 116.4074],
  '西城区': [39.9042, 116.3974],
  '朝阳区': [39.9242, 116.4474],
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

// 为房源添加位置信息
export const addLocationToHouse = async (house: any): Promise<HouseLocation> => {
  const district = house.district || '朝阳区'; // 默认区域
  // 优先使用房源数据中的城市信息，如果没有则根据区域推断
  const city = house.city || cityDistrictMapping[district] || '北京';
  
  // 优先使用房源数据中已有的坐标信息
  let position: [number, number];
  if (house.latitude && house.longitude) {
    // 如果房源数据中已有坐标，直接使用
    position = [house.latitude, house.longitude];
  } else {
    try {
      // 尝试获取真实的区域边界数据
      const boundaries = await fetchCityBoundaries(city);
      const districtBoundary = boundaries[district];
      
      if (districtBoundary && districtBoundary.coordinates) {
        // 在真实边界内生成随机点
        position = generateRandomPointInDistrict(districtBoundary.coordinates);
      } else {
        // 使用默认中心坐标
        const center = await getDistrictCenter(city, district);
        const randomOffset = () => (Math.random() - 0.5) * 0.02;
        position = [
          center[0] + randomOffset(),
          center[1] + randomOffset()
        ];
      }
    } catch (error) {
      console.error(`获取${district}边界数据失败，使用默认坐标:`, error);
      // 使用默认中心坐标
      const center = districtCenters[district] || [39.9042, 116.4074];
      const randomOffset = () => (Math.random() - 0.5) * 0.02;
      position = [
        center[0] + randomOffset(),
        center[1] + randomOffset()
      ];
    }
  }
  
  return {
    id: house.id || house.house_id || Math.random().toString(),
    title: house.title || house.name || '房源',
    price: house.price || house.rent || 0,
    area: house.area || house.size || 0,
    rooms: house.rooms || house.bedrooms || 0,
    position,
    address: house.address || house.location || `${district}某地`,
    district,
    city,
    overall_score: house.overall_score,
    price_score: house.price_score,
    area_score: house.area_score,
    floor_score: house.floor_score,
    transportation_score: house.transportation_score,
    house_type_score: house.house_type_score,
    source: house.source
  };
};

// 批量处理房源位置信息
export const addLocationsToHouses = async (houses: any[]): Promise<HouseLocation[]> => {
  const promises = houses.map(addLocationToHouse);
  return Promise.all(promises);
};

// 根据城市过滤房源
export const filterHousesByCity = (houses: HouseLocation[], city: string): HouseLocation[] => {
  return houses.filter(house => house.city === city);
};

// 根据区域过滤房源
export const filterHousesByDistrict = (houses: HouseLocation[], district: string): HouseLocation[] => {
  return houses.filter(house => house.district === district);
};

// 计算两点间距离（公里）
export const calculateDistance = (pos1: [number, number], pos2: [number, number]): number => {
  const R = 6371; // 地球半径（公里）
  const dLat = (pos2[0] - pos1[0]) * Math.PI / 180;
  const dLon = (pos2[1] - pos1[1]) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(pos1[0] * Math.PI / 180) * Math.cos(pos2[0] * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

// 获取城市统计信息
export const getCityStats = (houses: HouseLocation[]) => {
  const stats: { [key: string]: { count: number; avgPrice: number; districts: string[] } } = {};
  
  houses.forEach(house => {
    if (!stats[house.city]) {
      stats[house.city] = { count: 0, avgPrice: 0, districts: [] };
    }
    stats[house.city].count++;
    stats[house.city].avgPrice += house.price;
    if (!stats[house.city].districts.includes(house.district)) {
      stats[house.city].districts.push(house.district);
    }
  });
  
  // 计算平均价格
  Object.keys(stats).forEach(city => {
    stats[city].avgPrice = Math.round(stats[city].avgPrice / stats[city].count);
  });
  
  return stats;
};
