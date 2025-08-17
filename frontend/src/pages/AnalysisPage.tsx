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
  message
} from 'antd';
import { BarChartOutlined, ReloadOutlined } from '@ant-design/icons';
import axios from 'axios';

const { Title, Paragraph } = Typography;
const { Option } = Select;

const AnalysisPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [statistics, setStatistics] = useState<any>(null);
  const [selectedDistrict, setSelectedDistrict] = useState('all');

  const districts = [
    { value: 'all', label: '全部区域' },
    { value: '朝阳区', label: '朝阳区' },
    { value: '海淀区', label: '海淀区' },
    { value: '西城区', label: '西城区' },
    { value: '东城区', label: '东城区' },
    { value: '丰台区', label: '丰台区' },
    { value: '石景山区', label: '石景山区' },
    { value: '昌平区', label: '昌平区' },
    { value: '大兴区', label: '大兴区' },
  ];

  const fetchStatistics = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/statistics');
      if (response.data.success) {
        setStatistics(response.data.data);
      } else {
        message.error(response.data.error || '获取统计数据失败');
      }
    } catch (error) {
      console.error('获取统计数据失败:', error);
      message.error('获取统计数据失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatistics();
  }, []);

  const renderPriceChart = () => {
    if (!statistics?.price_stats) return null;

    return (
      <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <h4>价格分布</h4>
          <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: '20px' }}>
            {statistics.price_stats.map((item: any, index: number) => (
              <div key={index} style={{ textAlign: 'center' }}>
                <div style={{ 
                  width: '60px', 
                  height: `${item.count * 2}px`, 
                  backgroundColor: '#1890ff',
                  margin: '0 auto 10px',
                  borderRadius: '4px'
                }}></div>
                <div style={{ fontSize: '12px' }}>{item.range}</div>
                <div style={{ fontSize: '14px', fontWeight: 'bold' }}>{item.count}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderAreaChart = () => {
    if (!statistics?.area_stats) return null;

    return (
      <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <h4>面积分布</h4>
          <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: '20px' }}>
            {statistics.area_stats.map((item: any, index: number) => (
              <div key={index} style={{ textAlign: 'center' }}>
                <div style={{ 
                  width: '60px', 
                  height: `${item.count * 2}px`, 
                  backgroundColor: '#52c41a',
                  margin: '0 auto 10px',
                  borderRadius: '4px'
                }}></div>
                <div style={{ fontSize: '12px' }}>{item.range}</div>
                <div style={{ fontSize: '14px', fontWeight: 'bold' }}>{item.count}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderDistrictChart = () => {
    if (!statistics?.district_stats) return null;

    return (
      <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <h4>区域分布</h4>
          <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: '20px' }}>
            {statistics.district_stats.map((item: any, index: number) => (
              <div key={index} style={{ textAlign: 'center' }}>
                <div style={{ 
                  width: '60px', 
                  height: `${item.count * 2}px`, 
                  backgroundColor: '#faad14',
                  margin: '0 auto 10px',
                  borderRadius: '4px'
                }}></div>
                <div style={{ fontSize: '12px' }}>{item.district}</div>
                <div style={{ fontSize: '14px', fontWeight: 'bold' }}>{item.count}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderSourceChart = () => {
    if (!statistics?.source_stats) return null;

    return (
      <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <h4>数据来源</h4>
          <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: '20px' }}>
            {statistics.source_stats.map((item: any, index: number) => (
              <div key={index} style={{ textAlign: 'center' }}>
                <div style={{ 
                  width: '60px', 
                  height: `${item.count * 2}px`, 
                  backgroundColor: '#722ed1',
                  margin: '0 auto 10px',
                  borderRadius: '4px'
                }}></div>
                <div style={{ fontSize: '12px' }}>{item.source}</div>
                <div style={{ fontSize: '14px', fontWeight: 'bold' }}>{item.count}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div>
      <Title level={2}>
        <BarChartOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
        数据分析
      </Title>
      <Paragraph>
        深度分析房源数据，了解市场趋势和房源特征分布
      </Paragraph>

      {/* 控制面板 */}
      <Card style={{ marginBottom: '24px' }}>
        <Space>
          <span>选择区域：</span>
          <Select
            value={selectedDistrict}
            onChange={setSelectedDistrict}
            style={{ width: 150 }}
          >
            {districts.map(district => (
              <Option key={district.value} value={district.value}>
                {district.label}
              </Option>
            ))}
          </Select>
          <Button 
            icon={<ReloadOutlined />}
            onClick={fetchStatistics}
            loading={loading}
          >
            刷新数据
          </Button>
        </Space>
      </Card>

      {/* 统计概览 */}
      {statistics && (
        <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
          <Col span={6}>
            <Card>
              <Statistic
                title="总房源数"
                value={statistics.total_houses}
                valueStyle={{ color: '#3f8600' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="覆盖区域"
                value={statistics.district_stats?.length || 0}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="数据来源"
                value={statistics.source_stats?.length || 0}
                valueStyle={{ color: '#722ed1' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="平均价格"
                value={statistics.average_price || 0}
                prefix="¥"
                valueStyle={{ color: '#f50' }}
              />
            </Card>
          </Col>
        </Row>
      )}

      {/* 图表区域 */}
      <Spin spinning={loading}>
        <Row gutter={[16, 16]}>
          <Col span={12}>
            <Card title="价格分布分析">
              {renderPriceChart()}
            </Card>
          </Col>
          <Col span={12}>
            <Card title="面积分布分析">
              {renderAreaChart()}
            </Card>
          </Col>
          <Col span={12}>
            <Card title="区域分布分析">
              {renderDistrictChart()}
            </Card>
          </Col>
          <Col span={12}>
            <Card title="数据来源分析">
              {renderSourceChart()}
            </Card>
          </Col>
        </Row>
      </Spin>

      {/* 分析洞察 */}
      <Card title="数据洞察" style={{ marginTop: '24px' }}>
        <Row gutter={[16, 16]}>
          <Col span={8}>
            <Card size="small" title="价格趋势">
              <Paragraph>
                根据数据分析，当前市场平均租金为 ¥{statistics?.average_price || 0}，
                价格区间主要集中在 3000-8000 元之间，符合大多数租客的预算范围。
              </Paragraph>
            </Card>
          </Col>
          <Col span={8}>
            <Card size="small" title="区域偏好">
              <Paragraph>
                朝阳区和海淀区是房源最集中的区域，分别占比 
                {statistics?.district_stats?.[0]?.count || 0}% 和 
                {statistics?.district_stats?.[1]?.count || 0}%，
                这与就业机会和配套设施分布高度相关。
              </Paragraph>
            </Card>
          </Col>
          <Col span={8}>
            <Card size="small" title="房源特征">
              <Paragraph>
                面积分布显示，80-120㎡的房源最受欢迎，占比约 
                {statistics?.area_stats?.[2]?.count || 0}%，
                这类房源既能满足家庭需求，又不会造成空间浪费。
              </Paragraph>
            </Card>
          </Col>
        </Row>
      </Card>
    </div>
  );
};

export default AnalysisPage;
