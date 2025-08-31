#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
收藏功能API路由
"""

from flask import jsonify, request
from app.api import bp
from services.favorite_service import FavoriteService
import logging

logger = logging.getLogger(__name__)

# 初始化服务
favorite_service = FavoriteService()

@bp.route('/favorites', methods=['GET'])
def get_favorites():
    """获取用户收藏列表"""
    try:
        user_id = request.args.get('user_id', 'default_user')
        favorites = favorite_service.get_user_favorites(user_id)
        
        return jsonify({
            'success': True,
            'data': favorites
        })
        
    except Exception as e:
        logger.error(f"获取收藏列表失败: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@bp.route('/favorites', methods=['POST'])
def add_favorite():
    """添加收藏"""
    try:
        data = request.get_json() or {}
        user_id = data.get('user_id', 'default_user')
        house_id = data.get('house_id')
        note = data.get('note', '')
        rating = data.get('rating', 5)
        
        if not house_id:
            return jsonify({
                'success': False,
                'error': '房源ID不能为空'
            }), 400
        
        favorite = favorite_service.add_favorite(user_id, house_id, note, rating)
        
        return jsonify({
            'success': True,
            'data': favorite,
            'message': '收藏成功'
        })
        
    except Exception as e:
        logger.error(f"添加收藏失败: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@bp.route('/favorites/<favorite_id>', methods=['DELETE'])
def remove_favorite(favorite_id):
    """取消收藏"""
    try:
        user_id = request.args.get('user_id', 'default_user')
        success = favorite_service.remove_favorite(user_id, favorite_id)
        
        if success:
            return jsonify({
                'success': True,
                'message': '取消收藏成功'
            })
        else:
            return jsonify({
                'success': False,
                'error': '取消收藏失败'
            }), 400
        
    except Exception as e:
        logger.error(f"取消收藏失败: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@bp.route('/favorites/<favorite_id>', methods=['PUT'])
def update_favorite(favorite_id):
    """更新收藏信息"""
    try:
        data = request.get_json() or {}
        user_id = data.get('user_id', 'default_user')
        note = data.get('note')
        rating = data.get('rating')
        
        favorite = favorite_service.update_favorite(user_id, favorite_id, note, rating)
        
        if favorite:
            return jsonify({
                'success': True,
                'data': favorite,
                'message': '更新成功'
            })
        else:
            return jsonify({
                'success': False,
                'error': '更新失败'
            }), 400
        
    except Exception as e:
        logger.error(f"更新收藏失败: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@bp.route('/favorites/check/<int:house_id>', methods=['GET'])
def check_favorite(house_id):
    """检查房源是否已收藏"""
    try:
        user_id = request.args.get('user_id', 'default_user')
        is_favorite = favorite_service.check_is_favorite(user_id, house_id)
        
        return jsonify({
            'success': True,
            'data': {
                'house_id': house_id,
                'is_favorite': is_favorite
            }
        })
        
    except Exception as e:
        logger.error(f"检查收藏状态失败: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@bp.route('/favorites/statistics', methods=['GET'])
def get_favorites_statistics():
    """获取收藏统计信息"""
    try:
        user_id = request.args.get('user_id', 'default_user')
        stats = favorite_service.get_favorites_statistics(user_id)
        
        return jsonify({
            'success': True,
            'data': stats
        })
        
    except Exception as e:
        logger.error(f"获取收藏统计失败: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500
