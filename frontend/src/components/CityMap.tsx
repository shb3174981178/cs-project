import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Card, Typography, Space, Tag, Button } from 'antd';
import { EnvironmentOutlined, HomeOutlined } from '@ant-design/icons';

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

// 地图控制器组件
const MapController: React.FC<{ 
  center: [number, number], 
  zoom: number, 
  bounds?: [[number, number], [number, number]] 
}> = ({ center, zoom, bounds }) => {
  const map = useMap();
  
  useEffect(() => {
    if (bounds) {
      map.fitBounds(bounds);
    } else {
      map.setView(center, zoom);
    }
  }, [map, center, zoom, bounds]);
  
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
}

interface CityMapProps {
  city: keyof typeof cityConfigs;
  houseLocations: HouseLocation[];
  selectedHouseId?: string;
  onHouseSelect?: (houseId: string) => void;
  height?: number;
}

const CityMap: React.FC<CityMapProps> = ({
  city,
  houseLocations,
  selectedHouseId,
  onHouseSelect,
  height = 500
}) => {
  const config = cityConfigs[city];

  return (
    <Card 
      title={
        <Space>
          <EnvironmentOutlined />
          {config.name}区域地图
        </Space>
      }
      style={{ height: height + 100 }}
    >
      <div style={{ height, width: '100%' }}>
        <MapContainer
          center={config.center}
          zoom={config.zoom}
          style={{ height: '100%', width: '100%' }}
        >
          <MapController 
            center={config.center} 
            zoom={config.zoom} 
            bounds={config.bounds}
          />
          
          {/* 地图瓦片层 */}
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url={config.tileUrl}
          />
          

          
          {/* 房源标记 */}
          {houseLocations.map(house => (
            <Marker
              key={`house-${house.id}`}
              position={house.position}
              icon={houseIcon}
              eventHandlers={{
                click: () => onHouseSelect?.(house.id)
              }}
            >
              <Popup>
                <div style={{ minWidth: 200 }}>
                  <Space direction="vertical" size="small">
                    <Space>
                      <HomeOutlined style={{ color: '#f50' }} />
                      <Text strong>{house.title}</Text>
                    </Space>
                    <Space>
                      <Text>¥{house.price}/月</Text>
                      <Text type="secondary">{house.area}㎡</Text>
                      <Text type="secondary">{house.rooms}室</Text>
                    </Space>
                    <Text type="secondary">{house.address}</Text>
                    <Tag color="blue">{house.district}</Tag>
                    <Button 
                      type="primary" 
                      size="small"
                      onClick={() => onHouseSelect?.(house.id)}
                    >
                      查看详情
                    </Button>
                  </Space>
                </div>
              </Popup>
            </Marker>
          ))}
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
             <Text>房源位置</Text>
           </Space>
           <Text type="secondary">
             共 {houseLocations.length} 个房源
           </Text>
         </Space>
       </div>
    </Card>
  );
};

export default CityMap;
