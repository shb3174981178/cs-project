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
              <Route path="/analysis" element={<AnalysisPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/data" element={<DataManagementPage />} />
              <Route path="/language-test" element={<LanguageTestPage />} />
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
