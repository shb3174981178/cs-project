// 城市城区映射配置
export const cityDistrictMapping: { [key: string]: string[] } = {
  '北京': [
    '朝阳区', '海淀区', '西城区', '东城区', 
    '丰台区', '石景山区', '昌平区', '大兴区',
    '通州区', '顺义区', '房山区', '门头沟区',
    '怀柔区', '平谷区', '密云区', '延庆区'
  ],
  '上海': [
    '黄浦区', '徐汇区', '长宁区', '静安区',
    '普陀区', '虹口区', '杨浦区', '闵行区',
    '宝山区', '嘉定区', '浦东新区', '金山区',
    '松江区', '青浦区', '奉贤区', '崇明区'
  ],
  '广州': [
    '越秀区', '海珠区', '荔湾区', '天河区',
    '白云区', '黄埔区', '番禺区', '花都区',
    '南沙区', '从化区', '增城区'
  ],
  '深圳': [
    '福田区', '罗湖区', '南山区', '宝安区',
    '龙岗区', '盐田区', '龙华区', '坪山区',
    '光明区'
  ]
};

// 城市配置
export const cities = [
  { value: '北京', label: '北京市' },
  { value: '上海', label: '上海市' },
  { value: '广州', label: '广州市' },
  { value: '深圳', label: '深圳市' },
];

// 获取指定城市的城区列表
export const getDistrictsByCity = (city: string): string[] => {
  if (!city || city === 'all') return [];
  return cityDistrictMapping[city] || [];
};

// 获取所有城区（用于"全部区域"选项）
export const getAllDistricts = (): string[] => {
  return Object.values(cityDistrictMapping).flat();
};

// 检查城区是否属于指定城市
export const isDistrictInCity = (district: string, city: string): boolean => {
  if (!city || city === 'all') return true; // 如果没有选择城市，则显示所有城区
  return cityDistrictMapping[city]?.includes(district) || false;
};
