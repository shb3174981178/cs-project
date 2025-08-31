#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
收藏房源模型
"""

from app import db
from datetime import datetime

class Favorite(db.Model):
    """收藏房源模型"""
    __tablename__ = 'favorites'
    __table_args__ = {'extend_existing': True}
    
    id = db.Column(db.Integer, primary_key=True)
    favorite_id = db.Column(db.String(64), unique=True, nullable=False)  # 收藏唯一ID
    house_id = db.Column(db.Integer, db.ForeignKey('houses.id'), nullable=False)  # 房源ID
    user_id = db.Column(db.String(64), default='default_user')  # 用户ID（暂时使用默认用户）
    note = db.Column(db.Text)  # 收藏备注
    rating = db.Column(db.Integer, default=5)  # 评分(1-5)
    created_at = db.Column(db.DateTime, default=datetime.now)
    updated_at = db.Column(db.DateTime, default=datetime.now, onupdate=datetime.now)
    
    # 关联房源
    house = db.relationship('House', backref='favorites')
    
    def __repr__(self):
        return f'<Favorite {self.favorite_id} for House {self.house_id}>'
    
    def to_dict(self):
        """转换为字典格式"""
        house_data = self.house.to_dict() if self.house else {}
        return {
            'favorite_id': self.favorite_id,
            'house_id': self.house_id,
            'user_id': self.user_id,
            'note': self.note,
            'rating': self.rating,
            'added_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat(),
            **house_data
        }
    
    def generate_favorite_id(self):
        """生成收藏唯一ID"""
        import hashlib
        import time
        key_info = f"{self.user_id}_{self.house_id}_{int(time.time())}"
        return hashlib.sha256(key_info.encode('utf-8')).hexdigest()[:16]
