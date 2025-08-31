import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Form, 
  Slider, 
  Select, 
  Button, 
  Row, 
  Col, 
  Typography, 
  Table, 
  Tag, 
  Space,
  Divider,
  message,
  Spin,
  Checkbox,
  InputNumber,
  Tabs,
  Badge,
  Tooltip,
  Alert
} from 'antd';
import { 
  HeartOutlined, 
  TrophyOutlined, 
  StarOutlined, 
  EnvironmentOutlined,
  DatabaseOutlined,
  CloudDownloadOutlined,
  EditOutlined,
  HeartFilled,
  FilterOutlined,
  ReloadOutlined,
  SettingOutlined,
  ThunderboltOutlined,
  InfoCircleOutlined,
  DownloadOutlined,
  BarChartOutlined
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import axios from 'axios';

const { Title, Paragraph } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;

interface House {
  id: number;
  title: string;
  price: number;
  area: number;
  district: string;
  rooms: number;
  floor?: number; // 楼层
  house_type?: string; // 房屋种类：住宅、公寓、别墅、平房
  distance_to_subway?: number; // 距离地铁的距离（米）
  overall_score: number;
  price_score: number;
  area_score: number;
  floor_score: number; // 楼层评分
  transportation_score: number; // 交通评分（基于地铁距离）
  house_type_score: number; // 房屋种类评分
  source: string; // 数据来源
  city: string; // 城市
  // TOPSIS算法相关字段
  topsis_score?: number;
  topsis_rank?: number;
  distance_to_best?: number;
  distance_to_worst?: number;
  // Pareto分析相关字段
  pareto_rank?: number;
  is_pareto_optimal?: boolean;
  crowding_distance?: number;
  [key: string]: any;
}

interface CityDistrict {
  city: string;
  districts: string[];
}

const RecommendationPage: React.FC = () => {
  const { t } = useTranslation();
  // 表单实例
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<House[]>([]);
  const [paretoFrontier, setParetoFrontier] = useState<House[]>([]);
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('TOPSIS');
  
  // 添加CSS样式
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      .top-three-row {
        background: linear-gradient(135deg, #fff7e6 0%, #fff2e8 100%) !important;
        border-left: 4px solid #fa8c16 !important;
      }
      .top-three-row:hover {
        background: linear-gradient(135deg, #fff2e8 0%, #fff0f6 100%) !important;
      }
      .top-ten-row {
        background: linear-gradient(135deg, #f0f9ff 0%, #f6ffed 100%) !important;
        border-left: 4px solid #52c41a !important;
      }
      .top-ten-row:hover {
        background: linear-gradient(135deg, #f6ffed 0%, #f0f9ff 100%) !important;
      }
      .normal-row {
        border-left: 4px solid #d9d9d9 !important;
      }
      .normal-row:hover {
        background: #fafafa !important;
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
    };
  }, []);
  
  // 新增状态
  const [cities, setCities] = useState<string[]>([]);
  const [districts, setDistricts] = useState<string[]>([]);
  const [dataSources, setDataSources] = useState<string[]>([]);
  const [favoriteHouses, setFavoriteHouses] = useState<House[]>([]);
  const [availableHouses, setAvailableHouses] = useState<House[]>([]);
  const [selectedHouses, setSelectedHouses] = useState<number[]>([]);
  const [activeTab, setActiveTab] = useState('recommendation');
  
  // 算法对比相关状态
  const [showAlgorithmComparison, setShowAlgorithmComparison] = useState(false);
  const [algorithmComparisonLoading, setAlgorithmComparisonLoading] = useState(false);
  const [algorithmComparisonResult, setAlgorithmComparisonResult] = useState<any>(null);

  // 筛选条件状态
  const [filterConditions, setFilterConditions] = useState({
    city: '',
    district: [],
    data_sources: [],
    min_price: null,
    max_price: null,
    min_area: null,
    max_area: null
  });

  // 更新筛选条件状态
  const updateFilterConditions = () => {
    const formValues = form.getFieldsValue();
    setFilterConditions({
      city: formValues.city || '',
      district: formValues.district || [],
      data_sources: formValues.data_sources || [],
      min_price: formValues.min_price || null,
      max_price: formValues.max_price || null,
      min_area: formValues.min_area || null,
      max_area: formValues.max_area || null
    });
  };

  // 表单值变化处理
  const handleFormValuesChange = (changedValues: any, allValues: any) => {
    setFilterConditions({
      city: allValues.city || '',
      district: allValues.district || [],
      data_sources: allValues.data_sources || [],
      min_price: allValues.min_price || null,
      max_price: allValues.max_price || null,
      min_area: allValues.min_area || null,
      max_area: allValues.max_area || null
    });
  };

  // 默认权重 - 五项指标权重分配
  const defaultWeights = {
    price: 0.25,
    area: 0.25,
    floor: 0.2,
    transportation: 0.2,
    house_type: 0.1
  };

  // 初始化表单值
  useEffect(() => {
    form.setFieldsValue({
      algorithm: 'TOPSIS',
      n_recommendations: 10,
      weights: defaultWeights,
      // 用户喜好设置
      expected_price: 5000, // 心理预期价格
      expected_area: 80, // 最佳面积
      expected_floor: 6, // 最佳楼层
      expected_house_type: '住宅', // 预期房屋种类
      city: '北京',
      district: [],
      data_sources: ['crawler', 'database', 'mock'],
      min_price: undefined,
      max_price: undefined,
      min_area: undefined,
      max_area: undefined
    });
  }, [form]);

  const algorithms = [
    { value: 'TOPSIS', label: 'TOPSIS', description: '逼近理想解排序法' },
    { value: 'AHP', label: 'AHP', description: '层次分析法' },
    { value: 'ELECTRE', label: 'ELECTRE', description: '消除和选择转换算法' },
  ];

  // 城市区域映射
  const cityDistrictMapping: CityDistrict[] = [
    {
      city: '北京',
      districts: ['朝阳区', '海淀区', '西城区', '东城区', '丰台区', '石景山区', '昌平区', '大兴区', '通州区', '顺义区', '房山区', '门头沟区', '怀柔区', '平谷区', '密云区', '延庆区']
    },
    {
      city: '上海',
      districts: ['黄浦区', '徐汇区', '长宁区', '静安区', '普陀区', '虹口区', '杨浦区', '闵行区', '宝山区', '嘉定区', '浦东新区', '金山区', '松江区', '青浦区', '奉贤区', '崇明区']
    },
    {
      city: '广州',
      districts: ['越秀区', '海珠区', '荔湾区', '天河区', '白云区', '黄埔区', '番禺区', '花都区', '南沙区', '从化区', '增城区']
    },
    {
      city: '深圳',
      districts: ['福田区', '罗湖区', '南山区', '宝安区', '龙岗区', '盐田区', '龙华区', '坪山区', '光明区']
    }
  ];

      // 数据源选项
    const dataSourceOptions = [
      { value: 'crawler', label: '爬虫数据', icon: <CloudDownloadOutlined />, description: '从贝壳、链家等平台爬取的最新房源' },
      { value: 'database', label: '数据库', icon: <DatabaseOutlined />, description: '历史积累的房源数据' },
      { value: 'manual', label: '手动输入', icon: <EditOutlined />, description: '用户手动添加的房源信息' },
      { value: 'mock', label: '模拟数据', icon: <CloudDownloadOutlined />, description: '系统生成的模拟房源数据' },
    { value: 'favorite', label: '收藏房源', icon: <HeartFilled />, description: '用户收藏的房源' }
  ];

  // 获取当前城市对应的城区列表
  const getCurrentDistricts = (city: string) => {
    const cityData = cityDistrictMapping.find(item => item.city === city);
    return cityData ? cityData.districts : [];
  };

  // 获取指定城市下的所有区域
  const getDistrictsByCity = (city: string) => {
    const cityData = cityDistrictMapping.find(item => item.city === city);
    return cityData ? cityData.districts : [];
  };

  // 城市选择变化处理
  const handleCityChange = (city: string) => {
    console.log('城市选择变化:', city);
    form.setFieldsValue({ city, district: [] });
    setDistricts(getDistrictsByCity(city));
    
    // 更新筛选条件状态
    setFilterConditions(prev => ({
      ...prev,
      city: city || '',
      district: []
    }));
    
    // 清空已选择的房源
    setSelectedHouses([]);
    
    if (city) {
      message.success(`City selected: ${city}`);
    } else {
      message.info('City selection cleared');
    }
  };

  // 区域选择变化处理
  const handleDistrictChange = (districts: string[]) => {
    console.log('区域选择变化:', districts);
    form.setFieldsValue({ district: districts });
    
    // 更新筛选条件状态
    setFilterConditions(prev => ({
      ...prev,
      district: districts || []
    }));
    
    setSelectedHouses(prev => [...prev]); // 强制重新渲染
    if (districts && districts.length > 0) {
      message.success(`Selected ${districts.length} districts: ${districts.join(', ')}`);
    } else {
      message.info('District selection cleared');
    }
  };

  // 获取当前区域选择值
  const getCurrentDistrictValue = () => {
    const value = form.getFieldValue('district');
    return Array.isArray(value) ? value : [];
  };

  // 数据源选择变化处理
  const handleDataSourceChange = (sources: string[]) => {
    console.log('数据源选择变化:', sources);
    form.setFieldsValue({ data_sources: sources });
    
    // 更新筛选条件状态
    setFilterConditions(prev => ({
      ...prev,
      data_sources: sources || []
    }));
    
    if (sources.length > 0) {
      message.success(`Selected ${sources.length} data sources`);
    } else {
      message.info('Data source selection cleared');
    }
  };

  // 选择/取消选择房源
  const handleHouseSelection = (houseId: number, checked: boolean) => {
    if (checked) {
      setSelectedHouses(prev => [...prev, houseId]);
    } else {
      setSelectedHouses(prev => prev.filter(id => id !== houseId));
    }
  };

  // 全选/取消全选
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const allIds = availableHouses.map(house => house.id);
      setSelectedHouses(allIds);
    } else {
      setSelectedHouses([]);
    }
  };

  // 权重自动调整函数
  const normalizeWeights = (weights: any) => {
    const weightSum = weights.price + weights.area + weights.floor + 
                     weights.transportation + weights.house_type;
    
    if (weightSum > 100) {
      // 按比例缩小到总和为100%
      const scale = 100 / weightSum;
      return {
        price: Math.round(weights.price * scale * 100) / 100,
        area: Math.round(weights.area * scale * 100) / 100,
        floor: Math.round(weights.floor * scale * 100) / 100,
        transportation: Math.round(weights.transportation * scale * 100) / 100,
        house_type: Math.round(weights.house_type * scale * 100) / 100,
      };
    }
    return weights;
  };

  // 权重变化处理函数
  const handleWeightChange = (field: string, value: number) => {
    const currentValues = form.getFieldsValue();
    const newValues = { ...currentValues, [field]: value };
    
    // 检查是否需要自动调整
    const weightSum = newValues.price + newValues.area + newValues.floor + 
                     newValues.transportation + newValues.house_type;
    
    if (weightSum > 100) {
      const normalizedWeights = normalizeWeights(newValues);
      
      // 更新表单值
      form.setFieldsValue(normalizedWeights);
      
      // 显示调整提示
      message.info(`Total weight exceeds 100%, automatically adjusted to: Price ${normalizedWeights.price}%, Area ${normalizedWeights.area}%, Floor ${normalizedWeights.floor}%, Transportation ${normalizedWeights.transportation}%, House Type ${normalizedWeights.house_type}%`);
    }
  };

  // 防抖的权重变化处理函数
  const debouncedWeightChange = (() => {
    let timeoutId: NodeJS.Timeout;
    return (field: string, value: number) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        handleWeightChange(field, value);
      }, 300); // 300ms防抖
    };
  })();

  // 提交推荐请求
  const handleSubmit = async (values: any) => {
    if (selectedHouses.length === 0) {
      message.error('Please select houses first!');
      return;
    }

    setLoading(true);
    try {
      // 构建请求数据
             const requestData = {
         preferences: {
           weights: values.weights,
           // 用户喜好设置
           expected_price: values.expected_price,
           expected_area: values.expected_area,
           expected_floor: values.expected_floor,
           expected_house_type: values.expected_house_type
         },
         algorithm: values.algorithm,
         n_recommendations: values.n_recommendations,
         filters: {
           city: values.city,
           district: values.district,
           data_sources: values.data_sources,
           selected_house_ids: selectedHouses,
           price_range: {
             min: values.min_price,
             max: values.max_price
           },
           area_range: {
             min: values.min_area,
             max: values.max_area
           }
         }
       };

      console.log('推荐请求数据:', requestData);

      const response = await axios.post('/api/recommendations', requestData);
      
      if (response.data.success) {
        const recommendations = response.data.data.recommendations;
        
        // 数据处理：确保所有必需字段都存在，并根据算法设置正确的评分字段
        const processedRecommendations = recommendations.map((rec: any, index: number) => {
          const processed = {
            ...rec,
            // 确保排名字段存在
            topsis_rank: rec.topsis_rank || rec.ahp_rank || rec.electre_rank || index + 1,
            // 根据算法设置综合评分字段
            overall_score: (() => {
              if (values.algorithm === 'TOPSIS') {
                return rec.overall_score || rec.topsis_score || 0;
              } else if (values.algorithm === 'AHP') {
                return rec.overall_score || rec.ahp_score || 0;
              } else if (values.algorithm === 'ELECTRE') {
                return rec.overall_score || rec.electre_score || 0;
              }
              return rec.overall_score || 0;
            })(),
            // 确保房间数字段存在
            rooms: rec.rooms || 1,
            // 确保城市和区域字段存在
            city: rec.city || '未知城市',
            district: rec.district || '未知区域',
            // 确保价格和面积字段存在
            price: rec.price || 0,
            area: rec.area || 0,
            // 确保来源字段存在
            source: rec.source || '未知来源'
          };
          
          // 根据算法设置算法特定的评分字段
          if (values.algorithm === 'TOPSIS') {
            processed.topsis_score = rec.topsis_score || 0;
          } else if (values.algorithm === 'AHP') {
            processed.ahp_score = rec.ahp_score || 0;
          } else if (values.algorithm === 'ELECTRE') {
            processed.electre_score = rec.electre_score || 0;
          }
          
          return processed;
        });
        
        console.log('处理后的推荐数据:', processedRecommendations);
        
        // 更新推荐结果状态
        setRecommendations(processedRecommendations);
        
        // 显示成功消息
        message.success(`Recommendation successful! Got ${processedRecommendations.length} recommendations`);
        
        // 切换到推荐结果页面
        setActiveTab('results');
        
        // 强制重新渲染
        setTimeout(() => {
          setActiveTab('results');
        }, 100);
        
      } else {
        message.error(response.data.error || 'Recommendation failed');
      }
    } catch (error: any) {
      console.error('推荐请求失败:', error);
      
      // 更详细的错误处理
      if (error.response) {
        // 服务器响应了错误状态码
        const errorMessage = error.response.data?.error || `服务器错误: ${error.response.status}`;
        message.error(errorMessage);
      } else if (error.request) {
        // 请求已发出但没有收到响应
        message.error('网络连接失败，请检查网络设置');
      } else {
        // 其他错误
        message.error(`推荐请求失败: ${error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  // 算法对比处理函数
  const handleAlgorithmComparison = async () => {
    if (selectedHouses.length === 0) {
      message.error('Please select houses first!');
      return;
    }

    setAlgorithmComparisonLoading(true);
    try {
      const values = form.getFieldsValue();
      
             const requestData = {
         preferences: {
           weights: values.weights,
           // 用户喜好设置
           expected_price: values.expected_price,
           expected_area: values.expected_area,
           expected_floor: values.expected_floor,
           expected_house_type: values.expected_house_type
         },
         algorithms: ['TOPSIS', 'AHP', 'ELECTRE'],
         n_recommendations: values.n_recommendations || 5,
         filters: {
           city: values.city,
           district: values.district,
           data_sources: values.data_sources,
           selected_house_ids: selectedHouses,
           price_range: {
             min: values.min_price,
             max: values.max_price
           },
           area_range: {
             min: values.min_area,
             max: values.max_area
           }
         }
       };

      console.log('算法对比请求数据:', requestData);

      const response = await axios.post('/api/algorithms/compare', requestData);
      
      if (response.data.success) {
        setAlgorithmComparisonResult(response.data.data);
        message.success('算法对比完成！');
      } else {
        message.error(response.data.error || '算法对比失败');
      }
    } catch (error: any) {
      console.error('算法对比失败:', error);
      
      if (error.response) {
        const errorMessage = error.response.data?.error || `服务器错误: ${error.response.status}`;
        message.error(errorMessage);
      } else if (error.request) {
        message.error('网络连接失败，请检查网络设置');
      } else {
        message.error(`算法对比失败: ${error.message}`);
      }
    } finally {
      setAlgorithmComparisonLoading(false);
    }
  };

  // 显示计算详情
  const showCalculationDetails = (record: House) => {
    const details = record.calculation_details;
    if (!details) {
      message.info('暂无详细计算信息');
      return;
    }

    // 创建一个模态框显示详细信息
    const content = (
      <div>
        <h4>🔬 算法: {details.algorithm}</h4>
        
        {details.score_explanation && (
          <div style={{ marginBottom: 16 }}>
            <h5>📊 评分解释:</h5>
            <pre style={{ 
              whiteSpace: 'pre-wrap', 
              fontSize: '12px', 
              backgroundColor: '#f5f5f5', 
              padding: '8px', 
              borderRadius: '4px' 
            }}>
              {details.score_explanation}
            </pre>
          </div>
        )}

        {details.normalized_values && (
          <div style={{ marginBottom: 16 }}>
            <h5>📈 标准化值:</h5>
            <Row gutter={8}>
              {Object.entries(details.normalized_values).map(([key, value]: [string, any]) => (
                <Col span={12} key={key}>
                  <div style={{ fontSize: '12px' }}>
                    {key}: {typeof value === 'number' ? value.toFixed(3) : value}
                  </div>
                </Col>
              ))}
            </Row>
          </div>
        )}

        {details.weighted_values && (
          <div style={{ marginBottom: 16 }}>
            <h5>⚖️ 加权值:</h5>
            <Row gutter={8}>
              {Object.entries(details.weighted_values).map(([key, value]: [string, any]) => (
                <Col span={12} key={key}>
                  <div style={{ fontSize: '12px' }}>
                    {key}: {typeof value === 'number' ? value.toFixed(3) : value}
                  </div>
                </Col>
              ))}
            </Row>
          </div>
        )}
      </div>
    );

    // 使用Ant Design的Modal显示
    const modal = require('antd').Modal;
    modal.info({
      title: `🏠 ${record.title} - 计算详情`,
      content: content,
      width: 800,
      maskClosable: true,
    });
  };

  const columns = [
    {
      title: '🏆 排名',
      dataIndex: 'topsis_rank',
      key: 'rank',
      width: 80,
      render: (rank: number) => (
        <Tag color={rank <= 3 ? '#f50' : rank <= 10 ? '#faad14' : '#52c41a'}>
          {rank}
        </Tag>
      ),
    },
    {
      title: '🏠 房源信息',
      dataIndex: 'title',
      key: 'title',
      render: (title: string, record: House) => (
        <div>
          <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{title}</div>
          <div style={{ color: '#666', fontSize: '12px', marginTop: '4px' }}>
            📍 {record.city} · {record.district} · {record.rooms}室 · {record.area}㎡
          </div>
          <div style={{ color: '#999', fontSize: '11px', marginTop: '2px' }}>
            🏢 {record.floor || '未知'}层 · 🏠 {record.house_type || '未知'} · 📊 来源: {record.source}
          </div>
        </div>
      ),
    },
    {
      title: '💰 价格',
      dataIndex: 'price',
      key: 'price',
      width: 100,
      render: (price: number) => (
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: '#f50', fontWeight: 'bold', fontSize: '14px' }}>
            ¥{price.toLocaleString()}
          </div>
          <div style={{ fontSize: '11px', color: '#999' }}>元/月</div>
        </div>
      ),
    },
    {
      title: '⭐ 综合评分',
      dataIndex: 'overall_score',
      key: 'overall_score',
      width: 120,
      render: (score: number) => (
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontWeight: 'bold', color: '#1890ff', fontSize: '16px' }}>
            {(score * 100).toFixed(1)}
          </div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            {score >= 0.6 ? '🌟 优秀' : score >= 0.4 ? '✨ 良好' : score >= 0.2 ? '📊 一般' : '⚠️ 较差'}
          </div>
        </div>
      ),
    },
    {
      title: '🎯 算法评分',
      key: 'algorithm_score',
      width: 120,
      render: (record: House) => {
        const algorithm = form.getFieldValue('algorithm');
        let score = 0;
        let scoreType = '';
        
        if (algorithm === 'TOPSIS') {
          score = record.topsis_score || 0;
          scoreType = 'TOPSIS';
        } else if (algorithm === 'AHP') {
          score = record.ahp_score || 0;
          scoreType = 'AHP';
        } else if (algorithm === 'ELECTRE') {
          score = record.electre_score || 0;
          scoreType = 'ELECTRE';
        }
        
        return (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontWeight: 'bold', color: '#722ed1', fontSize: '16px' }}>
              {(score * 100).toFixed(1)}
            </div>
            <div style={{ fontSize: '12px', color: '#666' }}>
              {scoreType}
            </div>
          </div>
        );
      },
    },
    {
      title: '📊 详细评分',
      key: 'detailed_scores',
      width: 200,
      render: (record: House) => (
        <div style={{ fontSize: '11px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
            <span>💰 价格:</span>
            <span style={{ fontWeight: 'bold', color: '#f50' }}>{((record.price_score || 0) * 100).toFixed(1)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
            <span>📐 面积:</span>
            <span style={{ fontWeight: 'bold', color: '#52c41a' }}>{((record.area_score || 0) * 100).toFixed(1)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
            <span>🏢 楼层:</span>
            <span style={{ fontWeight: 'bold', color: '#1890ff' }}>{((record.floor_score || 0) * 100).toFixed(1)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
            <span>🚇 交通:</span>
            <span style={{ fontWeight: 'bold', color: '#722ed1' }}>{((record.transportation_score || 0) * 100).toFixed(1)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span>🏠 房屋种类:</span>
            <span style={{ fontWeight: 'bold', color: '#fa8c16' }}>{((record.house_type_score || 0) * 100).toFixed(1)}</span>
          </div>
          {record.calculation_details && (
            <Button 
              type="link" 
              size="small"
              onClick={() => showCalculationDetails(record)}
              style={{ padding: 0, fontSize: '10px', marginTop: '2px', height: 'auto' }}
            >
              🔍 查看详情
            </Button>
          )}
        </div>
      ),
    },
  ];

  const paretoColumns = [
    {
      title: 'Pareto排名',
      dataIndex: 'pareto_rank',
      key: 'pareto_rank',
      width: 100,
      render: (rank: number) => (
        <Tag color="#722ed1">
          <TrophyOutlined /> {rank}
        </Tag>
      ),
    },
    {
      title: '房源信息',
      dataIndex: 'title',
      key: 'title',
      render: (title: string, record: House) => (
        <div>
          <div style={{ fontWeight: 'bold' }}>{title}</div>
          <div style={{ color: '#666', fontSize: '12px' }}>
            {record.city} · {record.district} · {record.rooms}室 · {record.area}㎡
          </div>
        </div>
      ),
    },
    {
      title: '价格',
      dataIndex: 'price',
      key: 'price',
      width: 100,
      render: (price: number) => (
        <span style={{ color: '#f50', fontWeight: 'bold' }}>
          ¥{price.toLocaleString()}
        </span>
      ),
    },
    {
      title: '综合评分',
      dataIndex: 'overall_score',
      key: 'overall_score',
      width: 120,
      render: (score: number) => (
        <div>
          <div style={{ fontWeight: 'bold', color: '#1890ff' }}>
            {(score * 100).toFixed(1)}
          </div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            {score >= 0.6 ? '优秀' : score >= 0.4 ? '良好' : score >= 0.2 ? '一般' : '较差'}
          </div>
        </div>
      ),
    },
    {
      title: '详细评分',
      key: 'detailed_scores',
      width: 200,
      render: (record: House) => (
        <div style={{ fontSize: '12px' }}>
          <div>价格: {(record.price_score * 100).toFixed(1)}</div>
          <div>面积: {(record.area_score * 100).toFixed(1)}</div>
          <div>楼层: {(record.floor_score * 100).toFixed(1)}</div>
          <div>交通: {(record.transportation_score * 100).toFixed(1)}</div>
          <div>房屋种类: {(record.house_type_score * 100).toFixed(1)}</div>
        </div>
      ),
    },
  ];

  // 房源选择表格列
  const houseSelectionColumns = [
    {
      title: (
        <Checkbox
          checked={selectedHouses.length === availableHouses.length && availableHouses.length > 0}
          indeterminate={selectedHouses.length > 0 && selectedHouses.length < availableHouses.length}
          onChange={(e) => handleSelectAll(e.target.checked)}
        >
          选择
        </Checkbox>
      ),
      dataIndex: 'selection',
      key: 'selection',
      width: 80,
      render: (text: any, record: House) => (
        <Checkbox
          checked={selectedHouses.includes(record.id)}
          onChange={(e) => handleHouseSelection(record.id, e.target.checked)}
        />
      ),
    },
    {
      title: '房源信息',
      dataIndex: 'title',
      key: 'title',
      render: (title: string, record: House) => (
        <div>
          <div style={{ fontWeight: 'bold' }}>{title}</div>
          <div style={{ color: '#666', fontSize: '12px' }}>
            {record.city || '未知'} · {record.district} · {record.rooms}室 · {record.area}㎡
          </div>
          <div style={{ color: '#999', fontSize: '11px' }}>
            {record.floor || '未知'}层 · {record.house_type || '未知'} · 来源: {record.source}
          </div>
        </div>
      ),
    },
    {
      title: '价格',
      dataIndex: 'price',
      key: 'price',
      width: 100,
      render: (price: number) => (
        <span style={{ color: '#f50', fontWeight: 'bold' }}>
          ¥{price.toLocaleString()}
        </span>
      ),
    },
    {
      title: '综合评分',
      dataIndex: 'overall_score',
      key: 'overall_score',
      width: 120,
      render: (score: number) => (
        <div>
          <div style={{ fontWeight: 'bold', color: '#1890ff' }}>
            {(score * 100).toFixed(1)}
          </div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            {score >= 0.6 ? '优秀' : score >= 0.4 ? '良好' : score >= 0.2 ? '一般' : '较差'}
          </div>
        </div>
      ),
    },
  ];

  // 初始化数据
  useEffect(() => {
    initializeData();
  }, []);

  const initializeData = async () => {
    try {
      // 获取城市列表
      const cityList = cityDistrictMapping.map(item => item.city);
      setCities(cityList);

      // 获取数据源
      const sources = dataSourceOptions.map(item => item.value);
      setDataSources(sources);

      // 初始化默认城市的区域列表
      const defaultCity = '北京';
      const defaultDistricts = getCurrentDistricts(defaultCity);
      setDistricts(defaultDistricts);

      // 获取可用房源
      await fetchAvailableHouses();

      // 获取收藏房源
      await fetchFavoriteHouses();
    } catch (error) {
      console.error('初始化数据失败:', error);
    }
  };

  // 获取可用房源
  const fetchAvailableHouses = async () => {
    try {
      // 使用更大的分页数量来获取更多房源
      const response = await axios.get('/api/houses?per_page=1000&page=1');
      if (response.data.success) {
        console.log('获取房源成功:', {
          total: response.data.data.total,
          houses: response.data.data.houses.length,
          page: response.data.data.page,
          per_page: response.data.data.per_page
        });
        setAvailableHouses(response.data.data.houses);
      }
    } catch (error) {
      console.error('获取房源失败:', error);
    }
  };

  // 根据筛选条件从后端获取房源
  const fetchFilteredHouses = async () => {
    try {
      const formValues = form.getFieldsValue();
      
      // 构建查询参数
      const params = new URLSearchParams();
      params.append('per_page', '1000');
      params.append('page', '1');
      
      if (formValues.city) {
        params.append('city', formValues.city);
      }
      
      if (formValues.district && formValues.district.length > 0) {
        // 支持多区域筛选
        formValues.district.forEach(district => {
          params.append('district', district);
        });
      }
      
      if (formValues.min_price) {
        params.append('min_price', formValues.min_price.toString());
      }
      
      if (formValues.max_price) {
        params.append('max_price', formValues.max_price.toString());
      }
      
      if (formValues.min_area) {
        params.append('min_area', formValues.min_area.toString());
      }
      
      if (formValues.max_area) {
        params.append('max_area', formValues.max_area.toString());
      }
      
      console.log('筛选参数:', params.toString());
      console.log('筛选逻辑说明:', {
        city: formValues.city || '所有城市',
        districts: formValues.district && formValues.district.length > 0 ? formValues.district : '所有区域',
        priceRange: formValues.min_price || formValues.max_price ? 
          `${formValues.min_price || 0}-${formValues.max_price || '∞'}` : '所有价格',
        areaRange: formValues.min_area || formValues.max_area ? 
          `${formValues.min_area || 0}-${formValues.max_area || '∞'}` : '所有面积'
      });
      
      const response = await axios.get(`/api/houses?${params.toString()}`);
      
      if (response.data.success) {
        const houses = response.data.data.houses;
        const total = response.data.data.total;
        
        console.log('筛选结果:', {
          total,
          houses: houses.length,
          params: params.toString(),
          city: formValues.city,
          districts: formValues.district,
          priceRange: `${formValues.min_price || 0}-${formValues.max_price || '∞'}`,
          areaRange: `${formValues.min_area || 0}-${formValues.max_area || '∞'}`
        });
        
        // 验证筛选结果
        let validationErrors = [];
        
        // 验证城市筛选
        if (formValues.city) {
          const cityMismatch = houses.filter(house => house.city !== formValues.city);
          if (cityMismatch.length > 0) {
            validationErrors.push(`城市筛选错误: 发现${cityMismatch.length}套非${formValues.city}的房源`);
          }
        }
        
        // 验证区域筛选
        if (formValues.district && formValues.district.length > 0) {
          const districtMismatch = houses.filter(house => !formValues.district.includes(house.district));
          if (districtMismatch.length > 0) {
            validationErrors.push(`区域筛选错误: 发现${districtMismatch.length}套非指定区域的房源`);
          }
        }
        
        // 验证价格筛选
        if (formValues.min_price) {
          const priceMismatch = houses.filter(house => house.price < formValues.min_price);
          if (priceMismatch.length > 0) {
            validationErrors.push(`价格筛选错误: 发现${priceMismatch.length}套价格低于${formValues.min_price}的房源`);
          }
        }
        
        if (formValues.max_price) {
          const priceMismatch = houses.filter(house => house.price > formValues.max_price);
          if (priceMismatch.length > 0) {
            validationErrors.push(`价格筛选错误: 发现${priceMismatch.length}套价格高于${formValues.max_price}的房源`);
          }
        }
        
        // 验证面积筛选
        if (formValues.min_area) {
          const areaMismatch = houses.filter(house => house.area < formValues.min_area);
          if (areaMismatch.length > 0) {
            validationErrors.push(`面积筛选错误: 发现${areaMismatch.length}套面积小于${formValues.min_area}的房源`);
          }
        }
        
        if (formValues.max_area) {
          const areaMismatch = houses.filter(house => house.area > formValues.max_area);
          if (areaMismatch.length > 0) {
            validationErrors.push(`面积筛选错误: 发现${areaMismatch.length}套面积大于${formValues.max_area}的房源`);
          }
        }
        
        if (validationErrors.length > 0) {
          console.warn('筛选验证警告:', validationErrors);
          message.warning(`筛选完成，但发现${validationErrors.length}个验证问题，请检查后端筛选逻辑`);
        }
        
        setAvailableHouses(houses);
        
        // 显示筛选结果
        if (validationErrors.length > 0) {
          message.warning(`筛选完成！共找到 ${total} 套房源，但有验证问题`);
        } else {
          message.success(`筛选完成！共找到 ${total} 套房源`);
        }
        
        // 清空已选择的房源（因为筛选条件变化了）
        setSelectedHouses([]);
        
      } else {
        message.error('筛选失败: ' + response.data.error);
      }
    } catch (error) {
      console.error('筛选房源失败:', error);
      message.error('筛选失败，请检查网络连接');
    }
  };

  // 获取筛选后的房源（直接使用availableHouses，因为已经通过API筛选）
  const getFilteredAvailableHouses = () => {
    // 直接返回availableHouses，因为fetchFilteredHouses已经通过后端API筛选
    return availableHouses;
  };

  // 应用筛选条件
  const applyFilters = () => {
    // 先更新筛选条件状态
    updateFilterConditions();
    // 然后应用筛选
    fetchFilteredHouses();
  };

  // 重置筛选条件
  const resetFilters = () => {
    form.resetFields();
    setSelectedHouses([]);
    
    // 重置筛选条件状态
    setFilterConditions({
      city: '',
      district: [],
      data_sources: [],
      min_price: null,
      max_price: null,
      min_area: null,
      max_area: null
    });
    
    // 重新获取所有房源
    fetchAvailableHouses();
    message.success('筛选条件已重置');
  };

  // 获取收藏房源
  const fetchFavoriteHouses = async () => {
    try {
      const response = await axios.get('/api/favorites');
      if (response.data.success) {
        setFavoriteHouses(response.data.data.favorites);
      }
    } catch (error) {
      console.error('获取收藏房源失败:', error);
    }
  };

  return (
    <div>
      <div style={{ 
        textAlign: 'center', 
        marginBottom: '32px',
        padding: '24px',
        backgroundColor: 'linear-gradient(135deg, #f0f9ff 0%, #f6ffed 100%)',
        borderRadius: '16px',
        border: '2px solid #91d5ff',
        boxShadow: '0 8px 24px rgba(24, 144, 255, 0.15)'
      }}>
                <Title level={1} style={{ 
          color: '#1890ff', 
          marginBottom: '16px',
          fontSize: '36px',
          fontWeight: 'bold'
        }}>
          <HeartOutlined style={{ marginRight: '12px', color: '#1890ff' }} />
          {t('recommendationPage.title')}
        </Title>
                 <Paragraph style={{ 
          fontSize: '18px', 
          color: '#666',
          lineHeight: '1.8',
          margin: 0
        }}>
          {t('recommendationPage.subtitle')}<br/>
          {t('recommendationPage.subtitle2')}
        </Paragraph>
      </div>

              <Tabs 
          activeKey={activeTab} 
          onChange={setActiveTab}
          style={{
            backgroundColor: '#fff',
            borderRadius: '12px',
            padding: '16px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)'
          }}
          tabBarStyle={{
            marginBottom: '24px',
            borderBottom: '2px solid #f0f0f0'
          }}
        >
        <TabPane 
          tab={
            <span>
              <SettingOutlined />
              {t('recommendationPage.recommendationSettings')}
            </span>
          } 
          key="recommendation"
        >
          <Card style={{ 
            borderRadius: '12px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)'
          }}>
            <div style={{ marginBottom: 16 }}>
                                                          <Alert
                message={t('recommendationPage.algorithmSettings')}
                description={t('recommendationPage.algorithmSettingsDesc')}
                type="info"
                showIcon
                 style={{ 
                   marginBottom: 16,
                   borderRadius: '8px',
                   border: '1px solid #91d5ff'
                 }}
               />
              
              <Form
                form={form}
                layout="vertical"
                onFinish={handleSubmit}
              >
                {/* 算法选择 */}
                <Form.Item
                  label={t('recommendationPage.recommendationAlgorithm')}
                  name="algorithm"
                  rules={[{ required: true, message: t('recommendationPage.selectAlgorithm') }]}
                >
                  <Select placeholder={t('recommendationPage.selectAlgorithm')}>
                    <Select.Option value="TOPSIS">{t('recommendationPage.topsisFull')}</Select.Option>
                    <Select.Option value="AHP">{t('recommendationPage.ahpFull')}</Select.Option>
                    <Select.Option value="ELECTRE">{t('recommendationPage.electreFull')}</Select.Option>
                    <Select.Option value="PARETO">{t('recommendationPage.paretoFull')}</Select.Option>
                  </Select>
                </Form.Item>

                {/* 推荐数量 */}
                <Form.Item
                  label={t('recommendationPage.numberOfRecommendations')}
                  name="n_recommendations"
                  rules={[{ required: true, message: t('recommendationPage.enterNumberOfRecommendations') }]}
                >
                  <InputNumber
                    min={1}
                    max={50}
                    placeholder={t('recommendationPage.enterNumberOfRecommendations')}
                    style={{ width: '100%' }}
                  />
                </Form.Item>

                                 {/* 用户喜好设置 */}
                 <Form.Item label={t('recommendationPage.userPreferenceSettings')}>
                   <div style={{ 
                     padding: '20px', 
                     backgroundColor: 'linear-gradient(135deg, #fff0f6 0%, #f0f9ff 100%)', 
                     borderRadius: '12px',
                     border: '1px solid #d9d9d9',
                     boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.06)',
                     marginBottom: '20px'
                   }}>
                     <div style={{ 
                       marginBottom: 20, 
                       fontWeight: 'bold', 
                       color: '#eb2f96',
                       fontSize: '16px',
                       textAlign: 'center',
                       padding: '12px',
                       backgroundColor: '#fff',
                       borderRadius: '8px',
                       border: '2px dashed #eb2f96'
                     }}>
                       {t('recommendationPage.userPreferenceDesc')}
                     </div>
                     
                     <Row gutter={[16, 16]}>
                       <Col span={12}>
                         <Form.Item
                           label={t('recommendationPage.expectedPrice')}
                           name="expected_price"
                           rules={[{ required: true, message: t('recommendationPage.enterExpectedPrice') }]}
                         >
                           <InputNumber
                             min={1000}
                             max={50000}
                             step={500}
                             placeholder={t('recommendationPage.enterExpectedPrice')}
                             style={{ width: '100%' }}
                           />
                         </Form.Item>
                       </Col>
                       
                       <Col span={12}>
                         <Form.Item
                           label={t('recommendationPage.bestArea')}
                           name="expected_area"
                           rules={[{ required: true, message: t('recommendationPage.enterBestArea') }]}
                         >
                           <InputNumber
                             min={20}
                             max={200}
                             step={5}
                             placeholder={t('recommendationPage.enterBestArea')}
                             style={{ width: '100%' }}
                           />
                         </Form.Item>
                       </Col>
                       
                       <Col span={12}>
                         <Form.Item
                           label={t('recommendationPage.bestFloor')}
                           name="expected_floor"
                           rules={[{ required: true, message: t('recommendationPage.enterBestFloor') }]}
                         >
                           <InputNumber
                             min={1}
                             max={50}
                             step={1}
                             placeholder={t('recommendationPage.enterBestFloor')}
                             style={{ width: '100%' }}
                           />
                         </Form.Item>
                       </Col>
                       
                       <Col span={12}>
                         <Form.Item
                           label={t('recommendationPage.expectedHouseType')}
                           name="expected_house_type"
                           rules={[{ required: true, message: t('recommendationPage.selectHouseType') }]}
                         >
                           <Select placeholder={t('recommendationPage.selectHouseType')}>
                             <Select.Option value="住宅">{t('recommendationPage.residential')}</Select.Option>
                             <Select.Option value="公寓">{t('recommendationPage.apartment')}</Select.Option>
                             <Select.Option value="别墅">{t('recommendationPage.villa')}</Select.Option>
                             <Select.Option value="平房">{t('recommendationPage.bungalow')}</Select.Option>
                           </Select>
                         </Form.Item>
                       </Col>
                     </Row>
                   </div>
                 </Form.Item>

                 {/* 权重设置 */}
                 <Form.Item label={t('recommendationPage.indicatorWeightSettings')}>
                   <div style={{ 
                     padding: '20px', 
                     backgroundColor: 'linear-gradient(135deg, #f0f9ff 0%, #f6ffed 100%)', 
                     borderRadius: '12px',
                     border: '1px solid #d9d9d9',
                     boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.06)'
                   }}>
                     <div style={{ 
                       marginBottom: 20, 
                       fontWeight: 'bold', 
                       color: '#1890ff',
                       fontSize: '16px',
                       textAlign: 'center',
                       padding: '12px',
                       backgroundColor: '#fff',
                       borderRadius: '8px',
                       border: '2px dashed #91d5ff'
                     }}>
                       {t('recommendationPage.weightExplanation')}
                     </div>
                     
                     <Row gutter={[16, 16]}>
                       <Col span={12}>
                         <Form.Item
                           label={t('recommendationPage.priceWeight')}
                           name={['weights', 'price']}
                           rules={[{ required: true, message: 'Please enter price weight' }]}
                         >
                           <Slider
                             min={0}
                             max={1}
                             step={0.05}
                             marks={{
                               0: '0',
                               0.25: '0.25',
                               0.5: '0.5',
                               0.75: '0.75',
                               1: '1'
                             }}
                             tooltip={{ formatter: (value) => `${value}` }}
                           />
                         </Form.Item>
                       </Col>
                       
                       <Col span={12}>
                         <Form.Item
                           label={t('recommendationPage.areaWeight')}
                           name={['weights', 'area']}
                           rules={[{ required: true, message: 'Please enter area weight' }]}
                         >
                           <Slider
                             min={0}
                             max={1}
                             step={0.05}
                             marks={{
                               0: '0',
                               0.25: '0.25',
                               0.5: '0.5',
                               0.75: '0.75',
                               1: '1'
                             }}
                             tooltip={{ formatter: (value) => `${value}` }}
                           />
                         </Form.Item>
                       </Col>
                       
                       <Col span={12}>
                         <Form.Item
                           label={t('recommendationPage.floorWeight')}
                           name={['weights', 'floor']}
                           rules={[{ required: true, message: 'Please enter floor weight' }]}
                         >
                           <Slider
                             min={0}
                             max={1}
                             step={0.05}
                             marks={{
                               0: '0',
                               0.25: '0.25',
                               0.5: '0.5',
                               0.75: '0.75',
                               1: '1'
                             }}
                             tooltip={{ formatter: (value) => `${value}` }}
                           />
                         </Form.Item>
                       </Col>
                       
                       <Col span={12}>
                         <Form.Item
                           label={t('recommendationPage.transportationWeight')}
                           name={['weights', 'transportation']}
                           rules={[{ required: true, message: 'Please enter transportation weight' }]}
                         >
                           <Slider
                             min={0}
                             max={1}
                             step={0.05}
                             marks={{
                               0: '0',
                               0.25: '0.25',
                               0.5: '0.5',
                               0.75: '0.75',
                               1: '1'
                             }}
                             tooltip={{ formatter: (value) => `${value}` }}
                           />
                         </Form.Item>
                       </Col>
                       
                       <Col span={12}>
                         <Form.Item
                           label={t('recommendationPage.houseTypeWeight')}
                           name={['weights', 'house_type']}
                           rules={[{ required: true, message: 'Please enter house type weight' }]}
                         >
                           <Slider
                             min={0}
                             max={1}
                             step={0.05}
                             marks={{
                               0: '0',
                               0.25: '0.25',
                               0.5: '0.5',
                               0.75: '0.75',
                               1: '1'
                             }}
                             tooltip={{ formatter: (value) => `${value}` }}
                           />
                         </Form.Item>
                       </Col>
                     </Row>
                    
                                         {/* 权重验证提示 */}
                     <div style={{ 
                       marginTop: 20, 
                       padding: '16px', 
                       backgroundColor: '#fff', 
                       border: '2px solid #52c41a',
                       borderRadius: '8px',
                       boxShadow: '0 2px 8px rgba(82, 196, 26, 0.15)'
                     }}>
                       <div style={{ 
                         fontSize: '14px', 
                         color: '#52c41a',
                         fontWeight: 'bold',
                         textAlign: 'center',
                         marginBottom: '8px'
                       }}>
                         <InfoCircleOutlined style={{ marginRight: 8 }} />
                         {t('recommendationPage.weightValidationStatus')}
                       </div>
                       <div style={{ 
                         fontSize: '16px', 
                         fontWeight: 'bold',
                         textAlign: 'center',
                         color: '#52c41a'
                       }}>
                         {t('recommendationPage.currentTotalWeight')} {
                           (form.getFieldValue(['weights', 'price']) || 0) +
                           (form.getFieldValue(['weights', 'area']) || 0) +
                           (form.getFieldValue(['weights', 'floor']) || 0) +
                           (form.getFieldValue(['weights', 'transportation']) || 0) +
                           (form.getFieldValue(['weights', 'house_type']) || 0)
                         }
                       </div>
                       <div style={{ 
                         fontSize: '12px', 
                         color: '#666',
                         textAlign: 'center',
                         marginTop: '8px'
                       }}>
                         {Math.abs(
                           (form.getFieldValue(['weights', 'price']) || 0) +
                           (form.getFieldValue(['weights', 'area']) || 0) +
                           (form.getFieldValue(['weights', 'floor']) || 0) +
                           (form.getFieldValue(['weights', 'transportation']) || 0) +
                           (form.getFieldValue(['weights', 'house_type']) || 0) - 1
                         ) < 0.01 ? t('recommendationPage.weightsBalanced') : t('recommendationPage.suggestAdjusting')}
                       </div>
                     </div>
                  </div>
                </Form.Item>

                {/* 操作按钮 */}
                <Form.Item>
                  <div style={{ 
                    padding: '20px', 
                    backgroundColor: '#f8f9fa', 
                    borderRadius: '8px',
                    border: '1px solid #e9ecef'
                  }}>
                    <Row gutter={16} justify="center">
                      <Col>
                        <Button 
                          type="primary" 
                          htmlType="submit"
                          disabled={selectedHouses.length === 0}
                          icon={<ThunderboltOutlined />}
                          size="large"
                          style={{ 
                            height: '48px',
                            padding: '0 24px',
                            fontSize: '16px',
                            borderRadius: '8px',
                            boxShadow: '0 4px 12px rgba(24, 144, 255, 0.3)'
                          }}
                        >
                          {t('recommendationPage.startRecommendation')} ({selectedHouses.length} {t('common.houses')})
                        </Button>
                      </Col>
                      <Col>
                        <Button 
                          onClick={() => setActiveTab('selection')}
                          icon={<DatabaseOutlined />}
                          size="large"
                          style={{ 
                            height: '48px',
                            padding: '0 24px',
                            fontSize: '16px',
                            borderRadius: '8px',
                            backgroundColor: '#52c41a',
                            borderColor: '#52c41a',
                            color: '#fff'
                          }}
                        >
                          {t('recommendationPage.selectHouses')}
                        </Button>
                      </Col>
                    </Row>
                    
                    {selectedHouses.length === 0 && (
                      <div style={{ 
                        textAlign: 'center', 
                        marginTop: '16px',
                        padding: '12px',
                        backgroundColor: '#fff2e8',
                        borderRadius: '6px',
                        border: '1px solid #ffbb96'
                      }}>
                        <div style={{ fontSize: '14px', color: '#d46b08' }}>
                          {t('recommendationPage.tipSelectHouses')}
                        </div>
                      </div>
                    )}
                  </div>
                </Form.Item>
              </Form>
            </div>
          </Card>
        </TabPane>

        <TabPane 
          tab={
            <span>
              <DatabaseOutlined />
              {t('recommendationPage.houseSelection')}
              <Badge count={selectedHouses.length} style={{ marginLeft: 8 }} />
            </span>
          } 
          key="selection"
        >
          <Card style={{ 
            borderRadius: '12px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)'
          }}>
            <div style={{ marginBottom: 16 }}>
              <Alert
                message={t('recommendationPage.selectedHouses', { count: selectedHouses.length })}
                description={t('recommendationPage.selectedHousesDesc')}
                type="info"
                showIcon
                style={{ marginBottom: 16 }}
              />
              
              {/* 筛选条件设置 */}
              <div style={{ 
                marginBottom: 16, 
                padding: '16px', 
                backgroundColor: '#f0f9ff', 
                border: '1px solid #91d5ff',
                borderRadius: '8px'
              }}>
                <div style={{ fontWeight: 'bold', color: '#1890ff', marginBottom: 16, fontSize: '16px' }}>
                  {t('recommendationPage.filterConditionSettings')}
                </div>
                
                {/* 调试信息 */}
                <div style={{ 
                  marginBottom: 16, 
                  padding: '8px 12px', 
                  backgroundColor: '#f0f0f0', 
                  borderRadius: '4px',
                  fontSize: '12px',
                  color: '#666'
                }}>
                  <div>{t('recommendationPage.debugInfo')}</div>
                  <div>{t('recommendationPage.currentCity')} {filterConditions.city || t('common.none')}</div>
                  <div>{t('recommendationPage.availableDistricts')} {districts.length}</div>
                  <div>{t('recommendationPage.selectedDistricts')} {filterConditions.district.join(', ') || t('common.none')}</div>
                  <div>{t('recommendationPage.districtSelectorStatus')} {!filterConditions.city || districts.length === 0 ? t('common.disabled') : t('common.enabled')}</div>
                  <div>{t('recommendationPage.filterConditions')} {JSON.stringify(filterConditions, null, 2)}</div>
                </div>
                
                <Form
                  form={form}
                  onValuesChange={handleFormValuesChange}
                  layout="vertical"
                >
                  <Row gutter={[16, 16]}>
                    {/* 城市选择 */}
                    <Col span={8}>
                      <Form.Item name="city" label={t('common.city')}>
                        <Select
                          placeholder={t('recommendationPage.selectCity')}
                          onChange={handleCityChange}
                          style={{ width: '100%' }}
                          allowClear
                        >
                          {cities.map(city => (
                            <Select.Option key={city} value={city}>{city}</Select.Option>
                          ))}
                        </Select>
                      </Form.Item>
                    </Col>
                    
                    {/* 区域选择 */}
                    <Col span={8}>
                      <Form.Item name="district" label={t('common.district')}>
                        <Select
                          mode="multiple"
                          placeholder={t('recommendationPage.selectDistricts')}
                          onChange={handleDistrictChange}
                          style={{ width: '100%' }}
                          allowClear
                          disabled={!filterConditions.city || districts.length === 0}
                          showSearch
                          filterOption={(input, option) =>
                            (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
                          }
                        >
                          {districts.map(district => (
                            <Select.Option key={district} value={district}>{district}</Select.Option>
                          ))}
                        </Select>
                      </Form.Item>
                      {!filterConditions.city && (
                        <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
                          {t('recommendationPage.pleaseSelectCityFirst')}
                        </div>
                      )}
                      {filterConditions.city && districts.length === 0 && (
                        <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
                          {t('recommendationPage.noDistrictData')}
                        </div>
                      )}
                      {filterConditions.city && districts.length > 0 && filterConditions.district.length > 0 && (
                        <div style={{ fontSize: '12px', color: '#52c41a', marginTop: '4px' }}>
                          {t('recommendationPage.selectedDistrictsCount', { count: filterConditions.district.length })}
                        </div>
                      )}
                    </Col>
                    
                    {/* 数据源选择 */}
                    <Col span={8}>
                      <Form.Item name="data_sources" label={t('recommendationPage.dataSource')}>
                        <Select
                          mode="multiple"
                          placeholder={t('recommendationPage.selectDataSources')}
                          onChange={handleDataSourceChange}
                          style={{ width: '100%' }}
                          allowClear
                        >
                          {dataSourceOptions.map(option => (
                            <Select.Option key={option.value} value={option.value}>
                              {option.label}
                            </Select.Option>
                          ))}
                        </Select>
                      </Form.Item>
                    </Col>
                    
                    {/* 价格范围 */}
                    <Col span={12}>
                      <Form.Item label={t('recommendationPage.priceRange')}>
                        <Row gutter={8}>
                          <Col span={12}>
                            <Form.Item name="min_price" noStyle>
                              <InputNumber
                                placeholder={t('recommendationPage.minPrice')}
                                min={0}
                                style={{ width: '100%' }}
                              />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item name="max_price" noStyle>
                              <InputNumber
                                placeholder={t('recommendationPage.maxPrice')}
                                min={0}
                                style={{ width: '100%' }}
                              />
                            </Form.Item>
                          </Col>
                        </Row>
                      </Form.Item>
                    </Col>
                    
                    {/* 面积范围 */}
                    <Col span={12}>
                      <Form.Item label={t('recommendationPage.areaRange')}>
                        <Row gutter={8}>
                          <Col span={12}>
                            <Form.Item name="min_area" noStyle>
                              <InputNumber
                                placeholder={t('recommendationPage.minArea')}
                                min={0}
                                style={{ width: '100%' }}
                              />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item name="max_area" noStyle>
                              <InputNumber
                                placeholder={t('recommendationPage.maxArea')}
                                min={0}
                                style={{ width: '100%' }}
                              />
                            </Form.Item>
                          </Col>
                        </Row>
                      </Form.Item>
                    </Col>
                  </Row>
                </Form>
                
                {/* 筛选操作按钮 */}
                <Row style={{ marginTop: 16 }}>
                  <Col>
                    <Button 
                      type="primary"
                      onClick={applyFilters}
                      icon={<FilterOutlined />}
                    >
                      {t('recommendationPage.applyFilters')}
                    </Button>
                  </Col>
                  <Col style={{ marginLeft: 8 }}>
                    <Button 
                      onClick={resetFilters}
                      icon={<ReloadOutlined />}
                    >
                      {t('recommendationPage.resetFilters')}
                    </Button>
                  </Col>
                  <Col style={{ marginLeft: 8 }}>
                    <Button 
                      type="dashed"
                      onClick={() => {
                        // 测试区域选择器
                        const currentCity = form.getFieldValue('city');
                        const currentDistricts = getCurrentDistrictValue();
                        console.log('测试区域选择器:', { currentCity, currentDistricts, availableDistricts: districts });
                        message.info(`测试信息: 城市=${currentCity}, 已选区域=${currentDistricts.join(', ') || '无'}, 可用区域=${districts.length}个`);
                      }}
                    >
                      {t('recommendationPage.testDistrictSelection')}
                    </Button>
                  </Col>
                </Row>
              </div>
              
              {/* 筛选统计信息 */}
              <div style={{ 
                marginBottom: 16, 
                padding: '12px 16px', 
                backgroundColor: '#f6ffed', 
                border: '1px solid #b7eb8f',
                borderRadius: '6px'
              }}>
                <div style={{ fontWeight: 'bold', color: '#52c41a', marginBottom: 8 }}>
                  {t('recommendationPage.filterStatistics')}
                </div>
                <Row gutter={16}>
                  <Col span={6}>
                    <div style={{ fontSize: '12px', color: '#666' }}>{t('recommendationPage.filteredHouses')}</div>
                    <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#52c41a' }}>
                      {availableHouses.length}
                    </div>
                  </Col>
                  <Col span={6}>
                    <div style={{ fontSize: '12px', color: '#666' }}>{t('common.selected')}</div>
                    <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#faad14' }}>
                      {selectedHouses.length}
                    </div>
                  </Col>
                  <Col span={6}>
                    <div style={{ fontSize: '12px', color: '#666' }}>{t('recommendationPage.available')}</div>
                    <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#722ed1' }}>
                      {availableHouses.length - selectedHouses.length}
                    </div>
                  </Col>
                  <Col span={6}>
                    <div style={{ fontSize: '12px', color: '#666' }}>{t('recommendationPage.filterStatus')}</div>
                    <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#1890ff' }}>
                      {(() => {
                        if (filterConditions.city || (filterConditions.district && filterConditions.district.length > 0) || 
                            filterConditions.min_price || filterConditions.max_price || 
                            filterConditions.min_area || filterConditions.max_area) {
                          return t('recommendationPage.filtered');
                        }
                        return t('recommendationPage.notFiltered');
                      })()}
                    </div>
                  </Col>
                </Row>
                
                {/* 筛选验证状态 */}
                {(() => {
                  if (!filterConditions.city && !filterConditions.district?.length && 
                      !filterConditions.min_price && !filterConditions.max_price && 
                      !filterConditions.min_area && !filterConditions.max_area) {
                    return (
                      <div style={{ 
                        marginTop: 8, 
                        fontSize: '12px', 
                        color: '#666',
                        backgroundColor: '#f0f0f0',
                        padding: '4px 8px',
                        borderRadius: '4px'
                      }}>
                        ℹ️ No filter conditions set, showing all houses
                      </div>
                    );
                  }
                  
                  // 验证当前筛选结果
                  let validationMessages = [];
                  
                  if (filterConditions.city) {
                    const cityMismatch = availableHouses.filter(house => house.city !== filterConditions.city);
                    if (cityMismatch.length > 0) {
                      validationMessages.push(`⚠️ City filter anomaly: Found ${cityMismatch.length} houses not in ${filterConditions.city}`);
                    } else {
                      validationMessages.push(`✅ City filter: ${filterConditions.city}`);
                    }
                  }
                  
                  if (filterConditions.district && filterConditions.district.length > 0) {
                    const districtMismatch = availableHouses.filter(house => !filterConditions.district.includes(house.district));
                    if (districtMismatch.length > 0) {
                      validationMessages.push(`⚠️ District filter anomaly: Found ${districtMismatch.length} houses not in specified districts`);
                    } else {
                      validationMessages.push(`✅ District filter: ${filterConditions.district.join('、')}`);
                    }
                  }
                  
                  if (filterConditions.min_price || filterConditions.max_price) {
                    const priceRange = [];
                    if (filterConditions.min_price) priceRange.push(`≥${filterConditions.min_price}元`);
                    if (filterConditions.max_price) priceRange.push(`≤${filterConditions.max_price}元`);
                    
                    const priceMismatch = availableHouses.filter(house => 
                      (filterConditions.min_price && house.price < filterConditions.min_price) ||
                      (filterConditions.max_price && house.price > filterConditions.max_price)
                    );
                    
                    if (priceMismatch.length > 0) {
                      validationMessages.push(`⚠️ Price filter anomaly: Found ${priceMismatch.length} houses with prices not meeting conditions`);
                    } else {
                      validationMessages.push(`✅ Price filter: ${priceRange.join(' ~ ')}`);
                    }
                  }
                  
                  if (filterConditions.min_area || filterConditions.max_area) {
                    const areaRange = [];
                    if (filterConditions.min_area) areaRange.push(`≥${filterConditions.min_area}㎡`);
                    if (filterConditions.max_area) areaRange.push(`≤${filterConditions.max_area}㎡`);
                    
                    const areaMismatch = availableHouses.filter(house => 
                      (filterConditions.min_area && house.area < filterConditions.min_area) ||
                      (filterConditions.max_area && house.area > filterConditions.max_area)
                    );
                    
                    if (areaMismatch.length > 0) {
                      validationMessages.push(`⚠️ Area filter anomaly: Found ${areaMismatch.length} houses with areas not meeting conditions`);
                    } else {
                      validationMessages.push(`✅ Area filter: ${areaRange.join(' ~ ')}`);
                    }
                  }
                  
                  return (
                    <div style={{ 
                      marginTop: 8, 
                      fontSize: '12px',
                      padding: '8px',
                      borderRadius: '4px',
                      backgroundColor: validationMessages.some(msg => msg.includes('⚠️')) ? '#fff2f0' : '#f6ffed',
                      border: validationMessages.some(msg => msg.includes('⚠️')) ? '1px solid #ffccc7' : '1px solid #b7eb8f'
                    }}>
                      {validationMessages.map((msg, index) => (
                        <div key={index} style={{ 
                          color: msg.includes('⚠️') ? '#ff4d4f' : '#52c41a',
                          marginBottom: index < validationMessages.length - 1 ? '4px' : '0'
                        }}>
                          {msg}
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
              
              {/* 当前筛选条件 */}
              <div style={{ 
                marginBottom: 16, 
                padding: '12px 16px', 
                backgroundColor: '#fff7e6', 
                border: '1px solid #ffd591',
                borderRadius: '6px'
              }}>
                <div style={{ fontWeight: 'bold', color: '#fa8c16', marginBottom: 8 }}>
                  🔍 Current Filter Conditions
                </div>
                <div style={{ fontSize: '11px', color: '#fa8c16', marginBottom: 8, fontStyle: 'italic' }}>
                  💡 Tip: Unselected filter conditions will include all options by default
                </div>
                <div style={{ fontSize: '12px', color: '#666', marginBottom: 8 }}>
                  {(() => {
                    const conditions = [];
                    
                    // 城市筛选条件
                    if (filterConditions.city) {
                      conditions.push(`City: ${filterConditions.city}`);
                    } else {
                      conditions.push(`City: All Cities`);
                    }
                    
                    // 区域筛选条件
                    if (filterConditions.district && filterConditions.district.length > 0) {
                      conditions.push(`District: ${filterConditions.district.join('、')}`);
                    } else {
                      conditions.push(`District: ${filterConditions.city ? `All districts in ${filterConditions.city}` : 'All Districts'}`);
                    }
                    
                    // 数据源筛选条件
                    if (filterConditions.data_sources && filterConditions.data_sources.length > 0) {
                      const sourceLabels = filterConditions.data_sources.map(source => {
                        const option = dataSourceOptions.find(opt => opt.value === source);
                        return option ? option.label : source;
                      });
                      conditions.push(`Data Source: ${sourceLabels.join('、')}`);
                    } else {
                      conditions.push(`Data Source: All Sources`);
                    }
                    
                    // 价格筛选条件
                    if (filterConditions.min_price || filterConditions.max_price) {
                      const priceRange = [];
                      if (filterConditions.min_price) priceRange.push(`≥${filterConditions.min_price}元`);
                      if (filterConditions.max_price) priceRange.push(`≤${filterConditions.max_price}元`);
                      conditions.push(`Price: ${priceRange.join(' ~ ')}`);
                    } else {
                      conditions.push(`Price: All Prices`);
                    }
                    
                    // 面积筛选条件
                    if (filterConditions.min_area || filterConditions.max_area) {
                      const areaRange = [];
                      if (filterConditions.min_area) areaRange.push(`≥${filterConditions.min_area}㎡`);
                      if (filterConditions.max_area) areaRange.push(`≤${filterConditions.max_area}㎡`);
                      conditions.push(`Area: ${areaRange.join(' ~ ')}`);
                    } else {
                      conditions.push(`Area: All Areas`);
                    }
                    
                    return conditions.join('，');
                  })()}
                </div>
              </div>
            </div>
          </Card>
        </TabPane>
      </Tabs>
    </div>
  );
};

export default RecommendationPage;