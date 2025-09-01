# 智能租房推荐系统 - 特征工程实现详细说明

## 概述

智能租房推荐系统实现了完整的特征工程流程，包括特征提取、特征处理、特征选择和评分计算等环节，为多准则决策算法提供高质量的特征数据。

## 特征工程架构

### 1. 特征工程流程

```
原始数据 → 特征提取 → 特征处理 → 特征选择 → 评分计算 → 算法应用
    ↓           ↓           ↓           ↓           ↓           ↓
  爬虫数据   数值/分类/   标准化/编码   相关性分析   综合评分   推荐结果
           文本/地理特征   缺失值处理   重要性排序   权重应用
```

### 2. 特征分类体系

#### 数值特征
- **价格特征**：月租金、价格区间、性价比
- **面积特征**：建筑面积、使用面积、公摊比例
- **距离特征**：地铁距离、公交距离、商圈距离
- **楼层特征**：楼层高度、总楼层、楼层比例

#### 分类特征
- **房屋类型**：住宅、公寓、别墅、平房
- **装修情况**：精装、简装、毛坯、其他
- **建筑类型**：板楼、塔楼、板塔结合
- **供暖方式**：集中供暖、自采暖、空调

#### 文本特征
- **房源标题**：关键词提取、情感分析
- **房源描述**：TF-IDF特征、词向量
- **标签信息**：设施标签、特色标签

#### 地理特征
- **位置坐标**：经纬度、地理编码
- **区域信息**：行政区、商圈、社区
- **周边设施**：学校、医院、商场、公园

## 核心特征工程实现

### 1. 特征提取器 (`backend/models/house.py`)

#### 房源哈希特征
```python
def generate_house_hash(self):
    """生成房源唯一标识哈希"""
    # 基于关键信息生成哈希，用于去重
    key_info = f"{self.district}_{self.address}_{self.rooms}_{self.area}_{self.building_type}"
    return hashlib.sha256(key_info.encode('utf-8')).hexdigest()
```

#### 数据质量评分特征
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

### 2. 相似度特征计算 (`backend/services/house_deduplication_service.py`)

#### 房源相似度特征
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

#### 文本相似度特征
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

### 3. 评分特征计算 (`backend/algorithms/`)

#### TOPSIS 算法特征处理
```python
class TOPSIS:
    def create_decision_matrix(self, houses_data: List[Dict]) -> Tuple[np.ndarray, List[str]]:
        """创建决策矩阵"""
        n_houses = len(houses_data)
        n_criteria = len(self.criteria_mapping)
        
        # 初始化决策矩阵
        decision_matrix = np.zeros((n_houses, n_criteria))
        house_ids = []
        
        for i, house in enumerate(houses_data):
            house_ids.append(house.get('id', i))
            
            # 提取各准则的特征值
            for j, (criterion, field) in enumerate(self.criteria_mapping.items()):
                value = house.get(field, 0)
                decision_matrix[i, j] = value
        
        return decision_matrix, house_ids
    
    def normalize_matrix(self, decision_matrix: np.ndarray) -> np.ndarray:
        """标准化决策矩阵（向量归一化）"""
        # 计算每个准则的平方和
        squared_sums = np.sum(decision_matrix ** 2, axis=0)
        
        # 避免除零错误
        squared_sums = np.where(squared_sums == 0, 1, squared_sums)
        
        # 向量归一化
        normalized_matrix = decision_matrix / np.sqrt(squared_sums)
        
        # 处理无穷大和NaN值
        normalized_matrix = np.where(
            np.isinf(normalized_matrix) | np.isnan(normalized_matrix), 
            0.0, 
            normalized_matrix
        )
        
        return normalized_matrix
```

#### ELECTRE 算法特征处理
```python
class ELECTRE:
    def normalize_matrix(self, decision_matrix: np.ndarray) -> np.ndarray:
        """标准化决策矩阵"""
        # 使用向量归一化
        squared_sums = np.sum(decision_matrix ** 2, axis=0)
        squared_sums = np.where(squared_sums == 0, 1, squared_sums)
        normalized_matrix = decision_matrix / np.sqrt(squared_sums)
        
        return normalized_matrix
    
    def calculate_weighted_matrix(self, normalized_matrix: np.ndarray) -> np.ndarray:
        """计算加权标准化矩阵"""
        weights = np.array(list(self.criteria_weights.values()))
        weighted_matrix = normalized_matrix * weights
        
        return weighted_matrix
```

