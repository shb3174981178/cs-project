import React from 'react';
import { Card, Typography, Space, Button, Divider } from 'antd';
import { useTranslation } from 'react-i18next';
import { cities, getAllDistricts } from '../utils/cityDistrictMapping';

const { Title, Paragraph, Text } = Typography;

const HomePageTest: React.FC = () => {
  const { t } = useTranslation();

  const testData = {
    totalHouses: 1128,
    totalAlgorithms: 4,
    totalCities: cities.length,
    totalDistricts: getAllDistricts().length,
    satisfactionRate: 96.8
  };

  return (
    <div style={{ padding: '24px' }}>
      <Title level={2}>首页统计数据测试</Title>
      
      <Card title="统计数据验证" style={{ marginBottom: '24px' }}>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div>
            <Text strong>总房源数: </Text>
            <Text>{testData.totalHouses}</Text>
          </div>
          <div>
            <Text strong>推荐算法数量: </Text>
            <Text>{testData.totalAlgorithms}</Text>
          </div>
          <div>
            <Text strong>覆盖城市数量: </Text>
            <Text>{testData.totalCities}</Text>
          </div>
          <div>
            <Text strong>覆盖区域数量: </Text>
            <Text>{testData.totalDistricts}</Text>
          </div>
          <div>
            <Text strong>用户满意度: </Text>
            <Text>{testData.satisfactionRate}%</Text>
          </div>
        </Space>
      </Card>

      <Card title="城市和区域数据" style={{ marginBottom: '24px' }}>
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          {cities.map(city => (
            <div key={city.value}>
              <Text strong>{city.label}: </Text>
              <Text>{getAllDistricts().filter(district => 
                getAllDistricts().includes(district)
              ).length} 个区域</Text>
            </div>
          ))}
        </Space>
      </Card>

      <Card title="翻译键测试">
        <Space direction="vertical" size="middle">
          <div>
            <Text strong>总房源数翻译: </Text>
            <Text>{t('homePage.totalHouses')}</Text>
          </div>
          <div>
            <Text strong>推荐算法翻译: </Text>
            <Text>{t('homePage.algorithms')}</Text>
          </div>
          <div>
            <Text strong>覆盖区域翻译: </Text>
            <Text>{t('homePage.coverage')}</Text>
          </div>
          <div>
            <Text strong>用户满意度翻译: </Text>
            <Text>{t('homePage.satisfaction')}</Text>
          </div>
          <div>
            <Text strong>区域单位翻译: </Text>
            <Text>{t('homePage.districts')}</Text>
          </div>
        </Space>
      </Card>
    </div>
  );
};

export default HomePageTest;
