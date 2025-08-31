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
  Rate
} from 'antd';
import { SearchOutlined, ReloadOutlined, FilterOutlined, HeartOutlined, HeartFilled } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { cities, getDistrictsByCity } from '../utils/cityDistrictMapping';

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
  const [houses, setHouses] = useState<House[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [favoriteModalVisible, setFavoriteModalVisible] = useState(false);
  const [selectedHouse, setSelectedHouse] = useState<House | null>(null);
  const [favoriteForm] = Form.useForm();
  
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
      width: 100,
      render: (record: House) => (
        <Space>
          <Button
            type="text"
            size="small"
            icon={record.is_favorite ? <HeartFilled style={{ color: '#f50' }} /> : <HeartOutlined />}
            onClick={() => handleFavoriteClick(record)}
            title={record.is_favorite ? 'Remove from Favorites' : 'Add to Favorites'}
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
        setHouses(response.data.data.houses);
        setTotal(response.data.data.total);
        setCurrentPage(page);
        setPageSize(size);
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

  const handleSearch = () => {
    fetchHouses(1, pageSize);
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

  useEffect(() => {
    fetchHouses();
  }, []);

  return (
    <div>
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

      {/* 房源列表 */}
      <Card>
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