### 4. 用户偏好特征 (`backend/models/user_preference.py`)

#### 用户偏好特征模型
```python
class UserPreference(db.Model):
    """用户偏好数据模型"""
    
    # 权重设置(0-1之间，总和为1)
    price_weight = db.Column(db.Float, default=0.25)  # 价格权重
    area_weight = db.Column(db.Float, default=0.25)   # 面积权重
    location_weight = db.Column(db.Float, default=0.2)  # 位置权重
    transportation_weight = db.Column(db.Float, default=0.2)  # 交通权重
    facility_weight = db.Column(db.Float, default=0.1)  # 设施权重
    
    # 筛选条件特征
    min_price = db.Column(db.Float)  # 最低价格
    max_price = db.Column(db.Float)  # 最高价格
    min_area = db.Column(db.Float)   # 最小面积
    max_area = db.Column(db.Float)   # 最大面积
    min_rooms = db.Column(db.Integer)  # 最少房间数
    max_rooms = db.Column(db.Integer)  # 最多房间数
    
    # 区域偏好特征
    preferred_districts = db.Column(db.Text)  # 偏好区域(JSON格式)
    excluded_districts = db.Column(db.Text)   # 排除区域(JSON格式)
    
    # 交通偏好特征
    max_subway_distance = db.Column(db.Float)  # 最大地铁距离
    require_parking = db.Column(db.Boolean, default=False)  # 是否需要停车位
    
    # 设施偏好特征
    min_schools = db.Column(db.Integer, default=0)  # 最少学校数量
    min_hospitals = db.Column(db.Integer, default=0)  # 最少医院数量
    min_shopping_centers = db.Column(db.Integer, default=0)  # 最少购物中心数量
    min_parks = db.Column(db.Integer, default=0)  # 最少公园数量
```

### 5. 评估结果特征 (`backend/models/evaluation_result.py`)

#### 评分特征存储
```python
class EvaluationResult(db.Model):
    """评估结果数据模型"""
    
    # 各项评分特征
    price_score = db.Column(db.Float)  # 价格评分
    area_score = db.Column(db.Float)   # 面积评分
    floor_score = db.Column(db.Float)  # 楼层评分
    transportation_score = db.Column(db.Float)  # 交通评分
    house_type_score = db.Column(db.Float)  # 房屋种类评分
    
    # 综合评分特征
    overall_score = db.Column(db.Float, nullable=False)  # 综合评分
    rank = db.Column(db.Integer)  # 排名
    
    # Pareto前沿特征
    is_pareto_optimal = db.Column(db.Boolean, default=False)  # 是否为Pareto最优解
    pareto_rank = db.Column(db.Integer)  # Pareto排名
    
    # 算法特定特征
    algorithm_specific_data = db.Column(db.Text)  # 算法特定数据(JSON格式)
```

## 特征处理技术

### 1. 数据标准化

#### Min-Max 标准化
```python
def min_max_normalize(self, data: np.ndarray) -> np.ndarray:
    """Min-Max标准化"""
    min_vals = np.min(data, axis=0)
    max_vals = np.max(data, axis=0)
    
    # 避免除零错误
    range_vals = max_vals - min_vals
    range_vals = np.where(range_vals == 0, 1, range_vals)
    
    normalized_data = (data - min_vals) / range_vals
    return normalized_data
```

#### Z-Score 标准化
```python
def z_score_normalize(self, data: np.ndarray) -> np.ndarray:
    """Z-Score标准化"""
    mean_vals = np.mean(data, axis=0)
    std_vals = np.std(data, axis=0)
    
    # 避免除零错误
    std_vals = np.where(std_vals == 0, 1, std_vals)
    
    normalized_data = (data - mean_vals) / std_vals
    return normalized_data
```

### 2. 特征编码

