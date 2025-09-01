import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Typography, 
  Row, 
  Col, 
  Descriptions, 
  Tag, 
  Space, 
  Button, 
  Divider,
  Table,
  Statistic,
  Progress,
  Rate,
  Image,
  Timeline,
  List,
  Avatar,
  Badge,
  Tooltip,
  Alert
} from 'antd';
import { 
  HomeOutlined, 
  EnvironmentOutlined, 
  DollarOutlined, 
  AreaChartOutlined,
  UserOutlined,
  StarOutlined,
  HeartOutlined,
  EyeOutlined,
  ShareAltOutlined,
  BookOutlined,
  CarOutlined,
  ShopOutlined,
  BankOutlined,
  MedicineBoxOutlined,
  TrophyOutlined,
  SafetyOutlined,
  FireOutlined,
  ThunderboltOutlined,
  WifiOutlined,
  CameraOutlined
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const { Title, Paragraph, Text } = Typography;

interface HouseEntity {
  id: number;
  title: string;
  price: number;
  area: number;
  rooms: number;
  floor: string;
  district: string;
  city: string;
  building_type: string;
  orientation: string;
  decoration: string;
  subway_distance: number;
  source: string;
  created_at: string;
  updated_at: string;
  overall_score?: number;
  price_score?: number;
  area_score?: number;
  floor_score?: number;
  transportation_score?: number;
  house_type_score?: number;
  address?: string;
  description?: string;
  images?: string[];
  facilities?: string[];
  tags?: string[];
  similar_houses?: HouseEntity[];
  neighborhood_info?: {
    schools: string[];
    hospitals: string[];
    shopping: string[];
    transportation: string[];
    parks: string[];
  };
}

const HouseEntityPage: React.FC = () => {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [house, setHouse] = useState<HouseEntity | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');

  // 获取房源详情
  const fetchHouseDetails = async () => {
    if (!id) return;
    
    setLoading(true);
    try {
      const response = await axios.get(`/api/houses/${id}`);
      if (response.data.success) {
        setHouse(response.data.data);
      } else {
        console.error('获取房源详情失败:', response.data.error);
      }
    } catch (error) {
      console.error('获取房源详情失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHouseDetails();
  }, [id]);

  // 模拟房源数据（实际项目中应该从API获取）
  const mockHouse: HouseEntity = {
    id: parseInt(id || '1'),
    title: '精装修三室两厅，地铁口，采光好',
    price: 8500,
    area: 89,
    rooms: 3,
    floor: '6层/18层',
    district: '朝阳区',
    city: '北京',
    building_type: '住宅',
    orientation: '南北通透',
    decoration: '精装',
    subway_distance: 500,
    source: '贝壳找房',
    created_at: '2024-01-15T10:30:00Z',
    updated_at: '2024-01-20T14:20:00Z',
    overall_score: 85.5,
    price_score: 80,
    area_score: 90,
    floor_score: 85,
    transportation_score: 95,
    house_type_score: 88,
    address: '北京市朝阳区建国门外大街1号',
    description: '这是一套精装修的三室两厅房源，位于朝阳区核心地段，交通便利，配套设施齐全。房源采光良好，装修精美，适合家庭居住。',
    images: [
      'https://via.placeholder.com/400x300/1890ff/ffffff?text=客厅',
      'https://via.placeholder.com/400x300/52c41a/ffffff?text=卧室',
      'https://via.placeholder.com/400x300/faad14/ffffff?text=厨房',
      'https://via.placeholder.com/400x300/f5222d/ffffff?text=卫生间'
    ],
    facilities: ['空调', '热水器', '洗衣机', '冰箱', '电视', '宽带', '衣柜', '床'],
    tags: ['地铁房', '精装修', '采光好', '交通便利', '配套设施齐全'],
    neighborhood_info: {
      schools: ['北京第二实验小学', '北京市第八中学', '北京师范大学附属中学'],
      hospitals: ['北京协和医院', '北京同仁医院', '朝阳医院'],
      shopping: ['国贸商城', 'SKP', '万达广场'],
      transportation: ['地铁1号线', '地铁10号线', '公交线路多条'],
      parks: ['朝阳公园', '日坛公园', '团结湖公园']
    }
  };

  const currentHouse = house || mockHouse;

  // 评分维度数据
  const scoreDimensions = [
    { name: '价格评分', score: currentHouse.price_score || 0, color: '#f5222d' },
    { name: '面积评分', score: currentHouse.area_score || 0, color: '#fa8c16' },
    { name: '楼层评分', score: currentHouse.floor_score || 0, color: '#faad14' },
    { name: '交通评分', score: currentHouse.transportation_score || 0, color: '#52c41a' },
    { name: '房型评分', score: currentHouse.house_type_score || 0, color: '#1890ff' }
  ];

  // 设施图标映射
  const facilityIcons: Record<string, React.ReactNode> = {
    '空调': <ThunderboltOutlined />,
    '热水器': <FireOutlined />,
    '洗衣机': <SafetyOutlined />,
    '冰箱': <TrophyOutlined />,
    '电视': <CameraOutlined />,
    '宽带': <WifiOutlined />,
    '衣柜': <BookOutlined />,
    '床': <HomeOutlined />
  };

  // 周边设施图标映射
  const neighborhoodIcons: Record<string, React.ReactNode> = {
    'schools': <UserOutlined />,
    'hospitals': <MedicineBoxOutlined />,
    'shopping': <ShopOutlined />,
    'transportation': <CarOutlined />,
    'parks': <EnvironmentOutlined />
  };

  const neighborhoodLabels: Record<string, string> = {
    'schools': '学校',
    'hospitals': '医院',
    'shopping': '购物',
    'transportation': '交通',
    'parks': '公园'
  };

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* 页面标题 */}
      <div style={{ marginBottom: '24px' }}>
        <Button 
          type="link" 
          icon={<EnvironmentOutlined />}
          onClick={() => navigate(-1)}
          style={{ padding: 0, marginBottom: '8px' }}
        >
          返回
        </Button>
        <Title level={2}>
          <HomeOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
          房源实体详情
        </Title>
        <Paragraph type="secondary">
          展示房源的完整信息、属性、评分、周边设施等详细信息
        </Paragraph>
      </div>

      {/* 基本信息卡片 */}
      <Card 
        title={
          <Space>
            <HomeOutlined />
            基本信息
          </Space>
        }
        style={{ marginBottom: '24px' }}
        loading={loading}
      >
        <Row gutter={[24, 16]}>
          <Col span={12}>
            <Descriptions column={1} size="small">
              <Descriptions.Item label="房源ID">{currentHouse.id}</Descriptions.Item>
              <Descriptions.Item label="房源标题">{currentHouse.title}</Descriptions.Item>
              <Descriptions.Item label="所在城市">{currentHouse.city}</Descriptions.Item>
              <Descriptions.Item label="所在区域">{currentHouse.district}</Descriptions.Item>
              <Descriptions.Item label="详细地址">{currentHouse.address}</Descriptions.Item>
            </Descriptions>
          </Col>
          <Col span={12}>
            <Descriptions column={1} size="small">
              <Descriptions.Item label="房屋类型">{currentHouse.building_type}</Descriptions.Item>
              <Descriptions.Item label="朝向">{currentHouse.orientation}</Descriptions.Item>
              <Descriptions.Item label="装修情况">{currentHouse.decoration}</Descriptions.Item>
              <Descriptions.Item label="数据来源">{currentHouse.source}</Descriptions.Item>
              <Descriptions.Item label="更新时间">
                {new Date(currentHouse.updated_at).toLocaleString()}
              </Descriptions.Item>
            </Descriptions>
          </Col>
        </Row>
      </Card>

      {/* 核心属性卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="月租金"
              value={currentHouse.price}
              prefix="¥"
              suffix="元/月"
              valueStyle={{ color: '#f5222d', fontSize: '24px' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="房屋面积"
              value={currentHouse.area}
              suffix="㎡"
              valueStyle={{ color: '#52c41a', fontSize: '24px' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="房间数量"
              value={currentHouse.rooms}
              suffix="室"
              valueStyle={{ color: '#1890ff', fontSize: '24px' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="综合评分"
              value={currentHouse.overall_score || 0}
              suffix="/100"
              valueStyle={{ color: '#fa8c16', fontSize: '24px' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 详细信息标签页 */}
      <Card
        tabList={[
          { key: 'basic', tab: '基础信息' },
          { key: 'scores', tab: '评分详情' },
          { key: 'facilities', tab: '配套设施' },
          { key: 'neighborhood', tab: '周边环境' },
          { key: 'images', tab: '房源图片' }
        ]}
        activeTabKey={activeTab}
        onTabChange={setActiveTab}
        style={{ marginBottom: '24px' }}
      >
        {/* 基础信息 */}
        {activeTab === 'basic' && (
          <div>
            <Descriptions title="详细属性" bordered column={2}>
              <Descriptions.Item label="楼层信息">{currentHouse.floor}</Descriptions.Item>
              <Descriptions.Item label="地铁距离">{currentHouse.subway_distance}m</Descriptions.Item>
              <Descriptions.Item label="创建时间">
                {new Date(currentHouse.created_at).toLocaleString()}
              </Descriptions.Item>
              <Descriptions.Item label="更新时间">
                {new Date(currentHouse.updated_at).toLocaleString()}
              </Descriptions.Item>
            </Descriptions>
            
            <Divider />
            
            <Title level={4}>房源描述</Title>
            <Paragraph>{currentHouse.description}</Paragraph>
            
            <Divider />
            
            <Title level={4}>房源标签</Title>
            <Space wrap>
              {currentHouse.tags?.map(tag => (
                <Tag key={tag} color="blue">{tag}</Tag>
              ))}
            </Space>
          </div>
        )}

        {/* 评分详情 */}
        {activeTab === 'scores' && (
          <div>
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Title level={4}>综合评分</Title>
                <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                  <div style={{ fontSize: '48px', color: '#fa8c16', fontWeight: 'bold' }}>
                    {currentHouse.overall_score?.toFixed(1)}
                  </div>
                  <Rate disabled defaultValue={Math.round((currentHouse.overall_score || 0) / 20)} />
                  <div style={{ marginTop: '8px', color: '#666' }}>满分100分</div>
                </div>
              </Col>
              <Col span={12}>
                <Title level={4}>各维度评分</Title>
                {scoreDimensions.map(dimension => (
                  <div key={dimension.name} style={{ marginBottom: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <Text>{dimension.name}</Text>
                      <Text strong>{dimension.score}分</Text>
                    </div>
                    <Progress 
                      percent={dimension.score} 
                      strokeColor={dimension.color}
                      showInfo={false}
                    />
                  </div>
                ))}
              </Col>
            </Row>
          </div>
        )}

        {/* 配套设施 */}
        {activeTab === 'facilities' && (
          <div>
            <Title level={4}>房屋设施</Title>
            <Row gutter={[16, 16]}>
              {currentHouse.facilities?.map(facility => (
                <Col span={6} key={facility}>
                  <Card size="small">
                    <Space>
                      {facilityIcons[facility] || <HomeOutlined />}
                      <Text>{facility}</Text>
                    </Space>
                  </Card>
                </Col>
              ))}
            </Row>
          </div>
        )}

        {/* 周边环境 */}
        {activeTab === 'neighborhood' && (
          <div>
            <Title level={4}>周边配套设施</Title>
            {currentHouse.neighborhood_info && Object.entries(currentHouse.neighborhood_info).map(([key, items]) => (
              <div key={key} style={{ marginBottom: '24px' }}>
                <Title level={5}>
                  <Space>
                    {neighborhoodIcons[key]}
                    {neighborhoodLabels[key]}
                  </Space>
                </Title>
                <List
                  size="small"
                  dataSource={items}
                  renderItem={item => (
                    <List.Item>
                      <Text>{item}</Text>
                    </List.Item>
                  )}
                />
              </div>
            ))}
          </div>
        )}

        {/* 房源图片 */}
        {activeTab === 'images' && (
          <div>
            <Title level={4}>房源图片</Title>
            <Row gutter={[16, 16]}>
              {currentHouse.images?.map((image, index) => (
                <Col span={8} key={index}>
                  <Card
                    hoverable
                    cover={
                      <Image
                        alt={`房源图片${index + 1}`}
                        src={image}
                        style={{ height: '200px', objectFit: 'cover' }}
                      />
                    }
                  >
                    <Card.Meta title={`图片${index + 1}`} />
                  </Card>
                </Col>
              ))}
            </Row>
          </div>
        )}
      </Card>

      {/* 操作按钮 */}
      <Card>
        <Space>
          <Button type="primary" icon={<EyeOutlined />}>
            查看地图位置
          </Button>
          <Button icon={<HeartOutlined />}>
            添加到收藏
          </Button>
          <Button icon={<ShareAltOutlined />}>
            分享房源
          </Button>
          <Button icon={<BookOutlined />}>
            查看相似房源
          </Button>
        </Space>
      </Card>
    </div>
  );
};

export default HouseEntityPage;
