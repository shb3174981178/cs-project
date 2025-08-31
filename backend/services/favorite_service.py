#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
收藏房源服务
"""

from typing import List, Dict, Optional
from app import db
from models.favorite import Favorite
from models.house import House
import logging

logger = logging.getLogger(__name__)

class FavoriteService:
    """收藏房源服务"""
    
    def __init__(self):
        """初始化服务"""
        pass
    
    def add_favorite(self, user_id: str, house_id: int, note: str = '', rating: int = 5) -> Dict:
        """
        添加收藏
        
        Args:
            user_id: 用户ID
            house_id: 房源ID
            note: 备注
            rating: 评分
            
        Returns:
            favorite: 收藏信息
        """
        try:
            # 检查房源是否存在
            house = House.query.get(house_id)
            if not house:
                raise ValueError('房源不存在')
            
            # 检查是否已收藏
            existing = Favorite.query.filter_by(
                user_id=user_id,
                house_id=house_id
            ).first()
            
            if existing:
                raise ValueError('该房源已在收藏列表中')
            
            # 创建收藏
            favorite = Favorite(
                user_id=user_id,
                house_id=house_id,
                note=note,
                rating=rating
            )
            
            # 生成收藏ID
            favorite.favorite_id = favorite.generate_favorite_id()
            
            db.session.add(favorite)
            db.session.commit()
            
            logger.info(f"用户 {user_id} 收藏房源 {house_id}")
            return favorite.to_dict()
            
        except Exception as e:
            db.session.rollback()
            logger.error(f"添加收藏失败: {e}")
            raise e
    
    def remove_favorite(self, user_id: str, favorite_id: str) -> bool:
        """
        取消收藏
        
        Args:
            user_id: 用户ID
            favorite_id: 收藏ID
            
        Returns:
            success: 是否成功
        """
        try:
            favorite = Favorite.query.filter_by(
                favorite_id=favorite_id,
                user_id=user_id
            ).first()
            
            if not favorite:
                raise ValueError('收藏不存在')
            
            db.session.delete(favorite)
            db.session.commit()
            
            logger.info(f"用户 {user_id} 取消收藏 {favorite_id}")
            return True
            
        except Exception as e:
            db.session.rollback()
            logger.error(f"取消收藏失败: {e}")
            raise e
    
    def get_user_favorites(self, user_id: str) -> List[Dict]:
        """
        获取用户收藏列表
        
        Args:
            user_id: 用户ID
            
        Returns:
            favorites: 收藏列表
        """
        try:
            favorites = Favorite.query.filter_by(user_id=user_id).all()
            return [favorite.to_dict() for favorite in favorites]
            
        except Exception as e:
            logger.error(f"获取收藏列表失败: {e}")
            return []
    
    def get_favorite_by_id(self, favorite_id: str) -> Optional[Dict]:
        """
        根据收藏ID获取收藏信息
        
        Args:
            favorite_id: 收藏ID
            
        Returns:
            favorite: 收藏信息
        """
        try:
            favorite = Favorite.query.filter_by(favorite_id=favorite_id).first()
            return favorite.to_dict() if favorite else None
            
        except Exception as e:
            logger.error(f"获取收藏信息失败: {e}")
            return None
    
    def update_favorite(self, user_id: str, favorite_id: str, note: str = None, rating: int = None) -> Optional[Dict]:
        """
        更新收藏信息
        
        Args:
            user_id: 用户ID
            favorite_id: 收藏ID
            note: 备注
            rating: 评分
            
        Returns:
            favorite: 更新后的收藏信息
        """
        try:
            favorite = Favorite.query.filter_by(
                favorite_id=favorite_id,
                user_id=user_id
            ).first()
            
            if not favorite:
                raise ValueError('收藏不存在')
            
            if note is not None:
                favorite.note = note
            if rating is not None:
                favorite.rating = max(1, min(5, rating))  # 确保评分在1-5之间
            
            favorite.updated_at = db.func.now()
            db.session.commit()
            
            logger.info(f"用户 {user_id} 更新收藏 {favorite_id}")
            return favorite.to_dict()
            
        except Exception as e:
            db.session.rollback()
            logger.error(f"更新收藏失败: {e}")
            raise e
    
    def check_is_favorite(self, user_id: str, house_id: int) -> bool:
        """
        检查房源是否已收藏
        
        Args:
            user_id: 用户ID
            house_id: 房源ID
            
        Returns:
            is_favorite: 是否已收藏
        """
        try:
            favorite = Favorite.query.filter_by(
                user_id=user_id,
                house_id=house_id
            ).first()
            return favorite is not None
            
        except Exception as e:
            logger.error(f"检查收藏状态失败: {e}")
            return False
    
    def get_favorites_statistics(self, user_id: str) -> Dict:
        """
        获取收藏统计信息
        
        Args:
            user_id: 用户ID
            
        Returns:
            stats: 统计信息
        """
        try:
            favorites = Favorite.query.filter_by(user_id=user_id).all()
            
            if not favorites:
                return {
                    'total_favorites': 0,
                    'average_rating': 0,
                    'rating_distribution': {},
                    'source_distribution': {},
                    'district_distribution': {}
                }
            
            # 总收藏数
            total_favorites = len(favorites)
            
            # 平均评分
            total_rating = sum(f.rating for f in favorites)
            average_rating = total_rating / total_favorites
            
            # 评分分布
            rating_distribution = {}
            for f in favorites:
                rating = f.rating
                rating_distribution[rating] = rating_distribution.get(rating, 0) + 1
            
            # 数据源分布
            source_distribution = {}
            for f in favorites:
                if f.house:
                    source = f.house.source
                    source_distribution[source] = source_distribution.get(source, 0) + 1
            
            # 区域分布
            district_distribution = {}
            for f in favorites:
                if f.house:
                    district = f.house.district
                    district_distribution[district] = district_distribution.get(district, 0) + 1
            
            return {
                'total_favorites': total_favorites,
                'average_rating': round(average_rating, 2),
                'rating_distribution': rating_distribution,
                'source_distribution': source_distribution,
                'district_distribution': district_distribution
            }
            
        except Exception as e:
            logger.error(f"获取收藏统计失败: {e}")
            return {}
