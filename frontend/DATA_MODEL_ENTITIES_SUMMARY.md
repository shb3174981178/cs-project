# 数据模型实体详细说明

## 概述

智能租房推荐系统的数据模型包含三个核心实体：**房源实体（House）**、**用户偏好实体（UserPreference）**和**评估结果实体（EvaluationResult）**。这三个实体相互关联，构成了完整的推荐系统数据架构。

## 1. 房源实体（House）

### 实体概述
房源实体是系统的核心数据对象，存储了从多个数据源（贝壳、链家、安居客等）爬取的房源信息，支持多准则决策算法的评估和推荐。

### 数据结构

#### 基础信息
```python
id = db.Column(db.Integer, primary_key=True)           # 房源ID
title = db.Column(db.String(200), nullable=False)      # 房源标题
price = db.Column(db.Float, nullable=False)            # 月租金
area = db.Column(db.Float, nullable=False)             # 面积(平方米)
rooms = db.Column(db.Integer, nullable=False)          # 房间数
floor = db.Column(db.String(50))                       # 楼层
building_type = db.Column(db.String(50))               # 建筑类型
orientation = db.Column(db.String(50))                 # 朝向
```

#### 位置信息
```python
city = db.Column(db.String(50), nullable=False, default='北京')  # 城市
district = db.Column(db.String(50), nullable=False)             # 区域
address = db.Column(db.String(200))                             # 详细地址
latitude = db.Column(db.Float)                                  # 纬度
longitude = db.Column(db.Float)                                 # 经度
```

#### 交通信息
```python
subway_distance = db.Column(db.Float)    # 地铁距离(米)
bus_stops = db.Column(db.Integer)        # 公交站数量
parking = db.Column(db.Boolean, default=False)  # 停车位
```

#### 周边设施
```python
schools = db.Column(db.Integer, default=0)           # 学校数量
hospitals = db.Column(db.Integer, default=0)         # 医院数量
shopping_centers = db.Column(db.Integer, default=0)  # 购物中心数量
parks = db.Column(db.Integer, default=0)             # 公园数量
```

#### 房源特征
```python
decoration = db.Column(db.String(50))                # 装修情况
heating = db.Column(db.String(50))                   # 供暖方式
air_conditioning = db.Column(db.Boolean, default=False)  # 空调
balcony = db.Column(db.Boolean, default=False)       # 阳台
elevator = db.Column(db.Boolean, default=False)      # 电梯
```

#### 数据来源信息
```python
source = db.Column(db.String(50), nullable=False)    # 数据来源(贝壳、链家、安居客等)
source_id = db.Column(db.String(100))                # 源平台ID
url = db.Column(db.String(500))                      # 房源链接
```

#### 去重和对比
```python
house_hash = db.Column(db.String(64), unique=True)   # 房源唯一标识哈希
is_duplicate = db.Column(db.Boolean, default=False)  # 是否为重复房源
duplicate_group_id = db.Column(db.String(64))        # 重复房源组ID
price_rank_in_group = db.Column(db.Integer)          # 在重复组中的价格排名
```

#### 数据质量
```python
data_quality_score = db.Column(db.Float, default=0.0)  # 数据质量评分
last_verified = db.Column(db.DateTime)                 # 最后验证时间
```

#### 评分字段（用于MCDM算法）
```python
price_score = db.Column(db.Float)           # 价格评分
area_score = db.Column(db.Float)            # 面积评分
floor_score = db.Column(db.Float)           # 楼层评分
transportation_score = db.Column(db.Float)  # 交通评分
house_type_score = db.Column(db.Float)      # 房屋种类评分
overall_score = db.Column(db.Float)         # 综合评分
```

### 核心方法

#### 1. 数据质量评估
```python
def calculate_data_quality_score(self):
    """计算数据质量评分"""
    # 评估基础信息、位置信息、交通信息、设施信息、房源特征的完整性
    # 返回0-1之间的质量评分
```

#### 2. 评分计算
```python
def calculate_scores(self, criteria_weights):
    """计算各项评分"""
    # 价格评分：价格越低分数越高
    # 面积评分：面积越大分数越高
    # 楼层评分：中间楼层得分最高
    # 交通评分：地铁距离越近分数越高
    # 房屋种类评分：基于建筑类型
    # 综合评分：加权平均 + 数据质量加成
```

#### 3. 房源去重
```python
def generate_house_hash(self):
    """生成房源唯一标识哈希"""
    # 基于关键信息生成哈希，用于去重
```

