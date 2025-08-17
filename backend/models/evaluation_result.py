from app import db
from datetime import datetime
import json

class EvaluationResult(db.Model):
    """评估结果数据模型"""
    __tablename__ = 'evaluation_results'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.String(100), nullable=False)  # 用户标识
    house_id = db.Column(db.Integer, db.ForeignKey('houses.id'), nullable=False)  # 房源ID
    algorithm = db.Column(db.String(50), nullable=False)  # 使用的算法
    
    # 各项评分
    price_score = db.Column(db.Float)  # 价格评分
    area_score = db.Column(db.Float)   # 面积评分
    location_score = db.Column(db.Float)  # 位置评分
    transportation_score = db.Column(db.Float)  # 交通评分
    facility_score = db.Column(db.Float)  # 设施评分
    
    # 综合评分
    overall_score = db.Column(db.Float, nullable=False)  # 综合评分
    rank = db.Column(db.Integer)  # 排名
    
    # Pareto前沿相关
    is_pareto_optimal = db.Column(db.Boolean, default=False)  # 是否为Pareto最优解
    pareto_rank = db.Column(db.Integer)  # Pareto排名
    
    # 算法特定结果
    algorithm_specific_data = db.Column(db.Text)  # 算法特定数据(JSON格式)
    
    # 时间信息
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # 关联关系
    house = db.relationship('House', backref='evaluation_results')
    
    def __repr__(self):
        return f'<EvaluationResult {self.user_id}-{self.house_id}-{self.algorithm}>'
    
    def to_dict(self):
        """转换为字典格式"""
        return {
            'id': self.id,
            'user_id': self.user_id,
            'house_id': self.house_id,
            'algorithm': self.algorithm,
            'price_score': self.price_score,
            'area_score': self.area_score,
            'location_score': self.location_score,
            'transportation_score': self.transportation_score,
            'facility_score': self.facility_score,
            'overall_score': self.overall_score,
            'rank': self.rank,
            'is_pareto_optimal': self.is_pareto_optimal,
            'pareto_rank': self.pareto_rank,
            'algorithm_specific_data': json.loads(self.algorithm_specific_data) if self.algorithm_specific_data else {},
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'house': self.house.to_dict() if self.house else None
        }
    
    def set_algorithm_data(self, data):
        """设置算法特定数据"""
        self.algorithm_specific_data = json.dumps(data)
    
    def get_algorithm_data(self):
        """获取算法特定数据"""
        if self.algorithm_specific_data:
            return json.loads(self.algorithm_specific_data)
        return {}
    
    def update_scores(self, scores_dict):
        """更新评分"""
        self.price_score = scores_dict.get('price_score')
        self.area_score = scores_dict.get('area_score')
        self.location_score = scores_dict.get('location_score')
        self.transportation_score = scores_dict.get('transportation_score')
        self.facility_score = scores_dict.get('facility_score')
        self.overall_score = scores_dict.get('overall_score', 0)
    
    def mark_as_pareto_optimal(self, rank=None):
        """标记为Pareto最优解"""
        self.is_pareto_optimal = True
        if rank is not None:
            self.pareto_rank = rank
