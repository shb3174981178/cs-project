import React from 'react';
import { Card, Typography, Row, Col, Button, Space, Statistic } from 'antd';
import { EnvironmentOutlined, HomeOutlined, ArrowRightOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

const { Title, Paragraph } = Typography;

const MapNavigationPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const cities = [
    {
      key: 'beijing',
      name: t('mapPage.beijing'),
      description: t('mapPage.beijingDesc'),
      color: '#1890ff',
      icon: '🏛️',
      path: '/maps/beijing'
    },
    {
      key: 'shanghai',
      name: t('mapPage.shanghai'),
      description: t('mapPage.shanghaiDesc'),
      color: '#52c41a',
      icon: '🏙️',
      path: '/maps/shanghai'
    },
    {
      key: 'guangzhou',
      name: t('mapPage.guangzhou'),
      description: t('mapPage.guangzhouDesc'),
      color: '#fa8c16',
      icon: '🌆',
      path: '/maps/guangzhou'
    },
    {
      key: 'shenzhen',
      name: t('mapPage.shenzhen'),
      description: t('mapPage.shenzhenDesc'),
      color: '#722ed1',
      icon: '🏢',
      path: '/maps/shenzhen'
    }
  ];

  const handleCityClick = (path: string) => {
    navigate(path);
  };

  return (
    <div>
      <Title level={2}>
        <EnvironmentOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
        {t('mapPage.title')}
      </Title>
      <Paragraph>
        {t('mapPage.subtitle')}
      </Paragraph>

      {/* 城市选择卡片 */}
      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        {cities.map(city => (
          <Col xs={24} sm={12} lg={6} key={city.key}>
            <Card
              hoverable
              style={{ 
                textAlign: 'center',
                border: `2px solid ${city.color}`,
                borderRadius: 12
              }}
              onClick={() => handleCityClick(city.path)}
            >
              <div style={{ fontSize: '48px', marginBottom: 16 }}>
                {city.icon}
              </div>
              <Title level={3} style={{ color: city.color, marginBottom: 8 }}>
                {city.name}
              </Title>
              <Paragraph style={{ color: '#666', marginBottom: 16 }}>
                {city.description}
              </Paragraph>
              <Button 
                type="primary" 
                size="large"
                style={{ backgroundColor: city.color, borderColor: city.color }}
                icon={<ArrowRightOutlined />}
              >
                {t('mapPage.viewMap')}
              </Button>
            </Card>
          </Col>
        ))}
      </Row>

      {/* 功能说明 */}
      <Card style={{ marginTop: 32 }}>
        <Title level={4}>{t('mapPage.mapFeatures')}</Title>
        <Row gutter={[16, 16]}>
          <Col span={12}>
            <Space direction="vertical">
              <div>
                <strong>{t('mapPage.areaDisplay')}</strong>{t('mapPage.areaDisplayDesc')}
              </div>
              <div>
                <strong>{t('mapPage.houseMarkers')}</strong>{t('mapPage.houseMarkersDesc')}
              </div>
            </Space>
          </Col>
          <Col span={12}>
            <Space direction="vertical">
              <div>
                <strong>{t('mapPage.interactiveFeatures')}</strong>{t('mapPage.interactiveFeaturesDesc')}
              </div>
              <div>
                <strong>{t('mapPage.statisticsInfo')}</strong>{t('mapPage.statisticsInfoDesc')}
              </div>
            </Space>
          </Col>
        </Row>
      </Card>
    </div>
  );
};

export default MapNavigationPage;
