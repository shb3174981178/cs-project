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
  Spin
} from 'antd';
import { HeartOutlined, TrophyOutlined, StarOutlined } from '@ant-design/icons';
import axios from 'axios';

const { Title, Paragraph } = Typography;
const { Option } = Select;

interface House {
  id: number;
  title: string;
  price: number;
  area: number;
  district: string;
  rooms: number;
  overall_score: number;
  price_score: number;
  area_score: number;
  location_score: number;
  transportation_score: number;
  facility_score: number;
  [key: string]: any;
}

const RecommendationPage: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<House[]>([]);
  const [paretoFrontier, setParetoFrontier] = useState<House[]>([]);
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('TOPSIS');

  // 默认权重
  const defaultWeights = {
    price: 0.25,
    area: 0.25,
    location: 0.2,
    transportation: 0.2,
    facility: 0.1,
  };

  const algorithms = [
    { value: 'TOPSIS', label: 'TOPSIS', description: '逼近理想解排序法' },
    { value: 'AHP', label: 'AHP', description: '层次分析法' },
    { value: 'ELECTRE', label: 'ELECTRE', description: '消除和选择转换算法' },
  ];

  const handleSubmit = async (values: any) => {
    setLoading(true);
    try {
      const response = await axios.post('/api/recommendations', {
        preferences: {
          weights: {
            price: values.price / 100,
            area: values.area / 100,
            location: values.location / 100,
            transportation: values.transportation / 100,
            facility: values.facility / 100,
          },
          ...values
        },
        algorithm: selectedAlgorithm,
        n_recommendations: 20
      });

      if (response.data.success) {
        setRecommendations(response.data.data.recommendations);
        setParetoFrontier(response.data.data.pareto_frontier);
        message.success('推荐完成！');
      } else {
        message.error(response.data.error || '推荐失败');
      }
    } catch (error) {
      console.error('推荐请求失败:', error);
      message.error('推荐请求失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: '排名',
      dataIndex: 'rank',
      key: 'rank',
      width: 80,
      render: (rank: number) => (
        <Tag color={rank <= 3 ? '#f50' : rank <= 10 ? '#faad14' : '#52c41a'}>
          {rank}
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
            {record.district} · {record.rooms}室 · {record.area}㎡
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
            {score >= 0.8 ? '优秀' : score >= 0.6 ? '良好' : score >= 0.4 ? '一般' : '较差'}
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
          <div>位置: {(record.location_score * 100).toFixed(1)}</div>
          <div>交通: {(record.transportation_score * 100).toFixed(1)}</div>
          <div>设施: {(record.facility_score * 100).toFixed(1)}</div>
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
    ...columns.slice(1), // 复用其他列
  ];

  return (
    <div>
      <Title level={2}>
        <HeartOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
        智能推荐
      </Title>
      <Paragraph>
        设置您的偏好权重，系统将使用多准则决策算法为您推荐最适合的房源
      </Paragraph>

      <Row gutter={[24, 24]}>
        {/* 偏好设置 */}
        <Col span={8}>
          <Card title="偏好设置" style={{ position: 'sticky', top: 24 }}>
            <Form
              form={form}
              layout="vertical"
              onFinish={handleSubmit}
              initialValues={{
                price: defaultWeights.price * 100,
                area: defaultWeights.area * 100,
                location: defaultWeights.location * 100,
                transportation: defaultWeights.transportation * 100,
                facility: defaultWeights.facility * 100,
                algorithm: 'TOPSIS',
                min_price: 2000,
                max_price: 8000,
                min_area: 50,
                max_area: 120,
              }}
            >
              <Form.Item label="推荐算法" name="algorithm">
                <Select onChange={setSelectedAlgorithm}>
                  {algorithms.map(alg => (
                    <Option key={alg.value} value={alg.value}>
                      <div>
                        <div>{alg.label}</div>
                        <div style={{ fontSize: '12px', color: '#666' }}>
                          {alg.description}
                        </div>
                      </div>
                    </Option>
                  ))}
                </Select>
              </Form.Item>

              <Divider>权重设置</Divider>

              <Form.Item label="价格权重" name="price">
                <Slider
                  min={0}
                  max={100}
                  marks={{
                    0: '0%',
                    25: '25%',
                    50: '50%',
                    75: '75%',
                    100: '100%'
                  }}
                />
              </Form.Item>

              <Form.Item label="面积权重" name="area">
                <Slider
                  min={0}
                  max={100}
                  marks={{
                    0: '0%',
                    25: '25%',
                    50: '50%',
                    75: '75%',
                    100: '100%'
                  }}
                />
              </Form.Item>

              <Form.Item label="位置权重" name="location">
                <Slider
                  min={0}
                  max={100}
                  marks={{
                    0: '0%',
                    20: '20%',
                    40: '40%',
                    60: '60%',
                    80: '80%',
                    100: '100%'
                  }}
                />
              </Form.Item>

              <Form.Item label="交通权重" name="transportation">
                <Slider
                  min={0}
                  max={100}
                  marks={{
                    0: '0%',
                    20: '20%',
                    40: '40%',
                    60: '60%',
                    80: '80%',
                    100: '100%'
                  }}
                />
              </Form.Item>

              <Form.Item label="设施权重" name="facility">
                <Slider
                  min={0}
                  max={100}
                  marks={{
                    0: '0%',
                    10: '10%',
                    20: '20%',
                    30: '30%',
                    40: '40%',
                    50: '50%'
                  }}
                />
              </Form.Item>

              <Divider>筛选条件</Divider>

              <Form.Item label="价格范围">
                <Row gutter={8}>
                  <Col span={12}>
                    <Form.Item name="min_price" noStyle>
                      <Select placeholder="最低价格">
                        <Option value={1000}>1000元</Option>
                        <Option value={2000}>2000元</Option>
                        <Option value={3000}>3000元</Option>
                        <Option value={4000}>4000元</Option>
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item name="max_price" noStyle>
                      <Select placeholder="最高价格">
                        <Option value={5000}>5000元</Option>
                        <Option value={8000}>8000元</Option>
                        <Option value={12000}>12000元</Option>
                        <Option value={15000}>15000元</Option>
                      </Select>
                    </Form.Item>
                  </Col>
                </Row>
              </Form.Item>

              <Form.Item label="面积范围">
                <Row gutter={8}>
                  <Col span={12}>
                    <Form.Item name="min_area" noStyle>
                      <Select placeholder="最小面积">
                        <Option value={30}>30㎡</Option>
                        <Option value={50}>50㎡</Option>
                        <Option value={80}>80㎡</Option>
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item name="max_area" noStyle>
                      <Select placeholder="最大面积">
                        <Option value={100}>100㎡</Option>
                        <Option value={120}>120㎡</Option>
                        <Option value={150}>150㎡</Option>
                      </Select>
                    </Form.Item>
                  </Col>
                </Row>
              </Form.Item>

              <Form.Item>
                <Button 
                  type="primary" 
                  htmlType="submit" 
                  loading={loading}
                  block
                  icon={<HeartOutlined />}
                >
                  开始推荐
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        {/* 推荐结果 */}
        <Col span={16}>
          <Spin spinning={loading}>
            {recommendations.length > 0 && (
              <>
                <Card 
                  title={
                    <span>
                      <StarOutlined style={{ marginRight: '8px', color: '#faad14' }} />
                      {selectedAlgorithm} 推荐结果
                    </span>
                  }
                  style={{ marginBottom: '24px' }}
                >
                  <Table
                    columns={columns}
                    dataSource={recommendations}
                    rowKey="id"
                    pagination={{
                      pageSize: 10,
                      showSizeChanger: true,
                      showQuickJumper: true,
                    }}
                    size="small"
                  />
                </Card>

                <Card 
                  title={
                    <span>
                      <TrophyOutlined style={{ marginRight: '8px', color: '#722ed1' }} />
                      Pareto前沿解
                    </span>
                  }
                >
                  <Paragraph style={{ marginBottom: '16px' }}>
                    Pareto前沿解代表在多个目标之间达到最优平衡的房源组合，
                    这些房源在某个目标上的改进必然导致其他目标的下降。
                  </Paragraph>
                  <Table
                    columns={paretoColumns}
                    dataSource={paretoFrontier}
                    rowKey="id"
                    pagination={false}
                    size="small"
                  />
                </Card>
              </>
            )}
          </Spin>
        </Col>
      </Row>
    </div>
  );
};

export default RecommendationPage;
