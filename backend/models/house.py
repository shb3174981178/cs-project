from app import db
from datetime import datetime
import json

class House(db.Model):
    """房源数据模型"""
    __tablename__ = 'houses'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    price = db.Column(db.Float, nullable=False)  # 月租金
    area = db.Column(db.Float, nullable=False)   # 面积(平方米)
    rooms = db.Column(db.Integer, nullable=False)  # 房间数
    floor = db.Column(db.String(50))  # 楼层
    building_type = db.Column(db.String(50))  # 建筑类型
    orientation = db.Column(db.String(50))  # 朝向
    
    # 位置信息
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
    
    # 数据来源
    source = db.Column(db.String(50), nullable=False)  # 数据来源(链家、安居客等)
    source_id = db.Column(db.String(100))  # 源平台ID
    url = db.Column(db.String(500))  # 房源链接
    
    # 时间信息
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # 评分字段(用于MCDM算法)
    price_score = db.Column(db.Float)  # 价格评分
    area_score = db.Column(db.Float)   # 面积评分
    location_score = db.Column(db.Float)  # 位置评分
    transportation_score = db.Column(db.Float)  # 交通评分
    facility_score = db.Column(db.Float)  # 设施评分
    overall_score = db.Column(db.Float)  # 综合评分
    
    def __repr__(self):
        return f'<House {self.title}>'
    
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
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'price_score': self.price_score,
            'area_score': self.area_score,
            'location_score': self.location_score,
            'transportation_score': self.transportation_score,
            'facility_score': self.facility_score,
            'overall_score': self.overall_score
        }
    
    def calculate_scores(self, criteria_weights):
        """计算各项评分"""
        # 价格评分(越低越好，需要归一化)
        if self.price:
            self.price_score = 1.0 / (1.0 + self.price / 1000)  # 简单归一化
        
        # 面积评分(越大越好)
        if self.area:
            self.area_score = min(self.area / 100.0, 1.0)  # 100平米为满分
        
        # 位置评分(基于区域评分)
        district_scores = {
            '朝阳区': 0.9, '海淀区': 0.9, '西城区': 0.8, '东城区': 0.8,
            '丰台区': 0.7, '石景山区': 0.7, '昌平区': 0.6, '大兴区': 0.6
        }
        self.location_score = district_scores.get(self.district, 0.5)
        
        # 交通评分
        if self.subway_distance:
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
        
        # 设施评分
        facility_count = (self.schools + self.hospitals + 
                         self.shopping_centers + self.parks)
        self.facility_score = min(facility_count / 10.0, 1.0)
        
        # 综合评分(加权平均)
        if criteria_weights:
            self.overall_score = (
                self.price_score * criteria_weights.get('price', 0.25) +
                self.area_score * criteria_weights.get('area', 0.25) +
                self.location_score * criteria_weights.get('location', 0.2) +
                self.transportation_score * criteria_weights.get('transportation', 0.2) +
                self.facility_score * criteria_weights.get('facility', 0.1)
            )
        else:
            self.overall_score = (
                self.price_score * 0.25 +
                self.area_score * 0.25 +
                self.location_score * 0.2 +
                self.transportation_score * 0.2 +
                self.facility_score * 0.1
            )
