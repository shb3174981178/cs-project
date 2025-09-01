import React, { useMemo } from 'react';
import { Card, Typography, Space, Empty } from 'antd';
import { EnvironmentOutlined } from '@ant-design/icons';
import EnhancedCityMap from './EnhancedCityMap';
import { HouseLocation } from '../services/locationService';

const { Text } = Typography;

interface DynamicCityMapProps {
  houseLocations: HouseLocation[];
  selectedHouseId?: string;
  onHouseSelect?: (houseId: string) => void;
  height?: number;
  filters: {
    city: string;
    district: string;
    [key: string]: any;
  };
}

const DynamicCityMap: React.FC<DynamicCityMapProps> = ({
  houseLocations,
  selectedHouseId,
  onHouseSelect,
  height = 600,
  filters
}) => {
  // 根据筛选条件确定显示的城市
  const currentCity = useMemo(() => {
    if (filters.city) {
      // 将中文城市名转换为英文键名
      const cityMap: { [key: string]: string } = {
        '北京': 'beijing',
        '上海': 'shanghai',
        '广州': 'guangzhou',
        '深圳': 'shenzhen'
      };
      return cityMap[filters.city] || 'beijing';
    }
    
    // 如果没有选择城市，根据房源数据推断
    if (houseLocations.length > 0) {
      const cities = [...new Set(houseLocations.map(h => h.city))];
      if (cities.length === 1) {
        const cityMap: { [key: string]: string } = {
          '北京': 'beijing',
          '上海': 'shanghai',
          '广州': 'guangzhou',
          '深圳': 'shenzhen'
        };
        return cityMap[cities[0]] || 'beijing';
      }
    }
    
    return 'beijing'; // 默认显示北京
  }, [filters.city, houseLocations]);

  // 过滤当前城市的房源
  const currentCityHouses = useMemo(() => {
    if (filters.city) {
      return houseLocations.filter(house => house.city === filters.city);
    }
    return houseLocations;
  }, [houseLocations, filters.city]);

  // 如果没有房源数据
  if (houseLocations.length === 0) {
    return (
      <Card style={{ height: height + 100 }}>
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="暂无房源数据"
          style={{ marginTop: 100 }}
        />
      </Card>
    );
  }

  // 如果选择了城市但没有该城市的房源
  if (filters.city && currentCityHouses.length === 0) {
    return (
      <Card style={{ height: height + 100 }}>
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={`${filters.city}暂无房源数据`}
          style={{ marginTop: 100 }}
        />
      </Card>
    );
  }

  // 如果房源来自多个城市但没有选择特定城市
  if (!filters.city && houseLocations.length > 0) {
    const cities = [...new Set(houseLocations.map(h => h.city))];
    if (cities.length > 1) {
      return (
        <Card style={{ height: height + 100 }}>
          <div style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            justifyContent: 'center',
            height: height,
            textAlign: 'center'
          }}>
            <EnvironmentOutlined style={{ fontSize: 48, color: '#d9d9d9', marginBottom: 16 }} />
            <Text type="secondary" style={{ fontSize: 16 }}>
              请选择特定城市查看地图
            </Text>
            <Text type="secondary" style={{ marginTop: 8 }}>
              当前房源来自多个城市：{cities.join('、')}
            </Text>
          </div>
        </Card>
      );
    }
  }

  return (
    <EnhancedCityMap
      city={currentCity as 'beijing' | 'shanghai' | 'guangzhou' | 'shenzhen'}
      houseLocations={currentCityHouses}
      selectedHouseId={selectedHouseId}
      onHouseSelect={onHouseSelect}
      height={height}
      showBoundaries={true}
    />
  );
};

export default DynamicCityMap;
