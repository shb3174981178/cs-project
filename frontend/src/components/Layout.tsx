import React, { useState } from 'react';
import { Layout as AntLayout, Menu, Button, theme } from 'antd';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  HomeOutlined,
  HeartOutlined,
  SearchOutlined,
  BarChartOutlined,
  InfoCircleOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  DatabaseOutlined,
  EnvironmentOutlined,
  PieChartOutlined,
} from '@ant-design/icons';
import LanguageSwitcher from './LanguageSwitcher';

const { Header, Sider, Content } = AntLayout;

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  const menuItems = [
    {
      key: '/',
      icon: <HomeOutlined />,
      label: t('navigation.home'),
    },
    {
      key: '/recommendations',
      icon: <HeartOutlined />,
      label: t('navigation.recommendations'),
    },
    {
      key: '/houses',
      icon: <SearchOutlined />,
      label: t('navigation.houses'),
    },
    {
      key: '/maps',
      icon: <EnvironmentOutlined />,
      label: t('navigation.maps'),
    },
    {
      key: '/visualization',
      icon: <PieChartOutlined />,
      label: t('navigation.visualization'),
    },
    {
      key: '/analysis',
      icon: <BarChartOutlined />,
      label: t('navigation.analysis'),
    },
    {
      key: '/data',
      icon: <DatabaseOutlined />,
      label: t('navigation.data'),
    },
    {
      key: '/about',
      icon: <InfoCircleOutlined />,
      label: t('navigation.about'),
    },
  ];

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key);
  };

  const getSelectedKey = () => {
    return [location.pathname];
  };

  return (
    <AntLayout style={{ minHeight: '100vh' }}>
      <Sider trigger={null} collapsible collapsed={collapsed}>
        <div className="demo-logo-vertical" />
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={getSelectedKey()}
          items={menuItems}
          onClick={handleMenuClick}
        />
      </Sider>
      <AntLayout>
        <Header style={{ padding: 0, background: colorBgContainer, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              style={{
                fontSize: '16px',
                width: 64,
                height: 64,
              }}
            />
            <div style={{ 
              display: 'inline-block', 
              marginLeft: '20px',
              fontSize: '18px',
              fontWeight: 'bold',
              color: '#1890ff'
            }}>
              {t('navigation.systemTitle')}
            </div>
          </div>
          <div style={{ marginRight: '24px' }}>
            <LanguageSwitcher />
          </div>
        </Header>
        <Content
          style={{
            margin: '24px 16px',
            padding: 24,
            minHeight: 280,
            background: colorBgContainer,
            borderRadius: borderRadiusLG,
          }}
        >
          {children}
        </Content>
      </AntLayout>
    </AntLayout>
  );
};

export default Layout;
