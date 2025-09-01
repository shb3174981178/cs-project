#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
爬虫管理API路由
提供爬虫控制、状态查询、手动爬取等接口
"""

from flask import jsonify, request
from app.api import bp
from services.crawler_manager_service import CrawlerManagerService
from services.house_deduplication_service import HouseDeduplicationService
import logging

logger = logging.getLogger(__name__)

# 初始化服务
crawler_manager = CrawlerManagerService()
deduplication_service = HouseDeduplicationService()

@bp.route('/crawler/status', methods=['GET'])
def get_crawler_status():
    """获取爬虫状态"""
    try:
        status = crawler_manager.get_crawler_status()
        return jsonify({
            'success': True,
            'data': status
        })
    except Exception as e:
        logger.error(f"获取爬虫状态失败: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@bp.route('/crawler/start', methods=['POST'])
def start_crawler():
    """启动爬虫"""
    try:
        data = request.get_json() or {}
        crawler_name = data.get('crawler')
        city = data.get('city')
        max_pages = data.get('max_pages', 3)
        mock_config = data.get('mock_config', {})
        
        if not crawler_name:
            return jsonify({
                'success': False,
                'error': '请指定爬虫名称'
            }), 400
        
        # 运行爬虫
        if crawler_name == 'mock':
            # 模拟数据爬虫支持详细配置
            result = crawler_manager.run_manual_crawl(
                crawler_name, 
                city, 
                max_pages, 
                mock_config=mock_config
            )
        else:
            result = crawler_manager.run_manual_crawl(crawler_name, city, max_pages)
        
        if result.get('success'):
            # 如果是模拟爬虫，返回生成的房源数据
            if crawler_name == 'mock':
                # 获取最新生成的房源数据
                from models.house import House
                from datetime import datetime, timedelta
                
                # 获取最近5分钟内生成的房源
                recent_houses = House.query.filter(
                    House.source == 'mock',
                    House.created_at >= datetime.now() - timedelta(minutes=5)
                ).order_by(House.created_at.desc()).limit(20).all()
                
                houses_data = []
                for house in recent_houses:
                    houses_data.append({
                        'id': house.id,
                        'title': house.title,
                        'price': house.price,
                        'area': house.area,
                        'rooms': house.rooms,
                        'city': house.city,
                        'district': house.district,
                        'address': house.address,
                        'latitude': house.latitude,
                        'longitude': house.longitude,
                        'building_type': house.building_type,
                        'orientation': house.orientation,
                        'decoration': house.decoration,
                        'source': house.source,
                        'created_at': house.created_at.isoformat() if house.created_at else None
                    })
                
                result['houses'] = houses_data
            
            return jsonify({
                'success': True,
                'data': result,
                'message': f'爬虫 {crawler_name} 启动成功'
            })
        else:
            return jsonify({
                'success': False,
                'error': result.get('error', '爬虫启动失败')
            }), 500
            
    except Exception as e:
        logger.error(f"启动爬虫失败: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@bp.route('/crawler/schedule/start', methods=['POST'])
def start_scheduled_crawling():
    """启动定时爬虫服务"""
    try:
        # 在新线程中启动定时服务
        import threading
        crawler_thread = threading.Thread(
            target=crawler_manager.start_scheduled_crawling,
            daemon=True
        )
        crawler_thread.start()
        
        return jsonify({
            'success': True,
            'message': '定时爬虫服务已启动'
        })
        
    except Exception as e:
        logger.error(f"启动定时爬虫失败: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@bp.route('/crawler/schedule/stop', methods=['POST'])
def stop_scheduled_crawling():
    """停止定时爬虫服务"""
    try:
        crawler_manager.stop_scheduled_crawling()
        
        return jsonify({
            'success': True,
            'message': '定时爬虫服务已停止'
        })
        
    except Exception as e:
        logger.error(f"停止定时爬虫失败: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@bp.route('/crawler/config', methods=['GET'])
def get_crawler_config():
    """获取爬虫配置"""
    try:
        config = crawler_manager.crawler_configs
        return jsonify({
            'success': True,
            'data': config
        })
        
    except Exception as e:
        logger.error(f"获取爬虫配置失败: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@bp.route('/crawler/config', methods=['PUT'])
def update_crawler_config():
    """更新爬虫配置"""
    try:
        data = request.get_json()
        crawler_name = data.get('crawler_name')
        config = data.get('config')
        
        if not crawler_name or not config:
            return jsonify({
                'success': False,
                'error': '请提供爬虫名称和配置'
            }), 400
        
        success = crawler_manager.update_crawler_config(crawler_name, config)
        
        if success:
            return jsonify({
                'success': True,
                'message': f'爬虫 {crawler_name} 配置更新成功'
            })
        else:
            return jsonify({
                'success': False,
                'error': f'爬虫 {crawler_name} 配置更新失败'
            }), 500
            
    except Exception as e:
        logger.error(f"更新爬虫配置失败: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@bp.route('/crawler/duplicates', methods=['GET'])
def get_duplicate_houses():
    """获取重复房源信息"""
    try:
        threshold = request.args.get('threshold', 0.8, type=float)
        duplicates = deduplication_service.find_duplicate_houses(threshold)
        
        return jsonify({
            'success': True,
            'data': {
                'duplicates': duplicates,
                'total_groups': len(duplicates),
                'total_duplicate_houses': sum(group['count'] for group in duplicates)
            }
        })
        
    except Exception as e:
        logger.error(f"获取重复房源失败: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@bp.route('/crawler/duplicates/comparison/<group_id>', methods=['GET'])
def get_duplicate_comparison(group_id):
    """获取重复房源的对比信息"""
    try:
        comparison = deduplication_service.get_duplicate_comparison(group_id)
        
        if comparison:
            return jsonify({
                'success': True,
                'data': comparison
            })
        else:
            return jsonify({
                'success': False,
                'error': '未找到重复房源组'
            }), 404
            
    except Exception as e:
        logger.error(f"获取重复房源对比失败: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@bp.route('/crawler/duplicates/merge', methods=['POST'])
def merge_duplicate_houses():
    """合并重复房源"""
    try:
        data = request.get_json()
        group_id = data.get('group_id')
        keep_source = data.get('keep_source')
        
        if not group_id:
            return jsonify({
                'success': False,
                'error': '请提供重复房源组ID'
            }), 400
        
        success = deduplication_service.merge_duplicate_houses(group_id, keep_source)
        
        if success:
            return jsonify({
                'success': True,
                'message': f'重复房源组 {group_id} 合并成功'
            })
        else:
            return jsonify({
                'success': False,
                'error': f'重复房源组 {group_id} 合并失败'
            }), 500
            
    except Exception as e:
        logger.error(f"合并重复房源失败: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@bp.route('/crawler/duplicates/clean', methods=['POST'])
def clean_duplicate_data():
    """清理重复数据"""
    try:
        data = request.get_json() or {}
        threshold = data.get('threshold', 0.8)
        
        result = deduplication_service.clean_duplicate_data(threshold)
        
        return jsonify({
            'success': True,
            'data': result,
            'message': '重复数据清理完成'
        })
        
    except Exception as e:
        logger.error(f"清理重复数据失败: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@bp.route('/crawler/sources/statistics', methods=['GET'])
def get_source_statistics():
    """获取数据源统计信息"""
    try:
        stats = deduplication_service.get_source_statistics()
        
        return jsonify({
            'success': True,
            'data': stats
        })
        
    except Exception as e:
        logger.error(f"获取数据源统计失败: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@bp.route('/crawler/test', methods=['POST'])
def test_crawler():
    """测试爬虫连接"""
    try:
        data = request.get_json()
        crawler_name = data.get('crawler')
        
        if not crawler_name:
            return jsonify({
                'success': False,
                'error': '请指定爬虫名称'
            }), 400
        
        # 运行测试爬取（只爬取1页）
        result = crawler_manager.run_manual_crawl(crawler_name, max_pages=1)
        
        if result.get('success'):
            return jsonify({
                'success': True,
                'data': result,
                'message': f'爬虫 {crawler_name} 测试成功'
            })
        else:
            return jsonify({
                'success': False,
                'error': result.get('error', '爬虫测试失败')
            }), 500
            
    except Exception as e:
        logger.error(f"测试爬虫失败: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500
