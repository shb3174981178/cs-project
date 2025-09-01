# 地图导航功能说明

## 概述

本系统实现了房源地图和列表之间的双向跳转功能，用户可以从地图点击房源查看详细信息，也可以从房源列表点击查看地图位置。

## 核心功能

### 1. 地图到列表的跳转
- **功能**: 在地图上点击房源标记，可以跳转到房源列表页面并定位到该房源
- **实现**: 点击房源弹窗中的"查看详情"按钮
- **效果**: 
  - 自动跳转到 `/houses?houseId=房源ID`
  - 房源列表页面自动切换到列表视图
  - 房源列表中的对应行高亮显示（蓝色背景）
  - 如果房源不在当前页，自动跳转到对应页面

### 2. 列表到地图的跳转
- **功能**: 在房源列表页面点击"查看地图位置"按钮，可以跳转到该房源所在的城市地图并定位到该房源
- **实现**: 在房源列表的操作列中添加地图位置按钮
- **效果**:
  - 根据房源的城市信息自动跳转到对应的城市地图页面
  - 地图自动定位到该房源位置
  - 房源标记高亮显示（蓝色图标）
  - URL格式：`/城市名-map?houseId=房源ID`

### 3. URL参数支持
- **功能**: 支持通过URL参数直接定位到特定房源
- **格式**: 
  - `/houses?houseId=房源ID` - 跳转到房源列表并高亮显示
  - `/城市名-map?houseId=房源ID` - 跳转到城市地图并选中房源
- **效果**: 页面加载时自动选中指定房源并切换到相应视图



## 技术实现

### 1. 地图组件增强 (EnhancedCityMap)
```typescript
interface EnhancedCityMapProps {
  city: keyof typeof cityConfigs;
  houseLocations: HouseLocation[];
  selectedHouseId?: string;           // 选中的房源ID
  onHouseSelect?: (houseId: string) => void;
  height?: number;
  showBoundaries?: boolean;
  enableNavigation?: boolean;         // 是否启用导航功能
}
```

**新增功能**:
- 选中房源高亮显示（蓝色图标）
- 自动定位到选中房源
- 房源弹窗增加"查看详情"按钮
- 支持导航跳转
- 添加 `onViewDetails` 回调函数支持自定义跳转逻辑

### 2. 房源列表页面增强 (HouseListPage)
```typescript
// 新增功能
const handleViewOnMap = (house: House) => {
  // 根据房源的城市信息跳转到对应的城市地图页面
  const cityKey = getCityKeyFromHouse(house);
  if (cityKey) {
    navigate(`/${cityKey}-map?houseId=${house.id}`);
  } else {
    setSelectedHouseId(house.id.toString());
    setActiveTab('map');
    navigate(`/houses?houseId=${house.id}`);
  }
};
```

**新增功能**:
- 操作列增加"查看地图位置"按钮
- URL参数处理
- 选中房源高亮显示
- 自动切换到列表视图并高亮显示
- 智能城市跳转（根据房源城市信息跳转到对应城市地图）

### 3. 城市地图页面增强
所有城市地图页面（北京、上海、广州、深圳）都增加了以下功能：

```typescript
// 新增功能
const handleViewDetails = (houseId: string) => {
  // 跳转到房源列表页面并定位到该房源
  navigate(`/houses?houseId=${houseId}`);
};

// URL参数处理
useEffect(() => {
  const searchParams = new URLSearchParams(location.search);
  const houseId = searchParams.get('houseId');
  if (houseId) {
    setSelectedHouseId(houseId);
  }
}, [location.search]);
```

**新增功能**:
- URL参数支持，可以直接通过 `?houseId=房源ID` 选中房源
- 房源弹窗"查看详情"按钮跳转到房源列表
- 自动定位到选中房源位置

### 4. 数据接口扩展
```typescript
interface HouseLocation {
  id: string;
  title: string;
  price: number;
  area: number;
  rooms: number;
  position: [number, number];
  address: string;
  district: string;
  overall_score?: number;        // 新增：综合评分
  price_score?: number;          // 新增：价格评分
  area_score?: number;           // 新增：面积评分
  floor_score?: number;          // 新增：楼层评分
  transportation_score?: number; // 新增：交通评分
  house_type_score?: number;     // 新增：房型评分
  source?: string;               // 新增：数据源
  city?: string;                 // 新增：城市
}
```

## 用户体验优化

### 1. 视觉反馈
- **选中状态**: 选中的房源在地图上显示为蓝色图标
- **高亮显示**: 房源列表中的选中行背景高亮
- **弹窗信息**: 房源弹窗显示更详细的信息，包括评分

### 2. 交互优化
- **自动定位**: 选中房源时地图自动定位到该位置
- **平滑切换**: 列表和地图视图之间的平滑切换
- **状态保持**: 选中状态在视图切换时保持

### 3. 导航体验
- **URL同步**: 选中房源时URL自动更新
- **浏览器支持**: 支持浏览器前进后退
- **直接访问**: 可以通过URL直接访问特定房源

## 使用场景

### 1. 房源浏览
用户在地图上浏览房源，发现感兴趣的房源后点击查看详细信息

### 2. 位置确认
用户在房源列表中看到房源信息，想要确认具体位置时点击查看地图

### 3. 房源对比
用户可以在列表和地图之间快速切换，对比不同房源的位置和详细信息

### 4. 分享链接
用户可以将特定房源的链接分享给他人，对方打开链接时直接定位到该房源

## 测试页面

### 访问地址
- **测试页面**: `/map-navigation-test`
- **功能测试**: `/map-navigation-test?houseId=1`

### 测试功能
1. 地图房源点击和选择
2. 房源弹窗查看详情
3. 列表到地图的跳转
4. URL参数处理
5. 选中状态高亮显示

## 国际化支持

所有新增的文本都支持中英文切换：
- 中文: "查看地图位置"、"查看详情"、"已选中"等
- 英文: "View on Map"、"View Details"、"Selected"等

## 注意事项

1. **数据完整性**: 确保房源数据包含必要的位置信息
2. **性能优化**: 大量房源时建议使用筛选功能
3. **浏览器兼容**: 建议在现代浏览器中使用
4. **移动端适配**: 地图交互在移动端可能需要特殊优化

## 扩展功能

### 1. 批量操作
- 支持在地图上批量选择房源
- 支持在列表中批量查看地图位置

### 2. 路线规划
- 集成路线规划功能
- 显示到房源的最优路线

### 3. 周边信息
- 显示房源周边的配套设施
- 集成POI信息显示

### 4. 实时更新
- 支持房源状态的实时更新
- 地图标记的动态更新
