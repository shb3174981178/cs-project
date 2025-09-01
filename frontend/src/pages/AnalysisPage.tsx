import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Row, 
  Col, 
  Typography, 
  Select, 
  Button, 
  Space,
  Statistic,
  Spin,
  message,
  Table,
  Tag,
  Progress,
  Divider,
  Alert,
  Tooltip,
  Empty
} from 'antd';
import { 
  BarChartOutlined, 
  ReloadOutlined, 
  RiseOutlined,
  HomeOutlined,
  DollarOutlined,
  AreaChartOutlined,
  PieChartOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { cities, getDistrictsByCity } from '../utils/cityDistrictMapping';
import VisualizationCharts from '../components/VisualizationCharts';

const { Title, Paragraph, Text } = Typography;
const { Option } = Select;

interface Statistics {
  total_houses: number;
  district_stats: Array<{ district: string; count: number }>;
  source_stats: Array<{ source: string; count: number }>;
  average_price: number;
  min_price: number;
  max_price: number;
  average_area: number;
  min_area: number;
  max_area: number;
  price_stats: Array<{ range: string; count: number }>;
  area_stats: Array<{ range: string; count: number }>;
}

const AnalysisPage: React.FC = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [statistics, setStatistics] = useState<Statistics | null>(null);
  const [selectedCity, setSelectedCity] = useState('all');
  const [selectedDistrict, setSelectedDistrict] = useState('all');
  const [selectedTimeRange, setSelectedTimeRange] = useState('all');
  const [analysisScope, setAnalysisScope] = useState<'all' | 'favorites'>('all');
  
  // Add filter condition state for real-time display of current filter conditions
  const [currentFilters, setCurrentFilters] = useState({
    city: 'all',
    district: 'all',
    timeRange: 'all',
    scope: 'all' as 'all' | 'favorites'
  });

  // Get current city's district list
  const getCurrentDistricts = () => {
    if (selectedCity === 'all') return [];
    return getDistrictsByCity(selectedCity);
  };

  // Handle city selection change
  const handleCityChange = (city: string) => {
    setSelectedCity(city);
    setSelectedDistrict('all'); // Reset district selection
    // Clear old statistics to avoid displaying outdated data
    setStatistics(null);
    // Immediately update filter condition state
    setCurrentFilters(prev => ({
      ...prev,
      city,
      district: 'all'
    }));
  };

  // Handle district selection change
  const handleDistrictChange = (district: string) => {
    setSelectedDistrict(district);
    // Clear old statistics to avoid displaying outdated data
    setStatistics(null);
    // Immediately update filter condition state
    setCurrentFilters(prev => ({
      ...prev,
      district
    }));
  };

  // Handle time range selection change
  const handleTimeRangeChange = (timeRange: string) => {
    setSelectedTimeRange(timeRange);
    // Clear old statistics to avoid displaying outdated data
    setStatistics(null);
    // Immediately update filter condition state
    setCurrentFilters(prev => ({
      ...prev,
      timeRange
    }));
  };

  // Handle analysis scope change
  const handleAnalysisScopeChange = (scope: 'all' | 'favorites') => {
    setAnalysisScope(scope);
    // Clear old statistics to avoid displaying outdated data
    setStatistics(null);
    // Immediately update filter condition state
    setCurrentFilters(prev => ({
      ...prev,
      scope
    }));
  };

  const timeRanges = [
    { value: 'all', label: t('analysisPage.allTime') },
    { value: '7d', label: t('analysisPage.recent7Days') },
    { value: '30d', label: t('analysisPage.recent30Days') },
    { value: '90d', label: t('analysisPage.recent90Days') },
    { value: '1y', label: t('analysisPage.recent1Year') },
  ];

  const fetchStatistics = async () => {
    setLoading(true);
    try {
      let url = '/api/statistics';
      const params = new URLSearchParams();
      
      // Add analysis scope parameter
      if (analysisScope === 'favorites') {
        url = '/api/favorites/statistics';
      }
      
      // Add filter parameters - if not selected, default to all conditions
      // City filter: if specific city is selected, filter only that city; otherwise include all cities
      if (selectedCity !== 'all') {
        params.append('city', selectedCity);
      }
      
      // District filter: if specific district is selected, filter only that district; otherwise include all districts under the city
      if (selectedDistrict !== 'all') {
        params.append('district', selectedDistrict);
      }
      
      // Time range filter: if specific time range is selected, filter only that range; otherwise include all time
      if (selectedTimeRange !== 'all') {
        params.append('time_range', selectedTimeRange);
      }
      
      const queryString = params.toString();
      const fullUrl = queryString ? `${url}?${queryString}` : url;
      
      console.log('Fetching statistics:', fullUrl);
      console.log('Filter logic:', {
        city: selectedCity === 'all' ? 'All Cities' : selectedCity,
        district: selectedDistrict === 'all' ? 'All Districts' : selectedDistrict,
        timeRange: selectedTimeRange === 'all' ? 'All Time' : selectedTimeRange,
        scope: analysisScope === 'all' ? 'All Houses' : 'Favorite Houses'
      });
      
      const response = await axios.get(fullUrl);
      
      if (response.data.success) {
        const data = response.data.data;
        
        // Data validation and cleanup
        const validatedData = {
          total_houses: data.total_houses || 0,
          district_stats: data.district_stats || [],
          source_stats: data.source_stats || [],
          average_price: data.average_price || 0,
          min_price: data.min_price || 0,
          max_price: data.max_price || 0,
          average_area: data.average_area || 0,
          min_area: data.min_area || 0,
          max_area: data.max_area || 0,
          price_stats: data.price_stats || [],
          area_stats: data.area_stats || []
        };
        
        setStatistics(validatedData);
        message.success(`${analysisScope === 'favorites' ? t('analysisPage.favoriteHouses') : t('analysisPage.allHouses')}${t('analysisPage.statisticsFetchedSuccessfully')}`);
      } else {
        message.error(response.data.error || t('analysisPage.fetchStatisticsFailed'));
        setStatistics(null);
      }
    } catch (error: any) {
      console.error('Failed to fetch statistics:', error);
      
      if (error.response) {
        // Server responded with error status code
        if (error.response.status === 404) {
          message.error(t('analysisPage.statisticsNotFound'));
        } else {
          message.error(`${t('analysisPage.fetchStatisticsFailed')}: ${error.response.status} - ${error.response.data?.error || error.response.statusText}`);
        }
      } else if (error.request) {
        // Request was sent but no response received
        message.error(t('analysisPage.noResponseCheckNetwork'));
      } else {
        // Other errors
        message.error(`${t('analysisPage.fetchStatisticsFailed')}: ${error.message}`);
      }
      
      setStatistics(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatistics();
  }, [analysisScope, selectedCity, selectedDistrict, selectedTimeRange]);

  // Price Distribution Chart
  const renderPriceDistribution = () => {
    if (!statistics?.price_stats) return <Empty description={t('analysisPage.noPriceData')} />;

    const maxCount = Math.max(...statistics.price_stats.map(item => item.count));
    
    return (
      <div style={{ padding: '20px 0' }}>
        {statistics.price_stats.map((item, index) => {
          const percentage = maxCount > 0 ? (item.count / maxCount) * 100 : 0;
          return (
            <div key={index} style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <Text strong>{item.range}</Text>
                <Text type="secondary">{item.count} {t('analysisPage.sets')}</Text>
              </div>
              <Progress 
                percent={percentage} 
                strokeColor="#1890ff"
                showInfo={false}
                size="small"
              />
            </div>
          );
        })}
      </div>
    );
  };

  // Area Distribution Chart
  const renderAreaDistribution = () => {
    if (!statistics?.area_stats) return <Empty description={t('analysisPage.noAreaData')} />;

    const maxCount = Math.max(...statistics.area_stats.map(item => item.count));
    
    return (
      <div style={{ padding: '20px 0' }}>
        {statistics.area_stats.map((item, index) => {
          const percentage = maxCount > 0 ? (item.count / maxCount) * 100 : 0;
          return (
            <div key={index} style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <Text strong>{item.range}</Text>
                <Text type="secondary">{item.count} {t('analysisPage.sets')}</Text>
              </div>
              <Progress 
                percent={percentage} 
                strokeColor="#52c41a"
                showInfo={false}
                size="small"
              />
            </div>
          );
        })}
      </div>
    );
  };

  // District Distribution Table
  const districtColumns = [
    {
      title: t('analysisPage.district'),
      dataIndex: 'district',
      key: 'district',
      render: (district: string) => (
        <Tag color="blue">{district}</Tag>
      ),
    },
    {
      title: t('analysisPage.houseCount'),
      dataIndex: 'count',
      key: 'count',
      sorter: (a: any, b: any) => a.count - b.count,
      render: (count: number) => (
        <Text strong>{count}</Text>
      ),
    },
    {
      title: t('analysisPage.percentage'),
      key: 'percentage',
      render: (record: any) => {
        const percentage = statistics && statistics.total_houses && statistics.total_houses > 0 ? 
          ((record.count / statistics.total_houses) * 100).toFixed(1) : '0.0';
        return (
          <Text type="secondary">{percentage}%</Text>
        );
      },
    },
  ];

  // Data Source Table
  const sourceColumns = [
    {
      title: t('analysisPage.dataSource'),
      dataIndex: 'source',
      key: 'source',
      render: (source: string) => {
        const colorMap: { [key: string]: string } = {
          'beike': 'blue',
          'lianjia': 'green',
          'mock': 'purple'
        };
        const labelMap: { [key: string]: string } = {
          'beike': t('analysisPage.beike'),
          'lianjia': t('analysisPage.lianjia'),
          'mock': t('analysisPage.mock')
        };
        return (
          <Tag color={colorMap[source] || 'default'}>
            {labelMap[source] || source}
          </Tag>
        );
      },
    },
    {
      title: t('analysisPage.houseCount'),
      dataIndex: 'count',
      key: 'count',
      sorter: (a: any, b: any) => a.count - b.count,
      render: (count: number) => (
        <Text strong>{count}</Text>
      ),
    },
    {
      title: t('analysisPage.percentage'),
      key: 'percentage',
      render: (record: any) => {
        const percentage = statistics && statistics.total_houses && statistics.total_houses > 0 ? 
          ((record.count / statistics.total_houses) * 100).toFixed(1) : '0.0';
        return (
          <Text type="secondary">{percentage}%</Text>
        );
      },
    },
  ];

  // Market Insights
  const getMarketInsights = () => {
    if (!statistics) return [];

    const insights = [];

    // Price Insights
    if (statistics.average_price && statistics.average_price > 0) {
      insights.push({
        type: 'price',
        title: t('analysisPage.priceTrendAnalysis'),
        icon: <DollarOutlined style={{ color: '#f50' }} />,
        content: `${t('analysisPage.currentMarketAverageRent')} ¥${(statistics.average_price || 0).toFixed(2)}，${t('analysisPage.priceRangeIs')} ¥${(statistics.min_price || 0).toFixed(0)} - ¥${(statistics.max_price || 0).toFixed(0)}。`,
        trend: (statistics.average_price || 0) > 5000 ? 'up' : 'down'
      });
    }

    // District Insights
    if (statistics.district_stats?.length > 0) {
      const topDistrict = statistics.district_stats[0];
      insights.push({
        type: 'district',
        title: t('analysisPage.hotDistrictAnalysis'),
        icon: <HomeOutlined style={{ color: '#1890ff' }} />,
        content: `${topDistrict.district}${t('analysisPage.isTheMostConcentratedDistrict')} ${topDistrict.count} ${t('analysisPage.setsOfHouses')}。`,
        trend: 'up'
      });
    }

    // Area Insights
    if (statistics.average_area && statistics.average_area > 0) {
      insights.push({
        type: 'area',
        title: t('analysisPage.areaFeatureAnalysis'),
        icon: <AreaChartOutlined style={{ color: '#52c41a' }} />,
        content: `${t('analysisPage.averageHouseArea')} ${(statistics.average_area || 0).toFixed(2)}㎡，${t('analysisPage.areaRangeIs')} ${(statistics.min_area || 0).toFixed(0)} - ${(statistics.max_area || 0).toFixed(0)}㎡。`,
        trend: 'stable'
      });
    }

    return insights;
  };

  return (
    <div style={{ padding: '24px' }}>
      {/* 页面标题 */}
      <div style={{ marginBottom: '24px' }}>
        <Title level={2}>
          <BarChartOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
          {t('analysisPage.title')}
        </Title>
        <Paragraph type="secondary">
          {t('analysisPage.subtitle')}
        </Paragraph>
      </div>

             {/* 控制面板 */}
       <Card style={{ marginBottom: '24px' }}>
         <Row gutter={[16, 16]} align="middle">
           <Col>
             <Text strong>{t('analysisPage.filterConditions')}</Text>
           </Col>
           <Col>
             <Select
               value={analysisScope}
               onChange={handleAnalysisScopeChange}
               style={{ width: 150 }}
               placeholder={t('analysisPage.selectAnalysisScope')}
             >
               <Option value="all">{t('analysisPage.allHouses')}</Option>
               <Option value="favorites">{t('analysisPage.favoriteHouses')}</Option>
             </Select>
           </Col>
           <Col>
             <Select
               value={selectedCity}
               onChange={handleCityChange}
               style={{ width: 150 }}
               placeholder={t('analysisPage.selectCity')}
             >
               <Option value="all">{t('analysisPage.allCities')}</Option>
               {cities.map(city => (
                 <Option key={city.value} value={city.value}>
                   {city.label}
                 </Option>
               ))}
             </Select>
           </Col>
           <Col>
             <Select
               value={selectedDistrict}
               onChange={handleDistrictChange}
               style={{ width: 150 }}
               placeholder={t('analysisPage.selectDistrict')}
             >
               <Option value="all">{t('analysisPage.allDistricts')}</Option>
               {getCurrentDistricts().map(district => (
                 <Option key={district} value={district}>
                   {district}
                 </Option>
               ))}
             </Select>
           </Col>
           <Col>
             <Select
               value={selectedTimeRange}
               onChange={handleTimeRangeChange}
               style={{ width: 150 }}
               placeholder={t('analysisPage.selectTimeRange')}
             >
               {timeRanges.map(range => (
                 <Option key={range.value} value={range.value}>
                   {range.label}
                 </Option>
               ))}
             </Select>
           </Col>
           <Col>
             <Button 
               type="primary"
               icon={<ReloadOutlined />}
               onClick={fetchStatistics}
               loading={loading}
             >
               {t('analysisPage.refreshData')}
             </Button>
           </Col>
         </Row>
        
        {/* Current Filter Conditions Display */}
        <Row style={{ marginTop: '16px' }}>
          <Col span={24}>
            <Alert
              message={
                <div>
                  <Text strong>{t('analysisPage.currentFilterConditions')}</Text>
                  <div style={{ fontSize: '11px', color: '#1890ff', marginTop: 4, fontStyle: 'italic' }}>
                    💡 {t('analysisPage.filterTip')}
                  </div>
                  <br />
                  <Text type="secondary">
                    {t('analysisPage.analysisScope')}：{currentFilters.scope === 'all' ? t('analysisPage.allHouses') : t('analysisPage.favoriteHouses')}
                    {currentFilters.city !== 'all' ? ` | ${t('common.city')}：${currentFilters.city}` : ` | ${t('common.city')}：${t('analysisPage.allCities')}`}
                    {currentFilters.district !== 'all' ? ` | ${t('common.district')}：${currentFilters.district}` : ` | ${t('common.district')}：${currentFilters.city !== 'all' ? `${currentFilters.city}${t('analysisPage.allDistricts')}` : t('analysisPage.allDistricts')}`}
                    {currentFilters.timeRange !== 'all' ? ` | ${t('analysisPage.time')}：${timeRanges.find(r => r.value === currentFilters.timeRange)?.label}` : ` | ${t('analysisPage.time')}：${t('analysisPage.allTime')}`}
                  </Text>
                </div>
              }
              type="info"
              showIcon
              style={{ fontSize: '12px' }}
            />
          </Col>
        </Row>
      </Card>

      {/* 主要统计信息 */}
      {statistics && (
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title={t('analysisPage.totalHouses')}
                value={statistics.total_houses || 0}
                prefix={<HomeOutlined />}
                suffix={t('analysisPage.sets')}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title={t('analysisPage.averagePrice')}
                value={(statistics?.average_price || 0).toFixed(2)}
                prefix={<DollarOutlined />}
                suffix={t('analysisPage.yuanPerMonth')}
                valueStyle={{ color: '#f50' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title={t('analysisPage.averageArea')}
                value={(statistics?.average_area || 0).toFixed(2)}
                suffix="㎡"
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title={t('analysisPage.coverageArea')}
                value={statistics.district_stats?.length || 0}
                suffix={t('analysisPage.units')}
                valueStyle={{ color: '#722ed1' }}
              />
            </Card>
          </Col>
        </Row>
      )}

      {/* Data Empty Tips */}
      {!loading && !statistics && (
        <Card style={{ marginBottom: 24 }}>
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              <div>
                <div style={{ marginBottom: 8 }}>
                  {analysisScope === 'favorites' ? t('analysisPage.noFavoriteData') : t('analysisPage.noHouseData')}
                </div>
                <div style={{ fontSize: '12px', color: '#666' }}>
                  {t('analysisPage.checkFilterOrRefresh')}
                </div>
              </div>
            }
          >
            <Button type="primary" onClick={fetchStatistics}>
              <ReloadOutlined />
              {t('analysisPage.refreshData')}
            </Button>
          </Empty>
        </Card>
      )}

      {/* Main Analysis Area */}
      <Spin spinning={loading}>
        {/* Filter Result Tips */}
        {statistics && (
          <Row style={{ marginBottom: '16px' }}>
            <Col span={24}>
              <Alert
                message={
                  <div>
                    <Text strong>📊 {t('analysisPage.filterResultStatistics')}</Text>
                    <br />
                    <Text type="secondary">
                      {t('analysisPage.basedOnCurrentFilter')} <Text strong style={{ color: '#1890ff' }}>{statistics.total_houses}</Text> {t('analysisPage.setsOfHouses')}
                      {currentFilters.city !== 'all' && (
                        <Tag color="blue">{currentFilters.city}</Tag>
                      )}
                      {currentFilters.district !== 'all' && (
                        <Tag color="green">{currentFilters.district}</Tag>
                      )}
                      {currentFilters.timeRange !== 'all' && `（${timeRanges.find(r => r.value === currentFilters.timeRange)?.label}）`}
                    </Text>
                  </div>
                }
                type="success"
                showIcon
                style={{ marginBottom: '16px' }}
              />
            </Col>
          </Row>
        )}
        
        <Row gutter={[16, 16]}>
          {/* 价格分析 */}
          <Col xs={24} lg={12}>
            <Card 
              title={
                <Space>
                  <DollarOutlined style={{ color: '#f50' }} />
                  {t('analysisPage.priceDistributionAnalysis')}
                  {currentFilters.city !== 'all' && (
                    <Tag color="blue">{currentFilters.city}</Tag>
                  )}
                  {currentFilters.district !== 'all' && (
                    <Tag color="green">{currentFilters.district}</Tag>
                  )}
                </Space>
              }
              extra={
                <Tooltip title={t('analysisPage.priceDistributionTooltip')}>
                  <InfoCircleOutlined />
                </Tooltip>
              }
            >
              {renderPriceDistribution()}
            </Card>
          </Col>

          {/* 面积分析 */}
          <Col xs={24} lg={12}>
            <Card 
              title={
                <Space>
                  <AreaChartOutlined style={{ color: '#52c41a' }} />
                  {t('analysisPage.areaDistributionAnalysis')}
                  {currentFilters.city !== 'all' && (
                    <Tag color="blue">{currentFilters.city}</Tag>
                  )}
                  {currentFilters.district !== 'all' && (
                    <Tag color="green">{currentFilters.district}</Tag>
                  )}
                </Space>
              }
              extra={
                <Tooltip title={t('analysisPage.areaDistributionTooltip')}>
                  <InfoCircleOutlined />
                </Tooltip>
              }
            >
              {renderAreaDistribution()}
            </Card>
          </Col>

          {/* District Distribution */}
          <Col xs={24} lg={12}>
            <Card 
              title={
                <Space>
                  <HomeOutlined style={{ color: '#1890ff' }} />
                  {t('analysisPage.districtDistributionAnalysis')}
                  {currentFilters.city !== 'all' && (
                    <Tag color="blue">{currentFilters.city}</Tag>
                  )}
                </Space>
              }
            >
              <Table
                columns={districtColumns}
                dataSource={statistics?.district_stats || []}
                pagination={false}
                size="small"
                rowKey="district"
              />
            </Card>
          </Col>

          {/* Data Source */}
          <Col xs={24} lg={12}>
            <Card 
              title={
                <Space>
                  <PieChartOutlined style={{ color: '#722ed1' }} />
                  {t('analysisPage.dataSourceAnalysis')}
                  {currentFilters.city !== 'all' && (
                    <Tag color="blue">{currentFilters.city}</Tag>
                  )}
                  {currentFilters.district !== 'all' && (
                    <Tag color="green">{currentFilters.district}</Tag>
                  )}
                </Space>
              }
            >
              <Table
                columns={sourceColumns}
                dataSource={statistics?.source_stats || []}
                pagination={false}
                size="small"
                rowKey="source"
              />
            </Card>
          </Col>
        </Row>

        {/* Market Insights */}
        <Card 
          title={
                            <Space>
                  <RiseOutlined style={{ color: '#1890ff' }} />
                  {t('analysisPage.marketInsights')}
                </Space>
          }
          style={{ marginTop: '24px' }}
        >
          <Row gutter={[16, 16]}>
            {getMarketInsights().map((insight, index) => (
              <Col xs={24} md={8} key={index}>
                <Card size="small">
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <Space>
                      {insight.icon}
                      <Text strong>{insight.title}</Text>
                    </Space>
                    <Paragraph type="secondary" style={{ margin: 0 }}>
                      {insight.content}
                    </Paragraph>
                  </Space>
                </Card>
              </Col>
            ))}
          </Row>
        </Card>

        {/* Data Description */}
        <Alert
          message={t('analysisPage.dataDescription')}
          description={t('analysisPage.dataDescriptionContent')}
          type="info"
          showIcon
          style={{ marginTop: '24px' }}
        />

        {/* Data Visualization Charts */}
        {statistics && (
          <Card 
            title={
              <Space>
                <BarChartOutlined style={{ color: '#1890ff' }} />
                {t('analysisPage.dataVisualization')}
              </Space>
            }
            style={{ marginTop: '24px' }}
          >
            <VisualizationCharts
              houses={[]} // 这里需要从API获取房源数据
              selectedHouses={[]}
              loading={loading}
              chartType="all"
            />
          </Card>
        )}
      </Spin>
    </div>
  );
};

export default AnalysisPage;
