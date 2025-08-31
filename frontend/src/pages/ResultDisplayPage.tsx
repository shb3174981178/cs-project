import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Tag,
  Space,
  Button,
  Input,
  Select,
  Row,
  Col,
  Statistic,
  Progress,
  Divider,
  Typography,
  Alert,
  Tooltip,
  Badge,
  Empty,
  Spin,
  message,
  Collapse,
  Descriptions,
  Rate
} from 'antd';
import {
  TrophyOutlined,
  StarOutlined,
  FilterOutlined,
  SortAscendingOutlined,
  SortDescendingOutlined,
  EyeOutlined,
  DownloadOutlined,
  ShareAltOutlined,
  HeartOutlined,
  HeartFilled,
  HomeOutlined,
  DollarOutlined,
  EnvironmentOutlined,
  CarOutlined,
  BankOutlined
} from '@ant-design/icons';
import axios from 'axios';

const { Title, Paragraph, Text } = Typography;
const { Search } = Input;
const { Option } = Select;
const { Panel } = Collapse;

interface House {
  id: string;
  title: string;
  price: number;
  area: number;
  floor?: number;
  house_type?: string;
  distance_to_subway?: number;
  city: string;
  district: string;
  address: string;
  data_source: string;
  overall_score: number;
  price_score: number;
  area_score: number;
  floor_score: number;
  transportation_score: number;
  house_type_score: number;
  algorithm: string;
  rank: number;
  created_at: string;
}

interface ResultDisplayPageProps {
  // 可以从父组件传入推荐结果数据
  initialResults?: House[];
  algorithm?: string;
  initialWeights?: any;
  initialUserPreferences?: any;
}

