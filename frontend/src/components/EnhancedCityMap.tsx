import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Polygon } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Card, Typography, Space, Tag, Button, Spin } from 'antd';
import { EnvironmentOutlined, HomeOutlined, EyeOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { fetchCityBoundaries, DistrictBoundary } from '../services/districtBoundaryService';

const { Text } = Typography;

// 修复 Leaflet 默认图标问题
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

// 城市配置
const cityConfigs = {
  'beijing': {
    name: '北京',
    center: [39.9042, 116.4074] as [number, number],
    zoom: 10,
    bounds: [[39.4, 115.5], [40.6, 117.4]] as [[number, number], [number, number]],
    tileUrl: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
  },
  'shanghai': {
    name: '上海',
    center: [31.2304, 121.4737] as [number, number],
    zoom: 10,
    bounds: [[30.6, 120.8], [31.7, 122.1]] as [[number, number], [number, number]],
    tileUrl: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
  },
  'guangzhou': {
    name: '广州',
    center: [23.1291, 113.2644] as [number, number],
    zoom: 10,
    bounds: [[22.6, 112.9], [23.7, 113.8]] as [[number, number], [number, number]],
    tileUrl: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
  },
  'shenzhen': {
    name: '深圳',
    center: [22.5431, 114.0579] as [number, number],
    zoom: 10,
    bounds: [[22.2, 113.7], [22.9, 114.6]] as [[number, number], [number, number]],
    tileUrl: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
  }
};

// 房源图标
const houseIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTEwIDIwVjE0SDE0VjIwSDE5VjEySDEyTDUgMTJWMjBIMTBaIiBmaWxsPSIjZjUwIi8+Cjwvc3ZnPgo=',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
  popupAnchor: [0, -12]
});

// 选中房源图标（高亮显示）
const selectedHouseIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTEwIDIwVjE0SDE0VjIwSDE5VjEySDEyTDUgMTJWMjBIMTBaIiBmaWxsPSIjMTg5MGZmIi8+Cjwvc3ZnPgo=',
  iconSize: [28, 28],
  iconAnchor: [14, 14],
  popupAnchor: [0, -14]
});

// 地图控制器组件
const MapController: React.FC<{ 
  center: [number, number], 
  zoom: number, 
  bounds?: [[number, number], [number, number]],
  selectedHousePosition?: [number, number]
}> = ({ center, zoom, bounds, selectedHousePosition }) => {
  const map = useMap();
  
  useEffect(() => {
    if (bounds) {
      map.fitBounds(bounds);
    } else {
      map.setView(center, zoom);
    }
  }, [map, center, zoom, bounds]);

  // 如果有选中的房源，自动定位到该房源
  useEffect(() => {
    if (selectedHousePosition) {
      map.setView(selectedHousePosition, 15);
    }
  }, [map, selectedHousePosition]);
  
  return null;
};

interface HouseLocation {
  id: string;
  title: string;
  price: number;
  area: number;
  rooms: number;
  position: [number, number];
  address: string;
  district: string;
  overall_score?: number;
  price_score?: number;
  area_score?: number;
  floor_score?: number;
  transportation_score?: number;
  house_type_score?: number;
  source?: string;
  city?: string;
}

interface EnhancedCityMapProps {
  city: keyof typeof cityConfigs;
  houseLocations: HouseLocation[];
  selectedHouseId?: string;
  onHouseSelect?: (houseId: string) => void;
  onViewDetails?: (houseId: string) => void; // 查看详情回调
  height?: number;
  showBoundaries?: boolean;
  enableNavigation?: boolean; // 是否启用导航功能
}

