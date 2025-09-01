# 智能租房推荐系统 - RESTful API 实现详细说明

## 概述

智能租房推荐系统实现了完整的RESTful API架构，遵循REST设计原则，提供统一的HTTP接口，支持房源管理、智能推荐、数据统计、爬虫控制等核心功能。

## API 架构设计

### 1. RESTful 设计原则

#### 资源导向设计
- **以资源为中心**：API以房源、推荐、统计等资源为核心
- **统一接口**：使用标准HTTP方法（GET、POST、PUT、DELETE）
- **无状态**：每个请求包含完整的信息，不依赖会话状态
- **可缓存**：支持适当的缓存策略

#### API 结构规范
```
基础URL: /api/v1/
资源路径: /houses, /recommendations, /statistics, /algorithms
HTTP方法: GET, POST, PUT, DELETE
状态码: 使用标准HTTP状态码
```

### 2. 响应格式规范

#### 成功响应格式
```json
{
  "success": true,
  "data": {
    // 具体数据
  },
  "message": "操作成功",
  "timestamp": "2024-01-01T00:00:00Z"
}
```

#### 错误响应格式
```json
{
  "success": false,
  "error": "错误描述",
  "error_code": "ERROR_CODE",
  "timestamp": "2024-01-01T00:00:00Z"
}
```

## 核心 API 接口

### 1. 房源管理 API (`/api/houses`)

#### 获取房源列表
```http
GET /api/houses?page=1&per_page=20&city=beijing&district=朝阳区&min_price=1000&max_price=5000
```

**请求参数：**
- `page`: 页码（默认1）
- `per_page`: 每页数量（默认100，最大1000）
- `city`: 城市筛选
- `district`: 区域筛选（支持多个）
- `min_price`: 最低价格
- `max_price`: 最高价格
- `min_area`: 最小面积
- `max_area`: 最大面积
- `rooms`: 房间数

**响应示例：**
```json
{
  "success": true,
  "data": {
    "houses": [
      {
        "id": 1,
        "title": "精装修两室一厅",
        "price": 3500,
        "area": 85.5,
        "district": "朝阳区",
        "rooms": 2,
        "overall_score": 85.2
      }
    ],
    "total": 150,
    "page": 1,
    "per_page": 20,
    "pages": 8
  }
}
```

#### 创建新房源
```http
POST /api/houses
Content-Type: application/json

{
  "title": "新房源标题",
  "price": 4000,
  "area": 90.0,
  "district": "海淀区",
  "rooms": 2,
  "address": "详细地址",
  "source": "manual"
}
```

#### 更新房源信息
```http
PUT /api/houses/1
Content-Type: application/json

{
  "price": 3800,
  "area": 88.0
}
```

#### 删除房源
```http
DELETE /api/houses/1
```

#### 批量删除房源
```http
DELETE /api/houses/batch
Content-Type: application/json

{
  "house_ids": [1, 2, 3, 4, 5]
}
```

#### 删除所有房源
```http
DELETE /api/houses/all
```

### 2. 智能推荐 API (`/api/recommendations`)

#### 获取推荐房源
```http
POST /api/recommendations
Content-Type: application/json

{
  "preferences": {
    "price_weight": 0.3,
    "area_weight": 0.25,
    "location_weight": 0.2,
    "transportation_weight": 0.15,
    "facility_weight": 0.1
  },
  "algorithm": "TOPSIS",
  "n_recommendations": 10,
  "filters": {
    "city": "beijing",
    "min_price": 2000,
    "max_price": 6000,
    "min_area": 60,
    "max_area": 120
  }
}
```

**请求参数：**
- `preferences`: 用户偏好权重
- `algorithm`: 推荐算法（TOPSIS、AHP、ELECTRE、PARETO）
- `n_recommendations`: 推荐数量
- `filters`: 筛选条件

**响应示例：**
```json
{
  "success": true,
  "data": {
    "algorithm": "TOPSIS",
    "recommendations": [
      {
        "id": 1,
        "title": "推荐房源1",
        "price": 3500,
        "area": 85.5,
        "overall_score": 92.5,
        "rank": 1,
        "scores": {
          "price_score": 88.0,
          "area_score": 90.0,
          "location_score": 95.0
        }
      }
    ],
    "pareto_frontier": [
      // Pareto前沿解
    ],
    "total_houses": 150,
    "filtered_houses": 45
  }
}
```

