from app import db
from datetime import datetime
import json
import hashlib

class House(db.Model):
    """房源数据模型 - 支持多数据源"""
    __tablename__ = 'houses'
    __table_args__ = {'extend_existing': True}
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    price = db.Column(db.Float, nullable=False)  # 月租金
    area = db.Column(db.Float, nullable=False)   # 面积(平方米)
    rooms = db.Column(db.Integer, nullable=False)  # 房间数
    floor = db.Column(db.String(50))  # 楼层
    building_type = db.Column(db.String(50))  # 建筑类型
    orientation = db.Column(db.String(50))  # 朝向
    
    # 位置信息
    city = db.Column(db.String(50), nullable=False, default='北京')  # 城市
    district = db.Column(db.String(50), nullable=False)  # 区域
    address = db.Column(db.String(200))  # 详细地址
    latitude = db.Column(db.Float)  # 纬度
    longitude = db.Column(db.Float)  # 经度
    
    # 交通信息
    subway_distance = db.Column(db.Float)  # 地铁距离(米)
    bus_stops = db.Column(db.Integer)  # 公交站数量
    parking = db.Column(db.Boolean, default=False)  # 停车位
    
    # 周边设施
    schools = db.Column(db.Integer, default=0)  # 学校数量
    hospitals = db.Column(db.Integer, default=0)  # 医院数量
    shopping_centers = db.Column(db.Integer, default=0)  # 购物中心数量
    parks = db.Column(db.Integer, default=0)  # 公园数量
    
    # 房源特征
    decoration = db.Column(db.String(50))  # 装修情况
    heating = db.Column(db.String(50))  # 供暖方式
    air_conditioning = db.Column(db.Boolean, default=False)  # 空调
    balcony = db.Column(db.Boolean, default=False)  # 阳台
    elevator = db.Column(db.Boolean, default=False)  # 电梯
    
    # 数据来源增强
    source = db.Column(db.String(50), nullable=False)  # 数据来源(贝壳、链家、安居客等)
    source_id = db.Column(db.String(100))  # 源平台ID
    url = db.Column(db.String(500))  # 房源链接
    
    # 房源去重和对比
    house_hash = db.Column(db.String(64), unique=True)  # 房源唯一标识哈希
    is_duplicate = db.Column(db.Boolean, default=False)  # 是否为重复房源
    duplicate_group_id = db.Column(db.String(64))  # 重复房源组ID
    price_rank_in_group = db.Column(db.Integer)  # 在重复组中的价格排名
    
    # 数据质量
    data_quality_score = db.Column(db.Float, default=0.0)  # 数据质量评分
    last_verified = db.Column(db.DateTime)  # 最后验证时间
    
    # 时间信息
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # 评分字段(用于MCDM算法)
    price_score = db.Column(db.Float)  # 价格评分
    area_score = db.Column(db.Float)   # 面积评分
    floor_score = db.Column(db.Float)  # 楼层评分
    transportation_score = db.Column(db.Float)  # 交通评分
    house_type_score = db.Column(db.Float)  # 房屋种类评分
    overall_score = db.Column(db.Float)  # 综合评分
    
    def __repr__(self):
        return f'<House {self.title} from {self.source}>'
    
    def generate_house_hash(self):
        """生成房源唯一标识哈希"""
        # 基于关键信息生成哈希，用于去重
        key_info = f"{self.district}_{self.address}_{self.rooms}_{self.area}_{self.building_type}"
        return hashlib.sha256(key_info.encode('utf-8')).hexdigest()
    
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
    
    def to_dict(self):
        """转换为字典格式"""
        return {
            'id': self.id,
            'title': self.title,
            'price': self.price,
            'area': self.area,
            'rooms': self.rooms,
            'floor': self.floor,
            'building_type': self.building_type,
            'orientation': self.orientation,
            'city': self.city,
            'district': self.district,
            'address': self.address,
            'latitude': self.latitude,
            'longitude': self.longitude,
            'subway_distance': self.subway_distance,
            'bus_stops': self.bus_stops,
            'parking': self.parking,
            'schools': self.schools,
            'hospitals': self.hospitals,
            'shopping_centers': self.shopping_centers,
            'parks': self.parks,
            'decoration': self.decoration,
            'heating': self.heating,
            'air_conditioning': self.air_conditioning,
            'balcony': self.balcony,
            'elevator': self.elevator,
            'source': self.source,
            'source_id': self.source_id,
            'url': self.url,
            'house_hash': self.house_hash,
            'is_duplicate': self.is_duplicate,
            'duplicate_group_id': self.duplicate_group_id,
            'price_rank_in_group': self.price_rank_in_group,
            'data_quality_score': self.data_quality_score,
            'last_verified': self.last_verified.isoformat() if self.last_verified else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'price_score': self.price_score,
            'area_score': self.area_score,
            'floor_score': self.floor_score,
            'transportation_score': self.transportation_score,
            'house_type_score': self.house_type_score,
            'overall_score': self.overall_score,
            'is_favorite': self._check_is_favorite()
        }
    
    def _check_is_favorite(self):
        """检查当前房源是否被收藏（临时实现）"""
        # 这里应该查询收藏表，暂时返回False
        return False
    
    def calculate_scores(self, criteria_weights):
        """计算各项评分"""
        # 价格评分(越低越好，需要归一化)
        if self.price and self.price > 0:
            # 避免除零和无穷大值
            normalized_price = self.price / 1000
            if normalized_price > 0:
                self.price_score = 1.0 / (1.0 + normalized_price)
                # 确保评分在有效范围内
                if self.price_score > 1.0 or self.price_score < 0.0:
                    self.price_score = 0.5
            else:
                self.price_score = 0.5
        else:
            self.price_score = 0.5
        
        # 面积评分(越大越好)
        if self.area and self.area > 0:
            self.area_score = min(self.area / 100.0, 1.0)  # 100平米为满分
        else:
            self.area_score = 0.5
        
        # 楼层评分(基于楼层信息)
        if hasattr(self, 'floor') and self.floor:
            try:
                # 尝试提取楼层数字
                floor_str = str(self.floor)
                if '层' in floor_str:
                    floor_str = floor_str.replace('层', '')
                if floor_str.isdigit():
                    floor_num = int(floor_str)
                    # 楼层评分：中间楼层（5-15层）得分最高
                    if 5 <= floor_num <= 15:
                        self.floor_score = 1.0
                    elif 1 <= floor_num <= 4 or 16 <= floor_num <= 20:
                        self.floor_score = 0.8
                    elif 21 <= floor_num <= 30:
                        self.floor_score = 0.6
                    else:
                        self.floor_score = 0.4
                else:
                    self.floor_score = 0.5
            except:
                self.floor_score = 0.5
        else:
            self.floor_score = 0.5
        
        # 交通评分(基于地铁距离)
        if hasattr(self, 'subway_distance') and self.subway_distance and self.subway_distance >= 0:
            if self.subway_distance <= 500:
                self.transportation_score = 1.0
            elif self.subway_distance <= 1000:
                self.transportation_score = 0.8
            elif self.subway_distance <= 2000:
                self.transportation_score = 0.6
            else:
                self.transportation_score = 0.4
        else:
            self.transportation_score = 0.5
        
        # 房屋种类评分(基于建筑类型)
        if hasattr(self, 'building_type') and self.building_type:
            house_type_scores = {
                '住宅': 0.9,
                '公寓': 0.8,
                '别墅': 0.7,
                '平房': 0.6
            }
            self.house_type_score = house_type_scores.get(self.building_type, 0.5)
        else:
            self.house_type_score = 0.5
        
        # 综合评分(加权平均) + 数据质量加成
        if criteria_weights:
            base_score = (
                self.price_score * criteria_weights.get('price', 0.25) +
                self.area_score * criteria_weights.get('area', 0.25) +
                self.floor_score * criteria_weights.get('floor', 0.2) +
                self.transportation_score * criteria_weights.get('transportation', 0.2) +
                self.house_type_score * criteria_weights.get('house_type', 0.1)
            )
            # 数据质量加成
            quality_bonus = (getattr(self, 'data_quality_score', 0.0) or 0.0) * 0.1
            self.overall_score = min(base_score + quality_bonus, 1.0)
        else:
            base_score = (
                self.price_score * 0.25 +
                self.area_score * 0.25 +
                self.floor_score * 0.2 +
                self.transportation_score * 0.2 +
                self.house_type_score * 0.1
            )
            quality_bonus = (getattr(self, 'data_quality_score', 0.0) or 0.0) * 0.1
            self.overall_score = min(base_score + quality_bonus, 1.0)
