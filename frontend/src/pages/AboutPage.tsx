import React from 'react';
import { Card, Typography, Row, Col, Divider, List, Tag } from 'antd';
import { InfoCircleOutlined, CodeOutlined, BookOutlined, TeamOutlined } from '@ant-design/icons';

const { Title, Paragraph } = Typography;

const AboutPage: React.FC = () => {
  const features = [
    {
      title: '多准则决策算法',
      description: '集成TOPSIS、AHP、ELECTRE等主流多准则决策算法，为用户提供科学的房源评估',
      icon: '🎯'
    },
    {
      title: 'Pareto前沿分析',
      description: '运用多目标优化理论，提取非支配解，确保推荐的多样性和代表性',
      icon: '📊'
    },
    {
      title: '智能权重分配',
      description: '支持用户自定义偏好权重，动态调整推荐策略，实现个性化推荐',
      icon: '⚖️'
    },
    {
      title: '可视化展示',
      description: '提供丰富的图表展示，包括雷达图、平行坐标图等，直观呈现房源特征',
      icon: '📈'
    },
    {
      title: '实时数据更新',
      description: '定期爬取最新房源信息，确保数据的时效性和准确性',
      icon: '🔄'
    },
    {
      title: '多平台数据源',
      description: '整合链家、安居客等主流租房平台数据，提供全面的房源选择',
      icon: '🏠'
    }
  ];

  const algorithms = [
    {
      name: 'TOPSIS',
      fullName: 'Technique for Order Preference by Similarity to an Ideal Solution',
      description: '逼近理想解排序法，通过计算到理想解和负理想解的距离来评估方案',
      advantages: ['计算简单', '结果直观', '应用广泛'],
      type: '排序法'
    },
    {
      name: 'AHP',
      fullName: 'Analytic Hierarchy Process',
      description: '层次分析法，通过构建判断矩阵确定准则权重，进行方案排序',
      advantages: ['权重确定科学', '一致性检验', '层次结构清晰'],
      type: '权重法'
    },
    {
      name: 'ELECTRE',
      fullName: 'Elimination and Choice Translating Reality',
      description: '消除和选择转换算法，通过一致性检验和优势关系分析进行决策',
      advantages: ['处理不确定性', '支持模糊决策', '结果稳定'],
      type: '优势关系法'
    },
    {
      name: 'Pareto',
      fullName: 'Pareto Frontier Analysis',
      description: '帕累托前沿分析，在多目标优化中寻找非支配解集',
      advantages: ['多目标优化', '非支配解', '多样性保证'],
      type: '多目标优化'
    }
  ];

  const techStack = [
    { category: '后端技术', items: ['Python 3.8+', 'Flask', 'SQLAlchemy', 'NumPy', 'SciPy'] },
    { category: '前端技术', items: ['React 18', 'TypeScript', 'Ant Design', 'Axios'] },
    { category: '数据库', items: ['MySQL', 'MongoDB', 'SQLite'] },
    { category: '算法库', items: ['scikit-learn', 'pandas', 'matplotlib'] },
    { category: '可视化', items: ['Plotly.js', 'D3.js', 'ECharts'] },
    { category: '爬虫技术', items: ['BeautifulSoup', 'Selenium', 'Requests'] }
  ];

  const developmentPlan = [
    {
      phase: '第1-2周',
      tasks: ['课题调研与需求分析', '撰写开题报告', '定义系统功能和框架']
    },
    {
      phase: '第3-4周',
      tasks: ['数据源分析', '设计爬虫', '开始抓取房源数据']
    },
    {
      phase: '第5-6周',
      tasks: ['数据清洗与标准化', '特征工程', '通勤距离计算']
    },
    {
      phase: '第7-8周',
      tasks: ['实现多准则决策模块', 'TOPSIS、AHP算法', '房源评分系统']
    },
    {
      phase: '第9周',
      tasks: ['Pareto前沿解提取', '筛选代表性房源', '算法优化']
    },
    {
      phase: '第10周',
      tasks: ['设计可视化界面', '推荐结果展示', '偏好设置界面']
    },
    {
      phase: '第11周',
      tasks: ['完善用户交互', '偏好动态调整', '实时推荐更新']
    },
    {
      phase: '第12周',
      tasks: ['系统整合联调', '功能测试', '准备展示demo']
    },
    {
      phase: '第13-14周',
      tasks: ['撰写毕业论文', '准备答辩PPT', '答辩准备']
    }
  ];

  return (
    <div>
      <Title level={2}>
        <InfoCircleOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
        关于系统
      </Title>
      <Paragraph>
        智能租房推荐系统是一个基于多准则决策（MCDM）算法的智能推荐平台，
        旨在帮助用户在多个冲突目标之间进行权衡和决策，找到最适合的租房选择。
      </Paragraph>

      {/* 系统特色 */}
      <Card title="系统特色" style={{ marginBottom: '24px' }}>
        <Row gutter={[16, 16]}>
          {features.map((feature, index) => (
            <Col span={8} key={index}>
              <Card size="small" hoverable>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '32px', marginBottom: '8px' }}>{feature.icon}</div>
                  <Title level={5}>{feature.title}</Title>
                  <Paragraph style={{ fontSize: '12px', color: '#666' }}>
                    {feature.description}
                  </Paragraph>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      </Card>

      {/* 核心算法 */}
      <Card title="核心算法" style={{ marginBottom: '24px' }}>
        <Row gutter={[16, 16]}>
          {algorithms.map((algorithm, index) => (
            <Col span={12} key={index}>
              <Card size="small" title={
                <span>
                  <CodeOutlined style={{ marginRight: '8px' }} />
                  {algorithm.name}
                </span>
              }>
                <Paragraph style={{ marginBottom: '8px' }}>
                  <strong>{algorithm.fullName}</strong>
                </Paragraph>
                <Paragraph style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>
                  {algorithm.description}
                </Paragraph>
                <div style={{ marginBottom: '8px' }}>
                  <Tag color="#1890ff">{algorithm.type}</Tag>
                </div>
                <div>
                  <strong>优势：</strong>
                  {algorithm.advantages.map((adv, idx) => (
                    <Tag key={idx} color="#52c41a" style={{ marginBottom: '4px' }}>
                      {adv}
                    </Tag>
                  ))}
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      </Card>

      {/* 技术架构 */}
      <Card title="技术架构" style={{ marginBottom: '24px' }}>
        <Row gutter={[16, 16]}>
          {techStack.map((tech, index) => (
            <Col span={8} key={index}>
              <Card size="small" title={tech.category}>
                <List
                  size="small"
                  dataSource={tech.items}
                  renderItem={(item) => (
                    <List.Item>
                      <Tag color="#722ed1">{item}</Tag>
                    </List.Item>
                  )}
                />
              </Card>
            </Col>
          ))}
        </Row>
      </Card>

      {/* 开发计划 */}
      <Card title="开发计划" style={{ marginBottom: '24px' }}>
        <List
          itemLayout="horizontal"
          dataSource={developmentPlan}
          renderItem={(item) => (
            <List.Item>
              <List.Item.Meta
                title={
                  <span>
                    <BookOutlined style={{ marginRight: '8px', color: '#faad14' }} />
                    {item.phase}
                  </span>
                }
                description={
                  <div>
                    {item.tasks.map((task, idx) => (
                      <Tag key={idx} color="#52c41a" style={{ marginBottom: '4px' }}>
                        {task}
                      </Tag>
                    ))}
                  </div>
                }
              />
            </List.Item>
          )}
        />
      </Card>

      {/* 系统架构图 */}
      <Card title="系统架构" style={{ marginBottom: '24px' }}>
        <div style={{ textAlign: 'center', padding: '20px' }}>
          <div style={{ 
            border: '2px solid #1890ff', 
            borderRadius: '8px', 
            padding: '20px',
            marginBottom: '20px',
            backgroundColor: '#f0f8ff'
          }}>
            <Title level={4} style={{ color: '#1890ff' }}>用户界面层（UI）</Title>
            <Row gutter={[16, 16]}>
              <Col span={6}>
                <div style={{ padding: '10px', backgroundColor: '#e6f7ff', borderRadius: '4px' }}>
                  用户偏好输入
                </div>
              </Col>
              <Col span={6}>
                <div style={{ padding: '10px', backgroundColor: '#e6f7ff', borderRadius: '4px' }}>
                  推荐房源展示
                </div>
              </Col>
              <Col span={6}>
                <div style={{ padding: '10px', backgroundColor: '#e6f7ff', borderRadius: '4px' }}>
                  多准则比较可视化
                </div>
              </Col>
              <Col span={6}>
                <div style={{ padding: '10px', backgroundColor: '#e6f7ff', borderRadius: '4px' }}>
                  地图展示
                </div>
              </Col>
            </Row>
          </div>

          <div style={{ fontSize: '24px', color: '#1890ff', margin: '10px 0' }}>↓</div>

          <div style={{ 
            border: '2px solid #52c41a', 
            borderRadius: '8px', 
            padding: '20px',
            marginBottom: '20px',
            backgroundColor: '#f6ffed'
          }}>
            <Title level={4} style={{ color: '#52c41a' }}>应用服务层（逻辑层）</Title>
            <Row gutter={[16, 16]}>
              <Col span={6}>
                <div style={{ padding: '10px', backgroundColor: '#f6ffed', borderRadius: '4px' }}>
                  多准则决策模块
                </div>
              </Col>
              <Col span={6}>
                <div style={{ padding: '10px', backgroundColor: '#f6ffed', borderRadius: '4px' }}>
                  Pareto前沿提取
                </div>
              </Col>
              <Col span={6}>
                <div style={{ padding: '10px', backgroundColor: '#f6ffed', borderRadius: '4px' }}>
                  可视化控制
                </div>
              </Col>
              <Col span={6}>
                <div style={{ padding: '10px', backgroundColor: '#f6ffed', borderRadius: '4px' }}>
                  数据服务接口
                </div>
              </Col>
            </Row>
          </div>

          <div style={{ fontSize: '24px', color: '#52c41a', margin: '10px 0' }}>↓</div>

          <div style={{ 
            border: '2px solid '#faad14', 
            borderRadius: '8px', 
            padding: '20px',
            marginBottom: '20px',
            backgroundColor: '#fffbe6'
          }}>
            <Title level={4} style={{ color: '#faad14' }}>数据处理层（数据库）</Title>
            <Row gutter={[16, 16]}>
              <Col span={8}>
                <div style={{ padding: '10px', backgroundColor: '#fffbe6', borderRadius: '4px' }}>
                  数据清洗与标准化
                </div>
              </Col>
              <Col span={8}>
                <div style={{ padding: '10px', backgroundColor: '#fffbe6', borderRadius: '4px' }}>
                  特征提取
                </div>
              </Col>
              <Col span={8}>
                <div style={{ padding: '10px', backgroundColor: '#fffbe6', borderRadius: '4px' }}>
                  存储模块
                </div>
              </Col>
            </Row>
          </div>

          <div style={{ fontSize: '24px', color: '#faad14', margin: '10px 0' }}>↓</div>

          <div style={{ 
            border: '2px solid '#722ed1', 
            borderRadius: '8px', 
            padding: '20px',
            backgroundColor: '#f9f0ff'
          }}>
            <Title level={4} style={{ color: '#722ed1' }}>数据采集层（爬虫）</Title>
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <div style={{ padding: '10px', backgroundColor: '#f9f0ff', borderRadius: '4px' }}>
                  链家爬虫模块
                </div>
              </Col>
              <Col span={12}>
                <div style={{ padding: '10px', backgroundColor: '#f9f0ff', borderRadius: '4px' }}>
                  安居客爬虫模块
                </div>
              </Col>
            </Row>
          </div>
        </div>
      </Card>

      {/* 联系方式 */}
      <Card title="联系方式">
        <Row gutter={[16, 16]}>
          <Col span={12}>
            <div style={{ textAlign: 'center' }}>
              <TeamOutlined style={{ fontSize: '48px', color: '#1890ff', marginBottom: '16px' }} />
              <Title level={4}>开发团队</Title>
              <Paragraph>
                本系统由计算机科学与技术专业学生开发，
                指导教师提供技术支持和学术指导。
              </Paragraph>
            </div>
          </Col>
          <Col span={12}>
            <div style={{ textAlign: 'center' }}>
              <InfoCircleOutlined style={{ fontSize: '48px', color: '#52c41a', marginBottom: '16px' }} />
              <Title level={4}>项目信息</Title>
              <Paragraph>
                项目名称：基于多准则决策的智能租房推荐系统设计与实现<br />
                项目类型：毕业设计<br />
                开发时间：2024年<br />
                技术栈：Python + React + TypeScript
              </Paragraph>
            </div>
          </Col>
        </Row>
      </Card>
    </div>
  );
};

export default AboutPage;
