import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Row, 
  Col, 
  Typography, 
  Select, 
  Button, 
  Space,
  Spin,
  message,
  Tabs,
  Alert,
  Slider,
  InputNumber,
  Checkbox,
  Tag,
  Tooltip,
  Divider
} from 'antd';
import { 
  BarChartOutlined, 
  ReloadOutlined, 
  DownloadOutlined,
  EyeOutlined,
  FilterOutlined,
  SettingOutlined,
  InfoCircleOutlined,
  ExportOutlined
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import VisualizationCharts from '../components/VisualizationCharts';

const { Title, Paragraph, Text } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;

interface House {
  id: number;
  title: string;
  price: number;
  area: number;
  district: string;
  rooms: number;
  floor?: number;
  house_type?: string;
  distance_to_subway?: number;
  overall_score: number;
  price_score: number;
  area_score: number;
  floor_score: number;
  transportation_score: number;
  house_type_score: number;
  source: string;
  city: string;
  building_type?: string;
  subway_distance?: number;
  decoration?: string;
  orientation?: string;
  created_at?: string;
  [key: string]: any;
}

const VisualizationPage: React.FC = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [houses, setHouses] = useState<House[]>([]);
  const [filteredHouses, setFilteredHouses] = useState<House[]>([]);
  const [selectedHouses, setSelectedHouses] = useState<House[]>([]);
  const [selectedCity, setSelectedCity] = useState('all');
  const [selectedDistrict, setSelectedDistrict] = useState('all');
  const [chartType, setChartType] = useState<'radar' | 'parallel' | 'heatmap' | 'bar' | 'pie' | 'scatter' | 'line' | 'box' | 'all'>('all');
  const [activeTab, setActiveTab] = useState('all');
  
  // 筛选条件
  const [filters, setFilters] = useState({
    priceRange: [0, 20000] as [number, number],
    areaRange: [0, 200] as [number, number],
    rooms: [] as number[],
    districts: [] as string[],
    sources: [] as string[],
    showStats: true,
    showFilters: true
  });

  // 获取房源数据
  const fetchHouses = async () => {
    setLoading(true);
    try {
      const params: any = { per_page: 1000 };
      if (selectedCity !== 'all') params.city = selectedCity;
      if (selectedDistrict !== 'all') params.district = selectedDistrict;

      const response = await axios.get('/api/houses', { params });
      const housesData = response.data.data?.houses || response.data.houses || [];
      setHouses(housesData);
      setFilteredHouses(housesData);
      message.success(t('visualizationPage.dataLoaded', { count: housesData.length }));
    } catch (error) {
      console.error('获取房源数据失败:', error);
      message.error(t('visualizationPage.dataLoadFailed'));
    } finally {
      setLoading(false);
    }
  };

  // 获取推荐结果数据
  const fetchRecommendations = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/recommendations/latest');
      if (response.data.recommendations) {
        setSelectedHouses(response.data.recommendations);
        message.success(t('visualizationPage.recommendationsLoaded'));
      } else {
        message.warning(t('visualizationPage.noRecommendations'));
      }
    } catch (error) {
      console.error('获取推荐结果失败:', error);
      message.error(t('visualizationPage.recommendationsLoadFailed'));
    } finally {
      setLoading(false);
    }
  };

  // 应用筛选条件
  const applyFilters = () => {
    let filtered = houses;

    // 价格筛选
    filtered = filtered.filter(house => 
      house.price >= filters.priceRange[0] && house.price <= filters.priceRange[1]
    );

    // 面积筛选
    filtered = filtered.filter(house => 
      house.area >= filters.areaRange[0] && house.area <= filters.areaRange[1]
    );

    // 房间数筛选
    if (filters.rooms.length > 0) {
      filtered = filtered.filter(house => filters.rooms.includes(house.rooms));
    }

    // 区域筛选
    if (filters.districts.length > 0) {
      filtered = filtered.filter(house => filters.districts.includes(house.district));
    }

    // 数据源筛选
    if (filters.sources.length > 0) {
      filtered = filtered.filter(house => filters.sources.includes(house.source));
    }

    setFilteredHouses(filtered);
    message.success(t('visualizationPage.filterApplied', { count: filtered.length }));
  };

  // 重置筛选条件
  const resetFilters = () => {
    setFilters({
      priceRange: [0, 20000],
      areaRange: [0, 200],
      rooms: [],
      districts: [],
      sources: [],
      showStats: true,
      showFilters: true
    });
    setFilteredHouses(houses);
    message.info(t('visualizationPage.filtersReset'));
  };

  // 导出数据
  const exportData = () => {
    const data = selectedHouses.length > 0 ? selectedHouses : filteredHouses;
    const csvContent = [
      ['ID', '标题', '价格', '面积', '房间数', '区域', '城市', '综合评分', '数据源'].join(','),
      ...data.map(house => [
        house.id,
        `"${house.title}"`,
        house.price,
        house.area,
        house.rooms,
        house.district,
        house.city,
        house.overall_score || 0,
        house.source
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `house_data_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  // 初始化数据
  useEffect(() => {
    fetchHouses();
  }, [selectedCity, selectedDistrict]);

  // 处理城市选择变化
  const handleCityChange = (city: string) => {
    setSelectedCity(city);
    setSelectedDistrict('all');
  };

  // 处理区域选择变化
  const handleDistrictChange = (district: string) => {
    setSelectedDistrict(district);
  };

  // 处理图表类型选择
  const handleChartTypeChange = (type: 'radar' | 'parallel' | 'heatmap' | 'bar' | 'pie' | 'scatter' | 'line' | 'box' | 'all') => {
    setChartType(type);
  };

  // 获取城市列表
  const getCities = () => {
    const cities = [...new Set(houses.map(h => h.city))];
    return cities.filter(city => city);
  };

  // 获取区域列表
  const getDistricts = () => {
    if (selectedCity === 'all') return [];
    const districts = [...new Set(houses.filter(h => h.city === selectedCity).map(h => h.district))];
    return districts.filter(district => district);
  };

  // 获取房间数选项
  const getRoomOptions = () => {
    const rooms = [...new Set(houses.map(h => h.rooms))].sort((a, b) => a - b);
    return rooms;
  };

  // 获取数据源选项
  const getSourceOptions = () => {
    const sources = [...new Set(houses.map(h => h.source))];
    return sources.filter(source => source);
  };

  // 获取价格范围
  const getPriceRange = () => {
    const prices = houses.map(h => h.price);
    return [Math.min(...prices), Math.max(...prices)];
  };

  // 获取面积范围
  const getAreaRange = () => {
    const areas = houses.map(h => h.area);
    return [Math.min(...areas), Math.max(...areas)];
  };

  return (
    <div style={{ padding: '24px' }}>
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card>
            <Title level={2}>
              <BarChartOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
              {t('visualizationPage.title')}
            </Title>
            <Paragraph>
              {t('visualizationPage.subtitle')}
            </Paragraph>
          </Card>
        </Col>
      </Row>

      {/* 数据控制面板 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col span={24}>
          <Card 
            title={
              <Space>
                <FilterOutlined />
                {t('visualizationPage.dataControl')}
              </Space>
            }
          >
            <Row gutter={[16, 16]} align="middle">
              <Col span={4}>
                <Select
                  value={selectedCity}
                  onChange={handleCityChange}
                  style={{ width: '100%' }}
                  placeholder={t('visualizationPage.selectCity')}
                >
                  <Option value="all">{t('visualizationPage.allCities')}</Option>
                  {getCities().map(city => (
                    <Option key={city} value={city}>{city}</Option>
                  ))}
                </Select>
              </Col>

              <Col span={4}>
                <Select
                  value={selectedDistrict}
                  onChange={handleDistrictChange}
                  style={{ width: '100%' }}
                  placeholder={t('visualizationPage.selectDistrict')}
                  disabled={selectedCity === 'all'}
                >
                  <Option value="all">{t('visualizationPage.allDistricts')}</Option>
                  {getDistricts().map(district => (
                    <Option key={district} value={district}>{district}</Option>
                  ))}
                </Select>
              </Col>

              <Col span={4}>
                <Select
                  value={chartType}
                  onChange={handleChartTypeChange}
                  style={{ width: '100%' }}
                  placeholder={t('visualizationPage.selectChartType')}
                >
                  <Option value="all">{t('visualizationPage.allCharts')}</Option>
                  <Option value="radar">{t('visualizationPage.radarChart')}</Option>
                  <Option value="bar">{t('visualizationPage.barChart')}</Option>
                  <Option value="pie">{t('visualizationPage.pieChart')}</Option>
                  <Option value="scatter">{t('visualizationPage.scatterChart')}</Option>
                  <Option value="parallel">{t('visualizationPage.parallelCoordinates')}</Option>
                  <Option value="heatmap">{t('visualizationPage.heatmap')}</Option>
                  <Option value="line">{t('visualizationPage.lineChart')}</Option>
                  <Option value="box">{t('visualizationPage.boxChart')}</Option>
                </Select>
              </Col>

              <Col span={12}>
                <Space>
                  <Button 
                    icon={<ReloadOutlined />} 
                    onClick={fetchHouses}
                    loading={loading}
                  >
                    {t('visualizationPage.refresh')}
                  </Button>

                  <Button 
                    icon={<EyeOutlined />} 
                    onClick={fetchRecommendations}
                    loading={loading}
                    type="primary"
                  >
                    {t('visualizationPage.loadRecommendations')}
                  </Button>

                  <Button 
                    icon={<ExportOutlined />} 
                    onClick={exportData}
                    disabled={filteredHouses.length === 0}
                  >
                    {t('visualizationPage.exportData')}
                  </Button>

                  <Tooltip title={t('visualizationPage.dataInfo')}>
                    <Tag color="blue">
                      {t('visualizationPage.totalHouses', { count: filteredHouses.length })}
                    </Tag>
                  </Tooltip>
                </Space>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      {/* 高级筛选面板 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col span={24}>
          <Card 
            title={
              <Space>
                <SettingOutlined />
                {t('visualizationPage.advancedFilters')}
              </Space>
            }
            size="small"
          >
            <Row gutter={[16, 16]} align="middle">
              <Col span={6}>
                <div>
                  <Text strong>{t('visualizationPage.priceRange')}</Text>
                  <Slider
                    range
                    value={filters.priceRange}
                    onChange={(value) => setFilters({ ...filters, priceRange: value as [number, number] })}
                    min={getPriceRange()[0]}
                    max={getPriceRange()[1]}
                    step={100}
                    tipFormatter={(value) => `¥${value?.toLocaleString()}`}
                  />
                  <Space>
                    <InputNumber
                      value={filters.priceRange[0]}
                      onChange={(value) => setFilters({ ...filters, priceRange: [value || 0, filters.priceRange[1]] })}
                      min={getPriceRange()[0]}
                      max={getPriceRange()[1]}
                      formatter={(value) => `¥${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    />
                    <Text>-</Text>
                    <InputNumber
                      value={filters.priceRange[1]}
                      onChange={(value) => setFilters({ ...filters, priceRange: [filters.priceRange[0], value || 0] })}
                      min={getPriceRange()[0]}
                      max={getPriceRange()[1]}
                      formatter={(value) => `¥${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    />
                  </Space>
                </div>
              </Col>

              <Col span={6}>
                <div>
                  <Text strong>{t('visualizationPage.areaRange')}</Text>
                  <Slider
                    range
                    value={filters.areaRange}
                    onChange={(value) => setFilters({ ...filters, areaRange: value as [number, number] })}
                    min={getAreaRange()[0]}
                    max={getAreaRange()[1]}
                    step={5}
                    tipFormatter={(value) => `${value}㎡`}
                  />
                  <Space>
                    <InputNumber
                      value={filters.areaRange[0]}
                      onChange={(value) => setFilters({ ...filters, areaRange: [value || 0, filters.areaRange[1]] })}
                      min={getAreaRange()[0]}
                      max={getAreaRange()[1]}
                      formatter={(value) => `${value}㎡`}
                    />
                    <Text>-</Text>
                    <InputNumber
                      value={filters.areaRange[1]}
                      onChange={(value) => setFilters({ ...filters, areaRange: [filters.areaRange[0], value || 0] })}
                      min={getAreaRange()[0]}
                      max={getAreaRange()[1]}
                      formatter={(value) => `${value}㎡`}
                    />
                  </Space>
                </div>
              </Col>

              <Col span={4}>
                <div>
                  <Text strong>{t('visualizationPage.roomCount')}</Text>
                  <Checkbox.Group
                    options={getRoomOptions().map(room => ({ label: `${room}室`, value: room }))}
                    value={filters.rooms}
                    onChange={(values) => setFilters({ ...filters, rooms: values as number[] })}
                  />
                </div>
              </Col>

              <Col span={4}>
                <div>
                  <Text strong>{t('visualizationPage.dataSource')}</Text>
                  <Checkbox.Group
                    options={getSourceOptions().map(source => ({ label: source, value: source }))}
                    value={filters.sources}
                    onChange={(values) => setFilters({ ...filters, sources: values as string[] })}
                  />
                </div>
              </Col>

              <Col span={4}>
                <Space direction="vertical">
                  <Button 
                    type="primary" 
                    onClick={applyFilters}
                    icon={<FilterOutlined />}
                  >
                    {t('visualizationPage.applyFilters')}
                  </Button>
                  <Button 
                    onClick={resetFilters}
                  >
                    {t('visualizationPage.resetFilters')}
                  </Button>
                </Space>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      {/* 图表展示区域 */}
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card>
            <Tabs activeKey={activeTab} onChange={setActiveTab}>
              <TabPane tab={t('visualizationPage.allCharts')} key="all">
                <VisualizationCharts
                  houses={filteredHouses}
                  selectedHouses={selectedHouses}
                  loading={loading}
                  chartType={chartType}
                  showStats={filters.showStats}
                  showFilters={filters.showFilters}
                />
              </TabPane>
              
              <TabPane tab={t('visualizationPage.radarChart')} key="radar">
                <VisualizationCharts
                  houses={filteredHouses}
                  selectedHouses={selectedHouses}
                  loading={loading}
                  chartType="radar"
                  showStats={filters.showStats}
                  showFilters={filters.showFilters}
                />
              </TabPane>
              
              <TabPane tab={t('visualizationPage.barChart')} key="bar">
                <VisualizationCharts
                  houses={filteredHouses}
                  selectedHouses={selectedHouses}
                  loading={loading}
                  chartType="bar"
                  showStats={filters.showStats}
                  showFilters={filters.showFilters}
                />
              </TabPane>
              
              <TabPane tab={t('visualizationPage.pieChart')} key="pie">
                <VisualizationCharts
                  houses={filteredHouses}
                  selectedHouses={selectedHouses}
                  loading={loading}
                  chartType="pie"
                  showStats={filters.showStats}
                  showFilters={filters.showFilters}
                />
              </TabPane>
              
              <TabPane tab={t('visualizationPage.scatterChart')} key="scatter">
                <VisualizationCharts
                  houses={filteredHouses}
                  selectedHouses={selectedHouses}
                  loading={loading}
                  chartType="scatter"
                  showStats={filters.showStats}
                  showFilters={filters.showFilters}
                />
              </TabPane>
              
              <TabPane tab={t('visualizationPage.parallelCoordinates')} key="parallel">
                <VisualizationCharts
                  houses={filteredHouses}
                  selectedHouses={selectedHouses}
                  loading={loading}
                  chartType="parallel"
                  showStats={filters.showStats}
                  showFilters={filters.showFilters}
                />
              </TabPane>
              
              <TabPane tab={t('visualizationPage.heatmap')} key="heatmap">
                <VisualizationCharts
                  houses={filteredHouses}
                  selectedHouses={selectedHouses}
                  loading={loading}
                  chartType="heatmap"
                  showStats={filters.showStats}
                  showFilters={filters.showFilters}
                />
              </TabPane>
              
              <TabPane tab={t('visualizationPage.lineChart')} key="line">
                <VisualizationCharts
                  houses={filteredHouses}
                  selectedHouses={selectedHouses}
                  loading={loading}
                  chartType="line"
                  showStats={filters.showStats}
                  showFilters={filters.showFilters}
                />
              </TabPane>
              
              <TabPane tab={t('visualizationPage.boxChart')} key="box">
                <VisualizationCharts
                  houses={filteredHouses}
                  selectedHouses={selectedHouses}
                  loading={loading}
                  chartType="box"
                  showStats={filters.showStats}
                  showFilters={filters.showFilters}
                />
              </TabPane>
            </Tabs>
          </Card>
        </Col>
      </Row>

      {/* 推荐结果信息 */}
      {selectedHouses.length > 0 && (
        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
          <Col span={24}>
            <Alert
              message={t('visualizationPage.recommendationsInfo')}
              description={t('visualizationPage.recommendationsInfoText', { count: selectedHouses.length })}
              type="success"
              showIcon
              action={
                <Button size="small" onClick={() => setSelectedHouses([])}>
                  {t('visualizationPage.clearRecommendations')}
                </Button>
              }
            />
          </Col>
        </Row>
      )}

      {/* 使用说明 */}
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col span={24}>
          <Card 
            title={
              <Space>
                <InfoCircleOutlined />
                {t('visualizationPage.usageGuide')}
              </Space>
            }
            size="small"
          >
            <Row gutter={[16, 16]}>
              <Col span={8}>
                <Card size="small" title={t('visualizationPage.chartTypes')}>
                  <ul>
                    <li><Text strong>{t('visualizationPage.radarChart')}:</Text> {t('visualizationPage.radarDesc')}</li>
                    <li><Text strong>{t('visualizationPage.barChart')}:</Text> {t('visualizationPage.barDesc')}</li>
                    <li><Text strong>{t('visualizationPage.pieChart')}:</Text> {t('visualizationPage.pieDesc')}</li>
                    <li><Text strong>{t('visualizationPage.scatterChart')}:</Text> {t('visualizationPage.scatterDesc')}</li>
                  </ul>
                </Card>
              </Col>
              <Col span={8}>
                <Card size="small" title={t('visualizationPage.interaction')}>
                  <ul>
                    <li>{t('visualizationPage.hoverInfo')}</li>
                    <li>{t('visualizationPage.zoomPan')}</li>
                    <li>{t('visualizationPage.exportChart')}</li>
                    <li>{t('visualizationPage.filterData')}</li>
                  </ul>
                </Card>
              </Col>
              <Col span={8}>
                <Card size="small" title={t('visualizationPage.dataSource')}>
                  <ul>
                    <li>{t('visualizationPage.realTimeData')}</li>
                    <li>{t('visualizationPage.recommendationData')}</li>
                    <li>{t('visualizationPage.exportCSV')}</li>
                    <li>{t('visualizationPage.dataUpdate')}</li>
                  </ul>
                </Card>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default VisualizationPage;
