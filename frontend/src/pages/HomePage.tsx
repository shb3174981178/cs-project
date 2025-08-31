import React from 'react';
import { Row, Col, Card, Statistic, Button, Typography, Space } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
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
  const { t } = useTranslation();

  const features = [
    {
      icon: <HeartOutlined style={{ fontSize: '48px', color: '#1890ff' }} />,
      title: t('homePage.smartRecommendation'),
      description: t('homePage.smartRecommendationDesc'),
      action: () => navigate('/recommendations'),
    },
    {
      icon: <SearchOutlined style={{ fontSize: '48px', color: '#52c41a' }} />,
      title: t('homePage.houseSearch'),
      description: t('homePage.houseSearchDesc'),
      action: () => navigate('/houses'),
    },
    {
      icon: <BarChartOutlined style={{ fontSize: '48px', color: '#faad14' }} />,
      title: t('homePage.dataAnalysis'),
      description: t('homePage.dataAnalysisDesc'),
      action: () => navigate('/analysis'),
    },
  ];

  const algorithms = [
    {
      name: 'TOPSIS',
      description: t('homePage.topsisDesc'),
      advantage: t('homePage.topsisAdvantage'),
    },
    {
      name: 'AHP',
      description: t('homePage.ahpDesc'),
      advantage: t('homePage.ahpAdvantage'),
    },
    {
      name: 'ELECTRE',
      description: t('homePage.electreDesc'),
      advantage: t('homePage.electreAdvantage'),
    },
    {
      name: 'Pareto',
      description: t('homePage.paretoDesc'),
      advantage: t('homePage.paretoAdvantage'),
    },
  ];

  return (
    <div>
      {/* 欢迎区域 */}
      <div style={{ textAlign: 'center', marginBottom: '48px' }}>
        <Title level={1} style={{ color: '#1890ff', marginBottom: '16px' }}>
          {t('homePage.welcome')}
        </Title>
        <Paragraph style={{ fontSize: '18px', color: '#666' }}>
          {t('homePage.subtitle')}
        </Paragraph>
        <Space size="large">
          <Button 
            type="primary" 
            size="large" 
            icon={<RocketOutlined />}
            onClick={() => navigate('/recommendations')}
          >
            {t('homePage.startRecommendation')}
          </Button>
          <Button 
            size="large" 
            icon={<SearchOutlined />}
            onClick={() => navigate('/houses')}
          >
            {t('homePage.browseHouses')}
          </Button>
        </Space>
      </div>

      {/* 统计信息 */}
      <Row gutter={[16, 16]} style={{ marginBottom: '48px' }}>
        <Col span={6}>
          <Card>
            <Statistic
              title={t('homePage.totalHouses')}
              value={1128}
              prefix={<HomeOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title={t('homePage.algorithms')}
              value={4}
              prefix={<TrophyOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title={t('homePage.coverage')}
              value={8}
              prefix={<HomeOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title={t('homePage.satisfaction')}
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
        {t('homePage.coreFeatures')}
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
        {t('homePage.recommendationAlgorithms')}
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
        {t('homePage.systemFeatures')}
      </Title>
      <Row gutter={[16, 16]}>
        <Col span={12}>
          <Card>
            <Title level={4}>🎯 {t('homePage.multiCriteria')}</Title>
            <Paragraph>
              {t('homePage.multiCriteriaDesc')}
            </Paragraph>
          </Card>
        </Col>
        <Col span={12}>
          <Card>
            <Title level={4}>📊 {t('homePage.visualization')}</Title>
            <Paragraph>
              {t('homePage.visualizationDesc')}
            </Paragraph>
          </Card>
        </Col>
        <Col span={12}>
          <Card>
            <Title level={4}>🤖 {t('homePage.intelligentRecommendation')}</Title>
            <Paragraph>
              {t('homePage.intelligentRecommendationDesc')}
            </Paragraph>
          </Card>
        </Col>
        <Col span={12}>
          <Card>
            <Title level={4}>🔄 {t('homePage.realTimeUpdate')}</Title>
            <Paragraph>
              {t('homePage.realTimeUpdateDesc')}
            </Paragraph>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default HomePage;