#### One-Hot 编码
```python
def one_hot_encode(self, categorical_data: List[str]) -> np.ndarray:
    """One-Hot编码"""
    unique_values = list(set(categorical_data))
    encoding_dict = {value: i for i, value in enumerate(unique_values)}
    
    n_samples = len(categorical_data)
    n_categories = len(unique_values)
    
    encoded_data = np.zeros((n_samples, n_categories))
    
    for i, value in enumerate(categorical_data):
        if value in encoding_dict:
            encoded_data[i, encoding_dict[value]] = 1
    
    return encoded_data
```

#### 标签编码
```python
def label_encode(self, categorical_data: List[str]) -> np.ndarray:
    """标签编码"""
    unique_values = list(set(categorical_data))
    encoding_dict = {value: i for i, value in enumerate(unique_values)}
    
    encoded_data = np.array([encoding_dict.get(value, -1) for value in categorical_data])
    return encoded_data
```

### 3. 缺失值处理

#### 数值型缺失值处理
```python
def handle_numeric_missing(self, data: np.ndarray, strategy: str = 'mean') -> np.ndarray:
    """处理数值型缺失值"""
    if strategy == 'mean':
        # 使用均值填充
        mean_vals = np.nanmean(data, axis=0)
        for i in range(data.shape[1]):
            data[np.isnan(data[:, i]), i] = mean_vals[i]
    elif strategy == 'median':
        # 使用中位数填充
        median_vals = np.nanmedian(data, axis=0)
        for i in range(data.shape[1]):
            data[np.isnan(data[:, i]), i] = median_vals[i]
    elif strategy == 'zero':
        # 使用零填充
        data = np.nan_to_num(data, nan=0.0)
    
    return data
```

#### 分类型缺失值处理
```python
def handle_categorical_missing(self, categorical_data: List[str], 
                             strategy: str = 'mode') -> List[str]:
    """处理分类型缺失值"""
    if strategy == 'mode':
        # 使用众数填充
        from collections import Counter
        non_null_data = [x for x in categorical_data if x is not None and x != '']
        if non_null_data:
            mode_value = Counter(non_null_data).most_common(1)[0][0]
            return [x if x is not None and x != '' else mode_value for x in categorical_data]
    elif strategy == 'unknown':
        # 使用'unknown'填充
        return [x if x is not None and x != '' else 'unknown' for x in categorical_data]
    
    return categorical_data
```

## 特征选择方法

### 1. 相关性分析

#### 皮尔逊相关系数
```python
def calculate_correlation_matrix(self, features: np.ndarray) -> np.ndarray:
    """计算特征相关性矩阵"""
    correlation_matrix = np.corrcoef(features.T)
    return correlation_matrix
```

#### 特征重要性排序
```python
def rank_features_by_importance(self, features: np.ndarray, 
                               target: np.ndarray) -> List[Tuple[int, float]]:
    """基于目标变量计算特征重要性"""
    from sklearn.ensemble import RandomForestRegressor
    
    # 使用随机森林计算特征重要性
    rf = RandomForestRegressor(n_estimators=100, random_state=42)
    rf.fit(features, target)
    
    # 获取特征重要性
    importances = rf.feature_importances_
    
    # 排序
    feature_importance = [(i, importance) for i, importance in enumerate(importances)]
    feature_importance.sort(key=lambda x: x[1], reverse=True)
    
    return feature_importance
```

### 2. 特征筛选

#### 方差阈值筛选
```python
def variance_threshold_selection(self, features: np.ndarray, 
                                threshold: float = 0.01) -> np.ndarray:
    """基于方差阈值的特征筛选"""
    variances = np.var(features, axis=0)
    selected_indices = np.where(variances > threshold)[0]
    
    return features[:, selected_indices], selected_indices
```

#### 递归特征消除
```python
def recursive_feature_elimination(self, features: np.ndarray, 
                                 target: np.ndarray, 
                                 n_features: int) -> np.ndarray:
    """递归特征消除"""
    from sklearn.feature_selection import RFE
    from sklearn.linear_model import LinearRegression
    
    # 使用线性回归作为基础模型
    estimator = LinearRegression()
    rfe = RFE(estimator=estimator, n_features_to_select=n_features)
    
    # 拟合和转换
    rfe.fit(features, target)
    selected_features = features[:, rfe.support_]
    
    return selected_features, rfe.support_
```

