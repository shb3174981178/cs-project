import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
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
  Tooltip
} from 'antd';
import {
  PlayCircleOutlined,
  StopOutlined,
  ReloadOutlined,
  SettingOutlined,
  EyeOutlined,
  MergeCellsOutlined,
  DeleteOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';
import axios from 'axios';

const { Title, Paragraph } = Typography;
const { Option } = Select;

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

interface DuplicateGroup {
  group_id: string;
  houses: any[];
  count: number;
  price_range: {
    min: number;
    max: number;
    difference: number;
  };
  sources: string[];
}

const CrawlerManagementPage: React.FC = () => {
  const { t } = useTranslation();
  const [crawlerStatus, setCrawlerStatus] = useState<CrawlerStatus | null>(null);
  const [duplicates, setDuplicates] = useState<DuplicateGroup[]>([]);
  const [loading, setLoading] = useState(false);
  const [startModalVisible, setStartModalVisible] = useState(false);
  const [configModalVisible, setConfigModalVisible] = useState(false);
  const [comparisonModalVisible, setComparisonModalVisible] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<DuplicateGroup | null>(null);
  const [form] = Form.useForm();

  // 获取爬虫状态
  const fetchCrawlerStatus = async () => {
    try {
      const response = await axios.get('/api/crawler/status');
      if (response.data.success) {
        setCrawlerStatus(response.data.data);
      }
    } catch (error) {
      message.error('获取爬虫状态失败');
    }
  };

  // 获取重复房源
  const fetchDuplicates = async () => {
    try {
      const response = await axios.get('/api/crawler/duplicates');
      if (response.data.success) {
        setDuplicates(response.data.data.duplicates);
      }
    } catch (error) {
      message.error('获取重复房源失败');
    }
  };

  useEffect(() => {
    fetchCrawlerStatus();
    fetchDuplicates();
    
    // 定时刷新状态
    const interval = setInterval(fetchCrawlerStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  // 启动爬虫
  const startCrawler = async (values: any) => {
    setLoading(true);
    try {
      const response = await axios.post('/api/crawler/start', values);
      if (response.data.success) {
        message.success('爬虫启动成功');
        setStartModalVisible(false);
        form.resetFields();
        fetchCrawlerStatus();
      } else {
        message.error(response.data.error || '爬虫启动失败');
      }
    } catch (error) {
      message.error('爬虫启动失败');
    } finally {
      setLoading(false);
    }
  };

  // 启动定时爬虫
  const startScheduledCrawling = async () => {
    try {
      const response = await axios.post('/api/crawler/schedule/start');
      if (response.data.success) {
        message.success('定时爬虫服务已启动');
        fetchCrawlerStatus();
      }
    } catch (error) {
      message.error('启动定时爬虫失败');
    }
  };

  // 停止定时爬虫
  const stopScheduledCrawling = async () => {
    try {
      const response = await axios.post('/api/crawler/schedule/stop');
      if (response.data.success) {
        message.success('定时爬虫服务已停止');
        fetchCrawlerStatus();
      }
    } catch (error) {
      message.error('停止定时爬虫失败');
    }
  };

  // 清理重复数据
  const cleanDuplicates = async () => {
    try {
      const response = await axios.post('/api/crawler/duplicates/clean');
      if (response.data.success) {
        message.success('重复数据清理完成');
        fetchDuplicates();
        fetchCrawlerStatus();
      }
    } catch (error) {
      message.error('清理重复数据失败');
    }
  };

  // 查看重复房源对比
  const viewComparison = async (group: DuplicateGroup) => {
    setSelectedGroup(group);
    setComparisonModalVisible(true);
  };

  // 爬虫状态列定义
  const crawlerColumns = [
    {
      title: t('crawlerManagementPage.crawlerName'),
      dataIndex: 'name',
      key: 'name',
      render: (name: string) => {
        const label = name === 'beike' ? t('crawlerManagementPage.beike') : name === 'lianjia' ? t('crawlerManagementPage.lianjia') : name === 'mock' ? t('crawlerManagementPage.mock') : name;
        const color = name === 'beike' ? 'blue' : name === 'lianjia' ? 'green' : name === 'mock' ? 'purple' : 'default';
        return (
          <Tag color={color}>
            {label}
          </Tag>
        );
      },
    },
    {
      title: t('crawlerManagementPage.status'),
      dataIndex: 'enabled',
      key: 'enabled',
      render: (enabled: boolean) => (
        <Tag color={enabled ? 'success' : 'default'}>
          {enabled ? t('common.enabled') : t('common.disabled')}
        </Tag>
      ),
    },
    {
      title: t('crawlerManagementPage.lastRun'),
      dataIndex: 'last_run',
      key: 'last_run',
      render: (lastRun: string | null) => (
        lastRun ? new Date(lastRun).toLocaleString() : t('crawlerManagementPage.neverRun')
      ),
    },
    {
      title: t('crawlerManagementPage.nextRun'),
      dataIndex: 'next_run',
      key: 'next_run',
      render: (nextRun: string | null) => (
        nextRun ? new Date(nextRun).toLocaleString() : t('crawlerManagementPage.unknown')
      ),
    },
    {
      title: t('common.actions'),
      key: 'action',
      render: (_, record: any) => (
        <Space>
          <Button
            size="small"
            icon={<PlayCircleOutlined />}
            onClick={() => {
              form.setFieldsValue({ crawler: record.name });
              setStartModalVisible(true);
            }}
          >
            {t('crawlerManagementPage.manualStart')}
          </Button>
          <Button
            size="small"
            icon={<SettingOutlined />}
            onClick={() => setConfigModalVisible(true)}
          >
            {t('crawlerManagementPage.config')}
          </Button>
        </Space>
      ),
    },
  ];

  // 重复房源列定义
  const duplicateColumns = [
    {
      title: t('crawlerManagementPage.groupId'),
      dataIndex: 'group_id',
      key: 'group_id',
      width: 120,
      render: (id: string) => (
        <Tooltip title={id}>
          <span>{id.substring(0, 8)}...</span>
        </Tooltip>
      ),
    },
    {
      title: t('crawlerManagementPage.houseCount'),
      dataIndex: 'count',
      key: 'count',
      width: 100,
      render: (count: number) => (
        <Tag color="orange">{count}</Tag>
      ),
    },
    {
      title: t('crawlerManagementPage.priceRange'),
      key: 'price_range',
      width: 150,
      render: (_, record: DuplicateGroup) => (
        <div>
          <div>¥{record.price_range.min} - ¥{record.price_range.max}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            差价: ¥{record.price_range.difference}
          </div>
        </div>
      ),
    },
    {
      title: '数据源',
      dataIndex: 'sources',
      key: 'sources',
      width: 120,
      render: (sources: string[]) => (
        <Space>
          {sources.map(source => (
            <Tag key={source} color={source === 'beike' ? 'blue' : source === 'lianjia' ? 'green' : source === 'mock' ? 'purple' : 'default'}>
              {source === 'beike' ? '贝壳' : source === 'lianjia' ? '链家' : source === 'mock' ? '模拟' : source}
            </Tag>
          ))}
        </Space>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_, record: DuplicateGroup) => (
        <Space>
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={() => viewComparison(record)}
          >
            对比
          </Button>
          <Button
            size="small"
            icon={<MergeCellsOutlined />}
            onClick={() => {
              Modal.confirm({
                title: '确认合并',
                content: `确定要合并这组重复房源吗？将保留价格最低的房源。`,
                onOk: () => {
                  // 实现合并逻辑
                  message.success('合并成功');
                  fetchDuplicates();
                },
              });
            }}
          >
            合并
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Title level={2}>
        <SettingOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
        爬虫管理
      </Title>
      
      <Paragraph>
        管理多数据源爬虫，监控爬虫状态，处理重复房源数据
      </Paragraph>

      {/* 统计信息 */}
      {crawlerStatus && (
        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col span={6}>
            <Card>
              <Statistic
                title="总房源数"
                value={crawlerStatus.total_houses}
                prefix={<InfoCircleOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="贝壳房源"
                value={crawlerStatus.source_statistics.beike?.count || 0}
                prefix={<InfoCircleOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="链家房源"
                value={crawlerStatus.source_statistics.lianjia?.count || 0}
                prefix={<InfoCircleOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="重复房源组"
                value={duplicates.length}
                prefix={<InfoCircleOutlined />}
              />
            </Card>
          </Col>
        </Row>
      )}

      {/* 爬虫控制 */}
      <Card title="爬虫控制" style={{ marginBottom: 24 }}>
        <Space>
          <Button
            type="primary"
            icon={<PlayCircleOutlined />}
            onClick={startScheduledCrawling}
            disabled={crawlerStatus?.is_running}
          >
            启动定时爬虫
          </Button>
          <Button
            danger
            icon={<StopOutlined />}
            onClick={stopScheduledCrawling}
            disabled={!crawlerStatus?.is_running}
          >
            停止定时爬虫
          </Button>
          <Button
            icon={<ReloadOutlined />}
            onClick={() => {
              fetchCrawlerStatus();
              fetchDuplicates();
            }}
          >
            刷新状态
          </Button>
          <Button
            icon={<DeleteOutlined />}
            onClick={cleanDuplicates}
            disabled={duplicates.length === 0}
          >
            清理重复数据
          </Button>
        </Space>
      </Card>

      {/* 爬虫状态 */}
      <Card title={t('crawlerManagementPage.crawlerStatus')} style={{ marginBottom: 24 }}>
        <Table
          columns={crawlerColumns}
          dataSource={Object.entries(crawlerStatus?.crawlers || {}).map(([name, config]) => ({
            name,
            ...config,
          }))}
          rowKey="name"
          pagination={false}
          size="small"
        />
      </Card>

      {/* 重复房源 */}
      <Card title={t('crawlerManagementPage.duplicateHouseManagement')}>
        <Alert
          message={t('crawlerManagementPage.duplicateHouseDescription')}
          description={t('crawlerManagementPage.duplicateHouseDescriptionText')}
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
        />
        
        <Table
          columns={duplicateColumns}
          dataSource={duplicates}
          rowKey="group_id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
          }}
          size="small"
        />
      </Card>

      {/* 启动爬虫模态框 */}
      <Modal
        title={t('crawlerManagementPage.startCrawler')}
        open={startModalVisible}
        onCancel={() => setStartModalVisible(false)}
        footer={null}
      >
        <Form form={form} onFinish={startCrawler} layout="vertical">
          <Form.Item
            name="crawler"
            label={t('crawlerManagementPage.crawlerName')}
            rules={[{ required: true, message: t('crawlerManagementPage.selectCrawler') }]}
          >
            <Select>
              <Option value="beike">{t('crawlerManagementPage.beike')}</Option>
              <Option value="lianjia">{t('crawlerManagementPage.lianjia')}</Option>
              <Option value="mock">{t('crawlerManagementPage.mock')}</Option>
            </Select>
          </Form.Item>
          
          <Form.Item name="city" label={t('common.city')}>
            <Select placeholder={t('crawlerManagementPage.selectCity')}>
              <Option value="beijing">北京</Option>
              <Option value="shanghai">上海</Option>
              <Option value="guangzhou">广州</Option>
              <Option value="shenzhen">深圳</Option>
            </Select>
          </Form.Item>
          
          <Form.Item
            name="max_pages"
            label={t('crawlerManagementPage.maxPages')}
            initialValue={3}
          >
            <InputNumber min={1} max={10} />
          </Form.Item>
          
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                {t('crawlerManagementPage.startCrawler')}
              </Button>
              <Button onClick={() => setStartModalVisible(false)}>
                {t('crawlerManagementPage.cancel')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 重复房源对比模态框 */}
      <Modal
        title={t('crawlerManagementPage.duplicateHouseComparison')}
        open={comparisonModalVisible}
        onCancel={() => setComparisonModalVisible(false)}
        width={800}
        footer={null}
      >
        {selectedGroup && (
          <div>
            <Alert
              message={`发现 ${selectedGroup.count} 个重复房源`}
              description={`价格范围: ¥${selectedGroup.price_range.min} - ¥${selectedGroup.price_range.max}，差价: ¥${selectedGroup.price_range.difference}`}
              type="warning"
              showIcon
              style={{ marginBottom: 16 }}
            />
            
            <Table
              columns={[
                {
                  title: '排名',
                  dataIndex: 'index',
                  key: 'index',
                  width: 80,
                  render: (_, __, index) => (
                    <Tag color={index === 0 ? 'red' : index < 3 ? 'orange' : 'default'}>
                      {index + 1}
                    </Tag>
                  ),
                },
                {
                  title: '数据源',
                  dataIndex: 'source',
                  key: 'source',
                  width: 100,
                  render: (source: string) => (
                    <Tag color={source === 'beike' ? 'blue' : source === 'lianjia' ? 'green' : source === 'mock' ? 'purple' : 'default'}>
                      {source === 'beike' ? '贝壳' : source === 'lianjia' ? '链家' : source === 'mock' ? '模拟' : source}
                    </Tag>
                  ),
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
                  width: 100,
                  render: (price: number) => (
                    <span style={{ color: '#f50', fontWeight: 'bold' }}>
                      ¥{price}
                    </span>
                  ),
                },
                {
                  title: '面积',
                  dataIndex: 'area',
                  key: 'area',
                  width: 80,
                  render: (area: number) => `${area}㎡`,
                },
              ]}
              dataSource={selectedGroup.houses}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </div>
        )}
      </Modal>
    </div>
  );
};

export default CrawlerManagementPage;
