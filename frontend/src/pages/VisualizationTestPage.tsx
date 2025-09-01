import React, { useState } from 'react';
import { Card, Row, Col, Typography, Button, Space, Select } from 'antd';
import { useTranslation } from 'react-i18next';
import VisualizationCharts from '../components/VisualizationCharts';

const { Title, Paragraph } = Typography;
const { Option } = Select;

// 模拟房源数据
const mockHouses = [
  {
    id: 1,
    title: "阳光花园精装两室一厅",
    price: 4500,
    area: 85,
    district: "朝阳区",
    rooms: 2,
    floor: 12,
    house_type: "住宅",
    distance_to_subway: 500,
    overall_score: 85.5,
    price_score: 80,
    area_score: 90,
    floor_score: 85,
    transportation_score: 95,
    house_type_score: 88,
    source: "贝壳找房",
    city: "北京"
  },
  {
    id: 2,
    title: "现代城公寓三室两厅",
    price: 6800,
    area: 120,
    district: "海淀区",
    rooms: 3,
    floor: 8,
    house_type: "公寓",
    distance_to_subway: 300,
    overall_score: 92.3,
    price_score: 75,
    area_score: 95,
    floor_score: 90,
    transportation_score: 98,
    house_type_score: 92,
    source: "链家",
    city: "北京"
  },
  {
    id: 3,
    title: "温馨家园一室一厅",
    price: 3200,
    area: 55,
    district: "西城区",
    rooms: 1,
    floor: 15,
    house_type: "住宅",
    distance_to_subway: 800,
    overall_score: 78.2,
    price_score: 85,
    area_score: 70,
    floor_score: 80,
    transportation_score: 75,
    house_type_score: 82,
    source: "贝壳找房",
    city: "北京"
  },
  {
    id: 4,
    title: "豪华别墅四室三厅",
    price: 15000,
    area: 200,
    district: "朝阳区",
    rooms: 4,
    floor: 3,
    house_type: "别墅",
    distance_to_subway: 1200,
    overall_score: 88.7,
    price_score: 60,
    area_score: 100,
    floor_score: 95,
    transportation_score: 70,
    house_type_score: 100,
    source: "链家",
    city: "北京"
  },
  {
    id: 5,
    title: "青年公寓单间",
    price: 2800,
    area: 40,
    district: "东城区",
    rooms: 1,
    floor: 20,
    house_type: "公寓",
    distance_to_subway: 400,
    overall_score: 82.1,
    price_score: 90,
    area_score: 65,
    floor_score: 85,
    transportation_score: 92,
    house_type_score: 78,
    source: "贝壳找房",
    city: "北京"
  }
];

const VisualizationTestPage: React.FC = () => {
  const { t } = useTranslation();
  const [selectedHouses, setSelectedHouses] = useState<any[]>([]);
  const [chartType, setChartType] = useState<'radar' | 'parallel' | 'heatmap' | 'all'>('all');

  const handleSelectHouses = (houseIds: number[]) => {
    const selected = mockHouses.filter(house => houseIds.includes(house.id));
    setSelectedHouses(selected);
  };

  return (
    <div style={{ padding: '24px' }}>
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card>
            <Title level={2}>📊 可视化组件测试页面</Title>
            <Paragraph>
              这个页面用于测试雷达图、平行坐标图和热力图等可视化组件的功能。
            </Paragraph>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col span={24}>
          <Card>
            <Space wrap>
              <Select
                value={chartType}
                onChange={setChartType}
                style={{ width: 150 }}
                placeholder="选择图表类型"
              >
                <Option value="all">所有图表</Option>
                <Option value="radar">雷达图</Option>
                <Option value="parallel">平行坐标图</Option>
                <Option value="heatmap">热力图</Option>
              </Select>

              <Button 
                onClick={() => handleSelectHouses([1, 2])}
                type="primary"
              >
                选择前2套房源
              </Button>

              <Button 
                onClick={() => handleSelectHouses([3, 4, 5])}
              >
                选择后3套房源
              </Button>

              <Button 
                onClick={() => setSelectedHouses([])}
              >
                清空选择
              </Button>
            </Space>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card>
            <VisualizationCharts
              houses={mockHouses}
              selectedHouses={selectedHouses}
              loading={false}
              chartType={chartType}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col span={24}>
          <Card title="测试数据信息">
            <Paragraph>
              <strong>总房源数：</strong> {mockHouses.length} 套
            </Paragraph>
            <Paragraph>
              <strong>已选择：</strong> {selectedHouses.length} 套
            </Paragraph>
            <Paragraph>
              <strong>当前图表类型：</strong> {chartType}
            </Paragraph>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default VisualizationTestPage;