### 3. 算法管理 API (`/api/algorithms`)

#### 获取支持的算法列表
```http
GET /api/algorithms
```

**响应示例：**
```json
{
  "success": true,
  "data": [
    {
      "id": "TOPSIS",
      "name": "TOPSIS",
      "description": "逼近理想解排序法",
      "full_name": "Technique for Order Preference by Similarity to an Ideal Solution",
      "features": ["数学基础严谨", "结果稳定", "考虑所有备选方案"],
      "best_for": "综合评价多个量化指标"
    },
    {
      "id": "AHP",
      "name": "AHP",
      "description": "层次分析法",
      "full_name": "Analytic Hierarchy Process",
      "features": ["层次结构清晰", "处理定性指标", "一致性检验"],
      "best_for": "处理定性和定量混合指标"
    }
  ]
}
```

#### 算法对比
```http
POST /api/algorithms/compare
Content-Type: application/json

{
  "preferences": {
    "price_weight": 0.3,
    "area_weight": 0.25,
    "location_weight": 0.2,
    "transportation_weight": 0.15,
    "facility_weight": 0.1
  },
  "algorithms": ["TOPSIS", "AHP", "ELECTRE", "PARETO"],
  "n_recommendations": 5,
  "filters": {
    "city": "beijing"
  }
}
```

### 4. 统计分析 API (`/api/statistics`)

#### 获取系统统计信息
```http
GET /api/statistics?city=beijing&district=朝阳区&time_range=30d
```

**请求参数：**
- `city`: 城市筛选
- `district`: 区域筛选
- `time_range`: 时间范围（7d、30d、90d、365d）

**响应示例：**
```json
{
  "success": true,
  "data": {
    "total_houses": 1500,
    "average_price": 4200.5,
    "price_distribution": {
      "0-2000": 150,
      "2000-4000": 600,
      "4000-6000": 500,
      "6000+": 250
    },
    "area_distribution": {
      "0-50": 200,
      "50-80": 600,
      "80-120": 500,
      "120+": 200
    },
    "district_statistics": [
      {
        "district": "朝阳区",
        "count": 400,
        "avg_price": 4500
      }
    ],
    "trends": {
      "price_trend": [4200, 4250, 4300],
      "volume_trend": [100, 120, 110]
    }
  }
}
```

### 5. 爬虫管理 API (`/api/crawler`)

#### 获取爬虫状态
```http
GET /api/crawler/status
```

**响应示例：**
```json
{
  "success": true,
  "data": {
    "is_running": false,
    "crawlers": {
      "beike": {
        "enabled": true,
        "last_run": "2024-01-01T10:00:00Z",
        "next_run": "2024-01-01T16:00:00Z"
      },
      "lianjia": {
        "enabled": true,
        "last_run": "2024-01-01T08:00:00Z",
        "next_run": "2024-01-01T16:00:00Z"
      }
    },
    "total_houses": 1500,
    "source_statistics": {
      "beike": {
        "count": 800,
        "average_price": 4200
      },
      "lianjia": {
        "count": 700,
        "average_price": 4100
      }
    }
  }
}
```

#### 启动爬虫
```http
POST /api/crawler/start
Content-Type: application/json

{
  "crawler": "beike",
  "city": "beijing",
  "max_pages": 5
}
```

#### 获取重复房源
```http
GET /api/crawler/duplicates?limit=10
```

#### 合并重复房源
```http
POST /api/crawler/duplicates/merge
Content-Type: application/json

{
  "group_id": "group_123",
  "keep_source": "beike"
}
```

### 6. 收藏功能 API (`/api/favorites`)

#### 获取用户收藏列表
```http
GET /api/favorites?user_id=user123
```

#### 添加收藏
```http
POST /api/favorites
Content-Type: application/json

{
  "user_id": "user123",
  "house_id": 1,
  "note": "很喜欢的房源",
  "rating": 5
}
```

#### 更新收藏
```http
PUT /api/favorites/1
Content-Type: application/json

{
  "user_id": "user123",
  "note": "更新备注",
  "rating": 4
}
```

#### 取消收藏
```http
DELETE /api/favorites/1?user_id=user123
```

