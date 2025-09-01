import React from 'react';
import { Card, Typography, Row, Col, Button, Space, Tag, List, Avatar } from 'antd';
import { HomeOutlined, EyeOutlined, StarOutlined, EnvironmentOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

const { Title, Paragraph, Text } = Typography;

interface SampleHouse {
  id: number;
  title: string;
  price: number;
  area: number;
  rooms: number;
  district: string;
  city: string;
  score: number;
  tags: string[];
  description: string;
}

const HouseEntityTestPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  // 示例房源数据
  const sampleHouses: SampleHouse[] = [
    {
      id: 1,
      title: '精装修三室两厅，地铁口，采光好',
      price: 8500,
      area: 89,
      rooms: 3,
      district: '朝阳区',
      city: '北京',
      score: 85.5,
      tags: ['地铁房', '精装修', '采光好', '交通便利'],
      description: '这是一套精装修的三室两厅房源，位于朝阳区核心地段，交通便利，配套设施齐全。'
    },
    {
      id: 2,
      title: '豪华装修两室一厅，近地铁，环境优美',
      price: 6800,
      area: 65,
      rooms: 2,
      district: '海淀区',
      city: '北京',
      score: 82.3,
      tags: ['豪华装修', '近地铁', '环境优美', '学区房'],
      description: '位于海淀区的高品质两室一厅，装修豪华，环境优美，适合居住。'
    },
    {
      id: 3,
      title: '简约风格一室一厅，性价比高，适合单身',
      price: 4200,
      area: 45,
      rooms: 1,
      district: '西城区',
      city: '北京',
      score: 78.9,
      tags: ['简约风格', '性价比高', '适合单身', '市中心'],
      description: '西城区的一室一厅，简约风格装修，性价比极高，适合单身人士居住。'
    },
    {
      id: 4,
      title: '复式四室两厅，大户型，适合家庭',
      price: 12000,
      area: 120,
      rooms: 4,
      district: '东城区',
      city: '北京',
      score: 88.7,
      tags: ['复式', '大户型', '适合家庭', '豪华装修'],
      description: '东城区的复式四室两厅，大户型设计，豪华装修，非常适合家庭居住。'
    },
    {
      id: 5,
      title: '现代风格三室一厅，新装修，设施齐全',
      price: 7500,
      area: 85,
      rooms: 3,
      district: '丰台区',
      city: '北京',
      score: 80.2,
      tags: ['现代风格', '新装修', '设施齐全', '性价比高'],
      description: '丰台区的现代风格三室一厅，新装修，设施齐全，性价比很高。'
    },
    {
      id: 6,
      title: '欧式风格两室两厅，精装修，采光充足',
      price: 6200,
      area: 72,
      rooms: 2,
      district: '石景山区',
      city: '北京',
      score: 79.5,
      tags: ['欧式风格', '精装修', '采光充足', '安静宜居'],
      description: '石景山区的欧式风格两室两厅，精装修，采光充足，环境安静宜居。'
    }
  ];

  const handleViewHouse = (houseId: number) => {
    navigate(`/house/${houseId}`);
  };

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* 页面标题 */}
      <div style={{ marginBottom: '24px', textAlign: 'center' }}>
        <Title level={2}>
          <HomeOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
          房源实体展示测试
        </Title>
        <Paragraph type="secondary">
          点击下方房源卡片查看详细的房源实体信息，包括属性、评分、配套设施等
        </Paragraph>
      </div>

      {/* 功能说明 */}
      <Card style={{ marginBottom: '24px' }}>
        <Title level={4}>功能说明</Title>
        <Row gutter={[16, 16]}>
          <Col span={8}>
            <Card size="small">
              <Space>
                <EyeOutlined style={{ color: '#1890ff' }} />
                <Text strong>详细信息</Text>
              </Space>
              <Paragraph type="secondary" style={{ marginTop: '8px' }}>
                展示房源的完整信息，包括基本属性、详细描述、标签等
              </Paragraph>
            </Card>
          </Col>
          <Col span={8}>
            <Card size="small">
              <Space>
                <StarOutlined style={{ color: '#faad14' }} />
                <Text strong>评分分析</Text>
              </Space>
              <Paragraph type="secondary" style={{ marginTop: '8px' }}>
                多维度评分展示，包括价格、面积、楼层、交通、房型等评分
              </Paragraph>
            </Card>
          </Col>
          <Col span={8}>
            <Card size="small">
              <Space>
                <EnvironmentOutlined style={{ color: '#52c41a' }} />
                <Text strong>周边环境</Text>
              </Space>
              <Paragraph type="secondary" style={{ marginTop: '8px' }}>
                展示周边配套设施，包括学校、医院、购物、交通、公园等
              </Paragraph>
            </Card>
          </Col>
        </Row>
      </Card>

      {/* 示例房源列表 */}
      <Title level={3}>示例房源</Title>
      <Row gutter={[16, 16]}>
        {sampleHouses.map(house => (
          <Col span={8} key={house.id}>
            <Card
              hoverable
              style={{ height: '100%' }}
              actions={[
                <Button 
                  type="primary" 
                  icon={<EyeOutlined />}
                  onClick={() => handleViewHouse(house.id)}
                >
                  查看详情
                </Button>
              ]}
            >
              <Card.Meta
                avatar={
                  <Avatar 
                    size={64} 
                    icon={<HomeOutlined />} 
                    style={{ backgroundColor: '#1890ff' }}
                  />
                }
                title={
                  <div>
                    <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>
                      {house.title}
                    </div>
                    <div style={{ color: '#f5222d', fontSize: '18px', fontWeight: 'bold' }}>
                      ¥{house.price.toLocaleString()}/月
                    </div>
                  </div>
                }
                description={
                  <div>
                    <div style={{ marginBottom: '8px' }}>
                      <Space>
                        <Text>{house.area}㎡</Text>
                        <Text>·</Text>
                        <Text>{house.rooms}室</Text>
                        <Text>·</Text>
                        <Text>{house.district}</Text>
                      </Space>
                    </div>
                    <div style={{ marginBottom: '8px' }}>
                      <Space>
                        <StarOutlined style={{ color: '#faad14' }} />
                        <Text strong>{house.score}分</Text>
                      </Space>
                    </div>
                    <div style={{ marginBottom: '8px' }}>
                      <Space wrap>
                        {house.tags.slice(0, 3).map(tag => (
                          <Tag key={tag} color="blue">{tag}</Tag>
                        ))}
                      </Space>
                    </div>
                    <Paragraph 
                      type="secondary" 
                      style={{ fontSize: '12px', margin: 0 }}
                      ellipsis={{ rows: 2 }}
                    >
                      {house.description}
                    </Paragraph>
                  </div>
                }
              />
            </Card>
          </Col>
        ))}
      </Row>

      {/* 使用说明 */}
      <Card style={{ marginTop: '24px' }}>
        <Title level={4}>使用说明</Title>
        <List
          size="small"
          dataSource={[
            '点击任意房源卡片上的"查看详情"按钮进入房源实体详情页面',
            '在详情页面可以查看房源的完整信息，包括基本属性、评分详情、配套设施、周边环境等',
            '详情页面采用标签页设计，方便用户快速浏览不同类型的信息',
            '支持查看房源图片、设施列表、周边配套设施等详细信息',
            '提供多种操作功能，如查看地图位置、添加到收藏、分享房源等'
          ]}
          renderItem={item => (
            <List.Item>
              <Text>{item}</Text>
            </List.Item>
          )}
        />
      </Card>

      {/* 快速导航 */}
      <Card style={{ marginTop: '16px' }}>
        <Space>
          <Button 
            type="default" 
            onClick={() => navigate('/houses')}
          >
            返回房源列表
          </Button>
          <Button 
            type="default" 
            onClick={() => navigate('/')}
          >
            返回首页
          </Button>
        </Space>
      </Card>
    </div>
  );
};

export default HouseEntityTestPage;
