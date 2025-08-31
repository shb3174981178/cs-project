import React from 'react';
import { Row, Col, Tag } from 'antd';
import List from 'antd/es/list';
import Card from 'antd/es/card';
import Typography from 'antd/es/typography';
import { useTranslation } from 'react-i18next';
import { InfoCircleOutlined, CodeOutlined, BookOutlined, TeamOutlined } from '@ant-design/icons';

const { Title, Paragraph } = Typography;

const AboutPage: React.FC = () => {
  const { t } = useTranslation();
  
  const features = [
    {
      title: t('aboutPage.multiCriteriaDecision'),
      description: t('aboutPage.multiCriteriaDecisionDesc'),
      icon: '🎯'
    },
    {
      title: t('aboutPage.paretoFrontierAnalysis'),
      description: t('aboutPage.paretoFrontierAnalysisDesc'),
      icon: '📊'
    },
    {
      title: t('aboutPage.intelligentWeightAllocation'),
      description: t('aboutPage.intelligentWeightAllocationDesc'),
      icon: '⚖️'
    },
    {
      title: t('aboutPage.visualizationDisplay'),
      description: t('aboutPage.visualizationDisplayDesc'),
      icon: '📈'
    },
    {
      title: t('aboutPage.realTimeDataUpdate'),
      description: t('aboutPage.realTimeDataUpdateDesc'),
      icon: '🔄'
    },
    {
      title: t('aboutPage.multiPlatformDataSource'),
      description: t('aboutPage.multiPlatformDataSourceDesc'),
      icon: '🏠'
    }
  ];

  const algorithms = [
    {
      name: 'TOPSIS',
      fullName: t('aboutPage.topsisFullName'),
      description: t('aboutPage.topsisDescription'),
      advantages: t('aboutPage.topsisAdvantages', { returnObjects: true }) as string[],
      type: t('aboutPage.topsisType')
    },
    {
      name: 'AHP',
      fullName: t('aboutPage.ahpFullName'),
      description: t('aboutPage.ahpDescription'),
      advantages: t('aboutPage.ahpAdvantages', { returnObjects: true }) as string[],
      type: t('aboutPage.ahpType')
    },
    {
      name: 'ELECTRE',
      fullName: t('aboutPage.electreFullName'),
      description: t('aboutPage.electreDescription'),
      advantages: t('aboutPage.electreAdvantages', { returnObjects: true }) as string[],
      type: t('aboutPage.electreType')
    },
    {
      name: 'Pareto',
      fullName: t('aboutPage.paretoFullName'),
      description: t('aboutPage.paretoDescription'),
      advantages: t('aboutPage.paretoAdvantages', { returnObjects: true }) as string[],
      type: t('aboutPage.paretoType')
    }
  ];

  const techStack = [
    { category: t('aboutPage.backendTech'), items: ['Python 3.8+', 'Flask', 'SQLAlchemy', 'NumPy', 'SciPy'] },
    { category: t('aboutPage.frontendTech'), items: ['React 18', 'TypeScript', 'Ant Design', 'Axios'] },
    { category: t('aboutPage.database'), items: ['MySQL', 'MongoDB', 'SQLite'] },
    { category: t('aboutPage.algorithmLibraries'), items: ['scikit-learn', 'pandas', 'matplotlib'] },
    { category: t('aboutPage.visualization'), items: ['Plotly.js', 'D3.js', 'ECharts'] },
    { category: t('aboutPage.crawlerTech'), items: ['BeautifulSoup', 'Selenium', 'Requests'] }
  ];

  const developmentPlan = [
    {
      phase: t('aboutPage.week1to2'),
      tasks: t('aboutPage.week1to2Tasks', { returnObjects: true }) as string[]
    },
    {
      phase: t('aboutPage.week3to4'),
      tasks: t('aboutPage.week3to4Tasks', { returnObjects: true }) as string[]
    },
    {
      phase: t('aboutPage.week5to6'),
      tasks: t('aboutPage.week5to6Tasks', { returnObjects: true }) as string[]
    },
    {
      phase: t('aboutPage.week7to8'),
      tasks: t('aboutPage.week7to8Tasks', { returnObjects: true }) as string[]
    },
    {
      phase: t('aboutPage.week9'),
      tasks: t('aboutPage.week9Tasks', { returnObjects: true }) as string[]
    },
    {
      phase: t('aboutPage.week10'),
      tasks: t('aboutPage.week10Tasks', { returnObjects: true }) as string[]
    },
    {
      phase: t('aboutPage.week11'),
      tasks: t('aboutPage.week11Tasks', { returnObjects: true }) as string[]
    },
    {
      phase: t('aboutPage.week12'),
      tasks: t('aboutPage.week12Tasks', { returnObjects: true }) as string[]
    },
    {
      phase: t('aboutPage.week13to14'),
      tasks: t('aboutPage.week13to14Tasks', { returnObjects: true }) as string[]
    }
  ];

  return (
    <div>
      <Title level={2}>
        <InfoCircleOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
        {t('aboutPage.title')}
      </Title>
      <Paragraph>
        {t('aboutPage.description')}
      </Paragraph>

      {/* 系统特色 */}
      <Card title={t('aboutPage.systemFeatures')} style={{ marginBottom: '24px' }}>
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
      <Card title={t('aboutPage.coreAlgorithms')} style={{ marginBottom: '24px' }}>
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
                  <strong>{t('aboutPage.advantages')}</strong>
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
      <Card title={t('aboutPage.techArchitecture')} style={{ marginBottom: '24px' }}>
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
      <Card title={t('aboutPage.developmentPlan')} style={{ marginBottom: '24px' }}>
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
      <Card title={t('aboutPage.systemArchitecture')} style={{ marginBottom: '24px' }}>
        <div style={{ textAlign: 'center', padding: '20px' }}>
          <div style={{ 
            border: '2px solid #1890ff', 
            borderRadius: '8px', 
            padding: '20px',
            marginBottom: '20px',
            backgroundColor: '#f0f8ff'
          }}>
            <Title level={4} style={{ color: '#1890ff' }}>{t('aboutPage.uiLayer')}</Title>
            <Row gutter={[16, 16]}>
              <Col span={6}>
                <div style={{ padding: '10px', backgroundColor: '#e6f7ff', borderRadius: '4px' }}>
                  {t('aboutPage.userPreferenceInput')}
                </div>
              </Col>
              <Col span={6}>
                <div style={{ padding: '10px', backgroundColor: '#e6f7ff', borderRadius: '4px' }}>
                  {t('aboutPage.recommendedHouseDisplay')}
                </div>
              </Col>
              <Col span={6}>
                <div style={{ padding: '10px', backgroundColor: '#e6f7ff', borderRadius: '4px' }}>
                  {t('aboutPage.multiCriteriaComparison')}
                </div>
              </Col>
              <Col span={6}>
                <div style={{ padding: '10px', backgroundColor: '#e6f7ff', borderRadius: '4px' }}>
                  {t('aboutPage.mapDisplay')}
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
            <Title level={4} style={{ color: '#52c41a' }}>{t('aboutPage.applicationServiceLayer')}</Title>
            <Row gutter={[16, 16]}>
              <Col span={6}>
                <div style={{ padding: '10px', backgroundColor: '#f6ffed', borderRadius: '4px' }}>
                  {t('aboutPage.multiCriteriaDecisionModule')}
                </div>
              </Col>
              <Col span={6}>
                <div style={{ padding: '10px', backgroundColor: '#f6ffed', borderRadius: '4px' }}>
                  {t('aboutPage.paretoFrontierExtraction')}
                </div>
              </Col>
              <Col span={6}>
                <div style={{ padding: '10px', backgroundColor: '#f6ffed', borderRadius: '4px' }}>
                  {t('aboutPage.visualizationControl')}
                </div>
              </Col>
              <Col span={6}>
                <div style={{ padding: '10px', backgroundColor: '#f6ffed', borderRadius: '4px' }}>
                  {t('aboutPage.dataServiceInterface')}
                </div>
              </Col>
            </Row>
          </div>

          <div style={{ fontSize: '24px', color: '#52c41a', margin: '10px 0' }}>↓</div>

          <div style={{ 
            border: '2px solid #faad14', 
            borderRadius: '8px', 
            padding: '20px',
            marginBottom: '20px',
            backgroundColor: '#fffbe6'
          }}>
            <Title level={4} style={{ color: '#faad14' }}>{t('aboutPage.dataProcessingLayer')}</Title>
            <Row gutter={[16, 16]}>
              <Col span={8}>
                <div style={{ padding: '10px', backgroundColor: '#fffbe6', borderRadius: '4px' }}>
                  {t('aboutPage.dataCleaningStandardization')}
                </div>
              </Col>
              <Col span={8}>
                <div style={{ padding: '10px', backgroundColor: '#fffbe6', borderRadius: '4px' }}>
                  {t('aboutPage.featureExtraction')}
                </div>
              </Col>
              <Col span={8}>
                <div style={{ padding: '10px', backgroundColor: '#fffbe6', borderRadius: '4px' }}>
                  {t('aboutPage.storageModule')}
                </div>
              </Col>
            </Row>
          </div>

          <div style={{ fontSize: '24px', color: '#faad14', margin: '10px 0' }}>↓</div>

          <div style={{ 
            border: '2px solid #722ed1', 
            borderRadius: '8px', 
            padding: '20px',
            backgroundColor: '#f9f0ff'
          }}>
            <Title level={4} style={{ color: '#722ed1' }}>{t('aboutPage.dataCollectionLayer')}</Title>
            <Row gutter={[16, 16]}>
              <Col span={'12'}>
                <div style={{ padding: '10px', backgroundColor: '#f9f0ff', borderRadius: '4px' }}>
                  {t('aboutPage.lianjiaCrawlerModule')}
                </div>
              </Col>
              <Col span={12}>
                <div style={{ padding: '10px', backgroundColor: '#f9f0ff', borderRadius: '4px' }}>
                  {t('aboutPage.anjukeCrawlerModule')}
                </div>
              </Col>
            </Row>
          </div>
        </div>
      </Card>

      {/* 联系方式 */}
      <Card title={t('aboutPage.contactInfo')}>
        <Row gutter={[16, 16]}>
          <Col span={12}>
            <div style={{ textAlign: 'center' }}>
              <TeamOutlined style={{ fontSize: '48px', color: '#1890ff', marginBottom: '16px' }} />
              <Title level={4}>{t('aboutPage.developmentTeam')}</Title>
              <Paragraph>
                {t('aboutPage.developmentTeamDesc')}
              </Paragraph>
            </div>
          </Col>
          <Col span={12}>
            <div style={{ textAlign: 'center' }}>
              <InfoCircleOutlined style={{ fontSize: '48px', color: '#52c41a', marginBottom: '16px' }} />
              <Title level={4}>{t('aboutPage.projectInfo')}</Title>
              <Paragraph>
                {t('aboutPage.projectName')}<br />
                {t('aboutPage.projectType')}<br />
                {t('aboutPage.developmentTime')}<br />
                {t('aboutPage.techStack')}
              </Paragraph>
            </div>
          </Col>
        </Row>
      </Card>
    </div>
  );
};

export default AboutPage;
