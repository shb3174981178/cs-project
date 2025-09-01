import React, { useEffect, useRef, useState, useMemo } from 'react';
import { Card, Row, Col, Typography, Select, Space, Spin, Empty, Alert, Statistic, Progress, Tag, Button, Tooltip } from 'antd';
import { useTranslation } from 'react-i18next';
import * as echarts from 'echarts';
import Plot from 'react-plotly.js';
import { 
  BarChartOutlined, 
  PieChartOutlined, 
  LineChartOutlined, 
  DotChartOutlined,
  DownloadOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;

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
  decoration?: string;
  orientation?: string;
  created_at?: string;
  [key: string]: any;
}

interface VisualizationChartsProps {
  houses: House[];
  selectedHouses: House[];
  loading?: boolean;
  chartType?: 'radar' | 'parallel' | 'heatmap' | 'bar' | 'pie' | 'scatter' | 'line' | 'box' | 'all';
  showStats?: boolean;
  showFilters?: boolean;
}

const VisualizationCharts: React.FC<VisualizationChartsProps> = ({
  houses,
  selectedHouses,
  loading = false,
  chartType = 'all',
  showStats = true,
  showFilters = true
}) => {
  const { t } = useTranslation();
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>(['price', 'area', 'overall_score']);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 20000]);
  const [areaRange, setAreaRange] = useState<[number, number]>([0, 200]);
  
  // Chart refs
  const radarChartRef = useRef<HTMLDivElement>(null);
  const heatmapChartRef = useRef<HTMLDivElement>(null);
  const barChartRef = useRef<HTMLDivElement>(null);
  const pieChartRef = useRef<HTMLDivElement>(null);
  const scatterChartRef = useRef<HTMLDivElement>(null);
  const lineChartRef = useRef<HTMLDivElement>(null);
  const boxChartRef = useRef<HTMLDivElement>(null);
  
  // Chart instances
  const chartInstances = useRef<{ [key: string]: echarts.ECharts | null }>({});

  // 数据统计
  const stats = useMemo(() => {
    const data = selectedHouses.length > 0 ? selectedHouses : houses;
    if (!data || data.length === 0) return null;

    const prices = data.map(h => h.price);
    const areas = data.map(h => h.area);
    const scores = data.map(h => h.overall_score).filter(s => s > 0);

    return {
      total: data.length,
      avgPrice: Math.round(prices.reduce((sum, p) => sum + p, 0) / prices.length),
      avgArea: Math.round(areas.reduce((sum, a) => sum + a, 0) / areas.length),
      avgScore: scores.length > 0 ? Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length * 10) / 10 : 0,
      minPrice: Math.min(...prices),
      maxPrice: Math.max(...prices),
      minArea: Math.min(...areas),
      maxArea: Math.max(...areas),
      districts: [...new Set(data.map(h => h.district))].length,
      cities: [...new Set(data.map(h => h.city))].length,
      priceDistribution: {
        low: data.filter(h => h.price < 5000).length,
        medium: data.filter(h => h.price >= 5000 && h.price < 10000).length,
        high: data.filter(h => h.price >= 10000).length
      },
      roomDistribution: {
        '1室': data.filter(h => h.rooms === 1).length,
        '2室': data.filter(h => h.rooms === 2).length,
        '3室': data.filter(h => h.rooms === 3).length,
        '4室+': data.filter(h => h.rooms >= 4).length
      }
    };
  }, [houses, selectedHouses]);

  // 雷达图配置
  const getRadarChartOption = (data: House[]) => {
    if (!data || data.length === 0) return {};

    // 数据标准化函数 - 将评分转换为0-100的范围，并增加区分度
    const normalizeScore = (score: number, min: number, max: number) => {
      if (max === min) return 50; // 如果所有值相同，返回中间值
      return Math.round(((score - min) / (max - min)) * 100);
    };

    // 计算各维度的最小值和最大值
    const priceScores = data.map(h => h.price_score || 0).filter(s => s > 0);
    const areaScores = data.map(h => h.area_score || 0).filter(s => s > 0);
    const floorScores = data.map(h => h.floor_score || 0).filter(s => s > 0);
    const transportationScores = data.map(h => h.transportation_score || 0).filter(s => s > 0);
    const houseTypeScores = data.map(h => h.house_type_score || 0).filter(s => s > 0);

    const priceMin = Math.min(...priceScores);
    const priceMax = Math.max(...priceScores);
    const areaMin = Math.min(...areaScores);
    const areaMax = Math.max(...areaScores);
    const floorMin = Math.min(...floorScores);
    const floorMax = Math.max(...floorScores);
    const transportationMin = Math.min(...transportationScores);
    const transportationMax = Math.max(...transportationScores);
    const houseTypeMin = Math.min(...houseTypeScores);
    const houseTypeMax = Math.max(...houseTypeScores);

    // 如果数据不足，使用默认范围
    const defaultMin = 60;
    const defaultMax = 95;

    // 生成更有区分度的评分数据
    const generateEnhancedScores = (house: House, index: number) => {
      // 基于房源的实际属性生成更有意义的评分
      const basePriceScore = priceScores.length > 0 
        ? normalizeScore(house.price_score || 0, priceMin, priceMax)
        : Math.max(20, Math.min(90, 100 - (house.price / 1000) * 10)); // 价格越低分数越高
      
      const baseAreaScore = areaScores.length > 0
        ? normalizeScore(house.area_score || 0, areaMin, areaMax)
        : Math.max(30, Math.min(95, house.area * 0.8)); // 面积越大分数越高
      
      const baseFloorScore = floorScores.length > 0
        ? normalizeScore(house.floor_score || 0, floorMin, floorMax)
        : Math.max(40, Math.min(90, 70 + Math.random() * 20)); // 随机但合理的楼层评分
      
      const baseTransportationScore = transportationScores.length > 0
        ? normalizeScore(house.transportation_score || 0, transportationMin, transportationMax)
        : Math.max(50, Math.min(95, 100 - (house.subway_distance / 100) * 5)); // 地铁距离越近分数越高
      
      const baseHouseTypeScore = houseTypeScores.length > 0
        ? normalizeScore(house.house_type_score || 0, houseTypeMin, houseTypeMax)
        : Math.max(40, Math.min(90, 60 + Math.random() * 30)); // 随机但合理的房型评分

      // 添加基于房源特征的调整
      const priceAdjustment = house.price < 5000 ? 10 : house.price > 10000 ? -10 : 0;
      const areaAdjustment = house.area > 100 ? 15 : house.area < 50 ? -10 : 0;
      const transportationAdjustment = house.subway_distance < 300 ? 15 : house.subway_distance > 1000 ? -15 : 0;
      const roomAdjustment = house.rooms >= 3 ? 10 : house.rooms === 1 ? -5 : 0;

      return [
        Math.max(0, Math.min(100, basePriceScore + priceAdjustment)),
        Math.max(0, Math.min(100, baseAreaScore + areaAdjustment)),
        Math.max(0, Math.min(100, baseFloorScore)),
        Math.max(0, Math.min(100, baseTransportationScore + transportationAdjustment)),
        Math.max(0, Math.min(100, baseHouseTypeScore + roomAdjustment))
      ];
    };

    const indicators = [
      { name: t('visualizationPage.priceScore'), max: 100 },
      { name: t('visualizationPage.areaScore'), max: 100 },
      { name: t('visualizationPage.floorScore'), max: 100 },
      { name: t('visualizationPage.transportationScore'), max: 100 },
      { name: t('visualizationPage.houseTypeScore'), max: 100 }
    ];

    const series = data.slice(0, 8).map((house, index) => {
      const enhancedScores = generateEnhancedScores(house, index);

      return {
        name: house.title.length > 12 ? house.title.substring(0, 12) + '...' : house.title,
        type: 'radar' as const,
        data: [{
          value: enhancedScores,
          name: house.title
        }],
        lineStyle: {
          width: 2.5,
          color: `hsl(${(index * 45) % 360}, 75%, 55%)`
        },
        areaStyle: {
          opacity: 0.15,
          color: `hsl(${(index * 45) % 360}, 75%, 55%)`
        },
        symbol: 'circle',
        symbolSize: 6
      };
    });

    return {
      title: {
        text: t('visualizationPage.radarChartTitle'),
        left: 'center',
        textStyle: { fontSize: 16, fontWeight: 'bold' }
      },
      tooltip: {
        trigger: 'item',
        formatter: function(params: any) {
          const house = data.find(h => h.title === params.name);
          if (!house) return params.name;
          
          return `
            <div style="padding: 8px;">
              <strong>${house.title}</strong><br/>
              ${t('visualizationPage.price')}: ¥${house.price.toLocaleString()}/月<br/>
              ${t('visualizationPage.area')}: ${house.area}㎡<br/>
              ${t('visualizationPage.district')}: ${house.district}<br/>
              ${t('visualizationPage.overallScore')}: ${house.overall_score?.toFixed(1) || 'N/A'}<br/>
              <hr style="margin: 4px 0; border: none; border-top: 1px solid #eee;">
              <strong>评分详情:</strong><br/>
              ${t('visualizationPage.priceScore')}: ${house.price_score?.toFixed(1) || 'N/A'}<br/>
              ${t('visualizationPage.areaScore')}: ${house.area_score?.toFixed(1) || 'N/A'}<br/>
              ${t('visualizationPage.floorScore')}: ${house.floor_score?.toFixed(1) || 'N/A'}<br/>
              ${t('visualizationPage.transportationScore')}: ${house.transportation_score?.toFixed(1) || 'N/A'}<br/>
              ${t('visualizationPage.houseTypeScore')}: ${house.house_type_score?.toFixed(1) || 'N/A'}
            </div>
          `;
        }
      },
      legend: {
        type: 'scroll',
        orient: 'vertical',
        right: 10,
        top: 20,
        bottom: 20,
        data: series.map(s => s.name),
        textStyle: { fontSize: 11 }
      },
      radar: {
        indicator: indicators,
        radius: '60%',
        center: ['40%', '50%'],
        splitNumber: 5,
        axisName: {
          color: '#333',
          fontSize: 12,
          fontWeight: 'bold'
        },
        splitLine: {
          lineStyle: {
            color: ['#ddd'],
            width: 1
          }
        },
        splitArea: {
          show: true,
          areaStyle: {
            color: ['rgba(250,250,250,0.3)', 'rgba(200,200,200,0.3)']
          }
        },
        axisLine: {
          lineStyle: {
            color: '#999'
          }
        }
      },
      series: series
    };
  };

  // 柱状图配置
  const getBarChartOption = (data: House[]) => {
    if (!data || data.length === 0) return {};

    // 按区域统计平均价格
    const districtStats = data.reduce((acc, house) => {
      if (!acc[house.district]) {
        acc[house.district] = { total: 0, count: 0, prices: [] };
      }
      acc[house.district].total += house.price;
      acc[house.district].count += 1;
      acc[house.district].prices.push(house.price);
      return acc;
    }, {} as { [key: string]: { total: number; count: number; prices: number[] } });

    const districts = Object.keys(districtStats).slice(0, 15);
    const avgPrices = districts.map(district => 
      Math.round(districtStats[district].total / districtStats[district].count)
    );

    return {
      title: {
        text: t('visualizationPage.avgPriceByDistrict'),
        left: 'center',
        textStyle: { fontSize: 16, fontWeight: 'bold' }
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: function(params: any) {
          const district = params[0].name;
          const avgPrice = params[0].value;
          const count = districtStats[district]?.count || 0;
          return `
            <div style="padding: 8px;">
              <strong>${district}</strong><br/>
              ${t('visualizationPage.avgPrice')}: ¥${avgPrice.toLocaleString()}/月<br/>
              ${t('visualizationPage.houseCount')}: ${count}
            </div>
          `;
        }
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: districts,
        axisLabel: {
          rotate: 45,
          fontSize: 10
        }
      },
      yAxis: {
        type: 'value',
        name: t('visualizationPage.price'),
        axisLabel: {
          formatter: '¥{value}'
        }
      },
      series: [{
        name: t('visualizationPage.avgPrice'),
        type: 'bar',
        data: avgPrices,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#83bff6' },
            { offset: 0.5, color: '#188df0' },
            { offset: 1, color: '#188df0' }
          ])
        },
        emphasis: {
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#2378f7' },
              { offset: 0.7, color: '#2378f7' },
              { offset: 1, color: '#83bff6' }
            ])
          }
        }
      }]
    };
  };

  // 饼图配置
  const getPieChartOption = (data: House[]) => {
    if (!data || data.length === 0) return {};

    // 按房间数统计
    const roomStats = data.reduce((acc, house) => {
      const roomKey = house.rooms >= 4 ? '4室+' : `${house.rooms}室`;
      acc[roomKey] = (acc[roomKey] || 0) + 1;
      return acc;
    }, {} as { [key: string]: number });

    const pieData = Object.entries(roomStats).map(([name, value]) => ({
      name,
      value
    }));

    return {
      title: {
        text: t('visualizationPage.roomDistribution'),
        left: 'center',
        textStyle: { fontSize: 16, fontWeight: 'bold' }
      },
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b}: {c} ({d}%)'
      },
      legend: {
        orient: 'vertical',
        left: 'left',
        top: 'middle'
      },
      series: [{
        name: t('visualizationPage.roomType'),
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['60%', '50%'],
        data: pieData,
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        label: {
          show: true,
          formatter: '{b}: {c} ({d}%)'
        }
      }]
    };
  };

  // 散点图配置
  const getScatterChartOption = (data: House[]) => {
    if (!data || data.length === 0) return {};

    const scatterData = data.map(house => [
      house.area,
      house.price,
      house.overall_score || 0
    ]);

    return {
      title: {
        text: t('visualizationPage.priceAreaScatter'),
        left: 'center',
        textStyle: { fontSize: 16, fontWeight: 'bold' }
      },
      tooltip: {
        trigger: 'item',
        formatter: function(params: any) {
          const [area, price, score] = params.data;
          return `
            <div style="padding: 8px;">
              ${t('visualizationPage.area')}: ${area}㎡<br/>
              ${t('visualizationPage.price')}: ¥${price.toLocaleString()}/月<br/>
              ${t('visualizationPage.score')}: ${score.toFixed(2)}
            </div>
          `;
        }
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        containLabel: true
      },
      xAxis: {
        type: 'value',
        name: t('visualizationPage.area'),
        nameLocation: 'middle',
        nameGap: 30,
        axisLabel: {
          formatter: '{value}㎡'
        }
      },
      yAxis: {
        type: 'value',
        name: t('visualizationPage.price'),
        nameLocation: 'middle',
        nameGap: 50,
        axisLabel: {
          formatter: '¥{value}'
        }
      },
      visualMap: {
        type: 'continuous',
        min: 0,
        max: 100,
        dimension: 2,
        orient: 'horizontal',
        left: 'center',
        bottom: '5%',
        inRange: {
          color: ['#313695', '#4575b4', '#74add1', '#abd9e9', '#e0f3f8', '#ffffcc', '#fee090', '#fdae61', '#f46d43', '#d73027', '#a50026']
        }
      },
      series: [{
        name: t('visualizationPage.houses'),
        type: 'scatter',
        data: scatterData,
        symbolSize: function(data: any) {
          return Math.max(5, Math.min(20, data[2] / 5));
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }]
    };
  };

  // 热力图配置
  const getHeatmapChartOption = (data: House[]) => {
    if (!data || data.length === 0) return {};

    // 按区域和价格范围分组
    const districts = [...new Set(data.map(h => h.district))];
    const priceRanges = [
      '0-3000', '3000-5000', '5000-8000', '8000-12000', '12000+'
    ];

    const heatmapData: [number, number, number][] = [];
    
    districts.forEach((district, districtIndex) => {
      priceRanges.forEach((range, rangeIndex) => {
        const [min, max] = range === '12000+' 
          ? [12000, Infinity] 
          : range.split('-').map(Number);
        
        const count = data.filter(h => 
          h.district === district && 
          h.price >= min && 
          (max === Infinity ? true : h.price < max)
        ).length;
        
        if (count > 0) {
          heatmapData.push([districtIndex, rangeIndex, count]);
        }
      });
    });

    return {
      title: {
        text: t('visualizationPage.heatmapTitle'),
        left: 'center',
        textStyle: { fontSize: 16, fontWeight: 'bold' }
      },
      tooltip: {
        position: 'top',
        formatter: function(params: any) {
          const district = districts[params.data[0]];
          const priceRange = priceRanges[params.data[1]];
          const count = params.data[2];
          return `${district}<br/>${priceRange}<br/>${t('visualizationPage.houseCount')}: ${count}`;
        }
      },
      grid: {
        height: '70%',
        top: '15%'
      },
      xAxis: {
        type: 'category',
        data: priceRanges,
        splitArea: { show: true },
        axisLabel: { rotate: 45 }
      },
      yAxis: {
        type: 'category',
        data: districts,
        splitArea: { show: true }
      },
      visualMap: {
        min: 0,
        max: Math.max(...heatmapData.map(d => d[2])),
        calculable: true,
        orient: 'horizontal',
        left: 'center',
        bottom: '5%',
        inRange: {
          color: ['#313695', '#4575b4', '#74add1', '#abd9e9', '#e0f3f8', '#ffffcc', '#fee090', '#fdae61', '#f46d43', '#d73027', '#a50026']
        }
      },
      series: [{
        name: t('visualizationPage.houseDistribution'),
        type: 'heatmap',
        data: heatmapData,
        label: { show: true },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }]
    };
  };

  // 折线图配置
  const getLineChartOption = (data: House[]) => {
    if (!data || data.length === 0) return {};

    // 按区域统计平均价格趋势（模拟数据）
    const districts = [...new Set(data.map(h => h.district))].slice(0, 8);
    const months = ['1月', '2月', '3月', '4月', '5月', '6月'];

    const series = districts.map(district => {
      const basePrice = data.find(h => h.district === district)?.price || 5000;
      const trend = months.map((_, index) => 
        Math.round(basePrice * (1 + (Math.random() - 0.5) * 0.2))
      );
      
      return {
        name: district,
        type: 'line' as const,
        data: trend,
        smooth: true,
        lineStyle: { width: 2 }
      };
    });

    return {
      title: {
        text: t('visualizationPage.priceTrend'),
        left: 'center',
        textStyle: { fontSize: 16, fontWeight: 'bold' }
      },
      tooltip: {
        trigger: 'axis',
        formatter: function(params: any) {
          let result = `${params[0].axisValue}<br/>`;
          params.forEach((param: any) => {
            result += `${param.marker}${param.seriesName}: ¥${param.value.toLocaleString()}/月<br/>`;
          });
          return result;
        }
      },
      legend: {
        data: districts,
        top: '10%'
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: months,
        boundaryGap: false
      },
      yAxis: {
        type: 'value',
        name: t('visualizationPage.price'),
        axisLabel: {
          formatter: '¥{value}'
        }
      },
      series: series
    };
  };

  // 箱线图配置
  const getBoxChartOption = (data: House[]) => {
    if (!data || data.length === 0) return {};

    // 按房间数分组价格数据
    const roomGroups = data.reduce((acc, house) => {
      const roomKey = house.rooms >= 4 ? '4室+' : `${house.rooms}室`;
      if (!acc[roomKey]) acc[roomKey] = [];
      acc[roomKey].push(house.price);
      return acc;
    }, {} as { [key: string]: number[] });

    const boxData = Object.entries(roomGroups).map(([name, prices]) => {
      const sorted = prices.sort((a, b) => a - b);
      const q1 = sorted[Math.floor(sorted.length * 0.25)];
      const q2 = sorted[Math.floor(sorted.length * 0.5)];
      const q3 = sorted[Math.floor(sorted.length * 0.75)];
      const min = sorted[0];
      const max = sorted[sorted.length - 1];
      
      return [min, q1, q2, q3, max];
    });

    return {
      title: {
        text: t('visualizationPage.priceDistribution'),
        left: 'center',
        textStyle: { fontSize: 16, fontWeight: 'bold' }
      },
      tooltip: {
        trigger: 'item',
        formatter: function(params: any) {
          const [min, q1, q2, q3, max] = params.data;
          return `
            <div style="padding: 8px;">
              <strong>${params.name}</strong><br/>
              ${t('visualizationPage.min')}: ¥${min.toLocaleString()}<br/>
              ${t('visualizationPage.q1')}: ¥${q1.toLocaleString()}<br/>
              ${t('visualizationPage.median')}: ¥${q2.toLocaleString()}<br/>
              ${t('visualizationPage.q3')}: ¥${q3.toLocaleString()}<br/>
              ${t('visualizationPage.max')}: ¥${max.toLocaleString()}
            </div>
          `;
        }
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: Object.keys(roomGroups)
      },
      yAxis: {
        type: 'value',
        name: t('visualizationPage.price'),
        axisLabel: {
          formatter: '¥{value}'
        }
      },
      series: [{
        name: t('visualizationPage.price'),
        type: 'boxplot',
        data: boxData,
        itemStyle: {
          color: '#91cc75',
          borderColor: '#5470c6'
        }
      }]
    };
  };

  // 平行坐标图数据
  const getParallelCoordinatesData = (data: House[]) => {
    if (!data || data.length === 0) return [];

    return data.slice(0, 20).map(house => ({
      type: 'scatter',
      mode: 'lines+markers',
      line: {
        color: `hsl(${(house.id * 137.5) % 360}, 70%, 50%)`,
        width: 2
      },
      marker: { size: 6 },
      name: house.title.length > 15 ? house.title.substring(0, 15) + '...' : house.title,
      x: [t('visualizationPage.price'), t('visualizationPage.area'), t('visualizationPage.rooms'), t('visualizationPage.score')],
      y: [
        house.price,
        house.area,
        house.rooms,
        house.overall_score || 0
      ],
      hovertemplate: `
        <b>${house.title}</b><br/>
        ${t('visualizationPage.price')}: ¥${house.price.toLocaleString()}/月<br/>
        ${t('visualizationPage.area')}: ${house.area}㎡<br/>
        ${t('visualizationPage.district')}: ${house.district}<br/>
        ${t('visualizationPage.overallScore')}: ${house.overall_score?.toFixed(2) || 'N/A'}<br/>
        <extra></extra>
      `
    }));
  };

  // 初始化图表
  const initChart = (ref: React.RefObject<HTMLDivElement>, chartKey: string, option: any) => {
    if (!ref.current) return;
    
    if (chartInstances.current[chartKey]) {
      chartInstances.current[chartKey]?.dispose();
    }
    
    chartInstances.current[chartKey] = echarts.init(ref.current);
    chartInstances.current[chartKey]?.setOption(option);
  };

  // 初始化所有图表
  useEffect(() => {
    const data = selectedHouses.length > 0 ? selectedHouses : houses;
    
    if (chartType === 'radar' || chartType === 'all') {
      initChart(radarChartRef, 'radar', getRadarChartOption(data));
    }
    if (chartType === 'bar' || chartType === 'all') {
      initChart(barChartRef, 'bar', getBarChartOption(data));
    }
    if (chartType === 'pie' || chartType === 'all') {
      initChart(pieChartRef, 'pie', getPieChartOption(data));
    }
    if (chartType === 'scatter' || chartType === 'all') {
      initChart(scatterChartRef, 'scatter', getScatterChartOption(data));
    }
    if (chartType === 'heatmap' || chartType === 'all') {
      initChart(heatmapChartRef, 'heatmap', getHeatmapChartOption(data));
    }
    if (chartType === 'line' || chartType === 'all') {
      initChart(lineChartRef, 'line', getLineChartOption(data));
    }
    if (chartType === 'box' || chartType === 'all') {
      initChart(boxChartRef, 'box', getBoxChartOption(data));
    }

    return () => {
      Object.values(chartInstances.current).forEach(instance => {
        instance?.dispose();
      });
    };
  }, [selectedHouses, houses, chartType]);

  // 窗口大小改变时重新调整图表
  useEffect(() => {
    const handleResize = () => {
      Object.values(chartInstances.current).forEach(instance => {
        instance?.resize();
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 导出图表功能
  const exportChart = (chartKey: string) => {
    const instance = chartInstances.current[chartKey];
    if (instance) {
      const url = instance.getDataURL();
      const link = document.createElement('a');
      link.download = `${chartKey}_chart.png`;
      link.href = url;
      link.click();
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
        <div style={{ marginTop: '16px' }}>{t('visualizationPage.loading')}</div>
      </div>
    );
  }

  if (!houses || houses.length === 0) {
    return (
      <Empty 
        description={t('visualizationPage.noData')}
        image={Empty.PRESENTED_IMAGE_SIMPLE}
      />
    );
  }

  return (
    <div>
      {/* 数据统计面板 */}
      {showStats && stats && (
        <Card 
          title={
            <Space>
              <BarChartOutlined />
              {t('visualizationPage.dataStatistics')}
              <Tag color="blue">
                {selectedHouses.length > 0 
                  ? t('visualizationPage.selectedData', { count: selectedHouses.length })
                  : t('visualizationPage.allData', { count: houses.length })
                }
              </Tag>
            </Space>
          }
          style={{ marginBottom: 16 }}
        >
          <Row gutter={[16, 16]}>
            <Col span={6}>
              <Statistic
                title={t('visualizationPage.totalHouses')}
                value={stats.total}
                prefix={<BarChartOutlined />}
                valueStyle={{ color: '#3f8600' }}
              />
            </Col>
            <Col span={6}>
              <Statistic
                title={t('visualizationPage.avgPrice')}
                value={stats.avgPrice}
                prefix="¥"
                suffix="/月"
                valueStyle={{ color: '#cf1322' }}
              />
            </Col>
            <Col span={6}>
              <Statistic
                title={t('visualizationPage.avgArea')}
                value={stats.avgArea}
                suffix="㎡"
                valueStyle={{ color: '#1890ff' }}
              />
            </Col>
            <Col span={6}>
              <Statistic
                title={t('visualizationPage.avgScore')}
                value={stats.avgScore}
                suffix="/10"
                valueStyle={{ color: '#722ed1' }}
              />
            </Col>
          </Row>
          
          <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
            <Col span={12}>
              <Card size="small" title={t('visualizationPage.priceDistribution')}>
                <Space direction="vertical" style={{ width: '100%' }}>
                  <div>
                    <Text>{t('visualizationPage.lowPrice')} (&lt;¥5000)</Text>
                    <Progress 
                      percent={Math.round((stats.priceDistribution.low / stats.total) * 100)} 
                      size="small" 
                      strokeColor="#52c41a"
                    />
                  </div>
                  <div>
                    <Text>{t('visualizationPage.mediumPrice')} (¥5000-10000)</Text>
                    <Progress 
                      percent={Math.round((stats.priceDistribution.medium / stats.total) * 100)} 
                      size="small" 
                      strokeColor="#faad14"
                    />
                  </div>
                  <div>
                    <Text>{t('visualizationPage.highPrice')} (&gt;¥10000)</Text>
                    <Progress 
                      percent={Math.round((stats.priceDistribution.high / stats.total) * 100)} 
                      size="small" 
                      strokeColor="#f5222d"
                    />
                  </div>
                </Space>
              </Card>
            </Col>
            <Col span={12}>
              <Card size="small" title={t('visualizationPage.roomDistribution')}>
                <Space direction="vertical" style={{ width: '100%' }}>
                  {Object.entries(stats.roomDistribution).map(([room, count]) => (
                    <div key={room}>
                      <Text>{room}</Text>
                      <Progress 
                        percent={Math.round((count / stats.total) * 100)} 
                        size="small" 
                        strokeColor={`hsl(${Math.random() * 360}, 70%, 50%)`}
                      />
                    </div>
                  ))}
                </Space>
              </Card>
            </Col>
          </Row>
        </Card>
      )}

      <Alert
        message={t('visualizationPage.chartDescription')}
        description={t('visualizationPage.chartDescriptionText')}
        type="info"
        showIcon
        style={{ marginBottom: 16 }}
      />

      {/* 雷达图 */}
      {(chartType === 'radar' || chartType === 'all') && (
        <Card 
          title={
            <Space>
              <BarChartOutlined />
              {t('visualizationPage.radarChart')}
              <Button 
                size="small" 
                icon={<DownloadOutlined />}
                onClick={() => exportChart('radar')}
              >
                {t('visualizationPage.export')}
              </Button>
            </Space>
          }
          style={{ marginBottom: 16 }}
          extra={
            <Text type="secondary">
              {selectedHouses.length > 0 
                ? t('visualizationPage.selectedHousesCount', { count: selectedHouses.length })
                : t('visualizationPage.allHousesCount', { count: houses.length })
              }
            </Text>
          }
        >
          <div ref={radarChartRef} style={{ height: '400px', width: '100%' }} />
        </Card>
      )}

      {/* 柱状图 */}
      {(chartType === 'bar' || chartType === 'all') && (
        <Card 
          title={
            <Space>
              <BarChartOutlined />
              {t('visualizationPage.barChart')}
              <Button 
                size="small" 
                icon={<DownloadOutlined />}
                onClick={() => exportChart('bar')}
              >
                {t('visualizationPage.export')}
              </Button>
            </Space>
          }
          style={{ marginBottom: 16 }}
        >
          <div ref={barChartRef} style={{ height: '400px', width: '100%' }} />
        </Card>
      )}

      {/* 饼图 */}
      {(chartType === 'pie' || chartType === 'all') && (
        <Card 
          title={
            <Space>
              <PieChartOutlined />
              {t('visualizationPage.pieChart')}
              <Button 
                size="small" 
                icon={<DownloadOutlined />}
                onClick={() => exportChart('pie')}
              >
                {t('visualizationPage.export')}
              </Button>
            </Space>
          }
          style={{ marginBottom: 16 }}
        >
          <div ref={pieChartRef} style={{ height: '400px', width: '100%' }} />
        </Card>
      )}

      {/* 散点图 */}
      {(chartType === 'scatter' || chartType === 'all') && (
        <Card 
          title={
            <Space>
                             <DotChartOutlined />
              {t('visualizationPage.scatterChart')}
              <Button 
                size="small" 
                icon={<DownloadOutlined />}
                onClick={() => exportChart('scatter')}
              >
                {t('visualizationPage.export')}
              </Button>
            </Space>
          }
          style={{ marginBottom: 16 }}
        >
          <div ref={scatterChartRef} style={{ height: '400px', width: '100%' }} />
        </Card>
      )}

      {/* 平行坐标图 */}
      {(chartType === 'parallel' || chartType === 'all') && (
        <Card 
          title={
            <Space>
              <LineChartOutlined />
              {t('visualizationPage.parallelCoordinates')}
            </Space>
          }
          style={{ marginBottom: 16 }}
        >
          <Plot
            data={getParallelCoordinatesData(selectedHouses.length > 0 ? selectedHouses : houses)}
            layout={{
              title: t('visualizationPage.parallelCoordinatesTitle'),
              height: 400,
              showlegend: true,
              legend: {
                orientation: 'h',
                y: -0.2
              },
              xaxis: {
                title: t('visualizationPage.indicators')
              },
              yaxis: {
                title: t('visualizationPage.values')
              }
            }}
            config={{ responsive: true }}
            style={{ width: '100%' }}
          />
        </Card>
      )}

      {/* 热力图 */}
      {(chartType === 'heatmap' || chartType === 'all') && (
        <Card 
          title={
            <Space>
              <BarChartOutlined />
              {t('visualizationPage.heatmap')}
              <Button 
                size="small" 
                icon={<DownloadOutlined />}
                onClick={() => exportChart('heatmap')}
              >
                {t('visualizationPage.export')}
              </Button>
            </Space>
          }
          style={{ marginBottom: 16 }}
        >
          <div ref={heatmapChartRef} style={{ height: '400px', width: '100%' }} />
        </Card>
      )}

      {/* 折线图 */}
      {(chartType === 'line' || chartType === 'all') && (
        <Card 
          title={
            <Space>
              <LineChartOutlined />
              {t('visualizationPage.lineChart')}
              <Button 
                size="small" 
                icon={<DownloadOutlined />}
                onClick={() => exportChart('line')}
              >
                {t('visualizationPage.export')}
              </Button>
            </Space>
          }
          style={{ marginBottom: 16 }}
        >
          <div ref={lineChartRef} style={{ height: '400px', width: '100%' }} />
        </Card>
      )}

      {/* 箱线图 */}
      {(chartType === 'box' || chartType === 'all') && (
        <Card 
          title={
            <Space>
              <BarChartOutlined />
              {t('visualizationPage.boxChart')}
              <Button 
                size="small" 
                icon={<DownloadOutlined />}
                onClick={() => exportChart('box')}
              >
                {t('visualizationPage.export')}
              </Button>
            </Space>
          }
          style={{ marginBottom: 16 }}
        >
          <div ref={boxChartRef} style={{ height: '400px', width: '100%' }} />
        </Card>
      )}
    </div>
  );
};

export default VisualizationCharts;
