# 智能租房推荐系统 - 数据清洗功能详细说明

## 概述

智能租房推荐系统实现了完整的数据清洗功能，包括数据验证、去重处理、质量评估、标准化处理等多个方面，确保房源数据的准确性和一致性。

## 数据清洗功能位置

### 1. 后端服务层

#### 房源去重服务 (`backend/services/house_deduplication_service.py`)
- **主要功能**：房源去重、相似度计算、重复数据清理
- **核心类**：`HouseDeduplicationService`

#### 房源服务 (`backend/services/house_service.py`)
- **主要功能**：数据验证、数据完整性检查
- **核心方法**：`validate_house_data()`

#### 爬虫管理服务 (`backend/services/crawler_manager_service.py`)
- **主要功能**：爬虫数据清洗、数据标准化
- **核心方法**：`_save_houses_to_db()`

### 2. 数据模型层

#### 房源模型 (`backend/models/house.py`)
- **主要功能**：数据质量评分、房源哈希生成
- **核心方法**：`calculate_data_quality_score()`, `generate_house_hash()`

## 核心数据清洗功能

### 1. 数据验证功能

#### 房源数据验证 (`house_service.py`)
```python
def validate_house_data(self, house_data: Dict) -> bool:
    """验证房源数据"""
    required_fields = ['title', 'price', 'area', 'district']
    
    # 检查必需字段
    for field in required_fields:
        if field not in house_data or not house_data[field]:
            raise ValueError(f'缺少必需字段: {field}')
    
    # 验证数据类型
    if not isinstance(house_data.get('price'), (int, float)) or house_data['price'] <= 0:
        raise ValueError('价格必须是大于0的数字')
    
    if not isinstance(house_data.get('area'), (int, float)) or house_data['area'] <= 0:
        raise ValueError('面积必须是大于0的数字')
    
    # 验证地理坐标
    if 'latitude' in house_data:
        lat = house_data['latitude']
        if not isinstance(lat, (int, float)) or lat < -90 or lat > 90:
            raise ValueError('纬度必须在-90到90之间')
    
    return True
```

#### 验证规则
- **必需字段检查**：标题、价格、面积、区域
- **数据类型验证**：价格、面积、房间数等数值字段
- **地理坐标验证**：纬度(-90到90)、经度(-180到180)
- **距离数据验证**：地铁距离等非负数值

### 2. 数据去重功能

#### 房源去重服务 (`house_deduplication_service.py`)

##### 重复房源查找
```python
def find_duplicate_houses(self, similarity_threshold: float = 0.8) -> List[Dict]:
    """查找重复房源"""
    # 基于地址、房间数、面积等关键信息查找重复房源
    # 使用相似度阈值进行智能匹配
    # 返回重复房源组列表
```

##### 相似度计算
```python
def _calculate_house_similarity(self, house1: House, house2: House) -> float:
    """计算两个房源的相似度"""
    score = 0.0
    total_weight = 0.0
    
    # 地址相似度 (权重: 0.4)
    if house1.address and house2.address:
        address_sim = self._calculate_text_similarity(house1.address, house2.address)
        score += address_sim * 0.4
        total_weight += 0.4
    
    # 房间数相似度 (权重: 0.3)
    if house1.rooms and house2.rooms:
        room_sim = 1.0 if house1.rooms == house2.rooms else 0.0
        score += room_sim * 0.3
        total_weight += 0.3
    
    # 面积相似度 (权重: 0.2)
    if house1.area and house2.area:
        area_diff = abs(house1.area - house2.area)
        area_sim = max(0, 1 - area_diff / max(house1.area, house2.area))
        score += area_sim * 0.2
        total_weight += 0.2
    
    # 建筑类型相似度 (权重: 0.1)
    if house1.building_type and house2.building_type:
        type_sim = 1.0 if house1.building_type == house2.building_type else 0.0
        score += type_sim * 0.1
        total_weight += 0.1
    
    return score / total_weight if total_weight > 0 else 0.0
```

