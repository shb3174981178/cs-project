import React from 'react';
import { Card, Typography, Space, Button, Divider } from 'antd';
import { useTranslation } from 'react-i18next';
import { GlobalOutlined } from '@ant-design/icons';

const { Title, Paragraph, Text } = Typography;

const LanguageTestPage: React.FC = () => {
  const { t, i18n } = useTranslation();

  const handleLanguageChange = (language: string) => {
    i18n.changeLanguage(language);
  };

  return (
    <div style={{ padding: '24px' }}>
      <Card>
        <Title level={2}>
          <GlobalOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
          Language Test Page
        </Title>
        
        <Paragraph>
          This page is used to test the internationalization functionality.
        </Paragraph>

        <Divider />

        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div>
            <Title level={4}>Current Language: {i18n.language}</Title>
            <Space>
              <Button 
                type={i18n.language === 'zh-CN' ? 'primary' : 'default'}
                onClick={() => handleLanguageChange('zh-CN')}
              >
                🇨🇳 中文
              </Button>
              <Button 
                type={i18n.language === 'en-US' ? 'primary' : 'default'}
                onClick={() => handleLanguageChange('en-US')}
              >
                🇺🇸 English
              </Button>
            </Space>
          </div>

          <div>
            <Title level={4}>Navigation Translations:</Title>
            <Space direction="vertical">
              <Text>Home: {t('navigation.home')}</Text>
              <Text>Recommendations: {t('navigation.recommendations')}</Text>
              <Text>Houses: {t('navigation.houses')}</Text>
              <Text>Analysis: {t('navigation.analysis')}</Text>
              <Text>Data Management: {t('navigation.data')}</Text>
              <Text>About: {t('navigation.about')}</Text>
              <Text>System Title: {t('navigation.systemTitle')}</Text>
            </Space>
          </div>

          <div>
            <Title level={4}>Home Page Translations:</Title>
            <Space direction="vertical">
              <Text>Welcome: {t('homePage.welcome')}</Text>
              <Text>Subtitle: {t('homePage.subtitle')}</Text>
              <Text>Start Recommendation: {t('homePage.startRecommendation')}</Text>
              <Text>Browse Houses: {t('homePage.browseHouses')}</Text>
              <Text>Total Houses: {t('homePage.totalHouses')}</Text>
              <Text>Algorithms: {t('homePage.algorithms')}</Text>
              <Text>Coverage: {t('homePage.coverage')}</Text>
              <Text>Satisfaction: {t('homePage.satisfaction')}</Text>
            </Space>
          </div>

          <div>
            <Title level={4}>Common Translations:</Title>
            <Space direction="vertical">
              <Text>Loading: {t('common.loading')}</Text>
              <Text>Error: {t('common.error')}</Text>
              <Text>Success: {t('common.success')}</Text>
              <Text>Confirm: {t('common.confirm')}</Text>
              <Text>Cancel: {t('common.cancel')}</Text>
              <Text>Save: {t('common.save')}</Text>
              <Text>Delete: {t('common.delete')}</Text>
              <Text>Edit: {t('common.edit')}</Text>
              <Text>Search: {t('common.search')}</Text>
              <Text>Filter: {t('common.filter')}</Text>
            </Space>
          </div>

          <div>
            <Title level={4}>Page Translations:</Title>
            <Space direction="vertical">
              <Text>Analysis Page Title: {t('analysisPage.title')}</Text>
              <Text>House List Page Title: {t('houseListPage.title')}</Text>
              <Text>Data Management Page Title: {t('dataManagementPage.title')}</Text>
              <Text>About Page Title: {t('aboutPage.title')}</Text>
            </Space>
          </div>
        </Space>
      </Card>
    </div>
  );
};

export default LanguageTestPage;