## 2. 用户偏好实体（UserPreference）

### 实体概述
用户偏好实体存储用户的个性化偏好设置，包括权重配置、筛选条件、区域偏好、交通偏好、设施偏好等，为个性化推荐提供依据。

### 数据结构

#### 权重设置（0-1之间，总和为1）
```python
price_weight = db.Column(db.Float, default=0.25)           # 价格权重
area_weight = db.Column(db.Float, default=0.25)            # 面积权重
location_weight = db.Column(db.Float, default=0.2)         # 位置权重
transportation_weight = db.Column(db.Float, default=0.2)   # 交通权重
facility_weight = db.Column(db.Float, default=0.1)         # 设施权重
```

#### 筛选条件
```python
min_price = db.Column(db.Float)      # 最低价格
max_price = db.Column(db.Float)      # 最高价格
min_area = db.Column(db.Float)       # 最小面积
max_area = db.Column(db.Float)       # 最大面积
min_rooms = db.Column(db.Integer)    # 最少房间数
max_rooms = db.Column(db.Integer)    # 最多房间数
```

#### 区域偏好
```python
preferred_districts = db.Column(db.Text)  # 偏好区域(JSON格式)
excluded_districts = db.Column(db.Text)   # 排除区域(JSON格式)
```

#### 交通偏好
```python
max_subway_distance = db.Column(db.Float)           # 最大地铁距离
require_parking = db.Column(db.Boolean, default=False)  # 是否需要停车位
```

#### 设施偏好
```python
min_schools = db.Column(db.Integer, default=0)           # 最少学校数量
min_hospitals = db.Column(db.Integer, default=0)         # 最少医院数量
min_shopping_centers = db.Column(db.Integer, default=0)  # 最少购物中心数量
min_parks = db.Column(db.Integer, default=0)             # 最少公园数量
```

#### 房源特征偏好
```python
preferred_decoration = db.Column(db.String(50))           # 偏好装修
preferred_heating = db.Column(db.String(50))              # 偏好供暖
require_air_conditioning = db.Column(db.Boolean, default=False)  # 是否需要空调
require_balcony = db.Column(db.Boolean, default=False)    # 是否需要阳台
require_elevator = db.Column(db.Boolean, default=False)   # 是否需要电梯
```

#### 算法偏好
```python
preferred_algorithm = db.Column(db.String(50), default='TOPSIS')  # 偏好算法
pareto_threshold = db.Column(db.Float, default=0.8)               # Pareto前沿阈值
```

### 核心方法

#### 1. 权重验证
```python
def validate_weights(self):
    """验证权重是否有效"""
    # 检查权重总和是否为1
```

#### 2. 权重归一化
```python
def normalize_weights(self):
    """归一化权重"""
    # 确保权重总和为1
```

#### 3. 权重字典获取
```python
def get_weights_dict(self):
    """获取权重字典"""
    # 返回权重配置字典
```

## 3. 评估结果实体（EvaluationResult）

### 实体概述
评估结果实体存储多准则决策算法对房源的综合评估结果，包括各项评分、综合评分、排名、Pareto前沿信息等，为推荐系统提供决策依据。

### 数据结构

#### 基础信息
```python
id = db.Column(db.Integer, primary_key=True)
user_id = db.Column(db.String(100), nullable=False)                    # 用户标识
house_id = db.Column(db.Integer, db.ForeignKey('houses.id'), nullable=False)  # 房源ID
algorithm = db.Column(db.String(50), nullable=False)                   # 使用的算法
```

#### 各项评分
```python
price_score = db.Column(db.Float)           # 价格评分
area_score = db.Column(db.Float)            # 面积评分
floor_score = db.Column(db.Float)           # 楼层评分
transportation_score = db.Column(db.Float)  # 交通评分
house_type_score = db.Column(db.Float)      # 房屋种类评分
```

#### 综合评分
```python
overall_score = db.Column(db.Float, nullable=False)  # 综合评分
rank = db.Column(db.Integer)                         # 排名
```

#### Pareto前沿相关
```python
is_pareto_optimal = db.Column(db.Boolean, default=False)  # 是否为Pareto最优解
pareto_rank = db.Column(db.Integer)                       # Pareto排名
```

#### 算法特定结果
```python
algorithm_specific_data = db.Column(db.Text)  # 算法特定数据(JSON格式)
```

#### 关联关系
```python
house = db.relationship('House', backref='evaluation_results')  # 关联房源实体
```