##### 文本相似度计算
```python
def _calculate_text_similarity(self, text1: str, text2: str) -> float:
    """计算文本相似度"""
    # 简单的文本相似度计算
    words1 = set(text1.replace('号', '').replace('室', '').split())
    words2 = set(text2.replace('号', '').replace('室', '').split())
    
    if not words1 or not words2:
        return 0.0
    
    intersection = words1.intersection(words2)
    union = words1.union(words2)
    
    return len(intersection) / len(union)
```

##### 重复数据清理
```python
def clean_duplicate_data(self, similarity_threshold: float = 0.8) -> Dict:
    """清理重复数据"""
    # 查找重复房源
    duplicate_groups = self.find_duplicate_houses(similarity_threshold)
    
    cleaned_count = 0
    merged_groups = 0
    
    for group in duplicate_groups:
        if self.merge_duplicate_houses(group['group_id']):
            cleaned_count += group['count'] - 1  # 减去保留的1个
            merged_groups += 1
    
    return {
        'total_duplicate_groups': len(duplicate_groups),
        'merged_groups': merged_groups,
        'cleaned_houses': cleaned_count,
        'remaining_houses': House.query.filter_by(is_duplicate=False).count()
    }
```

### 3. 数据质量评估

#### 数据质量评分 (`house.py`)
```python
def calculate_data_quality_score(self):
    """计算数据质量评分"""
    score = 0.0
    total_fields = 0
    
    # 基础信息完整性
    if self.title: score += 1.0; total_fields += 1
    if self.price: score += 1.0; total_fields += 1
    if self.area: score += 1.0; total_fields += 1
    if self.rooms: score += 1.0; total_fields += 1
    if self.district: score += 1.0; total_fields += 1
    
    # 位置信息完整性
    if self.address: score += 1.0; total_fields += 1
    if self.latitude and self.longitude: score += 1.0; total_fields += 1
    
    # 交通信息完整性
    if self.subway_distance is not None: score += 1.0; total_fields += 1
    if self.bus_stops is not None: score += 1.0; total_fields += 1
    
    # 设施信息完整性
    if self.schools is not None: score += 1.0; total_fields += 1
    if self.hospitals is not None: score += 1.0; total_fields += 1
    
    # 房源特征完整性
    if self.decoration: score += 1.0; total_fields += 1
    if self.heating: score += 1.0; total_fields += 1
    
    self.data_quality_score = score / total_fields if total_fields > 0 else 0.0
    return self.data_quality_score
```

#### 质量评分维度
- **基础信息**：标题、价格、面积、房间数、区域
- **位置信息**：详细地址、经纬度坐标
- **交通信息**：地铁距离、公交站数量
- **设施信息**：学校、医院数量
- **房源特征**：装修情况、供暖方式

### 4. 数据标准化处理

#### 房源哈希生成
```python
def generate_house_hash(self):
    """生成房源唯一标识哈希"""
    # 基于关键信息生成哈希，用于去重
    key_info = f"{self.district}_{self.address}_{self.rooms}_{self.area}_{self.building_type}"
    return hashlib.sha256(key_info.encode('utf-8')).hexdigest()
```

#### 爬虫数据标准化 (`crawler_manager_service.py`)
```python
def _save_houses_to_db(self, houses: List[Dict], source: str):
    """保存房源数据到数据库"""
    # 数据过滤和标准化
    valid_fields = [
        'title', 'price', 'area', 'rooms', 'district', 'address',
        'latitude', 'longitude', 'subway_distance', 'building_type',
        'decoration', 'heating', 'source_id', 'url'
    ]
    
    filtered_house_data = {k: v for k, v in house_data.items() if k in valid_fields}
    
    # 确保source字段正确设置
    filtered_house_data['source'] = source
    
    # 生成房源哈希
    filtered_house_data['house_hash'] = self._generate_house_hash(filtered_house_data)
    
    # 检查是否已存在
    existing = db.session.query(House).filter_by(
        house_hash=filtered_house_data['house_hash']
    ).first()
    
    if existing:
        # 更新现有数据
        for key, value in filtered_house_data.items():
            if hasattr(existing, key) and key != 'id':
                setattr(existing, key, value)
        existing.updated_at = datetime.now()
    else:
        # 创建新记录
        house = House(**filtered_house_data)
        house.calculate_data_quality_score()
        db.session.add(house)
```

