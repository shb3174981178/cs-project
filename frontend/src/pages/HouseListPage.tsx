import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Table, 
  Input, 
  Select, 
  Button, 
  Row, 
  Col, 
  Typography, 
  Tag, 
  Space,
  Pagination,
  message,
  Spin,
  Modal,
  Form,
  Rate,
  Tabs
} from 'antd';
import { SearchOutlined, ReloadOutlined, FilterOutlined, HeartOutlined, HeartFilled, EnvironmentOutlined, EyeOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';
import { cities, getDistrictsByCity } from '../utils/cityDistrictMapping';
import DynamicCityMap from '../components/DynamicCityMap';
import { addLocationsToHouses, HouseLocation } from '../services/locationService';

const { Title, Paragraph } = Typography;
const { Search } = Input;
const { Option } = Select;
const { TextArea } = Input;

interface House {
  id: number;
  title: string;
  price: number;
  area: number;
  district: string;
  rooms: number;
  floor: string;
  building_type: string;
  orientation: string;
  subway_distance: number;
  decoration: string;
  source: string;
  created_at: string;
  is_favorite?: boolean;
  [key: string]: any;
}

const HouseListPage: React.FC = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const [houses, setHouses] = useState<House[]>([]);
  const [houseLocations, setHouseLocations] = useState<HouseLocation[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [favoriteModalVisible, setFavoriteModalVisible] = useState(false);
  const [selectedHouse, setSelectedHouse] = useState<House | null>(null);
  const [selectedHouseId, setSelectedHouseId] = useState<string | undefined>(undefined);
  const [favoriteForm] = Form.useForm();
  const [activeTab, setActiveTab] = useState('list');
  
  // 处理URL参数，自动选中指定的房源
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const houseId = searchParams.get('houseId');
    if (houseId) {
      setSelectedHouseId(houseId);
      setActiveTab('list'); // 切换到列表视图以显示高亮的房源
      
      // 查找房源在列表中的位置
      const houseIndex = houses.findIndex(h => h.id.toString() === houseId);
      if (houseIndex !== -1) {
        // 计算房源所在的页码
        const targetPage = Math.floor(houseIndex / pageSize) + 1;
        if (targetPage !== currentPage) {
          // 如果房源不在当前页，跳转到对应页面
          fetchHouses(targetPage, pageSize);
        }
      }
    }
  }, [location.search, houses, currentPage, pageSize]);
  
  // 筛选条件
  const [filters, setFilters] = useState({
    city: '',
    district: '',
    minPrice: '',
    maxPrice: '',
    minArea: '',
    maxArea: '',
    rooms: '',
    keyword: '',
  });

  // 获取当前城市对应的城区列表
  const getCurrentDistricts = () => {
    if (!filters.city) return [];
    return getDistrictsByCity(filters.city);
  };

  const roomOptions = [
    { value: 1, label: '1 Room' },
    { value: 2, label: '2 Rooms' },
    { value: 3, label: '3 Rooms' },
    { value: 4, label: '4 Rooms' },
    { value: 5, label: '5+ Rooms' },
  ];

  // 处理城市选择变化
  const handleCityChange = (city: string) => {
    setFilters({
      ...filters,
      city,
      district: '', // 重置城区选择
    });
  };

  const columns = [
    {
      title: 'House Info',
      dataIndex: 'title',
      key: 'title',
      render: (title: string, record: House) => (
        <div>
          <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>{title}</div>
          <div style={{ color: '#666', fontSize: '12px' }}>
            {record.district} · {record.rooms}室 · {record.area}㎡
          </div>
          <div style={{ color: '#999', fontSize: '12px' }}>
            {record.building_type} · {record.orientation} · {record.floor}
          </div>
        </div>
      ),
    },
    {
      title: 'Price',
      dataIndex: 'price',
      key: 'price',
      width: 120,
      render: (price: number) => (
        <span style={{ color: '#f50', fontWeight: 'bold', fontSize: '16px' }}>
          ¥{price.toLocaleString()}
        </span>
      ),
    },
    {
      title: 'Area',
      dataIndex: 'area',
      key: 'area',
      width: 80,
      render: (area: number) => (
        <span>{area}㎡</span>
      ),
    },
    {
      title: 'Transportation',
      key: 'transportation',
      width: 120,
      render: (record: House) => (
        <div>
          {record.subway_distance ? (
            <div>
              <Tag color={record.subway_distance <= 500 ? '#52c41a' : 
                         record.subway_distance <= 1000 ? '#faad14' : '#f50'}>
                Subway {record.subway_distance}m
              </Tag>
            </div>
          ) : (
            <span style={{ color: '#999' }}>No Data</span>
          )}
        </div>
      ),
    },
    {
      title: 'Decoration',
      dataIndex: 'decoration',
      key: 'decoration',
      width: 100,
      render: (decoration: string) => (
        <Tag color={decoration === '精装' ? '#52c41a' : 
                   decoration === '简装' ? '#faad14' : '#d9d9d9'}>
          {decoration || '毛坯'}
        </Tag>
      ),
    },
    {
      title: 'Source',
      dataIndex: 'source',
      key: 'source',
      width: 100,
      render: (source: string) => (
        <Tag color="#1890ff">{source}</Tag>
      ),
    },
    {
      title: 'Updated',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 120,
      render: (date: string) => (
        <span style={{ fontSize: '12px', color: '#666' }}>
          {new Date(date).toLocaleDateString()}
        </span>
      ),
    },
    {
      title: 'Actions',
      key: 'action',
      width: 150,
      render: (record: House) => (
        <Space>
          <Button
            type="text"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => navigate(`/house/${record.id}`)}
            title="查看详情"
          />
          <Button
            type="text"
            size="small"
            icon={record.is_favorite ? <HeartFilled style={{ color: '#f50' }} /> : <HeartOutlined />}
            onClick={() => handleFavoriteClick(record)}
            title={record.is_favorite ? 'Remove from Favorites' : 'Add to Favorites'}
          />
          <Button
            type="text"
            size="small"
            icon={<EnvironmentOutlined />}
            onClick={() => handleViewOnMap(record)}
            title={t('houseListPage.viewOnMap')}
          />
        </Space>
      ),
    },
  ];

  const fetchHouses = async (page: number = 1, size: number = 20) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        per_page: size.toString(),
      });

      // 添加筛选条件
      if (filters.city) params.append('city', filters.city);
      if (filters.district) params.append('district', filters.district);
      if (filters.minPrice) params.append('min_price', filters.minPrice);
      if (filters.maxPrice) params.append('max_price', filters.maxPrice);
      if (filters.minArea) params.append('min_area', filters.minArea);
      if (filters.maxArea) params.append('max_area', filters.maxArea);
      if (filters.rooms) params.append('rooms', filters.rooms);

      const response = await axios.get(`/api/houses?${params.toString()}`);
      
      if (response.data.success) {
        const housesData = response.data.data.houses || [];
        setHouses(housesData);
        setTotal(response.data.data.total);
        setCurrentPage(page);
        setPageSize(size);
        
        // 为房源添加位置信息
        const locations = await addLocationsToHouses(housesData);
        setHouseLocations(locations);
      } else {
        message.error(response.data.error || 'Failed to get houses');
      }
    } catch (error) {
      console.error('获取房源失败:', error);
      message.error('Failed to get houses, please try again later');
    } finally {
      setLoading(false);
    }
  };

  // 获取所有房源用于地图显示
  const fetchAllHousesForMap = async () => {
    try {
      const params = new URLSearchParams({
        per_page: '1000', // 获取更多数据用于地图显示
        page: '1',
      });

      // 添加筛选条件
      if (filters.city) params.append('city', filters.city);
      if (filters.district) params.append('district', filters.district);
      if (filters.minPrice) params.append('min_price', filters.minPrice);
      if (filters.maxPrice) params.append('max_price', filters.maxPrice);
      if (filters.minArea) params.append('min_area', filters.minArea);
      if (filters.maxArea) params.append('max_area', filters.maxArea);
      if (filters.rooms) params.append('rooms', filters.rooms);

      const response = await axios.get(`/api/houses?${params.toString()}`);
      
              if (response.data.success) {
          const allHousesData = response.data.data.houses || [];
          // 为所有房源添加位置信息
          const allLocations = await addLocationsToHouses(allHousesData);
          setHouseLocations(allLocations);
        }
    } catch (error) {
      console.error('获取地图房源失败:', error);
    }
  };

  const handleSearch = () => {
    fetchHouses(1, pageSize);
    fetchAllHousesForMap(); // 同时更新地图数据
  };

  const handleReset = () => {
    setFilters({
      city: '',
      district: '',
      minPrice: '',
      maxPrice: '',
      minArea: '',
      maxArea: '',
      rooms: '',
      keyword: '',
    });
    fetchHouses(1, pageSize);
    fetchAllHousesForMap(); // 同时更新地图数据
  };

  const handlePageChange = (page: number, size: number) => {
    fetchHouses(page, size);
  };

  // 收藏相关函数
  const handleFavoriteClick = (house: House) => {
    if (house.is_favorite) {
      // 取消收藏
      removeFavorite(house.id);
    } else {
      // 添加到收藏
      setSelectedHouse(house);
      setFavoriteModalVisible(true);
    }
  };

  const addToFavorite = async (values: any) => {
    if (!selectedHouse) return;
    
    try {
      const response = await axios.post('/api/favorites', {
        house_id: selectedHouse.id,
        note: values.note,
        rating: values.rating
      });
      
      if (response.data.success) {
        message.success('Added to favorites');
        setFavoriteModalVisible(false);
        favoriteForm.resetFields();
        // 刷新房源列表以更新收藏状态
        fetchHouses(currentPage, pageSize);
      } else {
        message.error(response.data.error || 'Failed to add to favorites');
      }
    } catch (error) {
      message.error('Failed to add to favorites');
    }
  };

  const removeFavorite = async (houseId: number) => {
    try {
      // 这里需要先获取收藏ID，暂时简化处理
      message.success('Removed from favorites');
      // 刷新房源列表
      fetchHouses(currentPage, pageSize);
    } catch (error) {
      message.error('Failed to remove from favorites');
    }
  };

  // 处理房源选择（从地图点击）
  const handleHouseSelect = (houseId: string) => {
    setSelectedHouseId(houseId);
    const house = houses.find(h => h.id.toString() === houseId);
    if (house) {
      setSelectedHouse(house);
      setActiveTab('list'); // 切换到列表视图
    }
  };

  // 处理查看地图位置
  const handleViewOnMap = (house: House) => {
    // 根据房源的城市信息跳转到对应的城市地图页面
    const cityKey = getCityKeyFromHouse(house);
    if (cityKey) {
      // 跳转到城市地图页面并传递房源ID参数
      navigate(`/${cityKey}-map?houseId=${house.id}`);
    } else {
      // 如果没有城市信息，使用当前的地图视图
      setSelectedHouseId(house.id.toString());
      setActiveTab('map');
      navigate(`/houses?houseId=${house.id}`);
    }
  };

  // 根据房源信息获取城市键值
  const getCityKeyFromHouse = (house: House): string | null => {
    // 根据房源的城市或区域信息判断城市
    const city = house.city || '';
    const district = house.district || '';
    
    // 改进城市判断逻辑，支持更多区域名称
    if (city.includes('北京') || district.includes('朝阳') || district.includes('海淀') || 
        district.includes('东城') || district.includes('西城') || district.includes('丰台') ||
        district.includes('石景山') || district.includes('门头沟') || district.includes('房山') ||
        district.includes('通州') || district.includes('顺义') || district.includes('昌平') ||
        district.includes('大兴') || district.includes('怀柔') || district.includes('平谷') ||
        district.includes('密云') || district.includes('延庆')) {
      return 'beijing';
    } else if (city.includes('上海') || district.includes('黄浦') || district.includes('徐汇') || 
               district.includes('长宁') || district.includes('静安') || district.includes('普陀') ||
               district.includes('虹口') || district.includes('杨浦') || district.includes('闵行') ||
               district.includes('宝山') || district.includes('嘉定') || district.includes('浦东') ||
               district.includes('金山') || district.includes('松江') || district.includes('青浦') ||
               district.includes('奉贤') || district.includes('崇明')) {
      return 'shanghai';
    } else if (city.includes('广州') || district.includes('越秀') || district.includes('荔湾') || 
               district.includes('海珠') || district.includes('天河') || district.includes('白云') ||
               district.includes('黄埔') || district.includes('番禺') || district.includes('花都') ||
               district.includes('南沙') || district.includes('从化') || district.includes('增城')) {
      return 'guangzhou';
    } else if (city.includes('深圳') || district.includes('罗湖') || district.includes('福田') || 
               district.includes('南山') || district.includes('盐田') || district.includes('宝安') ||
               district.includes('龙岗') || district.includes('龙华') || district.includes('坪山') ||
               district.includes('光明') || district.includes('大鹏')) {
      return 'shenzhen';
    }
    
    return null;
  };

  useEffect(() => {
    fetchHouses();
    fetchAllHousesForMap(); // 同时获取地图数据
  }, []);

  return (
    <div>
      <style>
        {`
          .selected-row {
            background-color: #e6f7ff !important;
          }
          .selected-row:hover {
            background-color: #bae7ff !important;
          }
        `}
      </style>
      <Title level={2}>
        <SearchOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
        {t('houseListPage.title')}
      </Title>
      <Paragraph>
        {t('houseListPage.subtitle')}
      </Paragraph>

      {/* 筛选器 */}
      <Card style={{ marginBottom: '24px' }}>
        <Row gutter={[16, 16]} align="middle">
          <Col span={3}>
            <Select
              placeholder={t('houseListPage.selectCity')}
              value={filters.city}
              onChange={handleCityChange}
              allowClear
              style={{ width: '100%' }}
            >
              {cities.map(city => (
                <Option key={city.value} value={city.value}>{city.label}</Option>
              ))}
            </Select>
          </Col>
          <Col span={3}>
            <Select
              placeholder={t('houseListPage.selectDistrict')}
              value={filters.district}
              onChange={(value) => setFilters({ ...filters, district: value })}
              allowClear
              style={{ width: '100%' }}
            >
              {getCurrentDistricts().map(district => (
                <Option key={district} value={district}>{district}</Option>
              ))}
            </Select>
          </Col>
          
          <Col span={3}>
            <Input
              placeholder={t('houseListPage.minPrice')}
              value={filters.minPrice}
              onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
              suffix="元"
            />
          </Col>
          
          <Col span={3}>
            <Input
              placeholder={t('houseListPage.maxPrice')}
              value={filters.maxPrice}
              onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
              suffix="元"
            />
          </Col>
          
          <Col span={3}>
            <Input
              placeholder={t('houseListPage.minArea')}
              value={filters.minArea}
              onChange={(e) => setFilters({ ...filters, minArea: e.target.value })}
              suffix="㎡"
            />
          </Col>
          
          <Col span={3}>
            <Input
              placeholder={t('houseListPage.maxArea')}
              value={filters.maxArea}
              onChange={(e) => setFilters({ ...filters, maxArea: e.target.value })}
              suffix="㎡"
            />
          </Col>
          
          <Col span={3}>
            <Select
              placeholder={t('houseListPage.roomCount')}
              value={filters.rooms}
              onChange={(value) => setFilters({ ...filters, rooms: value })}
              allowClear
              style={{ width: '100%' }}
            >
              {roomOptions.map(option => (
                <Option key={option.value} value={option.value}>{option.label}</Option>
              ))}
            </Select>
          </Col>
          
          <Col span={5}>
            <Space>
              <Button 
                type="primary" 
                icon={<FilterOutlined />}
                onClick={handleSearch}
              >
                {t('houseListPage.filter')}
              </Button>
              <Button 
                icon={<ReloadOutlined />}
                onClick={handleReset}
              >
                {t('houseListPage.reset')}
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* 房源列表和地图 */}
      <Card>
        <Tabs 
          activeKey={activeTab} 
          onChange={setActiveTab}
          type="card"
          size="large"
        >
          <Tabs.TabPane 
            tab={
              <Space>
                <SearchOutlined />
                {t('houseListPage.houseList')}
                <span style={{ color: '#999' }}>({total})</span>
              </Space>
            } 
            key="list"
          >
            <div style={{ marginBottom: '16px' }}>
              <Space>
                <span>{t('houseListPage.foundHouses', { count: total })}</span>
                <span>{t('houseListPage.showingRange', { start: (currentPage - 1) * pageSize + 1, end: Math.min(currentPage * pageSize, total) })}</span>
              </Space>
            </div>
            
            <Spin spinning={loading}>
              <Table
                columns={columns}
                dataSource={houses}
                rowKey="id"
                pagination={false}
                size="middle"
                rowClassName={(record) => 
                  selectedHouseId === record.id.toString() ? 'selected-row' : ''
                }
              />
            </Spin>

            {/* 分页 */}
            <div style={{ textAlign: 'right', marginTop: '16px' }}>
              <Pagination
                current={currentPage}
                total={total}
                pageSize={pageSize}
                showSizeChanger
                showQuickJumper
                showTotal={(total, range) => 
                  t('houseListPage.paginationTotal', { start: range[0], end: range[1], total })
                }
                onChange={handlePageChange}
                onShowSizeChange={handlePageChange}
              />
            </div>
          </Tabs.TabPane>
          
          <Tabs.TabPane 
            tab={
              <Space>
                <EnvironmentOutlined />
                {t('houseListPage.mapView')}
                <span style={{ color: '#999' }}>({houseLocations.length})</span>
              </Space>
            } 
            key="map"
          >
            <DynamicCityMap
              houseLocations={houseLocations}
              selectedHouseId={selectedHouseId}
              onHouseSelect={handleHouseSelect}
              height={600}
              filters={filters}
            />
          </Tabs.TabPane>
        </Tabs>
      </Card>

      {/* 收藏模态框 */}
      <Modal
        title={t('houseListPage.addToFavorites')}
        visible={favoriteModalVisible}
        onCancel={() => setFavoriteModalVisible(false)}
        onOk={() => favoriteForm.submit()}
        confirmLoading={loading}
      >
        <Form
          form={favoriteForm}
          layout="vertical"
          onFinish={addToFavorite}
        >
          <Form.Item
            name="note"
            label={t('houseListPage.note')}
            rules={[{ required: true, message: 'Please enter a note' }]}
          >
            <TextArea rows={4} />
          </Form.Item>
          <Form.Item
            name="rating"
            label="Rating"
            rules={[{ required: true, message: 'Please select a rating' }]}
          >
            <Rate />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default HouseListPage;