### 7. 健康检查 API (`/api/health`)

#### 系统健康检查
```http
GET /api/health
```

**响应示例：**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T12:00:00Z",
  "database": "connected",
  "house_count": 1500,
  "services": {
    "database": "running",
    "api": "running",
    "algorithms": "available"
  }
}
```

## API 实现细节

### 1. 路由注册 (`backend/app/__init__.py`)

```python
def create_app(config_class=Config):
    """创建Flask应用实例"""
    app = Flask(__name__, template_folder='../templates')
    app.config.from_object(config_class)
    
    # 初始化扩展
    db.init_app(app)
    CORS(app, origins='*', allow_headers=['Content-Type'], 
         methods=['GET', 'POST', 'PUT', 'DELETE'])
    
    # 注册蓝图
    from app.api import bp as api_bp
    app.register_blueprint(api_bp, url_prefix='/api')
    
    return app
```

### 2. 蓝图初始化 (`backend/app/api/__init__.py`)

```python
from flask import Blueprint

bp = Blueprint('api', __name__)

# 导入路由模块
from app.api import routes, crawler_routes, favorite_routes
```

### 3. 错误处理机制

#### 统一错误处理
```python
@bp.errorhandler(404)
def not_found(error):
    return jsonify({
        'success': False,
        'error': '资源不存在',
        'error_code': 'RESOURCE_NOT_FOUND'
    }), 404

@bp.errorhandler(500)
def internal_error(error):
    return jsonify({
        'success': False,
        'error': '服务器内部错误',
        'error_code': 'INTERNAL_ERROR'
    }), 500
```

#### 参数验证
```python
def validate_required_fields(data, required_fields):
    """验证必需字段"""
    missing_fields = []
    for field in required_fields:
        if field not in data or data[field] is None:
            missing_fields.append(field)
    
    if missing_fields:
        raise ValueError(f"缺少必需字段: {', '.join(missing_fields)}")
```

### 4. 分页处理

#### 分页参数处理
```python
def get_pagination_params():
    """获取分页参数"""
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 100, type=int)
    
    # 限制最大每页数量
    if per_page > 1000:
        per_page = 1000
    
    return page, per_page
```

#### 分页响应格式
```python
def format_paginated_response(data, total, page, per_page):
    """格式化分页响应"""
    return {
        'data': data,
        'total': total,
        'page': page,
        'per_page': per_page,
        'pages': (total + per_page - 1) // per_page
    }
```

### 5. 数据序列化

#### 模型转字典
```python
def model_to_dict(model):
    """模型对象转字典"""
    if hasattr(model, 'to_dict'):
        return model.to_dict()
    
    result = {}
    for column in model.__table__.columns:
        value = getattr(model, column.name)
        if isinstance(value, datetime):
            result[column.name] = value.isoformat()
        else:
            result[column.name] = value
    
    return result
```

#### 列表序列化
```python
def serialize_list(items):
    """序列化列表"""
    return [model_to_dict(item) for item in items]
```

## API 安全机制

### 1. CORS 配置

```python
CORS(app, origins='*', allow_headers=['Content-Type'], 
     methods=['GET', 'POST', 'PUT', 'DELETE'])
```

### 2. 输入验证

#### 数据类型验证
```python
def validate_data_types(data, schema):
    """验证数据类型"""
    for field, expected_type in schema.items():
        if field in data:
            if not isinstance(data[field], expected_type):
                raise ValueError(f"字段 {field} 类型错误")
```

#### 范围验证
```python
def validate_ranges(data, ranges):
    """验证数值范围"""
    for field, (min_val, max_val) in ranges.items():
        if field in data:
            value = data[field]
            if value < min_val or value > max_val:
                raise ValueError(f"字段 {field} 超出范围 [{min_val}, {max_val}]")
```

### 3. 错误处理

#### 异常捕获
```python
try:
    # API 逻辑
    result = service.process_request(data)
    return jsonify({
        'success': True,
        'data': result
    })
except ValueError as e:
    # 参数错误
    return jsonify({
        'success': False,
        'error': str(e)
    }), 400
except Exception as e:
    # 服务器错误
    logger.error(f"API错误: {e}")
    return jsonify({
        'success': False,
        'error': '服务器内部错误'
    }), 500
