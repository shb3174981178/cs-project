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
  Checkbox,
  InputNumber,
  Tabs,
  Badge,
  Alert
} from 'antd';
import { 
  HeartOutlined, 
  TrophyOutlined, 
  CloudDownloadOutlined,
  EditOutlined,
  HeartFilled,
  FilterOutlined,
  ReloadOutlined,
  SettingOutlined,
  ThunderboltOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import VisualizationCharts from '../components/VisualizationCharts';

const { Title, Paragraph } = Typography;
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
  [key: string]: any;
}

interface CityDistrict {
  city: string;
  districts: string[];
}

const RecommendationPage: React.FC = () => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<House[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [districts, setDistricts] = useState<string[]>([]);
  const [availableHouses, setAvailableHouses] = useState<House[]>([]);
  const [selectedHouses, setSelectedHouses] = useState<number[]>([]);
  const [activeTab, setActiveTab] = useState('recommendation');
  const [weightUpdateTrigger, setWeightUpdateTrigger] = useState(0);
  const [algorithmComparison, setAlgorithmComparison] = useState<any>(null);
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

  // 默认权重
  const defaultWeights = {
    price: 0.25,
    area: 0.25,
    floor: 0.2,
    transportation: 0.2,
    house_type: 0.1
  };

  // 用户偏好设置
  const userPreferenceDefaults = {
    price: 5000,           // 期望价格（元/月）
    area: 80,              // 期望面积（平方米）
    floor: 8,              // 期望楼层
    transportation: 500,    // 期望地铁距离（米）
    house_type: '住宅'      // 期望房屋类型
  };

  const [userPreferences, setUserPreferences] = useState(userPreferenceDefaults);

  // 算法选项
  const algorithmOptions = [
    { value: 'TOPSIS', label: 'TOPSIS算法', description: '逼近理想解排序法' },
    { value: 'AHP', label: 'AHP算法', description: '层次分析法' },
    { value: 'ELECTRE', label: 'ELECTRE算法', description: '消除和选择转换算法' },
    { value: 'PARETO', label: 'Pareto算法', description: '帕累托最优解算法' }
  ];
  
  // 调试日志
  console.log('算法选项已定义:', algorithmOptions);
  console.log('算法选项数量:', algorithmOptions.length);

  // 城市区域映射
  const cityDistrictMapping: CityDistrict[] = [
    { city: '北京', districts: ['朝阳区', '海淀区', '西城区', '东城区', '丰台区', '石景山区', '门头沟区', '房山区', '通州区', '顺义区', '昌平区', '大兴区', '怀柔区', '平谷区', '密云区', '延庆区'] },
    { city: '上海', districts: ['黄浦区', '徐汇区', '长宁区', '静安区', '普陀区', '虹口区', '杨浦区', '闵行区', '宝山区', '嘉定区', '浦东新区', '金山区', '松江区', '青浦区', '奉贤区', '崇明区'] },
    { city: '广州', districts: ['荔湾区', '越秀区', '海珠区', '天河区', '白云区', '黄埔区', '番禺区', '花都区', '南沙区', '从化区', '增城区'] },
    { city: '深圳', districts: ['罗湖区', '福田区', '南山区', '宝安区', '龙岗区', '盐田区', '龙华区', '坪山区', '光明区'] }
  ];

  // 数据源选项
  const dataSourceOptions = [
    { value: 'mock', label: '模拟数据' },
    { value: 'beike', label: '贝壳找房' },
    { value: 'lianjia', label: '链家' }
  ];

  // 房屋类型选项
  const houseTypeOptions = [
    { value: '住宅', label: t('recommendationPage.residential') },
    { value: '公寓', label: t('recommendationPage.apartment') },
    { value: '别墅', label: t('recommendationPage.villa') },
    { value: '平房', label: t('recommendationPage.bungalow') },
    { value: '其他', label: t('recommendationPage.other') }
  ];

  // 添加CSS样式
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      .top-three-row {
        background: linear-gradient(135deg, #fff7e6 0%, #fff2e8 100%) !important;
        border-left: 4px solid #fa8c16 !important;
      }
      .top-ten-row {
        background: linear-gradient(135deg, #f0f9ff 0%, #f6ffed 100%) !important;
        border-left: 4px solid #52c41a !important;
      }
      .normal-row {
        border-left: 4px solid #d9d9d9 !important;
      }
      .selected-row {
        background: linear-gradient(135deg, #f6ffed 0%, #e6f7ff 100%) !important;
        border-left: 4px solid #52c41a !important;
        box-shadow: 0 2px 8px rgba(82, 196, 26, 0.2) !important;
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  // 初始化表单值
  useEffect(() => {
    form.setFieldsValue({
      algorithm: 'TOPSIS',
      n_recommendations: 10,
      weights: defaultWeights
    });
  }, [form, defaultWeights]);

  // 初始化偏好设置
  useEffect(() => {
    setUserPreferences(userPreferenceDefaults);
  }, []);

  // 获取当前选择的算法
  const getCurrentAlgorithm = () => {
    return form.getFieldValue('algorithm') || 'TOPSIS';
  };

  // 初始化数据
  useEffect(() => {
    initializeData();
  }, []);

  const initializeData = async () => {
    try {
      const cityList = cityDistrictMapping.map(item => item.city);
      setCities(cityList);

      const defaultCity = '北京';
      const defaultDistricts = getCurrentDistricts(defaultCity);
      setDistricts(defaultDistricts);

      await fetchAvailableHouses();
    } catch (error) {
      console.error('初始化数据失败:', error);
    }
  };

  // 获取当前城市的区域列表
  const getCurrentDistricts = (city: string): string[] => {
    const cityData = cityDistrictMapping.find(item => item.city === city);
    return cityData ? cityData.districts : [];
  };

  // 城市选择变化处理
  const handleCityChange = (value: string) => {
    const districts = getCurrentDistricts(value);
    setDistricts(districts);
    form.setFieldsValue({ district: [] });
    setFilterConditions(prev => ({ ...prev, city: value, district: [] }));
  };

  // 区域选择变化处理
  const handleDistrictChange = (value: string[]) => {
    setFilterConditions(prev => ({ ...prev, district: value }));
  };

  // 数据源选择变化处理
  const handleDataSourceChange = (value: string[]) => {
    setFilterConditions(prev => ({ ...prev, data_sources: value }));
  };

  // 获取可用房源
  const fetchAvailableHouses = async () => {
    try {
      const response = await axios.get('/api/houses?per_page=1000&page=1');
      if (response.data.success) {
        setAvailableHouses(response.data.data.houses);
      }
    } catch (error) {
      console.error('获取房源失败:', error);
    }
  };

  // 获取筛选后的房源
  const getFilteredAvailableHouses = () => {
    let filtered = availableHouses;

    if (filterConditions.city) {
      filtered = filtered.filter(house => house.city === filterConditions.city);
    }

    if (filterConditions.district && filterConditions.district.length > 0) {
      filtered = filtered.filter(house => filterConditions.district.includes(house.district));
    }

    if (filterConditions.min_price) {
      filtered = filtered.filter(house => house.price >= filterConditions.min_price);
    }

    if (filterConditions.max_price) {
      filtered = filtered.filter(house => house.price <= filterConditions.max_price);
    }

    if (filterConditions.min_area) {
      filtered = filtered.filter(house => house.area >= filterConditions.min_area);
    }

    if (filterConditions.max_area) {
      filtered = filtered.filter(house => house.area <= filterConditions.max_area);
    }

    return filtered;
  };

  // 计算房源评分
  const calculateHouseScore = (house: House, weights: any, algorithm: string = 'TOPSIS') => {
    const price = Number(house.price) || 0;
    const area = Number(house.area) || 0;
    const floor = Number(house.floor) || 0;
    const subwayDistance = Number(house.subway_distance) || 0;

    // 价格评分（基于用户偏好：价格越接近偏好分数越高，价格低比价格高分数高）
    const priceDiff = Math.abs(price - userPreferences.price);
    const priceScore = price > 0 ? 
      Math.max(0, 1 - priceDiff / userPreferences.price) * (price <= userPreferences.price ? 1.2 : 1) : 0.5;

    // 面积评分（基于用户偏好：面积越接近偏好分数越高，面积大比面积小分数高）
    const areaDiff = Math.abs(area - userPreferences.area);
    const areaScore = area > 0 ? 
      Math.max(0, 1 - areaDiff / userPreferences.area) * (area >= userPreferences.area ? 1.2 : 1) : 0.5;

    // 楼层评分（基于用户偏好：楼层越接近偏好分数越高，高低无影响）
    const floorDiff = Math.abs(floor - userPreferences.floor);
    const floorScore = floor > 0 ? Math.max(0, 1 - floorDiff / 20) : 0.5;

    // 交通评分（基于用户偏好：距离地铁越近分数越高）
    const transportationScore = subwayDistance > 0 ? 
      Math.max(0, 1 - Math.abs(subwayDistance - userPreferences.transportation) / 2000) : 0.5;

    // 房屋类型评分（基于用户偏好：符合偏好得高分，其他类型得低分）
    const houseTypeScore = house.house_type === userPreferences.house_type ? 1 : 0.6;

    let finalScore = 0;
    let algorithmScore = 0;

    // 计算TOPSIS评分的辅助函数
    const calculateTOPSIS = () => {
      const idealBest = [1, 1, 1, 1, 1]; // 理想最优解
      const idealWorst = [0, 0, 0, 0, 0]; // 理想最劣解
      const currentValues = [priceScore, areaScore, floorScore, transportationScore, houseTypeScore];
      
      // 计算到理想最优解的距离
      const distanceToBest = Math.sqrt(
        currentValues.reduce((sum, val, i) => sum + Math.pow(val - idealBest[i], 2), 0)
      );
      
      // 计算到理想最劣解的距离
      const distanceToWorst = Math.sqrt(
        currentValues.reduce((sum, val, i) => sum + Math.pow(val - idealWorst[i], 2), 0)
      );
      
      // TOPSIS评分
      return distanceToWorst / (distanceToBest + distanceToWorst);
    };

    switch (algorithm) {
      case 'TOPSIS':
        algorithmScore = calculateTOPSIS();
        finalScore = algorithmScore;
        break;

      case 'AHP':
        // AHP算法（简化版本）
        const criteriaWeights = [weights.price, weights.area, weights.floor, weights.transportation, weights.house_type];
        const normalizedWeights = criteriaWeights.map(w => w / criteriaWeights.reduce((sum, weight) => sum + weight, 0));
        
        algorithmScore = 
          priceScore * normalizedWeights[0] +
          areaScore * normalizedWeights[1] +
          floorScore * normalizedWeights[2] +
          transportationScore * normalizedWeights[3] +
          houseTypeScore * normalizedWeights[4];
        finalScore = algorithmScore;
        break;

      case 'ELECTRE':
        // ELECTRE算法（简化版本）
        const currentValues = [priceScore, areaScore, floorScore, transportationScore, houseTypeScore];
        const concordance = currentValues.reduce((sum, val, i) => {
          const weight = [weights.price, weights.area, weights.floor, weights.transportation, weights.house_type][i];
          return sum + (val >= 0.5 ? weight : 0);
        }, 0);
        
        const discordance = currentValues.reduce((sum, val, i) => {
          const weight = [weights.price, weights.area, weights.floor, weights.transportation, weights.house_type][i];
          return sum + (val < 0.5 ? weight : 0);
        }, 0);
        
        algorithmScore = concordance / (concordance + discordance);
        finalScore = algorithmScore;
        break;

      case 'PARETO':
        // Pareto算法（简化版本）
        const paretoScore = [priceScore, areaScore, floorScore, transportationScore, houseTypeScore].reduce((sum, val) => sum + val, 0) / 5;
        algorithmScore = paretoScore;
        finalScore = paretoScore;
        break;

      default:
        // 默认使用TOPSIS算法
        algorithmScore = calculateTOPSIS();
        finalScore = algorithmScore;
    }

    return {
      weightedScore: finalScore,
      algorithmScore: algorithmScore,
      algorithm: algorithm,
      detailedScores: {
        price: { score: priceScore, contribution: priceScore * weights.price },
        area: { score: areaScore, contribution: areaScore * weights.area },
        floor: { score: floorScore, contribution: floorScore * weights.floor },
        transportation: { score: transportationScore, contribution: transportationScore * weights.transportation },
        house_type: { score: houseTypeScore, contribution: houseTypeScore * weights.house_type }
      }
    };
  };

  // 获取房源评分
  const getHouseScore = (house: House) => {
    const formValues = form.getFieldsValue();
    const weights = formValues.weights || defaultWeights;
    const algorithm = getCurrentAlgorithm();
    return calculateHouseScore(house, weights, algorithm);
  };

  // 房源选择处理
  const handleHouseSelection = (houseId: number, checked: boolean) => {
    if (checked) {
      setSelectedHouses(prev => [...prev, houseId]);
    } else {
      setSelectedHouses(prev => prev.filter(id => id !== houseId));
    }
  };

  // 全选处理
  const handleSelectAll = (checked: boolean) => {
    const filteredHouses = getFilteredAvailableHouses();
    if (checked) {
      setSelectedHouses(filteredHouses.map(house => house.id));
    } else {
      setSelectedHouses([]);
    }
  };

  // 权重变化处理
  const handleWeightChange = (field: string, value: number) => {
    const currentWeights = form.getFieldValue('weights') || defaultWeights;
    const newWeights = { ...currentWeights, [field]: value };
    form.setFieldsValue({ weights: newWeights });
    setWeightUpdateTrigger(prev => prev + 1);
  };

  // 偏好设置变化处理
  const handlePreferenceChange = (field: string, value: any) => {
    const newPreferences = { ...userPreferences, [field]: value };
    setUserPreferences(newPreferences);
    setWeightUpdateTrigger(prev => prev + 1);
  };

  // 算法比较函数
  const handleCompareAlgorithms = async () => {
    if (selectedHouses.length === 0) {
      alert(t('recommendationPage.pleaseSelectHouses'));
      return;
    }

    setLoading(true);
    try {
      const formValues = form.getFieldsValue();
      const weights = formValues.weights || defaultWeights;
      
      // 准备API请求数据
      const requestData = {
        preferences: {
          weights: weights
        },
        algorithms: ['TOPSIS', 'AHP', 'ELECTRE', 'PARETO'],
        n_recommendations: 5,
        filters: {
          selected_house_ids: selectedHouses,
          city: filterConditions.city,
          district: filterConditions.district,
          data_sources: filterConditions.data_sources,
          price_range: {
            min: filterConditions.min_price,
            max: filterConditions.max_price
          },
          area_range: {
            min: filterConditions.min_area,
            max: filterConditions.max_area
          }
        }
      };

      console.log('发送算法比较请求:', requestData);
      
      // 调用后端API
      const response = await axios.post('/api/algorithms/compare', requestData);
      
      if (response.data.success) {
        const result = response.data.data;
        console.log('算法比较结果:', result);
        
        setAlgorithmComparison(result);
        setActiveTab('comparison');
      } else {
        alert(`${t('recommendationPage.algorithmComparisonFailed')}: ${response.data.error}`);
      }
        
    } catch (error: any) {
      console.error('算法比较失败:', error);
      if (error.response) {
        alert(`${t('recommendationPage.algorithmComparisonFailed')}: ${error.response.data.error || error.message}`);
      } else {
        alert(`${t('recommendationPage.algorithmComparisonFailed')}: ${error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  // 推荐处理函数
  const handleSubmit = async () => {
    if (selectedHouses.length === 0) {
      alert(t('recommendationPage.pleaseSelectHouses'));
      return;
    }

    setLoading(true);
    try {
      const formValues = form.getFieldsValue();
      const weights = formValues.weights || defaultWeights;
      const algorithm = getCurrentAlgorithm();
      
      // 准备API请求数据
      const requestData = {
        preferences: {
          weights: weights
        },
        algorithm: algorithm,
        n_recommendations: formValues.n_recommendations || 10,
        filters: {
          selected_house_ids: selectedHouses,
          city: filterConditions.city,
          district: filterConditions.district,
          data_sources: filterConditions.data_sources,
          price_range: {
            min: filterConditions.min_price,
            max: filterConditions.max_price
          },
          area_range: {
            min: filterConditions.min_area,
            max: filterConditions.max_area
          }
        }
      };

      console.log('发送推荐请求:', requestData);
      
      // 调用后端API
      const response = await axios.post('/api/recommendations', requestData);
      
      if (response.data.success) {
        const result = response.data.data;
        console.log('推荐结果:', result);
        
        // 处理推荐结果
        const processedRecommendations = result.recommendations.map((house: any, index: number) => ({
          ...house,
          rank: index + 1,
          weighted_rank: index + 1
        }));
        
        // 更新推荐结果状态
        setRecommendations(processedRecommendations);
        
        // 切换到推荐结果页面
        setActiveTab('results');
      } else {
        alert(`${t('recommendationPage.recommendationFailed')}: ${response.data.error}`);
      }
        
    } catch (error: any) {
      console.error('推荐处理失败:', error);
      if (error.response) {
        alert(`${t('recommendationPage.recommendationRequestFailed', { message: error.response.data.error || error.message })}`);
      } else {
        alert(`${t('recommendationPage.recommendationRequestFailed', { message: error.message })}`);
      }
    } finally {
      setLoading(false);
    }
  };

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
      title: t('recommendationPage.houseInfo'),
      dataIndex: 'title',
      key: 'title',
      render: (title: string, record: House) => (
        <div>
          <div style={{ fontWeight: 'bold' }}>{title}</div>
          <div style={{ color: '#666', fontSize: '12px' }}>
            {record.city || t('common.unknown')} · {record.district} · {record.rooms}{t('common.rooms')} · {record.area}㎡
          </div>
          <div style={{ color: '#999', fontSize: '11px' }}>
            {record.floor || t('common.unknown')}{t('common.floor')} · {record.house_type || t('common.unknown')} · {t('common.source')}: {record.source}
          </div>
        </div>
      ),
    },
    {
      title: t('common.price'),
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
      title: t('recommendationPage.realTimeScore'),
      key: 'realtime_score',
      width: 180,
      render: (record: House) => {
        const score = getHouseScore(record);
        const currentAlgorithm = getCurrentAlgorithm();
        const algorithmLabel = algorithmOptions.find(opt => opt.value === currentAlgorithm)?.label;
        return (
        <div>
            <div style={{ fontWeight: 'bold', color: '#1890ff', fontSize: '14px' }}>
              {(score.weightedScore * 100).toFixed(1)}
          </div>
            <div style={{ fontSize: '11px', color: '#666', marginBottom: '4px' }}>
              {score.weightedScore >= 0.6 ? `🌟 ${t('recommendationPage.excellent')}` : score.weightedScore >= 0.4 ? `✨ ${t('recommendationPage.good')}` : score.weightedScore >= 0.2 ? `📊 ${t('recommendationPage.average')}` : `⚠️ ${t('recommendationPage.poor')}`}
          </div>
            <div style={{ fontSize: '10px', color: '#999', fontStyle: 'italic' }}>
              {algorithmLabel}
          </div>
        </div>
        );
      },
    },
  ];

  // 推荐结果表格列
  const columns = [
    {
      title: t('recommendationPage.rank'),
      dataIndex: 'rank',
      key: 'rank',
      width: 80,
      render: (rank: number) => (
        <Badge count={rank} style={{ backgroundColor: rank <= 3 ? '#fa8c16' : '#52c41a' }} />
      ),
    },
    {
      title: t('recommendationPage.houseInfo'),
      dataIndex: 'title',
      key: 'title',
      render: (title: string, record: House) => (
        <div>
          <div style={{ fontWeight: 'bold' }}>{title}</div>
          <div style={{ color: '#666', fontSize: '12px' }}>
            {record.city} · {record.district} · {record.rooms}{t('common.rooms')} · {record.area}㎡
          </div>
        </div>
      ),
    },
    {
      title: t('common.price'),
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
      title: t('recommendationPage.comprehensiveScore'),
      dataIndex: 'overall_score',
      key: 'overall_score',
      width: 150,
      render: (score: number) => {
        const currentAlgorithm = getCurrentAlgorithm();
        const algorithmLabel = algorithmOptions.find(opt => opt.value === currentAlgorithm)?.label;
        return (
          <div>
            <div style={{ fontWeight: 'bold', color: '#1890ff' }}>
              {(score * 100).toFixed(1)}
            </div>
            <div style={{ fontSize: '11px', color: '#666' }}>
              {score >= 0.8 ? t('recommendationPage.excellent') : score >= 0.6 ? t('recommendationPage.good') : score >= 0.4 ? t('recommendationPage.average') : t('recommendationPage.poor')}
            </div>
            <div style={{ fontSize: '10px', color: '#999', fontStyle: 'italic' }}>
              {algorithmLabel}
            </div>
          </div>
        );
      },
    },
  ];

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
                <Card title={t('recommendationPage.recommendationAlgorithm')} style={{ marginBottom: 16 }}>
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
                  <Form.Item name="algorithm" label={t('recommendationPage.selectAlgorithm')}>
                    <div style={{ marginBottom: 8, fontSize: '12px', color: '#666' }}>
                      {t('recommendationPage.debugInfo')} {t('recommendationPage.currentAlgorithmOptionsCount')}: {algorithmOptions.length}
                    </div>
                    <Select
                      placeholder={t('recommendationPage.selectAlgorithm')}
                      style={{ width: '100%' }}
                      onChange={(value) => {
                        console.log('选择的算法:', value);
                        setWeightUpdateTrigger(prev => prev + 1);
                      }}
                    >
                      {/* 强制显示所有算法选项 */}
                      <Select.Option key="TOPSIS" value="TOPSIS">
                        <div>
                          <div style={{ fontWeight: 'bold' }}>{t('recommendationPage.topsisFull')}</div>
                          <div style={{ fontSize: '12px', color: '#666' }}>{t('recommendationPage.topsisDesc')}</div>
                        </div>
                      </Select.Option>
                      <Select.Option key="AHP" value="AHP">
                        <div>
                          <div style={{ fontWeight: 'bold' }}>{t('recommendationPage.ahpFull')}</div>
                          <div style={{ fontSize: '12px', color: '#666' }}>{t('recommendationPage.ahpDesc')}</div>
                        </div>
                      </Select.Option>
                      <Select.Option key="ELECTRE" value="ELECTRE">
                        <div>
                          <div style={{ fontWeight: 'bold' }}>{t('recommendationPage.electreFull')}</div>
                          <div style={{ fontSize: '12px', color: '#666' }}>{t('recommendationPage.electreDesc')}</div>
                        </div>
                      </Select.Option>
                      <Select.Option key="PARETO" value="PARETO">
                        <div>
                          <div style={{ fontWeight: 'bold' }}>{t('recommendationPage.paretoFull')}</div>
                          <div style={{ fontSize: '12px', color: '#666' }}>{t('recommendationPage.paretoDesc')}</div>
                        </div>
                      </Select.Option>
                      
                      {/* 动态渲染的选项（用于调试） */}
                      {(() => {
                        console.log('渲染算法选项，数量:', algorithmOptions.length);
                        console.log('算法选项内容:', algorithmOptions);
                        return algorithmOptions.map((option, index) => {
                          console.log(`渲染选项 ${index}:`, option);
                          return (
                            <Select.Option key={`dynamic-${option.value}`} value={option.value}>
                              <div>
                                <div style={{ fontWeight: 'bold' }}>{option.label} ({t('recommendationPage.dynamic')})</div>
                                <div style={{ fontSize: '12px', color: '#666' }}>{option.description}</div>
                                <div style={{ fontSize: '10px', color: '#999' }}>{t('recommendationPage.index')}: {index}</div>
                              </div>
                            </Select.Option>
                          );
                        });
                      })()}
                    </Select>
                    <div style={{ marginTop: 8, fontSize: '12px', color: '#666' }}>
                      {t('recommendationPage.algorithmOptionsDetails')}: {JSON.stringify(algorithmOptions.map(opt => opt.value))}
                    </div>
                  </Form.Item>
                </Card>

                {/* 筛选条件 */}
                <Card title={t('recommendationPage.filterConditionSettings')} style={{ marginBottom: 16 }}>
                  <Row gutter={16}>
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
                    
                    <Col span={8}>
                      <Form.Item name="district" label={t('common.district')}>
                        <Select
                          mode="multiple"
                          placeholder={t('recommendationPage.selectDistricts')}
                          onChange={handleDistrictChange}
                    style={{ width: '100%' }}
                          allowClear
                          disabled={!filterConditions.city || districts.length === 0}
                        >
                          {districts.map(district => (
                            <Select.Option key={district} value={district}>{district}</Select.Option>
                          ))}
                        </Select>
                         </Form.Item>
                       </Col>
                       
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
                     </Row>

                     {/* 价格和面积筛选 */}
                     <Row gutter={16} style={{ marginTop: 16 }}>
                       <Col span={12}>
                         <Form.Item label={t('recommendationPage.priceRange')}>
                           <Row gutter={8}>
                             <Col span={12}>
                               <InputNumber
                                 placeholder={t('recommendationPage.minPrice')}
                                 style={{ width: '100%' }}
                                 min={0}
                                 onChange={(value) => setFilterConditions(prev => ({ ...prev, min_price: value }))}
                               />
                             </Col>
                             <Col span={12}>
                               <InputNumber
                                 placeholder={t('recommendationPage.maxPrice')}
                                 style={{ width: '100%' }}
                                 min={0}
                                 onChange={(value) => setFilterConditions(prev => ({ ...prev, max_price: value }))}
                               />
                             </Col>
                           </Row>
                         </Form.Item>
                       </Col>
                       <Col span={12}>
                         <Form.Item label={t('recommendationPage.areaRange')}>
                           <Row gutter={8}>
                             <Col span={12}>
                               <InputNumber
                                 placeholder={t('recommendationPage.minArea')}
                                 style={{ width: '100%' }}
                                 min={0}
                                 onChange={(value) => setFilterConditions(prev => ({ ...prev, min_area: value }))}
                               />
                             </Col>
                             <Col span={12}>
                               <InputNumber
                                 placeholder={t('recommendationPage.maxArea')}
                                 style={{ width: '100%' }}
                                 min={0}
                                 onChange={(value) => setFilterConditions(prev => ({ ...prev, max_area: value }))}
                               />
                             </Col>
                           </Row>
                         </Form.Item>
                       </Col>
                     </Row>

                     {/* 完成筛选按钮 */}
                     <Row style={{ marginTop: 16 }}>
                       <Col span={24}>
                         <div style={{ textAlign: 'center' }}>
                           <Button 
                             type="primary" 
                             icon={<FilterOutlined />}
                             onClick={() => {
                               // 触发房源列表更新
                               setWeightUpdateTrigger(prev => prev + 1);
                               // 清空已选择的房源
                               setSelectedHouses([]);
                             }}
                             style={{ 
                               height: '40px',
                               padding: '0 24px',
                               fontSize: '14px',
                               borderRadius: '6px'
                             }}
                           >
                             {t('recommendationPage.applyFiltersWithCount', { count: getFilteredAvailableHouses().length })}
                           </Button>
                         </div>
                       </Col>
                     </Row>
                </Card>

                 {/* 偏好设置 */}
                <Card title={t('recommendationPage.userPreferenceSettings')} style={{ marginBottom: 16 }}>
                  <Alert
                    message={t('recommendationPage.userPreferenceSettings')}
                    description={t('recommendationPage.userPreferenceDesc')}
                    type="info"
                    showIcon
                    style={{ 
                      marginBottom: 16,
                      borderRadius: '8px',
                      border: '1px solid #91d5ff'
                    }}
                  />
                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item label={t('recommendationPage.expectedPrice')}>
                        <InputNumber
                          style={{ width: '100%' }}
                          min={1000}
                          max={50000}
                          step={500}
                          value={userPreferences.price}
                          onChange={(value) => handlePreferenceChange('price', value)}
                          placeholder="请输入期望价格"
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item label={t('recommendationPage.bestArea')}>
                        <InputNumber
                          style={{ width: '100%' }}
                          min={20}
                          max={500}
                          step={5}
                          value={userPreferences.area}
                          onChange={(value) => handlePreferenceChange('area', value)}
                          placeholder={t('recommendationPage.enterBestArea')}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item label={t('recommendationPage.bestFloor')}>
                        <InputNumber
                          style={{ width: '100%' }}
                          min={1}
                          max={50}
                          step={1}
                          value={userPreferences.floor}
                          onChange={(value) => handlePreferenceChange('floor', value)}
                                                      placeholder={t('recommendationPage.enterBestFloor')}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                                              <Form.Item label={t('recommendationPage.transportationWeight')}>
                        <InputNumber
                          style={{ width: '100%' }}
                          min={0}
                          max={5000}
                          step={100}
                          value={userPreferences.transportation}
                          onChange={(value) => handlePreferenceChange('transportation', value)}
                                                      placeholder={t('recommendationPage.enterTransportationDistance')}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                                              <Form.Item label={t('recommendationPage.expectedHouseType')}>
                        <Select
                          style={{ width: '100%' }}
                          value={userPreferences.house_type}
                          onChange={(value) => handlePreferenceChange('house_type', value)}
                                                      placeholder={t('recommendationPage.selectHouseType')}
                        >
                          {houseTypeOptions.map(option => (
                            <Select.Option key={option.value} value={option.value}>
                              {option.label}
                            </Select.Option>
                          ))}
                        </Select>
                      </Form.Item>
                    </Col>
                  </Row>
                </Card>

                 {/* 权重设置 */}
                <Card title={t('recommendationPage.indicatorWeightSettings')} style={{ marginBottom: 16 }}>
                  <Row gutter={16}>
                       <Col span={12}>
                                              <Form.Item label={t('recommendationPage.priceWeight')}>
                           <Slider
                             min={0}
                             max={1}
                             step={0.05}
                          defaultValue={defaultWeights.price}
                          onChange={(value) => handleWeightChange('price', value)}
                             marks={{
                            0: '0%',
                            0.25: '25%',
                            0.5: '50%',
                            0.75: '75%',
                            1: '100%'
                          }}
                           />
                         </Form.Item>
                       </Col>
                       <Col span={12}>
                                              <Form.Item label={t('recommendationPage.areaWeight')}>
                           <Slider
                             min={0}
                             max={1}
                             step={0.05}
                          defaultValue={defaultWeights.area}
                          onChange={(value) => handleWeightChange('area', value)}
                             marks={{
                            0: '0%',
                            0.25: '25%',
                            0.5: '50%',
                            0.75: '75%',
                            1: '100%'
                          }}
                           />
                         </Form.Item>
                       </Col>
                       <Col span={12}>
                                              <Form.Item label={t('recommendationPage.floorWeight')}>
                           <Slider
                             min={0}
                             max={1}
                             step={0.05}
                          defaultValue={defaultWeights.floor}
                          onChange={(value) => handleWeightChange('floor', value)}
                             marks={{
                            0: '0%',
                            0.25: '25%',
                            0.5: '50%',
                            0.75: '75%',
                            1: '100%'
                          }}
                           />
                         </Form.Item>
                       </Col>
                       <Col span={12}>
                                              <Form.Item label={t('recommendationPage.transportationWeight')}>
                           <Slider
                             min={0}
                             max={1}
                             step={0.05}
                          defaultValue={defaultWeights.transportation}
                          onChange={(value) => handleWeightChange('transportation', value)}
                             marks={{
                            0: '0%',
                            0.25: '25%',
                            0.5: '50%',
                            0.75: '75%',
                            1: '100%'
                          }}
                           />
                         </Form.Item>
                       </Col>
                       <Col span={12}>
                                              <Form.Item label={t('recommendationPage.houseTypeWeight')}>
                           <Slider
                             min={0}
                             max={1}
                             step={0.05}
                          defaultValue={defaultWeights.house_type}
                          onChange={(value) => handleWeightChange('house_type', value)}
                             marks={{
                            0: '0%',
                            0.25: '25%',
                            0.5: '50%',
                            0.75: '75%',
                            1: '100%'
                          }}
                           />
                         </Form.Item>
                       </Col>
                     </Row>
                </Card>

                {/* 房源选择表格 */}
                <Card title={t('recommendationPage.houseSelection')} style={{ marginBottom: 16 }}>
                  {availableHouses.length > 0 ? (
                    <Table
                      dataSource={getFilteredAvailableHouses()}
                      columns={houseSelectionColumns}
                      rowKey="id"
                      pagination={{
                        pageSize: 20,
                        showSizeChanger: true,
                        showQuickJumper: true,
                        showTotal: (total, range) => `${t('recommendationPage.showing')} ${range[0]}-${range[1]} ${t('recommendationPage.of')} ${total} ${t('common.houses')}`,
                        pageSizeOptions: ['10', '20', '50', '100']
                      }}
                      scroll={{ x: 1200 }}
                      size="middle"
                      rowClassName={(record, index) => {
                        if (selectedHouses.includes(record.id)) {
                          return 'selected-row';
                        }
                        return '';
                      }}
                    />
                  ) : (
                    <div style={{ textAlign: 'center', padding: '40px' }}>
                      <div style={{ fontSize: '16px', color: '#999', marginBottom: 8 }}>
                        {t('recommendationPage.noHousesAvailable')}
                       </div>
                      <Button 
                        type="primary" 
                        onClick={fetchAvailableHouses}
                        icon={<ReloadOutlined />}
                      >
                        {t('recommendationPage.refreshHouses')}
                      </Button>
                       </div>
                  )}
                </Card>

                {/* 推荐按钮 */}
                <div style={{ textAlign: 'center', marginTop: 24 }}>
                  <Row gutter={16} justify="center">
                    <Col>
                      <Button 
                        type="primary" 
                        size="large"
                        onClick={handleSubmit}
                        loading={loading}
                        disabled={selectedHouses.length === 0}
                        icon={<ThunderboltOutlined />}
                        style={{ 
                          height: '48px',
                          padding: '0 32px',
                          fontSize: '16px',
                          borderRadius: '8px'
                        }}
                      >
                        {t('recommendationPage.startRecommendation')} ({selectedHouses.length} {t('common.selected')})
                      </Button>
                    </Col>
                    <Col>
                      <Button 
                        type="default" 
                        size="large"
                        onClick={handleCompareAlgorithms}
                        loading={loading}
                        disabled={selectedHouses.length === 0}
                        icon={<TrophyOutlined />}
                        style={{ 
                          height: '48px',
                          padding: '0 32px',
                          fontSize: '16px',
                          borderRadius: '8px'
                        }}
                      >
                        {t('recommendationPage.algorithmComparison')}
                      </Button>
                    </Col>
                  </Row>
                </div>
              </Form>
            </div>
          </Card>
        </TabPane>

        {/* 推荐结果标签页 */}
        <TabPane 
          tab={
            <span>
              <TrophyOutlined />
              {t('recommendationPage.recommendationResults')}
              <Badge count={recommendations.length} style={{ marginLeft: 8 }} />
            </span>
          } 
          key="results"
        >
          <Card style={{ 
            borderRadius: '12px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)'
          }}>
            <div style={{ marginBottom: 16 }}>
              {/* 推荐结果头部 */}
              <div style={{ 
                marginBottom: 24, 
                padding: '20px', 
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: '12px',
                color: 'white'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <h2 style={{ margin: 0, fontSize: '24px', fontWeight: 'bold' }}>
                      🏆 {t('recommendationPage.recommendationResultsTitle')}
                    </h2>
                    <p style={{ margin: '8px 0 0 0', fontSize: '16px', opacity: 0.9 }}>
                                          {t('recommendationPage.usingAlgorithm', { algorithm: algorithmOptions.find(opt => opt.value === getCurrentAlgorithm())?.label })}，
                    {t('recommendationPage.recommendationResultsDesc')}
                    </p>
                    <div style={{ marginTop: '8px', fontSize: '14px', opacity: 0.8 }}>
                      {algorithmOptions.find(opt => opt.value === getCurrentAlgorithm())?.description}
                    </div>
                                        <div style={{ marginTop: '12px', fontSize: '12px', opacity: 0.7 }}>
                      {t('recommendationPage.preferenceSettings')}：{t('common.price')} {userPreferences.price}{t('recommendationPage.perMonth')} | {t('common.area')} {userPreferences.area}㎡ |
                      {t('common.floor')} {userPreferences.floor}{t('common.floor')} | {t('recommendationPage.transportationDistance')} {userPreferences.transportation}m |
                      {t('recommendationPage.houseType')} {userPreferences.house_type}
                    </div>
                </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '36px', fontWeight: 'bold' }}>
                      {recommendations.length}
                </div>
                    <div style={{ fontSize: '14px', opacity: 0.8 }}>
                      {t('recommendationPage.recommendationResults')}
                        </div>
                        </div>
                        </div>
              </div>

              {/* 推荐结果列表 */}
              {recommendations.length > 0 ? (
                <div>
                  {/* 前三名特殊展示 */}
                  {recommendations.slice(0, 3).map((house, index) => (
                    <Card
                      key={house.id}
                      style={{
                        marginBottom: 16,
                        borderRadius: '12px',
                        border: index === 0 ? '2px solid #fa8c16' : 
                               index === 1 ? '2px solid #d9d9d9' : 
                               '2px solid #cd7f32',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                        background: index === 0 ? 'linear-gradient(135deg, #fff7e6 0%, #fff2e8 100%)' :
                                   index === 1 ? 'linear-gradient(135deg, #f0f9ff 0%, #f6ffed 100%)' :
                                   'linear-gradient(135deg, #f6ffed 0%, #e6f7ff 100%)'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                          {/* 排名徽章 */}
              <div style={{ 
                            width: '60px',
                            height: '60px',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginRight: 16,
                            fontSize: '20px',
                            fontWeight: 'bold',
                            color: 'white',
                            background: index === 0 ? 'linear-gradient(135deg, #fa8c16 0%, #ff4d4f 100%)' :
                                       index === 1 ? 'linear-gradient(135deg, #52c41a 0%, #1890ff 100%)' :
                                       'linear-gradient(135deg, #722ed1 0%, #eb2f96 100%)'
                          }}>
                            {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
                </div>

                          {/* 房源信息 */}
                          <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold', color: '#262626' }}>
                                {house.title}
                              </h3>
                              <Tag color={index === 0 ? 'orange' : index === 1 ? 'blue' : 'purple'} style={{ marginLeft: 8 }}>
                                {t('recommendationPage.rank')} {house.rank}
                              </Tag>
                    </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 8 }}>
                              <span style={{ color: '#666' }}>📍 {house.city} {house.district}</span>
                                                    <span style={{ color: '#666' }}>🏠 {house.rooms}{t('common.rooms')}</span>
                      <span style={{ color: '#666' }}>📏 {house.area}㎡</span>
                                                              <span style={{ color: '#666' }}>💰 ¥{house.price}{t('recommendationPage.perMonth')}</span>
                    </div>
                    </div>
                    </div>

                        {/* 评分信息 */}
                        <div style={{ textAlign: 'right', marginLeft: 16 }}>
                          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#fa8c16' }}>
                            {(house.overall_score * 100).toFixed(1)}
                      </div>
                          <div style={{ fontSize: '14px', color: '#666', marginBottom: 8 }}>
                            {t('recommendationPage.comprehensiveScore')}
                        </div>
                          <div style={{ fontSize: '12px', color: '#999' }}>
                            {house.overall_score >= 0.8 ? '优秀' : 
                             house.overall_score >= 0.6 ? '良好' : 
                             house.overall_score >= 0.4 ? '一般' : '较差'}
                    </div>
              </div>
                      </div>
                    </Card>
                  ))}
              
                  {/* 其他推荐房源表格 */}
                  {recommendations.length > 3 && (
                    <div style={{ marginTop: 24 }}>
              <div style={{ 
                marginBottom: 16, 
                padding: '12px 16px', 
                        backgroundColor: '#f0f9ff', 
                        borderRadius: '8px',
                        border: '1px solid #91d5ff'
                      }}>
                        <h3 style={{ margin: 0, fontSize: '16px', color: '#1890ff' }}>
                          📋 {t('recommendationPage.otherRecommendations', { count: recommendations.length - 3 })}
                        </h3>
                </div>
                      
                      <Table
                        dataSource={recommendations.slice(3)}
                        columns={columns}
                        rowKey="id"
                        pagination={false}
                        scroll={{ x: 1400 }}
                        size="middle"
                        rowClassName={(record, index) => {
                          const actualIndex = index + 3;
                          if (actualIndex < 10) return 'top-ten-row';
                          return 'normal-row';
                        }}
                        style={{
                          backgroundColor: '#fff',
                          borderRadius: '8px',
                          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
                        }}
                      />
                </div>
                  )}

                  {/* 数据可视化图表 */}
                  {recommendations.length > 0 && (
                    <div style={{ marginTop: 32 }}>
                      <div style={{ 
                        marginBottom: 16, 
                        padding: '12px 16px', 
                        backgroundColor: '#f6ffed', 
                        borderRadius: '8px',
                        border: '1px solid #b7eb8f'
                      }}>
                        <h3 style={{ margin: 0, fontSize: '16px', color: '#52c41a' }}>
                          📊 {t('recommendationPage.dataVisualization')}
                        </h3>
                      </div>
                      
                      <VisualizationCharts
                        houses={availableHouses}
                        selectedHouses={recommendations}
                        loading={loading}
                        chartType="all"
                      />
                    </div>
                  )}
              </div>
              ) : (
                <div style={{ 
                  textAlign: 'center', 
                  padding: '60px 40px',
                  backgroundColor: '#fafafa',
                  borderRadius: '12px',
                  border: '2px dashed #d9d9d9'
                }}>
                  <div style={{ fontSize: '48px', marginBottom: 16 }}>🏠</div>
                  <div style={{ fontSize: '20px', color: '#666', marginBottom: 8 }}>
                    {t('recommendationPage.noRecommendations')}
                  </div>
                  <div style={{ fontSize: '14px', color: '#999', marginBottom: 24 }}>
                    {t('recommendationPage.noRecommendationsDesc')}
                  </div>
                  <Button 
                    type="primary" 
                    size="large"
                    onClick={() => setActiveTab('recommendation')}
                    icon={<SettingOutlined />}
                    style={{ 
                      height: '48px',
                      padding: '0 24px',
                      fontSize: '16px',
                      borderRadius: '8px'
                    }}
                  >
                    {t('recommendationPage.backToSettings')}
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </TabPane>

        {/* 算法比较标签页 */}
        <TabPane 
          tab={
            <span>
              <TrophyOutlined />
              {t('recommendationPage.algorithmComparison')}
              <Badge count={algorithmComparison ? Object.keys(algorithmComparison).length : 0} style={{ marginLeft: 8 }} />
            </span>
          } 
          key="comparison"
        >
          <Card style={{ 
            borderRadius: '12px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)'
          }}>
            <div style={{ marginBottom: 16 }}>
              {algorithmComparison ? (
                <div>
                  {/* 算法比较头部 */}
                  <div style={{ 
                    marginBottom: 24, 
                    padding: '20px', 
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    borderRadius: '12px',
                    color: 'white'
                  }}>
                    <h2 style={{ margin: 0, fontSize: '24px', fontWeight: 'bold' }}>
                      🔬 {t('recommendationPage.algorithmComparisonResults')}
                    </h2>
                    <p style={{ margin: '8px 0 0 0', fontSize: '16px', opacity: 0.9 }}>
                      {t('recommendationPage.comparedAlgorithmsCount', { count: Object.keys(algorithmComparison).length })}
                    </p>
                  </div>

                  {/* 算法比较表格 */}
                  <Table
                    dataSource={Object.entries(algorithmComparison).map(([algorithm, data]: [string, any]) => ({
                      key: algorithm,
                      algorithm: algorithm,
                      algorithm_name: algorithmOptions.find(opt => opt.value === algorithm)?.label || algorithm,
                      top_recommendation: data.recommendations?.[0]?.title || t('recommendationPage.noRecommendation'),
                      avg_score: data.recommendations?.length > 0 
                        ? (data.recommendations.reduce((sum: number, house: any) => sum + (house.overall_score || 0), 0) / data.recommendations.length * 100).toFixed(1)
                        : '0.0',
                      total_houses: data.total_houses || 0,
                      description: algorithmOptions.find(opt => opt.value === algorithm)?.description || ''
                    }))}
                    columns={[
                      {
                        title: t('common.algorithm'),
                        dataIndex: 'algorithm_name',
                        key: 'algorithm',
                        render: (text: string, record: any) => (
                          <div>
                            <div style={{ fontWeight: 'bold' }}>{text}</div>
                            <div style={{ fontSize: '12px', color: '#666' }}>{record.description}</div>
                          </div>
                        )
                      },
                      {
                        title: t('recommendationPage.bestRecommendation'),
                        dataIndex: 'top_recommendation',
                        key: 'top_recommendation',
                        render: (text: string) => (
                          <div style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {text}
                          </div>
                        )
                      },
                      {
                        title: t('recommendationPage.averageScore'),
                        dataIndex: 'avg_score',
                        key: 'avg_score',
                        render: (score: string) => (
                          <div style={{ fontWeight: 'bold', color: '#1890ff' }}>
                            {score}
                          </div>
                        )
                      },
                      {
                        title: t('recommendationPage.houseCount'),
                        dataIndex: 'total_houses',
                        key: 'total_houses',
                        render: (count: number) => (
                          <Badge count={count} style={{ backgroundColor: '#52c41a' }} />
                        )
                      }
                    ]}
                    pagination={false}
                    size="middle"
                  />
                </div>
              ) : (
                <div style={{ 
                  textAlign: 'center', 
                  padding: '60px 40px',
                  backgroundColor: '#fafafa',
                  borderRadius: '12px',
                  border: '2px dashed #d9d9d9'
                }}>
                  <div style={{ fontSize: '48px', marginBottom: 16 }}>🔬</div>
                  <div style={{ fontSize: '20px', color: '#666', marginBottom: 8 }}>
                    {t('recommendationPage.noAlgorithmComparisonResults')}
                  </div>
                  <div style={{ fontSize: '14px', color: '#999', marginBottom: 24 }}>
                    {t('recommendationPage.pleaseSelectHousesAndClickAlgorithmComparison')}
                  </div>
                  <Button 
                    type="primary" 
                    size="large"
                    onClick={() => setActiveTab('recommendation')}
                    icon={<SettingOutlined />}
                    style={{ 
                      height: '48px',
                      padding: '0 24px',
                      fontSize: '16px',
                      borderRadius: '8px'
                    }}
                  >
                    {t('recommendationPage.backToSettings')}
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </TabPane>
      </Tabs>
    </div>
  );
};

export default RecommendationPage;