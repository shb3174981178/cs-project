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
  Spin
} from 'antd';
import { SearchOutlined, ReloadOutlined, FilterOutlined } from '@ant-design/icons';
import axios from 'axios';

const { Title, Paragraph } = Typography;
const { Search } = Input;
const { Option } = Select;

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
  [key: string]: any;
}

const HouseListPage: React.FC = () => {
  const [houses, setHouses] = useState<House[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  
  // 筛选条件
  const [filters, setFilters] = useState({
    district: '',
    minPrice: '',
    maxPrice: '',
    minArea: '',
    maxArea: '',
    rooms: '',
    keyword: '',
  });

  const districts = [
    '朝阳区', '海淀区', '西城区', '东城区', 
    '丰台区', '石景山区', '昌平区', '大兴区'
  ];

  const roomOptions = [
    { value: 1, label: '1室' },
    { value: 2, label: '2室' },
    { value: 3, label: '3室' },
    { value: 4, label: '4室' },
    { value: 5, label: '5室+' },
  ];

  const columns = [
    {
      title: '房源信息',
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
      title: '价格',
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
      title: '面积',
      dataIndex: 'area',
      key: 'area',
      width: 80,
      render: (area: number) => (
        <span>{area}㎡</span>
      ),
    },
    {
      title: '交通',
      key: 'transportation',
      width: 120,
      render: (record: House) => (
        <div>
          {record.subway_distance ? (
            <div>
              <Tag color={record.subway_distance <= 500 ? '#52c41a' : 
                         record.subway_distance <= 1000 ? '#faad14' : '#f50'}>
                地铁{record.subway_distance}m
              </Tag>
            </div>
          ) : (
            <span style={{ color: '#999' }}>暂无数据</span>
          )}
        </div>
      ),
    },
    {
      title: '装修',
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
      title: '来源',
      dataIndex: 'source',
      key: 'source',
      width: 100,
      render: (source: string) => (
        <Tag color="#1890ff">{source}</Tag>
      ),
    },
    {
      title: '更新时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 120,
      render: (date: string) => (
        <span style={{ fontSize: '12px', color: '#666' }}>
          {new Date(date).toLocaleDateString()}
        </span>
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
        message.error(response.data.error || '获取房源失败');
      }
    } catch (error) {
      console.error('获取房源失败:', error);
      message.error('获取房源失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    fetchHouses(1, pageSize);
  };

  const handleReset = () => {
    setFilters({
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

  useEffect(() => {
    fetchHouses();
  }, []);

  return (
    <div>
      <Title level={2}>
        <SearchOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
        房源列表
      </Title>
      <Paragraph>
        浏览所有可用房源，支持多维度筛选和搜索
      </Paragraph>

      {/* 筛选器 */}
      <Card style={{ marginBottom: '24px' }}>
        <Row gutter={[16, 16]} align="middle">
          <Col span={4}>
            <Select
              placeholder="选择区域"
              value={filters.district}
              onChange={(value) => setFilters({ ...filters, district: value })}
              allowClear
              style={{ width: '100%' }}
            >
              {districts.map(district => (
                <Option key={district} value={district}>{district}</Option>
              ))}
            </Select>
          </Col>
          
          <Col span={3}>
            <Input
              placeholder="最低价格"
              value={filters.minPrice}
              onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
              suffix="元"
            />
          </Col>
          
          <Col span={3}>
            <Input
              placeholder="最高价格"
              value={filters.maxPrice}
              onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
              suffix="元"
            />
          </Col>
          
          <Col span={3}>
            <Input
              placeholder="最小面积"
              value={filters.minArea}
              onChange={(e) => setFilters({ ...filters, minArea: e.target.value })}
              suffix="㎡"
            />
          </Col>
          
          <Col span={3}>
            <Input
              placeholder="最大面积"
              value={filters.maxArea}
              onChange={(e) => setFilters({ ...filters, maxArea: e.target.value })}
              suffix="㎡"
            />
          </Col>
          
          <Col span={3}>
            <Select
              placeholder="房间数"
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
                筛选
              </Button>
              <Button 
                icon={<ReloadOutlined />}
                onClick={handleReset}
              >
                重置
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* 房源列表 */}
      <Card>
        <div style={{ marginBottom: '16px' }}>
          <Space>
            <span>共找到 <strong>{total}</strong> 套房源</span>
            <span>当前显示第 {(currentPage - 1) * pageSize + 1} - {Math.min(currentPage * pageSize, total)} 套</span>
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
              `第 ${range[0]}-${range[1]} 条，共 ${total} 条`
            }
            onChange={handlePageChange}
            onShowSizeChange={handlePageChange}
          />
        </div>
      </Card>
    </div>
  );
};

export default HouseListPage;
