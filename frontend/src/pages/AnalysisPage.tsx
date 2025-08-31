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
  
  // 添加筛选条件状态，用于实时显示当前筛选条件
  const [currentFilters, setCurrentFilters] = useState({
    city: 'all',
    district: 'all',
    timeRange: 'all',
    scope: 'all' as 'all' | 'favorites'
  });

  // 获取当前城市对应的城区列表
  const getCurrentDistricts = () => {
    if (selectedCity === 'all') return [];
    return getDistrictsByCity(selectedCity);
  };

  // 处理城市选择变化
  const handleCityChange = (city: string) => {
    setSelectedCity(city);
    setSelectedDistrict('all'); // 重置城区选择
    // 清空旧的统计数据，避免显示过时数据
    setStatistics(null);
    // 立即更新筛选条件状态
    setCurrentFilters(prev => ({
      ...prev,
      city,
      district: 'all'
    }));
  };

  // 处理区域选择变化
  const handleDistrictChange = (district: string) => {
    setSelectedDistrict(district);
    // 清空旧的统计数据，避免显示过时数据
    setStatistics(null);
    // 立即更新筛选条件状态
    setCurrentFilters(prev => ({
      ...prev,
      district
    }));
  };

  // 处理时间范围选择变化
  const handleTimeRangeChange = (timeRange: string) => {
    setSelectedTimeRange(timeRange);
    // 清空旧的统计数据，避免显示过时数据
    setStatistics(null);
    // 立即更新筛选条件状态
    setCurrentFilters(prev => ({
      ...prev,
      timeRange
    }));
  };

  // 处理分析范围变化
  const handleAnalysisScopeChange = (scope: 'all' | 'favorites') => {
    setAnalysisScope(scope);
    // 清空旧的统计数据，避免显示过时数据
    setStatistics(null);
    // 立即更新筛选条件状态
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
      
      // 添加分析范围参数
      if (analysisScope === 'favorites') {
        url = '/api/favorites/statistics';
      }
      
      // 添加筛选参数 - 如果没有选择则默认选择所有条件
      // 城市筛选：如果选择了特定城市，则只筛选该城市；否则包含所有城市
      if (selectedCity !== 'all') {
        params.append('city', selectedCity);
      }
      
      // 区域筛选：如果选择了特定区域，则只筛选该区域；否则包含该城市下的所有区域
      if (selectedDistrict !== 'all') {
        params.append('district', selectedDistrict);
      }
      
      // 时间范围筛选：如果选择了特定时间范围，则只筛选该范围；否则包含所有时间
      if (selectedTimeRange !== 'all') {
        params.append('time_range', selectedTimeRange);
      }
      
      const queryString = params.toString();
      const fullUrl = queryString ? `${url}?${queryString}` : url;
      
      console.log('获取统计数据:', fullUrl);
      console.log('筛选逻辑:', {
        city: selectedCity === 'all' ? '所有城市' : selectedCity,
        district: selectedDistrict === 'all' ? '所有区域' : selectedDistrict,
        timeRange: selectedTimeRange === 'all' ? '所有时间' : selectedTimeRange,
        scope: analysisScope === 'all' ? '全部房源' : '收藏房源'
      });
      
      const response = await axios.get(fullUrl);
      
      if (response.data.success) {
        const data = response.data.data;
        
        // 数据验证和清理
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
        message.success(`${analysisScope === 'favorites' ? '收藏房源' : '全部房源'}统计数据获取成功`);
      } else {
        message.error(response.data.error || '获取统计数据失败');
        setStatistics(null);
      }
    } catch (error: any) {
      console.error('获取统计数据失败:', error);
      
      if (error.response) {
        // 服务器响应了错误状态码
        if (error.response.status === 404) {
          message.error('统计数据不存在，请检查筛选条件');
        } else {
          message.error(`获取统计数据失败: ${error.response.status} - ${error.response.data?.error || error.response.statusText}`);
        }
      } else if (error.request) {
        // 请求已发出但没有收到响应
        message.error('获取统计数据无响应，请检查网络连接');
      } else {
        // 其他错误
        message.error(`获取统计数据失败: ${error.message}`);
      }
      
      setStatistics(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatistics();
  }, [analysisScope, selectedCity, selectedDistrict, selectedTimeRange]);

  // 价格分布图表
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

  // 面积分布图表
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

  // 区域分布表格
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

  // 数据来源表格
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

  // 市场洞察
  const getMarketInsights = () => {
    if (!statistics) return [];

    const insights = [];

    // 价格洞察
    if (statistics.average_price && statistics.average_price > 0) {
      insights.push({
        type: 'price',
        title: t('analysisPage.priceTrendAnalysis'),
        icon: <DollarOutlined style={{ color: '#f50' }} />,
        content: `${t('analysisPage.currentMarketAverageRent')} ¥${(statistics.average_price || 0).toFixed(2)}，${t('analysisPage.priceRangeIs')} ¥${(statistics.min_price || 0).toFixed(0)} - ¥${(statistics.max_price || 0).toFixed(0)}。`,
        trend: (statistics.average_price || 0) > 5000 ? 'up' : 'down'
      });
    }

    // 区域洞察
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

    // 面积洞察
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
        
        {/* 当前筛选条件显示 */}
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
                title="总房源数"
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
                title="平均价格"
                value={(statistics?.average_price || 0).toFixed(2)}
                prefix={<DollarOutlined />}
                suffix="元/月"
                valueStyle={{ color: '#f50' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="平均面积"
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

      {/* 数据为空时的提示 */}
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

      {/* 主要分析区域 */}
      <Spin spinning={loading}>
        {/* 筛选结果提示 */}
        {statistics && (
          <Row style={{ marginBottom: '16px' }}>
            <Col span={24}>
              <Alert
                message={
                  <div>
                    <Text strong>📊 筛选结果统计</Text>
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
                  价格分布分析
                  {currentFilters.city !== 'all' && (
                    <Tag color="blue">{currentFilters.city}</Tag>
                  )}
                  {currentFilters.district !== 'all' && (
                    <Tag color="green">{currentFilters.district}</Tag>
                  )}
                </Space>
              }
              extra={
                <Tooltip title="显示不同价格区间的房源数量分布">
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
                  面积分布分析
                  {currentFilters.city !== 'all' && (
                    <Tag color="blue">{currentFilters.city}</Tag>
                  )}
                  {currentFilters.district !== 'all' && (
                    <Tag color="green">{currentFilters.district}</Tag>
                  )}
                </Space>
              }
              extra={
                <Tooltip title="显示不同面积区间的房源数量分布">
                  <InfoCircleOutlined />
                </Tooltip>
              }
            >
              {renderAreaDistribution()}
            </Card>
          </Col>

          {/* 区域分布 */}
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

          {/* 数据来源 */}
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

        {/* 市场洞察 */}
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

        {/* 数据说明 */}
        <Alert
          message="数据说明"
          description="本页面展示的统计数据基于当前系统中的房源数据，数据来源于多个渠道，包括贝壳找房、链家等平台以及模拟数据。统计数据会定期更新，以反映最新的市场情况。"
          type="info"
          showIcon
          style={{ marginTop: '24px' }}
        />
      </Spin>
    </div>
  );
};

export default AnalysisPage;
