import React, { useState, useEffect } from 'react';
import {
  Card,
  Button,
  Table,
  Tag,
  Space,
  Modal,
  Form,
  Input,
  Select,
  InputNumber,
  message,
  Row,
  Col,
  Statistic,
  Progress,
  Divider,
  Typography,
  Alert,
  Tooltip,
  Tabs,
  Upload,
  Switch,
  Rate,
  List,
  Avatar,
  Popconfirm,
  Badge,
  Spin,
  Empty
} from 'antd';
import { useTranslation } from 'react-i18next';
import {
  PlayCircleOutlined,
  StopOutlined,
  ReloadOutlined,
  SettingOutlined,
  EyeOutlined,
  MergeCellsOutlined,
  DeleteOutlined,
  InfoCircleOutlined,
  PlusOutlined,
  UploadOutlined,
  HeartOutlined,
  HeartFilled,
  DatabaseOutlined,
  UserAddOutlined,
  BugOutlined,
  StarOutlined,
  StarFilled,
  ExclamationCircleOutlined,
  CheckCircleOutlined,
  EditOutlined
} from '@ant-design/icons';
import axios from 'axios';
import { cities, getDistrictsByCity } from '../utils/cityDistrictMapping';

const { Title, Paragraph, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;
const { TabPane } = Tabs;

interface CrawlerStatus {
  is_running: boolean;
  crawlers: {
    [key: string]: {
      enabled: boolean;
      last_run: string | null;
      next_run: string | null;
    };
  };
  total_houses: number;
  source_statistics: {
    [key: string]: {
      count: number;
      average_price: number;
      price_range: {
        min: number;
        max: number;
      };
      average_quality: number;
    };
  };
}

interface House {
  id?: number;
  title: string;
  price: number;
  area: number;
  rooms: number;
  district: string;
  address: string;
  building_type: string;
  orientation: string;
  floor: string;
  decoration: string;
  heating: string;
  air_conditioning: boolean;
  balcony: boolean;
  elevator: boolean;
  subway_distance?: number;
  bus_stops?: number;
  parking?: boolean;
  schools?: number;
  hospitals?: number;
  shopping_centers?: number;
  parks?: number;
  source: string;
  is_favorite?: boolean;
  favorite_note?: string;
  favorite_rating?: number;
  city?: string; // Added for manual input
}

interface FavoriteHouse extends House {
  favorite_id: string;
  added_at: string;
  note: string;
  rating: number;
}

const DataManagementPage: React.FC = () => {
  const { t } = useTranslation();
  const [crawlerStatus, setCrawlerStatus] = useState<CrawlerStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [startModalVisible, setStartModalVisible] = useState(false);
  const [manualInputModalVisible, setManualInputModalVisible] = useState(false);
  const [importModalVisible, setImportModalVisible] = useState(false);
  const [favorites, setFavorites] = useState<FavoriteHouse[]>([]);
  const [form] = Form.useForm();
  const [importForm] = Form.useForm();
  const [activeTab, setActiveTab] = useState('crawler');
  const [favoriteModalVisible, setFavoriteModalVisible] = useState(false);
  const [favoriteForm] = Form.useForm();

  // 房源管理相关状态
  const [houses, setHouses] = useState<House[]>([]);
  const [houseModalVisible, setHouseModalVisible] = useState(false);
  const [editingHouse, setEditingHouse] = useState<House | null>(null);
  const [houseForm] = Form.useForm();
  const [selectedHouseIds, setSelectedHouseIds] = useState<string[]>([]);
  const [houseLoading, setHouseLoading] = useState(false);
  const [housePagination, setHousePagination] = useState({
    current: 1,
    pageSize: 20,
    total: 0
  });

  // 删除所有房源模态框
  const [deleteAllModalVisible, setDeleteAllModalVisible] = useState(false);
  
  // 强制更新状态，用于触发重新渲染
  const [forceUpdate, setForceUpdate] = useState(false);

  // 获取当前城市对应的城区列表
  const getCurrentDistricts = () => {
    const cityValue = form.getFieldValue('city');
    if (!cityValue) return [];
    const districts = getDistrictsByCity(cityValue);
    console.log(`城市 ${cityValue} 的城区列表:`, districts);
    return districts;
  };

  // 获取所有区域（用于"全部区域"选项）
  const getAllDistricts = () => {
    const allDistricts: string[] = [];
    cityOptions.forEach(city => {
      const cityDistricts = getDistrictsByCity(city.value);
      allDistricts.push(...cityDistricts);
    });
    return [...new Set(allDistricts)]; // 去重
  };

  // 处理城市选择变化
  const handleCityChange = (city: string) => {
    form.setFieldsValue({ district: undefined }); // 重置城区选择
    // 强制重新渲染以更新区域选项
    setForceUpdate(prev => !prev);
  };

  // 处理爬虫选择变化
  const handleCrawlerChange = (crawler: string) => {
    form.setFieldsValue({ mock_config: undefined }); // 重置模拟数据配置
  };

  // 城市选项
  const cityOptions = [
    { value: '北京', label: '北京' },
    { value: '上海', label: '上海' },
    { value: '广州', label: '广州' },
    { value: '深圳', label: '深圳' }
  ];

  // 房源表格列定义
  const getHouseColumns = () => [
    {
      title: '房源信息',
      key: 'info',
      width: 300,
      render: (record: House) => (
        <div>
          <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>{record.title}</div>
          <div style={{ color: '#666', fontSize: '12px' }}>
            {record.city || '未知城市'} · {record.district || '未知区域'} · {record.rooms}室 · {record.area}㎡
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
      title: '数据来源',
      dataIndex: 'source',
      key: 'source',
      width: 100,
      render: (source: string) => (
        <Tag color={source === 'manual' ? 'blue' : source === 'beike' ? 'green' : 'orange'}>
          {source === 'manual' ? '手动' : source === 'beike' ? '贝壳' : source === 'lianjia' ? '链家' : source}
        </Tag>
      ),
    },
    {
      title: '创建时间',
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
      title: '操作',
      key: 'action',
      width: 150,
      render: (record: House) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => editHouse(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个房源吗？"
            onConfirm={() => deleteHouse(record.id!)}
            okText="确定"
            cancelText="取消"
          >
            <Button
              type="link"
              size="small"
              danger
              icon={<DeleteOutlined />}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // 获取爬虫状态
  const fetchCrawlerStatus = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/crawler/status');
      if (response.data.success) {
        setCrawlerStatus(response.data.data);
        message.success('爬虫状态获取成功');
      } else {
        message.error(response.data.error || '获取爬虫状态失败');
      }
    } catch (error) {
      console.error('获取爬虫状态失败:', error);
      message.error('获取爬虫状态失败，请检查网络连接');
    } finally {
      setLoading(false);
    }
  };

  // 获取收藏房源
  const fetchFavorites = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/favorites');
      if (response.data.success) {
        setFavorites(response.data.data.favorites || []);
        message.success('收藏房源获取成功');
      } else {
        message.error(response.data.error || '获取收藏房源失败');
      }
    } catch (error) {
      console.error('获取收藏房源失败:', error);
      message.error('获取收藏房源失败，请检查网络连接');
    } finally {
      setLoading(false);
    }
  };

  // 获取房源列表
  const fetchHouses = async (page = 1, pageSize = 20, filters = {}) => {
    try {
      setHouseLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        per_page: pageSize.toString(),
        ...filters
      });
      
      const response = await axios.get(`/api/houses?${params}`);
      if (response.data.success) {
        setHouses(response.data.data.houses || []);
        setHousePagination({
          current: page,
          pageSize,
          total: response.data.data.total || 0
        });
      } else {
        message.error(response.data.error || '获取房源列表失败');
      }
    } catch (error) {
      console.error('获取房源列表失败:', error);
      message.error('获取房源列表失败，请检查网络连接');
    } finally {
      setHouseLoading(false);
    }
  };

  // 创建或更新房源
  const saveHouse = async (values: any) => {
    try {
      setHouseLoading(true);
      
      if (editingHouse) {
        // 更新房源
        const response = await axios.put(`/api/houses/${editingHouse.id}`, values);
        if (response.data.success) {
          message.success('房源更新成功');
          setHouseModalVisible(false);
          setEditingHouse(null);
          houseForm.resetFields();
          fetchHouses(housePagination.current, housePagination.pageSize);
        } else {
          message.error(response.data.error || '房源更新失败');
        }
      } else {
        // 创建房源
        const response = await axios.post('/api/houses', values);
        if (response.data.success) {
          message.success('房源创建成功');
          setHouseModalVisible(false);
          houseForm.resetFields();
          fetchHouses(housePagination.current, housePagination.pageSize);
        } else {
          message.error(response.data.error || '房源创建失败');
        }
      }
    } catch (error) {
      console.error('保存房源失败:', error);
      message.error('保存房源失败，请检查网络连接');
    } finally {
      setHouseLoading(false);
    }
  };

  // 删除房源
  const deleteHouse = async (houseId: number) => {
    try {
      const response = await axios.delete(`/api/houses/${houseId}`);
      if (response.data.success) {
        message.success('房源删除成功');
        fetchHouses(housePagination.current, housePagination.pageSize);
      } else {
        message.error(response.data.error || '房源删除失败');
      }
    } catch (error) {
      console.error('删除房源失败:', error);
      message.error('删除房源失败，请检查网络连接');
    }
  };

  // 批量删除房源
  const batchDeleteHouses = async () => {
    if (selectedHouseIds.length === 0) {
      message.warning('请选择要删除的房源');
      return;
    }

    try {
      setLoading(true);
      // 将string类型的ID转换为number类型
      const numericIds = selectedHouseIds.map(id => parseInt(id));
      
      console.log('批量删除房源，ID列表:', numericIds);
      
      const response = await axios.delete('/api/houses/batch', {
        data: { house_ids: numericIds },
        timeout: 30000 // 增加超时时间到30秒
      });
      
      console.log('批量删除响应:', response.data);
      
      if (response.data.success) {
        message.success(`成功删除${response.data.data.deleted_count}套房源`);
        setSelectedHouseIds([]);
        // 刷新房源列表
        fetchHouses(housePagination.current, housePagination.pageSize);
        // 刷新爬虫状态
        fetchCrawlerStatus();
      } else {
        message.error(response.data.error || '批量删除失败');
      }
    } catch (error: any) {
      console.error('批量删除失败:', error);
      
      if (error.response) {
        // 服务器响应了错误状态码
        if (error.response.status === 400) {
          message.error(`请求参数错误: ${error.response.data?.error || '请检查房源ID列表'}`);
        } else if (error.response.status === 500) {
          message.error(`服务器内部错误: ${error.response.data?.error || '请稍后重试'}`);
        } else {
          message.error(`批量删除失败: ${error.response.status} - ${error.response.data?.error || error.response.statusText}`);
        }
      } else if (error.request) {
        // 请求已发出但没有收到响应
        message.error('批量删除请求无响应，请检查网络连接或稍后重试');
      } else if (error.code === 'ECONNABORTED') {
        // 请求超时
        message.error('批量删除请求超时，请稍后重试');
      } else {
        // 其他错误
        message.error(`批量删除失败: ${error.message || '未知错误'}`);
      }
    } finally {
      setLoading(false);
    }
  };

  // 编辑房源
  const editHouse = (house: House) => {
    setEditingHouse(house);
    houseForm.setFieldsValue(house);
    setHouseModalVisible(true);
  };

  // 新建房源
  const createHouse = () => {
    setEditingHouse(null);
    houseForm.resetFields();
    setHouseModalVisible(true);
  };

  // 启动爬虫
  const startCrawler = async (values: any) => {
    try {
      setLoading(true);
      
      // 构建爬虫请求数据
      const crawlerData: any = {
        crawler: values.crawler,
        city: values.city,
        max_pages: values.max_pages
      };
      
      // 如果是模拟数据，添加特殊配置
      if (values.crawler === 'mock') {
        crawlerData.mock_config = {
          count: values.mock_count || 50,
          quality: values.mock_quality || 'high',
          price_range: values.mock_price_range || 'realistic',
          area_range: values.mock_area_range || 'realistic',
          features: values.mock_features || []
        };
      }
      
      console.log('启动爬虫，配置:', crawlerData);
      
      const response = await axios.post('/api/crawler/start', crawlerData);
      if (response.data.success) {
        message.success('爬虫启动成功');
        setStartModalVisible(false);
        form.resetFields();
        fetchCrawlerStatus();
        
        // 如果是模拟数据，显示详细信息
        if (values.crawler === 'mock') {
          const mockConfig = crawlerData.mock_config;
          message.info(
            `模拟数据生成中：${mockConfig.count}套房源，${mockConfig.quality}质量，${mockConfig.price_range}价格，${mockConfig.area_range}面积`
          );
        }
      } else {
        message.error(response.data.error || '爬虫启动失败');
      }
    } catch (error: any) {
      console.error('爬虫启动失败:', error);
      
      if (error.response) {
        if (error.response.status === 400) {
          message.error(`请求参数错误: ${error.response.data?.error || '请检查配置参数'}`);
        } else if (error.response.status === 500) {
          message.error(`服务器内部错误: ${error.response.data?.error || '请稍后重试'}`);
        } else {
          message.error(`爬虫启动失败: ${error.response.status} - ${error.response.data?.error || error.response.statusText}`);
        }
      } else if (error.request) {
        message.error('爬虫启动请求无响应，请检查网络连接或稍后重试');
      } else {
        message.error(`爬虫启动失败: ${error.message || '未知错误'}`);
      }
    } finally {
      setLoading(false);
    }
  };

  // 手动添加房源
  const addManualHouse = async (values: House) => {
    try {
      setLoading(true);
      const houseData = {
        ...values,
        source: 'manual',
        source_id: `manual_${Date.now()}`,
        url: '',
        created_at: new Date().toISOString()
      };

      const response = await axios.post('/api/houses', houseData);
      if (response.data.success) {
        message.success('房源添加成功');
        setManualInputModalVisible(false);
        form.resetFields();
        fetchCrawlerStatus();
      } else {
        message.error(response.data.error || '房源添加失败');
      }
    } catch (error) {
      message.error('房源添加失败');
    } finally {
      setLoading(false);
    }
  };

  // 导入数据库
  const importDatabase = async (values: any) => {
    try {
      setLoading(true);
      const response = await axios.post('/api/import/database', values);
      if (response.data.success) {
        message.success('数据库导入成功');
        setImportModalVisible(false);
        importForm.resetFields();
        fetchCrawlerStatus();
      } else {
        message.error(response.data.error || '数据库导入失败');
      }
    } catch (error) {
      message.error('数据库导入失败');
    } finally {
      setLoading(false);
    }
  };

  // 收藏房源
  const toggleFavorite = async (house: House, note: string = '', rating: number = 5) => {
    try {
      if (house.is_favorite) {
        // 取消收藏
        await axios.delete(`/api/favorites/${house.id}`);
        message.success('已取消收藏');
      } else {
        // 添加收藏
        const favoriteData = {
          house_id: house.id,
          note,
          rating
        };
        await axios.post('/api/favorites', favoriteData);
        message.success('已添加到收藏');
      }
      fetchFavorites();
    } catch (error) {
      message.error('操作失败');
    }
  };

  // 删除收藏
  const removeFavorite = async (favoriteId: string) => {
    try {
      await axios.delete(`/api/favorites/${favoriteId}`);
      message.success('已删除收藏');
      fetchFavorites();
    } catch (error) {
      message.error('删除失败');
    }
  };

  // 添加到收藏
  const addToFavorite = async (values: { note: string; rating: number }) => {
    try {
      setLoading(true);
      const house = form.getFieldsValue(); // 获取当前房源的完整信息
      const favoriteData = {
        house_id: house.id, // 假设 house 对象中包含 id
        note: values.note,
        rating: values.rating
      };
      await axios.post('/api/favorites', favoriteData);
      message.success('已添加到收藏');
      setFavoriteModalVisible(false);
      favoriteForm.resetFields();
      fetchFavorites();
    } catch (error) {
      message.error('添加到收藏失败');
    } finally {
      setLoading(false);
    }
  };

  // 删除所有房源
  const deleteAllHouses = async () => {
    try {
      setLoading(true);
      
      // 增加超时时间和重试机制
      const response = await axios.delete('/api/houses/all', {
        timeout: 60000, // 60秒超时
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (response.data.success) {
        message.success(`所有房源已删除，共删除${response.data.data?.deleted_count || 0}套`);
        setHousePagination({ ...housePagination, total: 0 });
        setHouses([]);
        setSelectedHouseIds([]);
        fetchCrawlerStatus();
      } else {
        message.error(response.data.error || '删除所有房源失败');
      }
    } catch (error: any) {
      console.error('删除所有房源失败:', error);
      
      // 详细的错误处理
      if (error.response) {
        // 服务器响应了错误状态码
        if (error.response.status === 500) {
          message.error(`服务器内部错误: ${error.response.data?.error || '请稍后重试'}`);
        } else if (error.response.status === 404) {
          message.error('删除接口不存在，请检查后端服务');
        } else {
          message.error(`删除失败: ${error.response.status} - ${error.response.data?.error || error.response.statusText}`);
        }
      } else if (error.request) {
        // 请求已发出但没有收到响应
        message.error('删除请求无响应，请检查网络连接或稍后重试');
      } else if (error.code === 'ECONNABORTED') {
        // 请求超时
        message.error('删除请求超时，请稍后重试');
      } else {
        // 其他错误
        message.error(`删除失败: ${error.message || '未知错误'}`);
      }
    } finally {
      setLoading(false);
      setDeleteAllModalVisible(false);
    }
  };

  useEffect(() => {
    fetchCrawlerStatus();
    fetchFavorites();
    fetchHouses(); // 初始化房源列表
  }, []);

  const crawlerColumns = [
    {
      title: '爬虫名称',
      dataIndex: 'name',
      key: 'name',
      render: (name: string) => (
        <Space>
          <BugOutlined />
          <span>{name === 'beike' ? '贝壳找房' : name === 'lianjia' ? '链家' : '模拟数据'}</span>
        </Space>
      ),
    },
    {
      title: '状态',
      dataIndex: 'enabled',
      key: 'enabled',
      render: (enabled: boolean) => (
        <Tag color={enabled ? 'green' : 'red'}>
          {enabled ? '启用' : '禁用'}
        </Tag>
      ),
    },
    {
      title: '上次运行',
      dataIndex: 'last_run',
      key: 'last_run',
      render: (lastRun: string | null) => (
        <span>{lastRun ? new Date(lastRun).toLocaleString() : '从未运行'}</span>
      ),
    },
    {
      title: '下次运行',
      dataIndex: 'next_run',
      key: 'next_run',
      render: (nextRun: string | null) => (
        <span>{nextRun ? new Date(nextRun).toLocaleString() : '-'}</span>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (record: any) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={<PlayCircleOutlined />}
            onClick={() => {
              form.setFieldsValue({ crawler: record.name });
              setStartModalVisible(true);
            }}
          >
            启动
          </Button>
        </Space>
      ),
    },
  ];

  const favoriteColumns = [
    {
      title: '房源信息',
      key: 'info',
      render: (record: FavoriteHouse) => (
        <div>
          <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>{record.title}</div>
                     <div style={{ color: '#666', fontSize: '12px' }}>
             {record.city || '未知城市'} · {record.district || '未知区域'} · {record.rooms}室 · {record.area}㎡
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
      render: (price: number) => (
        <span style={{ color: '#f50', fontWeight: 'bold', fontSize: '16px' }}>
          ¥{price.toLocaleString()}
        </span>
      ),
    },
    {
      title: '收藏时间',
      dataIndex: 'added_at',
      key: 'added_at',
      render: (date: string) => (
        <span style={{ fontSize: '12px', color: '#666' }}>
          {new Date(date).toLocaleDateString()}
        </span>
      ),
    },
    {
      title: '评分',
      dataIndex: 'rating',
      key: 'rating',
      render: (rating: number) => (
        <Rate disabled defaultValue={rating} />
      ),
    },
    {
      title: t('dataManagementPage.note'),
      dataIndex: 'note',
      key: 'note',
      render: (note: string) => (
        <span style={{ fontSize: '12px', color: '#666' }}>
          {note || '-'}
        </span>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (record: FavoriteHouse) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<DeleteOutlined />}
            onClick={() => removeFavorite(record.favorite_id)}
          >
            {t('dataManagementPage.remove')}
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      <Title level={2}>
        <DatabaseOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
        {t('dataManagementPage.title')}
      </Title>
      <Paragraph>
        {t('dataManagementPage.subtitle')}
      </Paragraph>

      {/* 操作按钮区域 */}
      <div style={{ marginBottom: '24px' }}>
        <Row gutter={16} align="middle">
          <Col>
            <Button 
              type="primary" 
              icon={<ReloadOutlined />} 
              onClick={() => {
                fetchCrawlerStatus();
                fetchFavorites();
              }}
              loading={loading}
            >
              {t('dataManagementPage.refreshData')}
            </Button>
          </Col>
          <Col>
            <Button 
              icon={<SettingOutlined />} 
              onClick={() => setActiveTab('crawler')}
            >
              {t('dataManagementPage.crawlerManagement')}
            </Button>
          </Col>
          <Col>
            <Button 
              icon={<UserAddOutlined />} 
              onClick={() => setActiveTab('manual')}
            >
              {t('dataManagementPage.manualInput')}
            </Button>
          </Col>
          <Col>
            <Button 
              icon={<UploadOutlined />} 
              onClick={() => setActiveTab('import')}
            >
              {t('dataManagementPage.dataImport')}
            </Button>
          </Col>
          <Col>
            <Button 
              icon={<HeartOutlined />} 
              onClick={() => setActiveTab('favorites')}
            >
              {t('dataManagementPage.favoriteManagement')}
            </Button>
          </Col>
          <Col>
            <Button 
              icon={<DatabaseOutlined />} 
              onClick={() => setActiveTab('houses')}
            >
              {t('dataManagementPage.houseManagement')}
            </Button>
          </Col>
        </Row>
      </div>

      <Tabs activeKey={activeTab} onChange={setActiveTab}>
        {/* 爬虫管理 */}
        <TabPane tab={<span><BugOutlined />{t('dataManagementPage.crawlerManagement')}</span>} key="crawler">
          <Card title={t('dataManagementPage.crawlerStatusOverview')} style={{ marginBottom: '24px' }}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <Spin size="large" />
                <div style={{ marginTop: '16px', color: '#666' }}>正在获取爬虫状态...</div>
              </div>
            ) : crawlerStatus ? (
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12} lg={6}>
                  <Statistic
                    title={t('dataManagementPage.totalHouses')}
                    value={crawlerStatus.total_houses || 0}
                    prefix={<DatabaseOutlined />}
                    valueStyle={{ color: '#3f8600' }}
                  />
                </Col>
                {crawlerStatus.source_statistics && Object.entries(crawlerStatus.source_statistics).map(([source, stats]) => (
                  <Col xs={24} sm={12} lg={6} key={source}>
                    <Statistic
                      title={`${source === 'mock' ? t('dataManagementPage.mockData') : source === 'beike' ? t('dataManagementPage.beikeData') : t('dataManagementPage.lianjiaData')}${t('dataManagementPage.houseCount')}`}
                      value={stats.count}
                      prefix={<DatabaseOutlined />}
                      valueStyle={{ color: '#1890ff' }}
                    />
                  </Col>
                ))}
              </Row>
            ) : (
              <Empty
                description="暂无爬虫状态信息"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
            )}
          </Card>

          <Card title="爬虫列表">
            {loading ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <Spin size="large" />
                <div style={{ marginTop: '16px', color: '#666' }}>正在获取爬虫列表...</div>
              </div>
            ) : crawlerStatus?.crawlers ? (
              <Table
                columns={crawlerColumns}
                dataSource={Object.entries(crawlerStatus.crawlers).map(([name, config]) => ({
                  name,
                  ...config,
                }))}
                rowKey="name"
                pagination={false}
              />
            ) : (
              <Empty
                description="暂无爬虫信息"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
            )}
          </Card>
        </TabPane>

        {/* 手动输入 */}
        <TabPane tab={<span><UserAddOutlined />{t('dataManagementPage.manualInput')}</span>} key="manual">
          <Card title={t('dataManagementPage.manualAddHouse')}>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setManualInputModalVisible(true)}
            >
              添加新房源
            </Button>
          </Card>
        </TabPane>

        {/* 导入数据库 */}
        <TabPane tab={<span><UploadOutlined />{t('dataManagementPage.importDatabase')}</span>} key="import">
          <Card title={t('dataManagementPage.databaseImport')}>
            <Button
              type="primary"
              icon={<UploadOutlined />}
              onClick={() => setImportModalVisible(true)}
            >
              {t('dataManagementPage.importData')}
            </Button>
          </Card>
        </TabPane>

        {/* 收藏管理 */}
        <TabPane tab={<span><HeartOutlined />{t('dataManagementPage.favoriteManagement')}</span>} key="favorites">
          <Card title={t('dataManagementPage.myFavorites')}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <Spin size="large" />
                <div style={{ marginTop: '16px', color: '#666' }}>正在获取收藏房源...</div>
              </div>
            ) : favorites.length > 0 ? (
              <Table
                dataSource={favorites}
                columns={favoriteColumns}
                pagination={{ pageSize: 10 }}
                rowKey="favorite_id"
              />
            ) : (
              <Empty
                description="暂无收藏房源"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              >
                <Button type="primary" icon={<HeartOutlined />}>
                  去收藏房源
                </Button>
              </Empty>
            )}
          </Card>
        </TabPane>

        {/* 房源管理 */}
        <TabPane tab={<span><DatabaseOutlined />{t('dataManagementPage.houseManagement')}</span>} key="houses">
          <Card>
            <div style={{ marginBottom: 16 }}>
              <Space>
                <Button 
                  type="primary" 
                  icon={<PlusOutlined />} 
                  onClick={createHouse}
                >
                  新建房源
                </Button>
                <Button 
                  danger 
                  icon={<DeleteOutlined />} 
                  onClick={batchDeleteHouses}
                  disabled={selectedHouseIds.length === 0}
                  loading={loading}
                >
                  批量删除 ({selectedHouseIds.length})
                </Button>
                <Button 
                  danger 
                  icon={<DeleteOutlined />} 
                  onClick={() => setDeleteAllModalVisible(true)}
                  loading={loading}
                >
                  删除所有房源
                </Button>
                <Button 
                  icon={<ReloadOutlined />} 
                  onClick={() => fetchHouses(housePagination.current, housePagination.pageSize)}
                  loading={loading}
                >
                  刷新
                </Button>
              </Space>
            </div>
            
            <Table
              dataSource={houses}
              columns={getHouseColumns()}
              rowKey="id"
              loading={houseLoading}
              pagination={{
                ...housePagination,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) => `第 ${range[0]}-${range[1]} 条，共 ${total} 条`,
                onChange: (page, pageSize) => {
                  setHousePagination(prev => ({ ...prev, current: page, pageSize: pageSize || 20 }));
                  fetchHouses(page, pageSize || 20);
                }
              }}
              rowSelection={{
                selectedRowKeys: selectedHouseIds,
                onChange: (selectedRowKeys) => setSelectedHouseIds(selectedRowKeys as string[]),
                getCheckboxProps: (record) => ({
                  name: record.id?.toString() || '',
                }),
              }}
            />
          </Card>
        </TabPane>
      </Tabs>

      {/* 启动爬虫模态框 */}
      <Modal
        title="启动爬虫"
        open={startModalVisible}
        onCancel={() => setStartModalVisible(false)}
        footer={null}
        width={600}
      >
        <Form form={form} onFinish={startCrawler} layout="vertical">
          <Form.Item
            name="crawler"
            label="选择爬虫"
            rules={[{ required: true, message: '请选择爬虫' }]}
          >
            <Select placeholder="选择爬虫" onChange={handleCrawlerChange}>
              <Option value="beike">贝壳找房</Option>
              <Option value="lianjia">链家</Option>
              <Option value="mock">模拟数据</Option>
            </Select>
          </Form.Item>
          
          {/* 模拟数据特殊配置 */}
          {form.getFieldValue('crawler') === 'mock' && (
            <>
              <Form.Item
                name="mock_config"
                label="模拟数据配置"
              >
                <Card size="small" style={{ backgroundColor: '#f5f5f5' }}>
                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item
                        name="mock_count"
                        label="生成数量"
                        initialValue={50}
                      >
                        <InputNumber 
                          min={10} 
                          max={500} 
                          style={{ width: '100%' }}
                          placeholder="生成房源数量"
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        name="mock_quality"
                        label="数据质量"
                        initialValue="high"
                      >
                        <Select>
                          <Option value="low">低质量（基础信息）</Option>
                          <Option value="medium">中等质量（详细信息）</Option>
                          <Option value="high">高质量（完整信息）</Option>
                        </Select>
                      </Form.Item>
                    </Col>
                  </Row>
                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item
                        name="mock_price_range"
                        label="价格范围"
                        initialValue="realistic"
                      >
                        <Select>
                          <Option value="low">低价位（1000-5000）</Option>
                          <Option value="medium">中等价位（3000-8000）</Option>
                          <Option value="high">高价位（5000-15000）</Option>
                          <Option value="realistic">真实价位（根据城市）</Option>
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        name="mock_area_range"
                        label="面积范围"
                        initialValue="realistic"
                      >
                        <Select>
                          <Option value="small">小户型（20-60㎡）</Option>
                          <Option value="medium">中等户型（50-100㎡）</Option>
                          <Option value="large">大户型（80-150㎡）</Option>
                          <Option value="realistic">真实面积（根据房型）</Option>
                        </Select>
                      </Form.Item>
                    </Col>
                  </Row>
                  <Form.Item
                    name="mock_features"
                    label="特色功能"
                  >
                    <Select mode="multiple" placeholder="选择特色功能">
                      <Option value="subway">地铁房</Option>
                      <Option value="school">学区房</Option>
                      <Option value="park">公园房</Option>
                      <Option value="shopping">商圈房</Option>
                      <Option value="hospital">医院房</Option>
                      <Option value="airport">机场房</Option>
                    </Select>
                  </Form.Item>
                </Card>
              </Form.Item>
            </>
          )}
          
          <Form.Item
            name="city"
            label="选择城市"
          >
            <Select placeholder="选择城市" allowClear onChange={handleCityChange}>
              {cityOptions.map(city => (
                <Option key={city.value} value={city.value}>{city.label}</Option>
              ))}
            </Select>
          </Form.Item>
          
          {/* 调试信息 */}
          <div style={{ 
            fontSize: '12px', 
            color: '#666', 
            marginBottom: '8px',
            padding: '4px 8px',
            backgroundColor: '#f5f5f5',
            borderRadius: '4px'
          }}>
            {form.getFieldValue('city') ? (
              <>
                已选择城市: <strong>{form.getFieldValue('city')}</strong> | 
                可用区域: {getCurrentDistricts().length} 个
              </>
            ) : (
              <>
                未选择城市 | 可用区域: {getAllDistricts().length} 个 | 
                可选择"全部区域"或先选择城市
              </>
            )}
          </div>
          
          {/* 测试按钮 */}
          <div style={{ marginBottom: '8px' }}>
            <Button 
              size="small" 
              type="dashed" 
              onClick={() => {
                const city = form.getFieldValue('city');
                const district = form.getFieldValue('district');
                console.log('当前选择状态:', { city, district });
                console.log('城市区域:', city ? getCurrentDistricts() : getAllDistricts());
                message.info(`城市: ${city || '未选择'}, 区域: ${district || '未选择'}`);
              }}
            >
              测试选择状态
            </Button>
          </div>
          <Form.Item
            name="district"
            label="选择区域"
            rules={[{ required: true, message: '请选择区域' }]}
            help={!form.getFieldValue('city') ? '请先选择城市，或选择"全部区域"' : ''}
          >
            <Select 
              placeholder="请选择区域" 
              allowClear
              onChange={(value) => console.log('区域选择变化:', value)}
            >
              {/* 全部区域选项 */}
              <Option value="all">全部区域</Option>
              {/* 如果选择了城市，显示该城市的区域 */}
              {form.getFieldValue('city') && getCurrentDistricts().map(district => (
                <Option key={district} value={district}>
                  {district}
                </Option>
              ))}
              {/* 如果没有选择城市，显示所有区域 */}
              {!form.getFieldValue('city') && getAllDistricts().map(district => (
                <Option key={district} value={district}>
                  {district}
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="max_pages"
            label="最大页数"
            initialValue={3}
            tooltip="模拟数据模式下，此选项控制生成的数据量"
          >
            <InputNumber min={1} max={10} />
          </Form.Item>
          
          {/* 模拟数据说明 */}
          {form.getFieldValue('crawler') === 'mock' && (
            <Alert
              message="模拟数据说明"
              description="模拟数据功能将根据选择的城市和区域生成真实的房源数据，包括价格、面积、房型等信息的合理分布。生成的数据可用于系统测试、功能演示和数据分析。"
              type="info"
              showIcon
              style={{ marginBottom: 16 }}
            />
          )}
          
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                启动爬虫
              </Button>
              <Button onClick={() => setStartModalVisible(false)}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 收藏模态框 */}
      <Modal
        title="添加到收藏"
        open={favoriteModalVisible}
        onCancel={() => setFavoriteModalVisible(false)}
        footer={null}
      >
        <Form
          form={favoriteForm}
          layout="vertical"
          onFinish={addToFavorite}
        >
          <Form.Item
            name="note"
            label="备注"
            rules={[{ required: true, message: '请输入备注' }]}
          >
            <TextArea rows={4} placeholder="请输入收藏备注" />
          </Form.Item>
          <Form.Item
            name="rating"
            label="评分"
            rules={[{ required: true, message: '请选择评分' }]}
            initialValue={5}
          >
            <Rate />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                添加到收藏
              </Button>
              <Button onClick={() => setFavoriteModalVisible(false)}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 手动输入模态框 */}
      <Modal
        title={t('dataManagementPage.manualAddHouse')}
        open={manualInputModalVisible}
        onCancel={() => setManualInputModalVisible(false)}
        width={800}
        footer={null}
      >
        <Form form={form} onFinish={addManualHouse} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="title"
                label="房源标题"
                rules={[{ required: true, message: '请输入房源标题' }]}
              >
                <Input placeholder="请输入房源标题" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="price"
                label="月租金"
                rules={[{ required: true, message: '请输入月租金' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="请输入月租金"
                  min={0}
                  formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value: string | undefined) => value?.replace(/\¥\s?|(,*)/g, '') as any}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="area"
                label="面积(㎡)"
                rules={[{ required: true, message: '请输入面积' }]}
              >
                <InputNumber style={{ width: '100%' }} placeholder="请输入面积" min={0} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="rooms"
                label="房间数"
                rules={[{ required: true, message: '请输入房间数' }]}
              >
                <InputNumber style={{ width: '100%' }} placeholder="请输入房间数" min={1} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="city"
                label="城市"
                rules={[{ required: true, message: '请选择城市' }]}
              >
                <Select placeholder="请选择城市" onChange={handleCityChange}>
                  {cityOptions.map(city => (
                    <Option key={city.value} value={city.value}>{city.label}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="district"
                label="区域"
                rules={[{ required: true, message: '请选择区域' }]}
              >
                <Select placeholder="请选择区域">
                  {getCurrentDistricts().map(district => (
                    <Option key={district} value={district}>{district}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="address"
                label="详细地址"
                rules={[{ required: true, message: '请输入详细地址' }]}
              >
                <Input placeholder="请输入详细地址" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="building_type"
                label="建筑类型"
                rules={[{ required: true, message: '请选择建筑类型' }]}
              >
                <Select placeholder="请选择建筑类型">
                  <Option value="住宅">住宅</Option>
                  <Option value="公寓">公寓</Option>
                  <Option value="别墅">别墅</Option>
                  <Option value="平房">平房</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="orientation"
                label="朝向"
                rules={[{ required: true, message: '请选择朝向' }]}
              >
                <Select placeholder="请选择朝向">
                  <Option value="东">东</Option>
                  <Option value="南">南</Option>
                  <Option value="西">西</Option>
                  <Option value="北">北</Option>
                  <Option value="东南">东南</Option>
                  <Option value="西南">西南</Option>
                  <Option value="东北">东北</Option>
                  <Option value="西北">西北</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="floor"
                label="楼层"
                rules={[{ required: true, message: '请输入楼层' }]}
              >
                <Input placeholder="如：5层" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="decoration"
                label="装修情况"
                rules={[{ required: true, message: '请选择装修情况' }]}
              >
                <Select placeholder="请选择装修情况">
                  <Option value="精装">精装</Option>
                  <Option value="简装">简装</Option>
                  <Option value="毛坯">毛坯</Option>
                  <Option value="豪装">豪装</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="heating"
                label="供暖方式"
              >
                <Select placeholder="请选择供暖方式">
                  <Option value="集中供暖">集中供暖</Option>
                  <Option value="自采暖">自采暖</Option>
                  <Option value="地暖">地暖</Option>
                  <Option value="空调">空调</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="air_conditioning"
                label="空调"
                valuePropName="checked"
              >
                <Switch checkedChildren="有" unCheckedChildren="无" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="balcony"
                label="阳台"
                valuePropName="checked"
              >
                <Switch checkedChildren="有" unCheckedChildren="无" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="elevator"
                label="电梯"
                valuePropName="checked"
              >
                <Switch checkedChildren="有" unCheckedChildren="无" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="subway_distance"
                label="地铁距离(m)"
              >
                <InputNumber style={{ width: '100%' }} placeholder="距离地铁站" min={0} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="bus_stops"
                label="公交站数量"
              >
                <InputNumber style={{ width: '100%' }} placeholder="附近公交站" min={0} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                添加房源
              </Button>
              <Button onClick={() => setManualInputModalVisible(false)}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 导入数据库模态框 */}
      <Modal
        title={t('dataManagementPage.importDatabase')}
        open={importModalVisible}
        onCancel={() => setImportModalVisible(false)}
        footer={null}
      >
        <Form form={importForm} onFinish={importDatabase} layout="vertical">
          <Form.Item
            name="database_type"
            label="数据库类型"
            rules={[{ required: true, message: '请选择数据库类型' }]}
          >
            <Select placeholder="请选择数据库类型">
              <Option value="mysql">MySQL</Option>
              <Option value="postgresql">PostgreSQL</Option>
              <Option value="sqlite">SQLite</Option>
              <Option value="csv">CSV文件</Option>
              <Option value="excel">Excel文件</Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="connection_string"
            label="连接字符串"
            rules={[{ required: true, message: '请输入连接字符串' }]}
          >
            <Input placeholder="数据库连接字符串" />
          </Form.Item>
          <Form.Item
            name="table_name"
            label="表名"
            rules={[{ required: true, message: '请输入表名' }]}
          >
            <Input placeholder="房源数据表名" />
          </Form.Item>
          <Form.Item
            name="mapping"
            label="字段映射"
          >
            <TextArea
              rows={4}
              placeholder="JSON格式的字段映射，如：{'title': 'house_title', 'price': 'rent_price'}"
            />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                开始导入
              </Button>
              <Button onClick={() => setImportModalVisible(false)}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 房源编辑/创建模态框 */}
      <Modal
        title={editingHouse ? '编辑房源' : '新建房源'}
        open={houseModalVisible}
        onCancel={() => {
          setHouseModalVisible(false);
          setEditingHouse(null);
          houseForm.resetFields();
        }}
        width={800}
        footer={null}
      >
        <Form form={houseForm} onFinish={saveHouse} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="title"
                label="房源标题"
                rules={[{ required: true, message: '请输入房源标题' }]}
              >
                <Input placeholder="请输入房源标题" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="price"
                label="月租金"
                rules={[{ required: true, message: '请输入月租金' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="请输入月租金"
                  min={0}
                  formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value: string | undefined) => value?.replace(/\¥\s?|(,*)/g, '') as any}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="area"
                label="面积(㎡)"
                rules={[{ required: true, message: '请输入面积' }]}
              >
                <InputNumber style={{ width: '100%' }} placeholder="请输入面积" min={0} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="rooms"
                label="房间数"
                rules={[{ required: true, message: '请输入房间数' }]}
              >
                <InputNumber style={{ width: '100%' }} placeholder="请输入房间数" min={1} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="city"
                label="城市"
                rules={[{ required: true, message: '请选择城市' }]}
              >
                <Select placeholder="请选择城市" onChange={handleCityChange}>
                  {cityOptions.map(city => (
                    <Option key={city.value} value={city.value}>{city.label}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="district"
                label="区域"
                rules={[{ required: true, message: '请选择区域' }]}
              >
                <Select placeholder="请选择区域">
                  {getCurrentDistricts().map(district => (
                    <Option key={district} value={district}>{district}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="address"
                label="详细地址"
                rules={[{ required: true, message: '请输入详细地址' }]}
              >
                <Input placeholder="请输入详细地址" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="building_type"
                label="建筑类型"
                rules={[{ required: true, message: '请选择建筑类型' }]}
              >
                <Select placeholder="请选择建筑类型">
                  <Option value="住宅">住宅</Option>
                  <Option value="公寓">公寓</Option>
                  <Option value="别墅">别墅</Option>
                  <Option value="平房">平房</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="orientation"
                label="朝向"
                rules={[{ required: true, message: '请选择朝向' }]}
              >
                <Select placeholder="请选择朝向">
                  <Option value="东">东</Option>
                  <Option value="南">南</Option>
                  <Option value="西">西</Option>
                  <Option value="北">北</Option>
                  <Option value="东南">东南</Option>
                  <Option value="西南">西南</Option>
                  <Option value="东北">东北</Option>
                  <Option value="西北">西北</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="floor"
                label="楼层"
                rules={[{ required: true, message: '请输入楼层' }]}
              >
                <Input placeholder="如：5层" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="decoration"
                label="装修情况"
                rules={[{ required: true, message: '请选择装修情况' }]}
              >
                <Select placeholder="请选择装修情况">
                  <Option value="精装">精装</Option>
                  <Option value="简装">简装</Option>
                  <Option value="毛坯">毛坯</Option>
                  <Option value="豪装">豪装</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="heating"
                label="供暖方式"
              >
                <Select placeholder="请选择供暖方式">
                  <Option value="集中供暖">集中供暖</Option>
                  <Option value="自采暖">自采暖</Option>
                  <Option value="地暖">地暖</Option>
                  <Option value="空调">空调</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="air_conditioning"
                label="空调"
                valuePropName="checked"
              >
                <Switch checkedChildren="有" unCheckedChildren="无" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="balcony"
                label="阳台"
                valuePropName="checked"
              >
                <Switch checkedChildren="有" unCheckedChildren="无" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="elevator"
                label="电梯"
                valuePropName="checked"
              >
                <Switch checkedChildren="有" unCheckedChildren="无" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="subway_distance"
                label="地铁距离(m)"
              >
                <InputNumber style={{ width: '100%' }} placeholder="距离地铁站" min={0} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="bus_stops"
                label="公交站数量"
              >
                <InputNumber style={{ width: '100%' }} placeholder="附近公交站" min={0} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={houseLoading}>
                {editingHouse ? '更新房源' : '创建房源'}
              </Button>
              <Button onClick={() => {
                setHouseModalVisible(false);
                setEditingHouse(null);
                houseForm.resetFields();
              }}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 删除所有房源模态框 */}
      <Modal
        title="确认删除所有房源"
        open={deleteAllModalVisible}
        onCancel={() => setDeleteAllModalVisible(false)}
        onOk={deleteAllHouses}
        okText="确认删除"
        cancelText="取消"
        confirmLoading={loading}
      >
        <p>您确定要删除所有房源吗？此操作不可逆。</p>
      </Modal>
    </div>
  );
};

export default DataManagementPage;