## 特征工程优化

### 1. 特征缓存机制

#### 特征缓存管理器
```python
class FeatureCache:
    """特征缓存管理器"""
    
    def __init__(self):
        self.cache = {}
        self.cache_timestamps = {}
        self.cache_ttl = 3600  # 1小时过期
    
    def get_cached_features(self, key: str) -> Optional[np.ndarray]:
        """获取缓存的特征"""
        if key in self.cache:
            timestamp = self.cache_timestamps.get(key, 0)
            if time.time() - timestamp < self.cache_ttl:
                return self.cache[key]
            else:
                # 过期，删除缓存
                del self.cache[key]
                del self.cache_timestamps[key]
        return None
    
    def cache_features(self, key: str, features: np.ndarray):
        """缓存特征"""
        self.cache[key] = features
        self.cache_timestamps[key] = time.time()
    
    def clear_cache(self):
        """清空缓存"""
        self.cache.clear()
        self.cache_timestamps.clear()
```

### 2. 特征监控

#### 特征质量监控
```python
class FeatureQualityMonitor:
    """特征质量监控器"""
    
    def __init__(self):
        self.quality_metrics = {}
    
    def calculate_feature_quality(self, features: np.ndarray) -> Dict:
        """计算特征质量指标"""
        quality_metrics = {}
        
        # 缺失值比例
        missing_ratio = np.isnan(features).sum(axis=0) / features.shape[0]
        quality_metrics['missing_ratio'] = missing_ratio.tolist()
        
        # 方差
        variance = np.var(features, axis=0)
        quality_metrics['variance'] = variance.tolist()
        
        # 偏度
        from scipy.stats import skew
        skewness = skew(features, axis=0, nan_policy='omit')
        quality_metrics['skewness'] = skewness.tolist()
        
        # 峰度
        from scipy.stats import kurtosis
        kurt = kurtosis(features, axis=0, nan_policy='omit')
        quality_metrics['kurtosis'] = kurt.tolist()
        
        return quality_metrics
    
    def detect_anomalies(self, features: np.ndarray, threshold: float = 3.0) -> np.ndarray:
        """检测异常值"""
        # 使用Z-Score方法检测异常值
        z_scores = np.abs((features - np.mean(features, axis=0)) / np.std(features, axis=0))
        anomalies = z_scores > threshold
        
        return anomalies
```

## 特征工程效果

### 1. 特征质量提升
- **数据完整性**：通过数据质量评分提高特征完整性
- **特征一致性**：通过标准化处理确保特征一致性
- **特征相关性**：通过相关性分析优化特征选择

### 2. 算法性能提升
- **TOPSIS算法**：特征标准化提高计算精度
- **ELECTRE算法**：特征权重优化提高决策质量
- **Pareto分析**：特征多样性保证解的代表性

### 3. 系统性能优化
- **计算效率**：特征缓存减少重复计算
- **内存使用**：特征选择减少内存占用
- **响应速度**：特征预处理提高响应速度

## 总结

智能租房推荐系统的特征工程实现了：

### 1. **特征提取**
- **数值特征**：价格、面积、距离等量化特征
- **分类特征**：房屋类型、装修情况等定性特征
- **文本特征**：房源描述、标题等文本特征
- **地理特征**：位置坐标、区域信息等空间特征

### 2. **特征处理**
- **数据标准化**：Min-Max标准化、Z-Score标准化
- **特征编码**：One-Hot编码、标签编码
- **缺失值处理**：均值填充、中位数填充、众数填充

### 3. **特征选择**
- **相关性分析**：皮尔逊相关系数、特征重要性
- **特征筛选**：方差阈值、递归特征消除
- **特征监控**：质量指标、异常值检测

### 4. **特征优化**
- **缓存机制**：特征缓存、过期管理
- **质量监控**：质量指标、异常检测
- **性能优化**：计算效率、内存使用

这些特征工程技术确保了系统能够从原始房源数据中提取高质量的特征，为多准则决策算法提供可靠的数据基础，从而实现准确、个性化的租房推荐。
