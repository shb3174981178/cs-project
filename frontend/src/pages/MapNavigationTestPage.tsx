import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Typography, Button, Space, Alert, Tabs, Table, Tag } from 'antd';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import EnhancedCityMap from '../components/EnhancedCityMap';
import { HouseLocation } from '../services/locationService';
import { EnvironmentOutlined, EyeOutlined } from '@ant-design/icons';

const { Title, Paragraph } = Typography;
const { TabPane } = Tabs;

// 模拟房源数据
const mockHouseLocations: HouseLocation[] = [
  {
    id: '1',
    title: '阳光花园精装两室一厅',
    price: 4500,
    area: 85,
    rooms: 2,
    position: [39.9042, 116.4074] as [number, number],
    address: '北京市朝阳区阳光花园小区',
    district: '朝阳区',
    city: '北京',
    overall_score: 85.5,
    price_score: 80,
    area_score: 90,
    floor_score: 85,
    transportation_score: 95,
    house_type_score: 88,
    source: '贝壳找房'
  },
  {
    id: '2',
    title: '现代城豪华三室两厅',
    price: 6800,
    area: 120,
    rooms: 3,
    position: [39.9842, 116.3074] as [number, number],
    address: '北京市海淀区现代城',
    district: '海淀区',
    city: '北京',
    overall_score: 92.3,
    price_score: 75,
    area_score: 95,
    floor_score: 90,
    transportation_score: 88,
    house_type_score: 92,
    source: '链家'
  },
  {
    id: '3',
    title: '温馨家园舒适一室一厅',
    price: 3200,
    area: 60,
    rooms: 1,
    position: [39.9042, 116.3974] as [number, number],
    address: '北京市西城区温馨家园',
    district: '西城区',
    city: '北京',
    overall_score: 78.2,
    price_score: 85,
    area_score: 70,
    floor_score: 80,
    transportation_score: 82,
    house_type_score: 75,
    source: '我爱我家'
  }
];

const MapNavigationTestPage: React.FC = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const [selectedHouseId, setSelectedHouseId] = useState<string | undefined>(undefined);
  const [activeTab, setActiveTab] = useState('map');

  // 处理URL参数
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const houseId = searchParams.get('houseId');
    if (houseId) {
      setSelectedHouseId(houseId);
    }
  }, [location.search]);

  // 处理房源选择
  const handleHouseSelect = (houseId: string) => {
    setSelectedHouseId(houseId);
  };

  // 处理查看详情（跳转到房源列表）
  const handleViewDetails = (houseId: string) => {
    navigate(`/houses?houseId=${houseId}`);
  };

  // 处理查看地图位置
  const handleViewOnMap = (houseId: string) => {
    navigate(`/beijing-map?houseId=${houseId}`);
  };

  // 表格列定义
  const columns = [
    {
      title: '房源ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: '标题',
      dataIndex: 'title',
      key: 'title',
      width: 200,
    },
    {
      title: '价格',
      dataIndex: 'price',
      key: 'price',
      width: 100,
      render: (price: number) => `¥${price}/月`,
    },
    {
      title: '面积',
      dataIndex: 'area',
      key: 'area',
      width: 80,
      render: (area: number) => `${area}㎡`,
    },
    {
      title: '房间数',
      dataIndex: 'rooms',
      key: 'rooms',
      width: 80,
      render: (rooms: number) => `${rooms}室`,
    },
    {
      title: '区域',
      dataIndex: 'district',
      key: 'district',
      width: 100,
    },
    {
      title: '评分',
      dataIndex: 'overall_score',
      key: 'overall_score',
      width: 100,
      render: (score: number) => (
        <Tag color={score >= 90 ? 'green' : score >= 80 ? 'blue' : score >= 70 ? 'orange' : 'red'}>
          {score.toFixed(1)}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (record: HouseLocation) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleViewOnMap(record.id)}
          >
            查看地图位置
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      <Title level={2}>地图导航功能测试</Title>
      <Paragraph>
        测试地图和房源列表之间的双向跳转功能
      </Paragraph>

      <Alert
        message="测试说明"
        description={
          <div>
            <p>1. <strong>从地图到列表</strong>：点击地图上的房源标记，然后点击"查看详情"按钮，会跳转到房源列表页面并高亮显示该房源</p>
            <p>2. <strong>从列表到地图</strong>：点击房源列表中的"查看地图位置"按钮，会跳转到北京地图页面并选中该房源</p>
            <p>3. <strong>URL参数测试</strong>：可以通过URL参数直接定位到特定房源</p>
            <p>4. <strong>测试链接</strong>：
              <Space style={{ marginLeft: '8px' }}>
                <Button size="small" onClick={() => navigate('/houses?houseId=1')}>
                  跳转到房源列表 (房源ID=1)
                </Button>
                <Button size="small" onClick={() => navigate('/beijing-map?houseId=2')}>
                  跳转到北京地图 (房源ID=2)
                </Button>
              </Space>
            </p>
          </div>
        }
        type="info"
        showIcon
        style={{ marginBottom: '24px' }}
      />

      <Tabs activeKey={activeTab} onChange={setActiveTab} type="card">
        <TabPane tab="地图视图" key="map">
          <Card title="北京地图 - 房源位置">
            <EnhancedCityMap
              city="beijing"
              houseLocations={mockHouseLocations}
              selectedHouseId={selectedHouseId}
              onHouseSelect={handleHouseSelect}
              onViewDetails={handleViewDetails}
              height={600}
              showBoundaries={true}
              enableNavigation={true}
            />
          </Card>
        </TabPane>

        <TabPane tab="房源列表" key="list">
          <Card title="房源列表">
            <Table
              columns={columns}
              dataSource={mockHouseLocations}
              rowKey="id"
              pagination={false}
              size="middle"
              rowClassName={(record) => 
                selectedHouseId === record.id ? 'selected-row' : ''
              }
            />
          </Card>
        </TabPane>
      </Tabs>

      <style>
        {`
          .selected-row {
            background-color: #e6f7ff !important;
          }
          .selected-row:hover {
            background-color: #bae7ff !important;
          }
        `}
      </style>
    </div>
  );
};

export default MapNavigationTestPage;