const ResultDisplayPage: React.FC<ResultDisplayPageProps> = ({
  initialResults = [],
  algorithm = 'TOPSIS',
  initialWeights = {},
  initialUserPreferences = {}
}) => {
  const [results, setResults] = useState<House[]>(initialResults);
  const [filteredResults, setFilteredResults] = useState<House[]>(initialResults);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [sortField, setSortField] = useState<string>('overall_score');
  const [sortOrder, setSortOrder] = useState<'ascend' | 'descend'>('descend');
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<string>(algorithm);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 100000]);
  const [scoreRange, setScoreRange] = useState<[number, number]>([0, 1]);
  const [favoriteHouses, setFavoriteHouses] = useState<Set<string>>(new Set());
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [weights, setWeights] = useState<any>({});
  const [userPreferences, setUserPreferences] = useState<any>({});

  // 初始化数据
  useEffect(() => {
    // 优先使用传入的数据
    if (initialResults.length > 0) {
      setResults(initialResults);
      setFilteredResults(initialResults);
      setWeights(initialWeights);
      setUserPreferences(initialUserPreferences);
    } else {
      // 尝试从 localStorage 读取数据
      try {
        const storedData = localStorage.getItem('recommendationResults');
        if (storedData) {
          const parsedData = JSON.parse(storedData);
          if (parsedData.recommendations && parsedData.recommendations.length > 0) {
            setResults(parsedData.recommendations);
            setFilteredResults(parsedData.recommendations);
            setSelectedAlgorithm(parsedData.recommendations[0]?.algorithm || algorithm);
          }
          // 设置权重和用户偏好
          if (parsedData.weights) {
            // 将权重从百分比转换为小数
            const normalizedWeights = {
              price: parsedData.weights.price / 100,
              area: parsedData.weights.area / 100,
              floor: parsedData.weights.floor / 100,
              transportation: parsedData.weights.transportation / 100,
              house_type: parsedData.weights.house_type / 100
            };
            // 更新权重状态
            setWeights(normalizedWeights);
          }
          if (parsedData.userPreferences) {
            setUserPreferences(parsedData.userPreferences);
          }
        }
      } catch (error) {
        console.error('读取存储的推荐结果失败:', error);
      }
    }
  }, [initialResults, algorithm, initialWeights, initialUserPreferences]);

  // 处理搜索
  const handleSearch = (value: string) => {
    setSearchText(value);
    filterResults(value, sortField, sortOrder, priceRange, scoreRange);
  };

  // 处理排序
  const handleSort = (field: string, order: 'ascend' | 'descend') => {
    setSortField(field);
    setSortOrder(order);
    filterResults(searchText, field, order, priceRange, scoreRange);
  };

  // 处理价格范围筛选
  const handlePriceRangeChange = (range: [number, number]) => {
    setPriceRange(range);
    filterResults(searchText, sortField, sortOrder, range, scoreRange);
  };

  // 处理分数范围筛选
  const handleScoreRangeChange = (range: [number, number]) => {
    setScoreRange(range);
    filterResults(searchText, sortField, sortOrder, priceRange, range);
  };

  // 综合筛选函数
  const filterResults = (
    search: string,
    sort: string,
    order: 'ascend' | 'descend',
    price: [number, number],
    score: [number, number]
  ) => {
    let filtered = [...results];

    // 搜索筛选
    if (search) {
      filtered = filtered.filter(house =>
        house.title.toLowerCase().includes(search.toLowerCase()) ||
        house.address.toLowerCase().includes(search.toLowerCase()) ||
        house.district.toLowerCase().includes(search.toLowerCase())
      );
    }

    // 价格范围筛选
    filtered = filtered.filter(house =>
      house.price >= price[0] && house.price <= price[1]
    );

    // 分数范围筛选
    filtered = filtered.filter(house =>
      house.overall_score >= score[0] && house.overall_score <= score[1]
    );

    // 排序
    filtered.sort((a, b) => {
      let aValue = a[sort as keyof House];
      let bValue = b[sort as keyof House];
      
      if (typeof aValue === 'string') {
        aValue = String(aValue).toLowerCase();
        bValue = String(bValue).toLowerCase();
      }
      
      if (order === 'ascend') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredResults(filtered);
  };

  // 切换收藏状态
  const toggleFavorite = (houseId: string) => {
    const newFavorites = new Set(favoriteHouses);
    if (newFavorites.has(houseId)) {
      newFavorites.delete(houseId);
      message.success('已取消收藏');
    } else {
      newFavorites.add(houseId);
      message.success('已添加到收藏');
    }
    setFavoriteHouses(newFavorites);
  };

  // 切换展开状态
  const toggleExpanded = (houseId: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(houseId)) {
      newExpanded.delete(houseId);
    } else {
      newExpanded.add(houseId);
    }
    setExpandedRows(newExpanded);
  };

  // 导出结果
  const exportResults = () => {
    const csvContent = [
      ['排名', '房源标题', '价格', '面积', '楼层', '房屋类型', '综合评分', '价格评分', '面积评分', '楼层评分', '交通评分', '房屋类型评分', '城市', '区域', '地址'],
      ...filteredResults.map(house => [
        house.rank,
        house.title,
        house.price,
        house.area,
        house.floor || '未知',
        house.house_type || '未知',
        house.overall_score.toFixed(4),
        house.price_score.toFixed(4),
        house.area_score.toFixed(4),
        house.floor_score.toFixed(4),
        house.transportation_score.toFixed(4),
        house.house_type_score.toFixed(4),
        house.city,
        house.district,
        house.address
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `房源推荐结果_${selectedAlgorithm}_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    message.success('结果已导出');
  };

  // 获取评分等级
  const getScoreLevel = (score: number) => {
    if (score >= 0.8) return { level: '优秀', color: '#52c41a', icon: <TrophyOutlined /> };
    if (score >= 0.6) return { level: '良好', color: '#1890ff', icon: <StarOutlined /> };
    if (score >= 0.4) return { level: '一般', color: '#faad14', icon: <StarOutlined /> };
    return { level: '较差', color: '#ff4d4f', icon: <StarOutlined /> };
  };

  // 表格列定义
  const columns = [
    {
      title: '🏆 排名',
      dataIndex: 'rank',
      key: 'rank',
      width: 80,
      render: (rank: number) => (
        <Badge
          count={rank}
          style={{
            backgroundColor: rank <= 3 ? '#f5222d' : rank <= 10 ? '#fa8c16' : '#1890ff'
          }}
          showZero
        />
      ),
      sorter: true,
      sortOrder: sortField === 'rank' ? sortOrder : null,
    },
    {
      title: '🏠 房源信息',
      dataIndex: 'title',
      key: 'title',
      width: 300,
      render: (title: string, record: House) => (
        <div>
          <div style={{ fontWeight: 'bold', marginBottom: 4 }}>
            {title}
          </div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            📍 {record.city} {record.district}
          </div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            🏢 {record.floor || '未知'}层 · 🏠 {record.house_type || '未知'}
          </div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            🚇 距地铁{record.distance_to_subway ? `${record.distance_to_subway}m` : '未知'}
          </div>
        </div>
      ),
    },
    {
      title: '💰 价格',
      dataIndex: 'price',
      key: 'price',
      width: 120,
      render: (price: number) => (
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#f5222d' }}>
            ¥{price.toLocaleString()}
          </div>
        </div>
      ),
      sorter: true,
      sortOrder: sortField === 'price' ? sortOrder : null,
    },
    {
      title: '📐 面积',
      dataIndex: 'area',
      key: 'area',
      width: 100,
      render: (area: number) => (
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '16px', fontWeight: 'bold' }}>
            {area}㎡
          </div>
        </div>
      ),
      sorter: true,
      sortOrder: sortField === 'area' ? sortOrder : null,
    },
    {
      title: '⭐ 综合评分',
      dataIndex: 'overall_score',
      key: 'overall_score',
      width: 150,
      render: (score: number) => {
        const { level, color, icon } = getScoreLevel(score);
        return (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color }}>
              {score.toFixed(4)}
            </div>
            <Tag color={color} icon={icon}>
              {level}
            </Tag>
            <Progress
              percent={Math.round(score * 100)}
              size="small"
              showInfo={false}
              strokeColor={color}
            />
          </div>
        );
      },
      sorter: true,
      sortOrder: sortField === 'overall_score' ? sortOrder : null,
    },
    {
      title: '🎯 算法评分',
      dataIndex: 'algorithm',
      key: 'algorithm',
      width: 120,
      render: (algorithm: string) => (
        <Tag color="blue" style={{ fontSize: '12px' }}>
          {algorithm}
        </Tag>
      ),
    },
    {
      title: '📊 详细评分',
      dataIndex: 'detailed_scores',
      key: 'detailed_scores',
      width: 200,
      render: (_, record: House) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>💰 价格:</span>
            <span style={{ fontWeight: 'bold', color: record.price_score >= 0.6 ? '#52c41a' : '#ff4d4f' }}>
              {record.price_score.toFixed(3)}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>📐 面积:</span>
            <span style={{ fontWeight: 'bold', color: record.area_score >= 0.6 ? '#52c41a' : '#ff4d4f' }}>
              {record.area_score.toFixed(3)}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>🏢 楼层:</span>
            <span style={{ fontWeight: 'bold', color: record.floor_score >= 0.6 ? '#52c41a' : '#ff4d4f' }}>
              {record.floor_score.toFixed(3)}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>🚇 交通:</span>
            <span style={{ fontWeight: 'bold', color: record.transportation_score >= 0.6 ? '#52c41a' : '#ff4d4f' }}>
              {record.transportation_score.toFixed(3)}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>🏠 类型:</span>
            <span style={{ fontWeight: 'bold', color: record.house_type_score >= 0.6 ? '#52c41a' : '#ff4d4f' }}>
              {record.house_type_score.toFixed(3)}
            </span>
          </div>
        </div>
      ),
    },
    {
      title: '操作',
      key: 'actions',
      width: 120,
      render: (_, record: House) => (
        <Space direction="vertical" size="small">
          <Button
            type="text"
            size="small"
            icon={expandedRows.has(record.id) ? <EyeOutlined /> : <EyeOutlined />}
            onClick={() => toggleExpanded(record.id)}
          >
            {expandedRows.has(record.id) ? '收起' : '详情'}
          </Button>
          <Button
            type="text"
            size="small"
            icon={favoriteHouses.has(record.id) ? <HeartFilled style={{ color: '#f5222d' }} /> : <HeartOutlined />}
            onClick={() => toggleFavorite(record.id)}
          >
            {favoriteHouses.has(record.id) ? '已收藏' : '收藏'}
          </Button>
        </Space>
      ),
    },
  ];

  // 处理表格排序变化
  const handleTableChange = (pagination: any, filters: any, sorter: any) => {
    if (sorter.field) {
      handleSort(sorter.field, sorter.order);
    }
  };

  // 展开行渲染
  const expandedRowRender = (record: House) => (
    <Descriptions
      title={`${record.title} - 详细信息`}
      bordered
      size="small"
      column={2}
      style={{ margin: '16px' }}
    >
      <Descriptions.Item label="房源ID">{record.id}</Descriptions.Item>
      <Descriptions.Item label="数据来源">{record.data_source}</Descriptions.Item>
      <Descriptions.Item label="城市">{record.city}</Descriptions.Item>
      <Descriptions.Item label="区域">{record.district}</Descriptions.Item>
      <Descriptions.Item label="地址" span={2}>{record.address}</Descriptions.Item>
      <Descriptions.Item label="价格">¥{record.price.toLocaleString()}</Descriptions.Item>
      <Descriptions.Item label="面积">{record.area}㎡</Descriptions.Item>
      <Descriptions.Item label="楼层">{record.floor || '未知'}</Descriptions.Item>
      <Descriptions.Item label="房屋类型">{record.house_type || '未知'}</Descriptions.Item>
      <Descriptions.Item label="距地铁距离">{record.distance_to_subway ? `${record.distance_to_subway}m` : '未知'}</Descriptions.Item>
      <Descriptions.Item label="创建时间">{record.created_at}</Descriptions.Item>
      
      <Descriptions.Item label="综合评分" span={2}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: '18px', fontWeight: 'bold' }}>{record.overall_score.toFixed(4)}</span>
          <Rate disabled defaultValue={Math.round(record.overall_score * 5)} />
        </div>
      </Descriptions.Item>
      
      <Descriptions.Item label="价格评分">
        <Progress percent={Math.round(record.price_score * 100)} size="small" />
      </Descriptions.Item>
      <Descriptions.Item label="面积评分">
        <Progress percent={Math.round(record.area_score * 100)} size="small" />
      </Descriptions.Item>
      <Descriptions.Item label="楼层评分">
        <Progress percent={Math.round(record.floor_score * 100)} size="small" />
      </Descriptions.Item>
      <Descriptions.Item label="交通评分">
        <Progress percent={Math.round(record.transportation_score * 100)} size="small" />
      </Descriptions.Item>
      <Descriptions.Item label="房屋类型评分">
        <Progress percent={Math.round(record.house_type_score * 100)} size="small" />
      </Descriptions.Item>
    </Descriptions>
  );

  return (
    <div style={{ padding: '24px', backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      {/* 页面标题 */}
      <Card style={{ marginBottom: '24px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        <div style={{ textAlign: 'center' }}>
          <Title level={2} style={{ 
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '8px'
          }}>
            🏆 房源推荐结果展示
          </Title>
          <Paragraph style={{ fontSize: '16px', color: '#666' }}>
            基于{selectedAlgorithm}算法的加权计算结果，按综合评分从高到低排列
          </Paragraph>
        </div>
      </Card>

      {/* 统计信息 */}
      <Row gutter={16} style={{ marginBottom: '24px' }}>
        <Col span={6}>
          <Card style={{ borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <Statistic
              title="推荐房源总数"
              value={filteredResults.length}
              prefix={<HomeOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card style={{ borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <Statistic
              title="优秀房源(≥0.8)"
              value={filteredResults.filter(h => h.overall_score >= 0.8).length}
              prefix={<TrophyOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card style={{ borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <Statistic
              title="平均评分"
              value={filteredResults.length > 0 ? (filteredResults.reduce((sum, h) => sum + h.overall_score, 0) / filteredResults.length).toFixed(3) : 0}
              prefix={<StarOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card style={{ borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <Statistic
              title="算法类型"
              value={selectedAlgorithm}
              prefix={<BankOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 筛选和操作区域 */}
      <Card style={{ marginBottom: '24px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        <Row gutter={16} align="middle" style={{ marginBottom: '16px' }}>
          <Col span={6}>
            <Search
              placeholder="搜索房源标题、地址或区域"
              onSearch={handleSearch}
              style={{ width: '100%' }}
              allowClear
            />
          </Col>
          <Col span={4}>
            <Select
              placeholder="排序字段"
              value={sortField}
              onChange={(value) => setSortField(value)}
              style={{ width: '100%' }}
            >
              <Option value="overall_score">综合评分</Option>
              <Option value="price">价格</Option>
              <Option value="area">面积</Option>
              <Option value="rank">排名</Option>
            </Select>
          </Col>
          <Col span={4}>
            <Select
              placeholder="排序方式"
              value={sortOrder}
              onChange={(value) => setSortOrder(value)}
              style={{ width: '100%' }}
            >
              <Option value="descend">降序</Option>
              <Option value="ascend">升序</Option>
            </Select>
          </Col>
          <Col span={4}>
            <Button
              type="primary"
              icon={<SortDescendingOutlined />}
              onClick={() => handleSort(sortField, 'descend')}
              style={{ width: '100%' }}
            >
              高分优先
            </Button>
          </Col>
          <Col span={6}>
            <Space>
              <Button
                icon={<DownloadOutlined />}
                onClick={exportResults}
                style={{ borderRadius: '8px' }}
              >
                导出结果
              </Button>
              <Button
                icon={<ShareAltOutlined />}
                style={{ borderRadius: '8px' }}
              >
                分享结果
              </Button>
            </Space>
          </Col>
        </Row>

        {/* 价格和分数范围筛选 */}
        <Row gutter={16}>
          <Col span={12}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>价格范围:</span>
              <Input
                placeholder="最低价格"
                type="number"
                value={priceRange[0]}
                onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                style={{ width: '120px' }}
              />
              <span>-</span>
              <Input
                placeholder="最高价格"
                type="number"
                value={priceRange[1]}
                onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                style={{ width: '120px' }}
              />
              <Button
                size="small"
                onClick={() => handlePriceRangeChange(priceRange)}
                style={{ borderRadius: '6px' }}
              >
                应用
              </Button>
            </div>
          </Col>
          <Col span={12}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>分数范围:</span>
              <Input
                placeholder="最低分数"
                type="number"
                step="0.1"
                min="0"
                max="1"
                value={scoreRange[0]}
                onChange={(e) => setScoreRange([Number(e.target.value), scoreRange[1]])}
                style={{ width: '120px' }}
              />
              <span>-</span>
              <Input
                placeholder="最高分数"
                type="number"
                step="0.1"
                min="0"
                max="1"
                value={scoreRange[1]}
                onChange={(e) => setScoreRange([scoreRange[0], Number(e.target.value)])}
                style={{ width: '120px' }}
              />
              <Button
                size="small"
                onClick={() => handleScoreRangeChange(scoreRange)}
                style={{ borderRadius: '6px' }}
              >
                应用
              </Button>
            </div>
          </Col>
        </Row>
      </Card>

      {/* 权重和偏好信息 */}
      {Object.keys(weights).length > 0 && (
        <Card style={{ marginBottom: '24px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <Collapse defaultActiveKey={['1']} ghost>
            <Panel header="📊 算法权重配置" key="1">
              <Row gutter={16}>
                <Col span={4}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#f5222d' }}>
                      💰 价格权重
                    </div>
                    <div style={{ fontSize: '20px', fontWeight: 'bold' }}>
                      {Math.round(weights.price * 100)}%
                    </div>
                  </div>
                </Col>
                <Col span={4}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#1890ff' }}>
                      📐 面积权重
                    </div>
                    <div style={{ fontSize: '20px', fontWeight: 'bold' }}>
                      {Math.round(weights.area * 100)}%
                    </div>
                  </div>
                </Col>
                <Col span={4}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#faad14' }}>
                      🏢 楼层权重
                    </div>
                    <div style={{ fontSize: '20px', fontWeight: 'bold' }}>
                      {Math.round(weights.floor * 100)}%
                    </div>
                  </div>
                </Col>
                <Col span={4}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#52c41a' }}>
                      🚇 交通权重
                    </div>
                    <div style={{ fontSize: '20px', fontWeight: 'bold' }}>
                      {Math.round(weights.transportation * 100)}%
                    </div>
                  </div>
                </Col>
                <Col span={4}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#722ed1' }}>
                      🏠 类型权重
                    </div>
                    <div style={{ fontSize: '20px', fontWeight: 'bold' }}>
                      {Math.round(weights.house_type * 100)}%
                    </div>
                  </div>
                </Col>
                <Col span={4}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#1890ff' }}>
                      📊 权重总和
                    </div>
                    <div style={{ fontSize: '20px', fontWeight: 'bold' }}>
                      {Math.round((weights.price + weights.area + weights.floor + weights.transportation + weights.house_type) * 100)}%
                    </div>
                  </div>
                </Col>
              </Row>
            </Panel>
          </Collapse>
        </Card>
      )}

      {/* 用户偏好信息 */}
      {Object.keys(userPreferences).length > 0 && (
        <Card style={{ marginBottom: '24px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <Collapse defaultActiveKey={['1']} ghost>
            <Panel header="💝 用户偏好设置" key="1">
              <Row gutter={16}>
                <Col span={6}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '14px', color: '#666' }}>预期价格</div>
                    <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#f5222d' }}>
                      ¥{userPreferences.expected_price?.toLocaleString() || '未设置'}
                    </div>
                  </div>
                </Col>
                <Col span={6}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '14px', color: '#666' }}>最佳面积</div>
                    <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#1890ff' }}>
                      {userPreferences.expected_area || '未设置'}㎡
                    </div>
                  </div>
                </Col>
                <Col span={6}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '14px', color: '#666' }}>最佳楼层</div>
                    <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#faad14' }}>
                      {userPreferences.expected_floor || '未设置'}层
                    </div>
                  </div>
                </Col>
                <Col span={6}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '14px', color: '#666' }}>预期房屋类型</div>
                    <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#722ed1' }}>
                      {userPreferences.expected_house_type || '未设置'}
                    </div>
                  </div>
                </Col>
              </Row>
            </Panel>
          </Collapse>
        </Card>
      )}

      {/* 结果表格 */}
      <Card style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        <div style={{ marginBottom: '16px' }}>
          <Title level={4}>🏆 推荐结果排名</Title>
          <Paragraph style={{ color: '#666' }}>
            共找到 {filteredResults.length} 个房源，按 {sortField === 'overall_score' ? '综合评分' : sortField === 'price' ? '价格' : sortField === 'area' ? '面积' : '排名'} 
            {sortOrder === 'descend' ? '从高到低' : '从低到高'} 排列
          </Paragraph>
        </div>

        {filteredResults.length === 0 ? (
          <Empty
            description="暂无符合条件的房源"
            style={{ padding: '60px 0' }}
          />
        ) : (
          <Table
            columns={columns}
            dataSource={filteredResults}
            rowKey="id"
            pagination={{
              pageSize: 20,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) => `第 ${range[0]}-${range[1]} 条，共 ${total} 条`,
              pageSizeOptions: ['10', '20', '50', '100'],
            }}
            onChange={handleTableChange}
            expandable={{
              expandedRowRender,
              expandedRowKeys: Array.from(expandedRows),
              onExpand: (expanded, record) => {
                if (expanded) {
                  setExpandedRows(prev => new Set([...prev, record.id]));
                } else {
                  setExpandedRows(prev => {
                    const newSet = new Set(prev);
                    newSet.delete(record.id);
                    return newSet;
                  });
                }
              },
            }}
            rowClassName={(record, index) => {
              if (index < 3) return 'top-three-row';
              if (index < 10) return 'top-ten-row';
              return 'normal-row';
            }}
            loading={loading}
            size="middle"
            scroll={{ x: 1200 }}
          />
        )}
      </Card>

      {/* 自定义样式 */}
      <style>{`
        .top-three-row {
          background: linear-gradient(135deg, #fff7e6 0%, #fff2e8 100%) !important;
          border-left: 4px solid #fa8c16 !important;
        }
        .top-ten-row {
          background: linear-gradient(135deg, #f6ffed 0%, #f0f9ff 100%) !important;
          border-left: 4px solid #52c41a !important;
        }
        .normal-row {
          background: #ffffff !important;
        }
        .top-three-row:hover,
        .top-ten-row:hover,
        .normal-row:hover {
          background: #f5f5f5 !important;
        }
      `}</style>
    </div>
  );
};

export default ResultDisplayPage;