const EnhancedCityMap: React.FC<EnhancedCityMapProps> = ({
  city,
  houseLocations,
  selectedHouseId,
  onHouseSelect,
  onViewDetails,
  height = 500,
  showBoundaries = true,
  enableNavigation = true
}) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const config = cityConfigs[city];
  const [boundaries, setBoundaries] = useState<{ [key: string]: DistrictBoundary }>({});
  const [boundariesLoading, setBoundariesLoading] = useState(false);

  // 获取边界数据
  useEffect(() => {
    if (showBoundaries) {
      const loadBoundaries = async () => {
        setBoundariesLoading(true);
        try {
          const cityBoundaries = await fetchCityBoundaries(config.name);
          setBoundaries(cityBoundaries);
        } catch (error) {
          console.error('获取边界数据失败:', error);
        } finally {
          setBoundariesLoading(false);
        }
      };
      
      loadBoundaries();
    }
  }, [config.name, showBoundaries]);

  // 生成区域颜色
  const getDistrictColor = (districtName: string): string => {
    const colors = [
      '#1890ff', '#52c41a', '#faad14', '#f5222d', '#722ed1',
      '#13c2c2', '#eb2f96', '#fa8c16', '#a0d911', '#2f54eb'
    ];
    const index = districtName.charCodeAt(0) % colors.length;
    return colors[index];
  };

  // 处理房源点击事件
  const handleHouseClick = (houseId: string) => {
    if (onHouseSelect) {
      onHouseSelect(houseId);
    }
  };

  // 处理查看详情事件
  const handleViewDetails = (houseId: string) => {
    if (onViewDetails) {
      // 使用外部传入的回调函数
      onViewDetails(houseId);
    } else if (enableNavigation) {
      // 默认跳转到房源列表页面并定位到该房源
      navigate(`/houses?houseId=${houseId}`);
    }
  };

  // 获取选中房源的位置
  const selectedHousePosition = selectedHouseId 
    ? houseLocations.find(h => h.id === selectedHouseId)?.position 
    : undefined;

  // 自动打开选中房源的弹窗
  useEffect(() => {
    if (selectedHouseId) {
      // 延迟一下确保地图和标记都已渲染
      setTimeout(() => {
        // 查找对应的房源标记并模拟点击
        const markerElements = document.querySelectorAll('.leaflet-marker-icon');
        markerElements.forEach((element, index) => {
          if (index < houseLocations.length && houseLocations[index].id === selectedHouseId) {
            // 模拟点击事件
            const clickEvent = new MouseEvent('click', {
              bubbles: true,
              cancelable: true,
              view: window
            });
            element.dispatchEvent(clickEvent);
          }
        });
      }, 1500);
    }
  }, [selectedHouseId, houseLocations.length]);

  return (
    <Card 
      title={
        <Space>
          <EnvironmentOutlined />
          {t('mapPage.cityAreaMap', { city: config.name })}
          {showBoundaries && (
            <Tag color="blue">{t('mapPage.administrativeBoundaries')}</Tag>
          )}
        </Space>
      }
      style={{ height: height + 100 }}
    >
      <div style={{ height, width: '100%', position: 'relative' }}>
        {boundariesLoading && (
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 1000,
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            padding: '10px',
            borderRadius: '4px'
          }}>
            <Spin tip="加载行政边界数据..." />
          </div>
        )}
        
        <MapContainer
          center={config.center}
          zoom={config.zoom}
          style={{ height: '100%', width: '100%' }}
        >
          <MapController 
            center={config.center} 
            zoom={config.zoom} 
            bounds={config.bounds}
            selectedHousePosition={selectedHousePosition}
          />
          
          {/* 地图瓦片层 */}
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url={config.tileUrl}
          />
          
          {/* 行政区域边界 */}
          {showBoundaries && Object.entries(boundaries).map(([districtName, boundary]) => (
            <Polygon
              key={`boundary-${districtName}`}
              positions={boundary.coordinates.map(polygon => 
                polygon.map(coord => [coord[1], coord[0]] as [number, number])
              )}
              pathOptions={{
                color: getDistrictColor(districtName),
                weight: 2,
                opacity: 0.8,
                fillColor: getDistrictColor(districtName),
                fillOpacity: 0.1
              }}
            >
              <Popup>
                <div>
                  <Text strong>{boundary.fullname}</Text>
                  <br />
                  <Text type="secondary">代码: {boundary.code}</Text>
                </div>
              </Popup>
            </Polygon>
          ))}
          
          {/* 房源标记 */}
          {houseLocations.map(house => {
            const isSelected = house.id === selectedHouseId;
            const icon = isSelected ? selectedHouseIcon : houseIcon;
            
            return (
              <Marker
                key={`house-${house.id}`}
                position={house.position}
                icon={icon}
                eventHandlers={{
                  click: () => handleHouseClick(house.id)
                }}
              >
                <Popup>
                  <div style={{ minWidth: 250 }}>
                    <Space direction="vertical" size="small">
                      <Space>
                        <HomeOutlined style={{ color: isSelected ? '#1890ff' : '#f50' }} />
                        <Text strong>{house.title}</Text>
                      </Space>
                      <Space>
                        <Text>{t('mapPage.pricePerMonth', { price: house.price })}</Text>
                        <Text type="secondary">{t('mapPage.squareMeters', { area: house.area })}</Text>
                        <Text type="secondary">{t('mapPage.rooms', { rooms: house.rooms })}</Text>
                      </Space>
                      <Text type="secondary">{house.address}</Text>
                      <Tag color="blue">{house.district}</Tag>
                      {house.overall_score && (
                        <Tag color="green">
                          {t('common.score')}: {house.overall_score.toFixed(1)}
                        </Tag>
                      )}
                      <Space>
                        <Button 
                          type="primary" 
                          size="small"
                          icon={<EyeOutlined />}
                          onClick={() => handleViewDetails(house.id)}
                        >
                          {t('mapPage.viewDetails')}
                        </Button>
                        {isSelected && (
                          <Tag color="blue">{t('mapPage.selected')}</Tag>
                        )}
                      </Space>
                    </Space>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>
      
      {/* 地图图例 */}
      <div style={{ marginTop: 16, padding: 12, backgroundColor: '#f5f5f5', borderRadius: 6 }}>
        <Space wrap>
          <Space>
            <div style={{ 
              width: 16, 
              height: 16, 
              backgroundColor: '#f50', 
              borderRadius: '50%',
              display: 'inline-block'
            }} />
            <Text>{t('mapPage.housePositions')}</Text>
          </Space>
          <Space>
            <div style={{ 
              width: 18, 
              height: 18, 
              backgroundColor: '#1890ff', 
              borderRadius: '50%',
              display: 'inline-block'
            }} />
            <Text>{t('mapPage.selectedHouse')}</Text>
          </Space>
          {showBoundaries && (
            <Space>
              <div style={{ 
                width: 16, 
                height: 16, 
                backgroundColor: '#1890ff', 
                border: '2px solid #1890ff',
                opacity: 0.3,
                display: 'inline-block'
              }} />
              <Text>{t('mapPage.administrativeBoundaries')}</Text>
            </Space>
          )}
          <Text type="secondary">
            {t('mapPage.totalHousesCount', { count: houseLocations.length })}
          </Text>
        </Space>
      </div>
    </Card>
  );
};

export default EnhancedCityMap;
