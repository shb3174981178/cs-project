import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import enUS from 'antd/locale/en_US';
import { useTranslation } from 'react-i18next';

// 页面组件
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import RecommendationPage from './pages/RecommendationPage';
import HouseListPage from './pages/HouseListPage';
import AnalysisPage from './pages/AnalysisPage';
import AboutPage from './pages/AboutPage';
import DataManagementPage from './pages/DataManagementPage';
import LanguageTestPage from './pages/LanguageTestPage';
import TestRecommendationPage from './pages/TestRecommendationPage';
import VisualizationPage from './pages/VisualizationPage';
import VisualizationTestPage from './pages/VisualizationTestPage';
import MapNavigationTestPage from './pages/MapNavigationTestPage';
import MapNavigationPage from './pages/MapNavigationPage';
import BeijingMapPage from './pages/BeijingMapPage';
import ShanghaiMapPage from './pages/ShanghaiMapPage';
import GuangzhouMapPage from './pages/GuangzhouMapPage';
import ShenzhenMapPage from './pages/ShenzhenMapPage';
import HouseEntityPage from './pages/HouseEntityPage';
import HouseEntityTestPage from './pages/HouseEntityTestPage';
import HomePageTest from './pages/HomePageTest';

// 样式
import './App.css';

// 导入国际化配置
import './i18n';

const AppContent: React.FC = () => {
  const { i18n } = useTranslation();
  
  // 根据当前语言设置Ant Design的locale
  const antdLocale = i18n.language === 'zh-CN' ? zhCN : enUS;

  return (
    <ConfigProvider locale={antdLocale}>
      <Router>
        <div className="App">
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/recommendations" element={<RecommendationPage />} />
              <Route path="/houses" element={<HouseListPage />} />
              <Route path="/house/:id" element={<HouseEntityPage />} />
              <Route path="/analysis" element={<AnalysisPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/data" element={<DataManagementPage />} />
              <Route path="/language-test" element={<LanguageTestPage />} />
              <Route path="/test-recommendation" element={<TestRecommendationPage />} />
              <Route path="/visualization" element={<VisualizationPage />} />
              <Route path="/visualization-test" element={<VisualizationTestPage />} />
              <Route path="/map-navigation-test" element={<MapNavigationTestPage />} />
              <Route path="/maps" element={<MapNavigationPage />} />
              <Route path="/maps/beijing" element={<BeijingMapPage />} />
              <Route path="/maps/shanghai" element={<ShanghaiMapPage />} />
              <Route path="/maps/guangzhou" element={<GuangzhouMapPage />} />
              <Route path="/maps/shenzhen" element={<ShenzhenMapPage />} />
              <Route path="/house-entity-test" element={<HouseEntityTestPage />} />
              <Route path="/home-test" element={<HomePageTest />} />
            </Routes>
          </Layout>
        </div>
      </Router>
    </ConfigProvider>
  );
};

const App: React.FC = () => {
  return <AppContent />;
};

export default App;
