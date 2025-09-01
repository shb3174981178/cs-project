import React, { useState } from 'react';
import { Tabs, Row, Col, Card, Space, Typography, Button } from 'antd';
import { EnvironmentOutlined, HomeOutlined } from '@ant-design/icons';
import CityMap from './CityMap';
import { HouseLocation } from '../services/locationService';

const { Text } = Typography;
const { TabPane } = Tabs;

interface MultiCityMapProps {
  houseLocations: HouseLocation[];
  selectedHouseId?: string;
  onHouseSelect?: (houseId: string) => void;
  height?: number;
}

const MultiCityMap: React.FC<MultiCityMapProps> = ({
  houseLocations,
  selectedHouseId,
  onHouseSelect,
  height = 500
}) => {
  const [activeCity, setActiveCity] = useState('beijing');

  // 按城市分组房源
  const housesByCity = {
    beijing: houseLocations.filter(house => house.district.includes('区') && 
      ['东城区', '西城区', '朝阳区', '海淀区', '丰台区'].includes(house.district)),
    shanghai: houseLocations.filter(house => house.district.includes('区') && 
      ['黄浦区', '徐汇区', '长宁区', '静安区', '普陀区'].includes(house.district)),
    guangzhou: houseLocations.filter(house => house.district.includes('区') && 
      ['越秀区', '荔湾区', '海珠区', '天河区', '白云区'].includes(house.district)),
    shenzhen: houseLocations.filter(house => house.district.includes('区') && 
      ['罗湖区', '福田区', '南山区', '盐田区', '宝安区'].includes(house.district))
  };

  const cityNames = {
    beijing: '北京',
    shanghai: '上海',
    guangzhou: '广州',
    shenzhen: '深圳'
  };

  return (
    <Card 
      title={
        <Space>
          <EnvironmentOutlined />
          城市区域地图
        </Space>
      }
    >
      <Tabs 
        activeKey={activeCity} 
        onChange={setActiveCity}
        type="card"
        size="large"
      >
        {Object.entries(cityNames).map(([cityKey, cityName]) => (
          <TabPane 
            tab={
              <Space>
                <EnvironmentOutlined />
                {cityName}
                <Text type="secondary">({housesByCity[cityKey as keyof typeof housesByCity].length})</Text>
              </Space>
            } 
            key={cityKey}
          >
            <Row gutter={[16, 16]}>
              <Col span={24}>
                <CityMap
                  city={cityKey as keyof typeof cityNames}
                  houseLocations={housesByCity[cityKey as keyof typeof housesByCity]}
                  selectedHouseId={selectedHouseId}
                  onHouseSelect={onHouseSelect}
                  height={height}
                />
              </Col>
            </Row>
          </TabPane>
        ))}
      </Tabs>
      
      {/* 统计信息 */}
      <div style={{ marginTop: 16, padding: 12, backgroundColor: '#f5f5f5', borderRadius: 6 }}>
        <Row gutter={16}>
          {Object.entries(cityNames).map(([cityKey, cityName]) => (
            <Col span={6} key={cityKey}>
              <Card size="small">
                <Space direction="vertical" align="center" style={{ width: '100%' }}>
                  <Text strong>{cityName}</Text>
                  <Space>
                    <HomeOutlined style={{ color: '#f50' }} />
                    <Text>{housesByCity[cityKey as keyof typeof housesByCity].length} 个房源</Text>
                  </Space>
                  <Button 
                    type="link" 
                    size="small"
                    onClick={() => setActiveCity(cityKey)}
                  >
                    查看地图
                  </Button>
                </Space>
              </Card>
            </Col>
          ))}
        </Row>
      </div>
    </Card>
  );
};

export default MultiCityMap;
