from app import db
from datetime import datetime
import json

class UserPreference(db.Model):
    """用户偏好数据模型"""
    __tablename__ = 'user_preferences'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.String(100), nullable=False)  # 用户标识
    
    # 权重设置(0-1之间，总和为1)
    price_weight = db.Column(db.Float, default=0.25)  # 价格权重
    area_weight = db.Column(db.Float, default=0.25)   # 面积权重
    location_weight = db.Column(db.Float, default=0.2)  # 位置权重
    transportation_weight = db.Column(db.Float, default=0.2)  # 交通权重
    facility_weight = db.Column(db.Float, default=0.1)  # 设施权重
    
    # 筛选条件
    min_price = db.Column(db.Float)  # 最低价格
    max_price = db.Column(db.Float)  # 最高价格
    min_area = db.Column(db.Float)   # 最小面积
    max_area = db.Column(db.Float)   # 最大面积
    min_rooms = db.Column(db.Integer)  # 最少房间数
    max_rooms = db.Column(db.Integer)  # 最多房间数
    
    # 区域偏好
    preferred_districts = db.Column(db.Text)  # 偏好区域(JSON格式)
    excluded_districts = db.Column(db.Text)   # 排除区域(JSON格式)
    
    # 交通偏好
    max_subway_distance = db.Column(db.Float)  # 最大地铁距离
    require_parking = db.Column(db.Boolean, default=False)  # 是否需要停车位
    
    # 设施偏好
    min_schools = db.Column(db.Integer, default=0)  # 最少学校数量
    min_hospitals = db.Column(db.Integer, default=0)  # 最少医院数量
    min_shopping_centers = db.Column(db.Integer, default=0)  # 最少购物中心数量
    min_parks = db.Column(db.Integer, default=0)  # 最少公园数量
    
    # 房源特征偏好
    preferred_decoration = db.Column(db.String(50))  # 偏好装修
    preferred_heating = db.Column(db.String(50))  # 偏好供暖
    require_air_conditioning = db.Column(db.Boolean, default=False)  # 是否需要空调
    require_balcony = db.Column(db.Boolean, default=False)  # 是否需要阳台
    require_elevator = db.Column(db.Boolean, default=False)  # 是否需要电梯
    
    # 算法偏好
    preferred_algorithm = db.Column(db.String(50), default='TOPSIS')  # 偏好算法
    pareto_threshold = db.Column(db.Float, default=0.8)  # Pareto前沿阈值
    
    # 时间信息
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def __repr__(self):
        return f'<UserPreference {self.user_id}>'
    
    def to_dict(self):
        """转换为字典格式"""
        return {
            'id': self.id,
            'user_id': self.user_id,
            'price_weight': self.price_weight,
            'area_weight': self.area_weight,
            'location_weight': self.location_weight,
            'transportation_weight': self.transportation_weight,
            'facility_weight': self.facility_weight,
            'min_price': self.min_price,
            'max_price': self.max_price,
            'min_area': self.min_area,
            'max_area': self.max_area,
            'min_rooms': self.min_rooms,
            'max_rooms': self.max_rooms,
            'preferred_districts': json.loads(self.preferred_districts) if self.preferred_districts else [],
            'excluded_districts': json.loads(self.excluded_districts) if self.excluded_districts else [],
            'max_subway_distance': self.max_subway_distance,
            'require_parking': self.require_parking,
            'min_schools': self.min_schools,
            'min_hospitals': self.min_hospitals,
            'min_shopping_centers': self.min_shopping_centers,
            'min_parks': self.min_parks,
            'preferred_decoration': self.preferred_decoration,
            'preferred_heating': self.preferred_heating,
            'require_air_conditioning': self.require_air_conditioning,
            'require_balcony': self.require_balcony,
            'require_elevator': self.require_elevator,
            'preferred_algorithm': self.preferred_algorithm,
            'pareto_threshold': self.pareto_threshold,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
    
    def get_weights_dict(self):
        """获取权重字典"""
        return {
            'price': self.price_weight,
            'area': self.area_weight,
            'location': self.location_weight,
            'transportation': self.transportation_weight,
            'facility': self.facility_weight
        }
    
    def validate_weights(self):
        """验证权重是否有效"""
        weights = [
            self.price_weight, self.area_weight, self.location_weight,
            self.transportation_weight, self.facility_weight
        ]
        total = sum(weights)
        return abs(total - 1.0) < 0.001  # 允许小的浮点误差
    
    def normalize_weights(self):
        """归一化权重"""
        weights = [
            self.price_weight, self.area_weight, self.location_weight,
            self.transportation_weight, self.facility_weight
        ]
        total = sum(weights)
        if total > 0:
            self.price_weight /= total
            self.area_weight /= total
            self.location_weight /= total
            self.transportation_weight /= total
            self.facility_weight /= total