### 核心方法

#### 1. 评分更新
```python
def update_scores(self, scores_dict):
    """更新评分"""
    # 更新各项评分和综合评分
```

#### 2. Pareto最优标记
```python
def mark_as_pareto_optimal(self, rank=None):
    """标记为Pareto最优解"""
    # 标记房源为Pareto最优解
```

#### 3. 算法数据管理
```python
def set_algorithm_data(self, data):
    """设置算法特定数据"""
    # 存储算法特定的评估数据

def get_algorithm_data(self):
    """获取算法特定数据"""
    # 获取算法特定的评估数据
```

## 实体关系图

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   House         │    │ UserPreference   │    │EvaluationResult │
│   (房源实体)     │    │ (用户偏好实体)    │    │ (评估结果实体)   │
├─────────────────┤    ├──────────────────┤    ├─────────────────┤
│ id              │    │ id               │    │ id              │
│ title           │    │ user_id          │    │ user_id         │
│ price           │    │ price_weight     │    │ house_id        │
│ area            │    │ area_weight      │    │ algorithm       │
│ rooms           │    │ location_weight  │    │ price_score     │
│ district        │    │ transportation_  │    │ area_score      │
│ address         │    │ weight           │    │ floor_score     │
│ subway_distance │    │ facility_weight  │    │ transportation_ │
│ schools         │    │ min_price        │    │ score           │
│ hospitals       │    │ max_price        │    │ house_type_score│
│ decoration      │    │ min_area         │    │ overall_score   │
│ building_type   │    │ max_area         │    │ rank            │
│ price_score     │    │ min_rooms        │    │ is_pareto_optimal│
│ area_score      │    │ max_rooms        │    │ pareto_rank     │
│ floor_score     │    │ preferred_       │    │ algorithm_      │
│ transportation_ │    │ districts        │    │ specific_data   │
│ score           │    │ excluded_        │    │ created_at      │
│ house_type_score│    │ districts        │    └─────────────────┘
│ overall_score   │    │ max_subway_      │              │
│ source          │    │ distance         │              │
│ created_at      │    │ require_parking  │              │
│ updated_at      │    │ min_schools      │              │
└─────────────────┘    │ min_hospitals    │              │
        │              │ preferred_       │              │
        │              │ decoration       │              │
        │              │ preferred_       │              │
        │              │ algorithm        │              │
        │              │ created_at       │              │
        │              │ updated_at       │              │
        │              └──────────────────┘              │
        │                                                 │
        │                                                 │
        └─────────────────────────────────────────────────┘
                        (外键关联)
```

## 数据流程

### 1. 数据采集阶段
```
爬虫系统 → 房源实体(House) → 数据清洗 → 数据质量评估
```

### 2. 用户偏好设置阶段
```
用户界面 → 用户偏好实体(UserPreference) → 权重验证 → 偏好存储
```

### 3. 推荐计算阶段
```
房源数据 + 用户偏好 → 多准则决策算法 → 评估结果实体(EvaluationResult)
```

### 4. 结果展示阶段
```
评估结果 → Pareto前沿提取 → 推荐排序 → 可视化展示
```

## 技术特点

### 1. 数据完整性
- 支持多数据源整合
- 数据质量评估机制
- 房源去重和对比功能

### 2. 个性化支持
- 灵活的权重配置
- 多维度的筛选条件
- 算法偏好设置

### 3. 算法扩展性
- 支持多种MCDM算法
- 算法特定数据存储
- Pareto前沿分析

### 4. 性能优化
- 索引优化
- 数据缓存
- 批量处理

## 应用场景

### 1. 房源管理
- 房源信息录入和更新
- 数据质量监控
- 重复房源检测

### 2. 用户偏好管理
- 个性化设置保存
- 偏好历史记录
- 偏好推荐学习

### 3. 推荐计算
- 多算法并行计算
- 实时推荐更新
- 推荐结果缓存

### 4. 结果分析
- 推荐效果评估
- 算法性能对比
- 用户满意度分析

## 总结

这三个核心实体构成了智能租房推荐系统的完整数据架构：

1. **房源实体**：存储房源的基础信息和特征，支持多数据源整合
2. **用户偏好实体**：记录用户的个性化偏好，为推荐提供依据
3. **评估结果实体**：存储算法评估结果，支持多算法对比和Pareto分析

通过这三个实体的协同工作，系统能够提供个性化、高质量的房源推荐服务。
