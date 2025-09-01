import React, { useState, useEffect } from 'react';
import { Card, Typography, Space, Spin, message, Row, Col, Statistic, Button } from 'antd';
import { EnvironmentOutlined, HomeOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import EnhancedCityMap from '../components/EnhancedCityMap';
import { addLocationsToHouses, HouseLocation, filterHousesByCity } from '../services/locationService';

const { Title, Paragraph } = Typography;

const GuangzhouMapPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [houses, setHouses] = useState<HouseLocation[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedHouseId, setSelectedHouseId] = useState<string | undefined>(undefined);

  const fetchGuangzhouHouses = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/houses?city=广州&per_page=1000');
      
      if (response.data.success) {
        const housesData = response.data.data.houses || [];
        // 为房源添加位置信息
        const locations = await addLocationsToHouses(housesData);
        // 不需要再次过滤，因为API已经返回了广州的房源
        setHouses(locations);
      } else {
        message.error(response.data.error || 'Failed to get Guangzhou houses');
      }
    } catch (error) {
      console.error('获取广州房源失败:', error);
      message.error('Failed to get Guangzhou houses, please try again later');
    } finally {
      setLoading(false);
    }
  };

  // 处理房源选择
  const handleHouseSelect = (houseId: string) => {
    setSelectedHouseId(houseId);
  };

  // 处理查看详情（跳转到房源列表）
  const handleViewDetails = (houseId: string) => {
    // 跳转到房源列表页面并定位到该房源
    navigate(`/houses?houseId=${houseId}`);
  };

  useEffect(() => {
    fetchGuangzhouHouses();
  }, []);

  // 处理URL参数，自动选中指定的房源
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const houseId = searchParams.get('houseId');
    if (houseId) {
      setSelectedHouseId(houseId);
      // 延迟一下确保地图和房源数据都已加载
      setTimeout(() => {
        setSelectedHouseId(houseId);
      }, 1000);
    }
  }, [location.search, houses.length]);

  const guangzhouStats = {
    total: houses.length,
    districts: [...new Set(houses.map(h => h.district))].length,
    avgPrice: houses.length > 0 ? Math.round(houses.reduce((sum, h) => sum + h.price, 0) / houses.length) : 0
  };

  return (
    <div>
      {/* 返回按钮 */}
      <div style={{ marginBottom: 16 }}>
        <Button 
          type="default" 
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate('/maps')}
          style={{ marginBottom: 16 }}
        >
          {t('mapPage.backToCitySelection')}
        </Button>
      </div>

      <Title level={2}>
        <EnvironmentOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
        {t('mapPage.cityAreaMap', { city: t('mapPage.guangzhou') })}
      </Title>
      <Paragraph>
        {t('mapPage.cityAreaMapDesc', { city: t('mapPage.guangzhou') })}
      </Paragraph>

      {/* 统计信息 */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={8}>
          <Card>
            <Statistic
              title={t('mapPage.totalHouses')}
              value={guangzhouStats.total}
              prefix={<HomeOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title={t('mapPage.coverageAreas')}
              value={guangzhouStats.districts}
              prefix={<EnvironmentOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title={t('mapPage.averageRent')}
              value={guangzhouStats.avgPrice}
              prefix="¥"
              suffix={t('mapPage.yuanPerMonth')}
              valueStyle={{ color: '#cf1322' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 地图 */}
      <Card>
        <Spin spinning={loading}>
          <EnhancedCityMap
            city="guangzhou"
            houseLocations={houses}
            selectedHouseId={selectedHouseId}
            onHouseSelect={handleHouseSelect}
            onViewDetails={handleViewDetails}
            height={700}
            showBoundaries={true}
            enableNavigation={true}
          />
        </Spin>
      </Card>
    </div>
  );
};

export default GuangzhouMapPage;
