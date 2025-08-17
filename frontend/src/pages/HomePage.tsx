import React from 'react';
import { Row, Col, Card, Statistic, Button, Typography, Space } from 'antd';
import { useNavigate } from 'react-router-dom';
import {
  HomeOutlined,
  HeartOutlined,
  SearchOutlined,
  BarChartOutlined,
  RocketOutlined,
  TrophyOutlined,
} from '@ant-design/icons';

const { Title, Paragraph } = Typography;

const HomePage: React.FC = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <HeartOutlined style={{ fontSize: '48px', color: '#1890ff' }} />,
      title: '智能推荐',
      description: '基于多准则决策算法，为您推荐最适合的房源',
      action: () => navigate('/recommendations'),
    },
    {
      icon: <SearchOutlined style={{ fontSize: '48px', color: '#52c41a' }} />,
      title: '房源搜索',
      description: '海量房源信息，支持多维度筛选和搜索',
      action: () => navigate('/houses'),
    },
    {
      icon: <BarChartOutlined style={{ fontSize: '48px', color: '#faad14' }} />,
      title: '数据分析',
      description: '深度分析房源数据，提供决策支持',
      action: () => navigate('/analysis'),
    },
  ];

  const algorithms = [
    {
      name: 'TOPSIS',
      description: '逼近理想解排序法',
      advantage: '计算简单，结果直观',
    },
    {
      name: 'AHP',
      description: '层次分析法',
      advantage: '权重确定科学，一致性检验',
    },
    {
      name: 'ELECTRE',
      description: '消除和选择转换算法',
      advantage: '处理不确定性和模糊性',
    },
    {
      name: 'Pareto',
      description: '帕累托前沿分析',
      advantage: '多目标优化，非支配解',
    },
  ];

  return (
    <div>
      {/* 欢迎区域 */}
      <div style={{ textAlign: 'center', marginBottom: '48px' }}>
        <Title level={1} style={{ color: '#1890ff', marginBottom: '16px' }}>
          欢迎使用智能租房推荐系统
        </Title>
        <Paragraph style={{ fontSize: '18px', color: '#666' }}>
          基于多准则决策算法，帮助您在众多房源中找到最适合的选择
        </Paragraph>
        <Space size="large">
          <Button 
            type="primary" 
            size="large" 
            icon={<RocketOutlined />}
            onClick={() => navigate('/recommendations')}
          >
            开始推荐
          </Button>
          <Button 
            size="large" 
            icon={<SearchOutlined />}
            onClick={() => navigate('/houses')}
          >
            浏览房源
          </Button>
        </Space>
      </div>

      {/* 统计信息 */}
      <Row gutter={[16, 16]} style={{ marginBottom: '48px' }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="总房源数"
              value={1128}
              prefix={<HomeOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="推荐算法"
              value={4}
              prefix={<TrophyOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="覆盖区域"
              value={8}
              prefix={<HomeOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="用户满意度"
              value={96.8}
              suffix="%"
              prefix={<HeartOutlined />}
              valueStyle={{ color: '#cf1322' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 核心功能 */}
      <Title level={2} style={{ marginBottom: '24px' }}>
        核心功能
      </Title>
      <Row gutter={[16, 16]} style={{ marginBottom: '48px' }}>
        {features.map((feature, index) => (
          <Col span={8} key={index}>
            <Card 
              hoverable 
              style={{ textAlign: 'center', height: '100%' }}
              onClick={feature.action}
            >
              <div style={{ marginBottom: '16px' }}>
                {feature.icon}
              </div>
              <Title level={4}>{feature.title}</Title>
              <Paragraph style={{ color: '#666' }}>
                {feature.description}
              </Paragraph>
            </Card>
          </Col>
        ))}
      </Row>

      {/* 算法介绍 */}
      <Title level={2} style={{ marginBottom: '24px' }}>
        推荐算法
      </Title>
      <Row gutter={[16, 16]} style={{ marginBottom: '48px' }}>
        {algorithms.map((algorithm, index) => (
          <Col span={6} key={index}>
            <Card style={{ textAlign: 'center', height: '100%' }}>
              <Title level={3} style={{ color: '#1890ff' }}>
                {algorithm.name}
              </Title>
              <Paragraph style={{ color: '#666', marginBottom: '8px' }}>
                {algorithm.description}
              </Paragraph>
              <Paragraph style={{ color: '#52c41a', fontSize: '12px' }}>
                {algorithm.advantage}
              </Paragraph>
            </Card>
          </Col>
        ))}
      </Row>

      {/* 系统特色 */}
      <Title level={2} style={{ marginBottom: '24px' }}>
        系统特色
      </Title>
      <Row gutter={[16, 16]}>
        <Col span={12}>
          <Card>
            <Title level={4}>🎯 多准则决策</Title>
            <Paragraph>
              综合考虑价格、面积、位置、交通、设施等多个维度，
              通过科学的算法模型为用户提供最优选择。
            </Paragraph>
          </Card>
        </Col>
        <Col span={12}>
          <Card>
            <Title level={4}>📊 可视化分析</Title>
            <Paragraph>
              提供丰富的图表展示，包括雷达图、平行坐标图、
              热力图等，帮助用户直观理解房源特征。
            </Paragraph>
          </Card>
        </Col>
        <Col span={12}>
          <Card>
            <Title level={4}>🤖 智能推荐</Title>
            <Paragraph>
              基于用户偏好和房源特征，自动计算综合评分，
              推荐最适合的房源组合。
            </Paragraph>
          </Card>
        </Col>
        <Col span={12}>
          <Card>
            <Title level={4}>🔄 实时更新</Title>
            <Paragraph>
              定期爬取最新房源信息，确保数据时效性，
              为用户提供最新的租房选择。
            </Paragraph>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default HomePage;