## 数据清洗流程

### 1. 爬虫数据清洗流程
```
爬虫启动 → 网页抓取 → 数据解析 → 数据清洗 → 数据库存储 → 去重处理
```

#### 详细步骤
1. **数据抓取**：从各平台获取原始房源数据
2. **数据解析**：提取房源关键信息
3. **数据验证**：检查数据完整性和有效性
4. **数据标准化**：统一数据格式和字段
5. **数据存储**：保存到数据库
6. **去重处理**：识别和清理重复数据

### 2. 实时数据清洗
- **数据验证**：每次保存前进行数据验证
- **质量评分**：自动计算数据质量评分
- **哈希生成**：生成唯一标识符
- **重复检查**：检查是否存在重复房源

### 3. 批量数据清洗
- **重复房源查找**：基于相似度算法查找重复房源
- **重复数据清理**：合并或删除重复数据
- **数据源统计**：统计各数据源的数据质量

## 数据清洗规则

### 1. 去重规则
- **相似度阈值**：默认0.8，可调整
- **关键字段权重**：
  - 地址相似度：40%
  - 房间数相似度：30%
  - 面积相似度：20%
  - 建筑类型相似度：10%

### 2. 数据验证规则
- **必需字段**：标题、价格、面积、区域
- **数值范围**：价格>0，面积>0，房间数>0
- **地理坐标**：纬度(-90到90)，经度(-180到180)
- **距离数据**：非负数

### 3. 质量评分规则
- **完整性评分**：基于字段完整性计算
- **评分范围**：0-1之间
- **评分权重**：各字段权重相等

## 数据清洗API接口

### 1. 重复房源管理
- `GET /api/crawler/duplicates` - 获取重复房源列表
- `GET /api/crawler/duplicates/comparison/<group_id>` - 获取重复房源对比
- `POST /api/crawler/duplicates/merge` - 合并重复房源

### 2. 数据源统计
- `GET /api/crawler/statistics` - 获取数据源统计信息

### 3. 数据清理
- `POST /api/crawler/clean` - 执行数据清理

## 前端数据清洗界面

### 1. 爬虫管理页面 (`CrawlerManagementPage.tsx`)
- **重复房源管理**：查看和管理重复房源
- **数据源统计**：显示各数据源的数据质量
- **手动清理**：手动执行数据清理操作

### 2. 数据管理页面 (`DataManagementPage.tsx`)
- **数据验证**：显示数据验证结果
- **质量评分**：显示数据质量评分
- **数据统计**：显示数据统计信息

## 数据清洗效果

### 1. 数据质量提升
- **完整性**：确保关键字段的完整性
- **准确性**：验证数据的有效性
- **一致性**：统一数据格式和标准

### 2. 重复数据清理
- **智能识别**：基于相似度算法识别重复房源
- **自动清理**：自动合并或删除重复数据
- **手动管理**：支持手动管理重复房源

### 3. 数据源管理
- **多源整合**：整合多个数据源的数据
- **质量评估**：评估各数据源的数据质量
- **统计分析**：提供详细的数据统计信息

## 总结

智能租房推荐系统的数据清洗功能涵盖了：

1. **数据验证**：确保数据的完整性和有效性
2. **数据去重**：智能识别和清理重复数据
3. **质量评估**：自动计算数据质量评分
4. **标准化处理**：统一数据格式和标准
5. **实时清洗**：在数据保存时进行实时清洗
6. **批量清洗**：支持批量数据清理操作

这些功能确保了房源数据的准确性、一致性和完整性，为智能推荐系统提供了高质量的数据基础。
