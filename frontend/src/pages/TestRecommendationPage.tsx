import React, { useState, useEffect } from 'react';
import { Button, Card, message, Table, Space, Alert, Form, Select, InputNumber, Slider } from 'antd';
import axios from 'axios';

const TestRecommendationPage: React.FC = () => {
  const [houses, setHouses] = useState<any[]>([]);
  const [selectedHouses, setSelectedHouses] = useState<number[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [debugInfo, setDebugInfo] = useState<string>('');
  const [form] = Form.useForm();

  // 获取房源列表
  const fetchHouses = async () => {
    try {
      setDebugInfo('正在获取房源列表...');
      const response = await axios.get('/api/houses?per_page=10&page=1');
      console.log('房源列表响应:', response.data);
      
      if (response.data.success) {
        setHouses(response.data.data.houses);
        setDebugInfo(`成功获取 ${response.data.data.houses.length} 套房源`);
        message.success(`获取到 ${response.data.data.houses.length} 套房源`);
      } else {
        setDebugInfo(`获取房源失败: ${response.data.error}`);
        message.error('获取房源失败');
      }
    } catch (error: any) {
      console.error('获取房源失败:', error);
      setDebugInfo(`获取房源异常: ${error.message}`);
      message.error('获取房源失败');
    }
  };

  // 测试推荐功能（简化版）
  const testRecommendation = async () => {
    if (selectedHouses.length === 0) {
      message.error('请先选择房源！');
      return;
    }

    setLoading(true);
    setDebugInfo('正在发送推荐请求...');
    
    try {
      const requestData = {
        preferences: {
          weights: {
            price: 0.25,
            area: 0.25,
            floor: 0.2,
            transportation: 0.2,
            house_type: 0.1
          },
          expected_price: 5000,
          expected_area: 80,
          expected_floor: 6,
          expected_house_type: '住宅'
        },
        algorithm: 'TOPSIS',
        n_recommendations: 5,
        filters: {
          city: '北京',
          district: [],
          data_sources: ['mock'],
          selected_house_ids: selectedHouses,
          price_range: { min: null, max: null },
          area_range: { min: null, max: null }
        }
      };

      console.log('推荐请求数据:', requestData);
      setDebugInfo('发送请求数据: ' + JSON.stringify(requestData, null, 2));

      const response = await axios.post('/api/recommendations', requestData);
      
      console.log('推荐响应数据:', response.data);
      setDebugInfo('收到响应: ' + JSON.stringify(response.data, null, 2));

      if (response.data.success) {
        const recs = response.data.data.recommendations;
        setRecommendations(recs);
        setDebugInfo(`推荐成功！获得 ${recs.length} 个推荐结果`);
        message.success(`推荐成功！获得 ${recs.length} 个推荐结果`);
      } else {
        setDebugInfo(`推荐失败: ${response.data.error}`);
        message.error(response.data.error || '推荐失败');
      }
    } catch (error: any) {
      console.error('推荐请求失败:', error);
      setDebugInfo(`推荐请求异常: ${error.message}`);
      
      if (error.response) {
        setDebugInfo(`服务器错误 ${error.response.status}: ${error.response.data?.error || '未知错误'}`);
        message.error(`服务器错误: ${error.response.status}`);
      } else if (error.request) {
        setDebugInfo('网络连接失败，请检查后端服务器是否启动');
        message.error('网络连接失败，请检查后端服务器是否启动');
      } else {
        setDebugInfo(`请求配置错误: ${error.message}`);
        message.error(`推荐请求失败: ${error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  // 测试推荐功能（完整版，模拟主页面）
  const testFullRecommendation = async () => {
    if (selectedHouses.length === 0) {
      message.error('请先选择房源！');
      return;
    }

    setLoading(true);
    setDebugInfo('正在发送完整推荐请求（模拟主页面）...');
    
    try {
      const values = form.getFieldsValue();
      console.log('表单值:', values);
      
      const requestData = {
        preferences: {
          weights: values.weights || {
            price: 0.25,
            area: 0.25,
            floor: 0.2,
            transportation: 0.2,
            house_type: 0.1
          },
          expected_price: values.expected_price || 5000,
          expected_area: values.expected_area || 80,
          expected_floor: values.expected_floor || 6,
          expected_house_type: values.expected_house_type || '住宅'
        },
        algorithm: values.algorithm || 'TOPSIS',
        n_recommendations: values.n_recommendations || 5,
        filters: {
          city: values.city || '北京',
          district: values.district || [],
          data_sources: values.data_sources || ['mock'],
          selected_house_ids: selectedHouses,
          price_range: {
            min: values.min_price || null,
            max: values.max_price || null
          },
          area_range: {
            min: values.min_area || null,
            max: values.max_area || null
          }
        }
      };

      console.log('完整推荐请求数据:', requestData);
      setDebugInfo('发送完整请求数据: ' + JSON.stringify(requestData, null, 2));

      const response = await axios.post('/api/recommendations', requestData);
      
      console.log('完整推荐响应数据:', response.data);
      setDebugInfo('收到完整响应: ' + JSON.stringify(response.data, null, 2));

      if (response.data.success) {
        const recommendations = response.data.data.recommendations;
        console.log('原始推荐数据:', recommendations);
        
        // 详细检查每个推荐项的评分字段
        console.log('详细检查推荐数据评分字段:');
        recommendations.forEach((rec: any, index: number) => {
          console.log(`推荐项 ${index + 1}: ${rec.title}`);
          console.log(`  weighted_comprehensive_score: ${rec.weighted_comprehensive_score}`);
          console.log(`  overall_score: ${rec.overall_score}`);
          console.log(`  price_score: ${rec.price_score}`);
          console.log(`  area_score: ${rec.area_score}`);
          console.log(`  floor_score: ${rec.floor_score}`);
          console.log(`  transportation_score: ${rec.transportation_score}`);
          console.log(`  house_type_score: ${rec.house_type_score}`);
          console.log(`  detailed_scores:`, rec.detailed_scores);
        });
        
        // 数据处理：使用新的加权综合评分（模拟主页面逻辑）
        const processedRecommendations = recommendations.map((rec: any, index: number) => {
          const processed = {
            ...rec,
            // 使用新的加权排名
            rank: rec.weighted_rank || rec.topsis_rank || rec.ahp_rank || rec.electre_rank || index + 1,
            // 使用新的加权综合评分
            overall_score: rec.weighted_comprehensive_score || rec.overall_score || 0,
            // 确保房间数字段存在
            rooms: rec.rooms || 1,
            // 确保城市和区域字段存在
            city: rec.city || '未知城市',
            district: rec.district || '未知区域',
            // 确保价格和面积字段存在
            price: rec.price || 0,
            area: rec.area || 0,
            // 确保来源字段存在
            source: rec.source || '未知来源',
            // 保存详细评分信息
            detailed_scores: rec.detailed_scores || {}
          };
          
          console.log(`处理后的推荐项 ${index + 1}: ${processed.title}`);
          console.log(`  最终 overall_score: ${processed.overall_score}`);
          console.log(`  最终 rank: ${processed.rank}`);
          
          return processed;
        });
        
        console.log('处理后的推荐数据:', processedRecommendations);
        console.log('推荐数据长度:', processedRecommendations.length);
        
        // 更新推荐结果状态
        setRecommendations(processedRecommendations);
        console.log('已更新推荐结果状态，当前推荐数量:', processedRecommendations.length);
        
        setDebugInfo(`完整推荐成功！获得 ${processedRecommendations.length} 个推荐结果\n最终评分: ${processedRecommendations.map(r => `${r.title}: ${r.overall_score}`).join(', ')}`);
        message.success(`完整推荐成功！获得 ${processedRecommendations.length} 个推荐结果`);
      } else {
        setDebugInfo(`完整推荐失败: ${response.data.error}`);
        message.error(response.data.error || '完整推荐失败');
      }
    } catch (error: any) {
      console.error('完整推荐请求失败:', error);
      setDebugInfo(`完整推荐请求异常: ${error.message}`);
      
      if (error.response) {
        setDebugInfo(`服务器错误 ${error.response.status}: ${error.response.data?.error || '未知错误'}`);
        message.error(`服务器错误: ${error.response.status}`);
      } else if (error.request) {
        setDebugInfo('网络连接失败，请检查后端服务器是否启动');
        message.error('网络连接失败，请检查后端服务器是否启动');
      } else {
        setDebugInfo(`请求配置错误: ${error.message}`);
        message.error(`完整推荐请求失败: ${error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  // 选择房源
  const handleSelectHouse = (houseId: number) => {
    setSelectedHouses(prev => 
      prev.includes(houseId) 
        ? prev.filter(id => id !== houseId)
        : [...prev, houseId]
    );
  };

  // 全选/取消全选
  const handleSelectAll = () => {
    if (selectedHouses.length === houses.length) {
      setSelectedHouses([]);
    } else {
      setSelectedHouses(houses.map(h => h.id));
    }
  };

  const houseColumns = [
    {
      title: '选择',
      key: 'select',
      render: (record: any) => (
        <input
          type="checkbox"
          checked={selectedHouses.includes(record.id)}
          onChange={() => handleSelectHouse(record.id)}
        />
      )
    },
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
    },
    {
      title: '标题',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: '价格',
      dataIndex: 'price',
      key: 'price',
      render: (price: number) => `¥${price}`
    },
    {
      title: '面积',
      dataIndex: 'area',
      key: 'area',
      render: (area: number) => `${area}㎡`
    },
    {
      title: '城市',
      dataIndex: 'city',
      key: 'city',
    },
    {
      title: '区域',
      dataIndex: 'district',
      key: 'district',
    }
  ];

  const recommendationColumns = [
    {
      title: '排名',
      dataIndex: 'rank',
      key: 'rank',
    },
    {
      title: '标题',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: '价格',
      dataIndex: 'price',
      key: 'price',
      render: (price: number) => `¥${price}`
    },
    {
      title: '面积',
      dataIndex: 'area',
      key: 'area',
      render: (area: number) => `${area}㎡`
    },
    {
      title: '加权综合评分',
      dataIndex: 'overall_score',
      key: 'overall_score',
      render: (score: number) => score.toFixed(3)
    },
    {
      title: 'TOPSIS评分',
      dataIndex: 'topsis_score',
      key: 'topsis_score',
      render: (score: number) => score.toFixed(3)
    }
  ];

  useEffect(() => {
    fetchHouses();
  }, []);

  return (
    <div style={{ padding: '20px' }}>
      <h1>推荐功能测试页面</h1>
      
      {/* 调试信息 */}
      <Card title="调试信息" style={{ marginBottom: '20px' }}>
        <Alert
          message="调试信息"
          description={debugInfo}
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
        />
        <Space>
          <Button onClick={fetchHouses}>刷新房源</Button>
          <Button onClick={() => setDebugInfo('')}>清空调试信息</Button>
        </Space>
      </Card>

      {/* 表单设置 */}
      <Card title="推荐参数设置" style={{ marginBottom: '20px' }}>
        <Form form={form} layout="vertical">
          <Form.Item name="algorithm" label="算法" initialValue="TOPSIS">
            <Select>
              <Select.Option value="TOPSIS">TOPSIS</Select.Option>
              <Select.Option value="AHP">AHP</Select.Option>
              <Select.Option value="ELECTRE">ELECTRE</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="n_recommendations" label="推荐数量" initialValue={5}>
            <InputNumber min={1} max={20} />
          </Form.Item>
          <Form.Item name="expected_price" label="期望价格" initialValue={5000}>
            <InputNumber />
          </Form.Item>
          <Form.Item name="expected_area" label="期望面积" initialValue={80}>
            <InputNumber />
          </Form.Item>
        </Form>
      </Card>
      
      <Card title="房源选择" style={{ marginBottom: '20px' }}>
        <Space style={{ marginBottom: '16px' }}>
          <Button onClick={handleSelectAll}>
            {selectedHouses.length === houses.length ? '取消全选' : '全选'}
          </Button>
          <span>已选择: {selectedHouses.length} 套</span>
        </Space>
        
        <Table
          dataSource={houses}
          columns={houseColumns}
          rowKey="id"
          pagination={false}
          size="small"
        />
      </Card>

      <Card title="推荐测试" style={{ marginBottom: '20px' }}>
        <Space style={{ marginBottom: '16px' }}>
          <Button 
            type="primary" 
            onClick={testRecommendation}
            loading={loading}
            disabled={selectedHouses.length === 0}
          >
            简单推荐测试 ({selectedHouses.length} 套)
          </Button>
          <Button 
            type="default" 
            onClick={testFullRecommendation}
            loading={loading}
            disabled={selectedHouses.length === 0}
          >
            完整推荐测试（模拟主页面） ({selectedHouses.length} 套)
          </Button>
        </Space>
      </Card>

      {recommendations.length > 0 && (
        <Card title="推荐结果">
          <div style={{ marginBottom: 16 }}>
            <Alert
              message={`获得 ${recommendations.length} 个推荐结果`}
              type="success"
              showIcon
            />
          </div>
          <Table
            dataSource={recommendations}
            columns={recommendationColumns}
            rowKey="id"
            pagination={false}
            size="small"
          />
        </Card>
      )}
    </div>
  );
};

export default TestRecommendationPage;