```

## API 文档和测试

### 1. API 文档页面 (`backend/templates/api_docs.html`)

```html
<!DOCTYPE html>
<html>
<head>
    <title>智能租房推荐系统 - API文档</title>
</head>
<body>
    <div class="api-grid">
        <div class="api-card">
            <h3>🏠 房源管理</h3>
            <span class="method">GET</span>
            <div class="endpoint">/api/houses</div>
            <div class="description">获取房源列表，支持分页、筛选和搜索</div>
            <button class="test-button" onclick="testAPI('/api/houses')">测试API</button>
        </div>
    </div>
</body>
</html>
```

### 2. API 测试功能

#### JavaScript 测试函数
```javascript
async function testAPI(endpoint, method = 'GET', data = null) {
    const options = {
        method: method,
        headers: {
            'Content-Type': 'application/json'
        }
    };
    
    if (data) {
        options.body = JSON.stringify(data);
    }
    
    try {
        const response = await fetch(endpoint, options);
        const result = await response.json();
        
        // 显示结果
        document.getElementById(`response-${endpoint.split('/').pop()}`).innerHTML = 
            `<pre>${JSON.stringify(result, null, 2)}</pre>`;
    } catch (error) {
        console.error('API测试失败:', error);
    }
}
```

## 性能优化

### 1. 分页优化

#### 数据库分页
```python
def get_houses_with_pagination(page, per_page, filters):
    """分页获取房源"""
    query = House.query
    
    # 应用筛选条件
    if filters.get('city'):
        query = query.filter(House.city == filters['city'])
    
    # 分页查询
    pagination = query.paginate(
        page=page, 
        per_page=per_page, 
        error_out=False
    )
    
    return pagination.items, pagination.total
```

### 2. 缓存机制

#### 响应缓存
```python
from functools import wraps
import time

def cache_response(ttl=300):
    """响应缓存装饰器"""
    def decorator(f):
        @wraps(f)
        def wrapper(*args, **kwargs):
            cache_key = f"{f.__name__}:{hash(str(args) + str(kwargs))}"
            
            # 检查缓存
            cached_result = cache.get(cache_key)
            if cached_result and time.time() - cached_result['timestamp'] < ttl:
                return cached_result['data']
            
            # 执行函数
            result = f(*args, **kwargs)
            
            # 缓存结果
            cache.set(cache_key, {
                'data': result,
                'timestamp': time.time()
            })
            
            return result
        return wrapper
    return decorator
```

### 3. 异步处理

#### 异步爬虫任务
```python
@bp.route('/crawler/start', methods=['POST'])
def start_crawler():
    """启动爬虫（异步）"""
    try:
        data = request.get_json()
        crawler_name = data.get('crawler')
        
        # 异步启动爬虫
        thread = threading.Thread(
            target=crawler_manager.run_manual_crawl,
            args=(crawler_name, data.get('city'), data.get('max_pages'))
        )
        thread.start()
        
        return jsonify({
            'success': True,
            'message': f'已启动{crawler_name}爬虫任务',
            'task_id': str(uuid.uuid4())
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500
```

## 总结

智能租房推荐系统的RESTful API实现了：

### 1. **设计原则**
- **资源导向**：以房源、推荐、统计等资源为核心
- **统一接口**：使用标准HTTP方法和状态码
- **无状态**：每个请求包含完整信息
- **可缓存**：支持适当的缓存策略

### 2. **核心功能**
- **房源管理**：CRUD操作、批量操作、筛选搜索
- **智能推荐**：多算法推荐、算法对比、个性化偏好
- **统计分析**：数据统计、趋势分析、分布统计
- **爬虫管理**：爬虫控制、状态监控、重复处理
- **收藏功能**：用户收藏、评分、备注

### 3. **技术特性**
- **错误处理**：统一的错误响应格式
- **参数验证**：数据类型和范围验证
- **分页支持**：高效的分页查询
- **性能优化**：缓存机制、异步处理
- **文档测试**：完整的API文档和测试功能

### 4. **安全机制**
- **CORS配置**：跨域请求支持
- **输入验证**：防止恶意输入
- **异常处理**：优雅的错误处理
- **日志记录**：完整的操作日志

这些API接口为前端应用提供了完整的数据访问能力，支持智能租房推荐系统的所有核心功能，确保了系统的可扩展性和可维护性。
