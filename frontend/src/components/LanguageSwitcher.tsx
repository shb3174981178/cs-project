import React from 'react';
import { Button, Dropdown, Menu } from 'antd';
import { GlobalOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';

const LanguageSwitcher: React.FC = () => {
  const { i18n, t } = useTranslation();

  const handleLanguageChange = (language: string) => {
    i18n.changeLanguage(language);
  };

  const menu = (
    <Menu
      onClick={({ key }) => handleLanguageChange(key)}
      selectedKeys={[i18n.language]}
    >
      <Menu.Item key="zh-CN">
        🇨🇳 {t('language.chinese')}
      </Menu.Item>
      <Menu.Item key="en-US">
        🇺🇸 {t('language.english')}
      </Menu.Item>
    </Menu>
  );

  return (
    <Dropdown overlay={menu} placement="bottomRight">
      <Button 
        type="text" 
        icon={<GlobalOutlined />}
        style={{ 
          color: '#1890ff',
          fontSize: '16px',
          height: '40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        {i18n.language === 'zh-CN' ? '🇨🇳' : '🇺🇸'}
      </Button>
    </Dropdown>
  );
};

export default LanguageSwitcher;
