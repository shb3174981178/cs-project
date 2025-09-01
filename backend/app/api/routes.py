from flask import jsonify, request
from app import db
from app.api import bp
from models.house import House
from models.user_preference import UserPreference
from models.evaluation_result import EvaluationResult
from algorithms.topsis import TOPSIS
from algorithms.ahp import AHP
from algorithms.electre import ELECTRE
from algorithms.pareto import ParetoAnalysis
from datetime import datetime
from services.house_service import HouseService
from services.recommendation_service import RecommendationService
import time

# 初始化服务
house_service = HouseService()
recommendation_service = RecommendationService()

@bp.route('/houses', methods=['GET', 'POST'])
def manage_houses():
    """获取房源列表或创建新房源"""
    if request.method == 'GET':
        try:
            # 获取查询参数
            page = request.args.get('page', 1, type=int)
            per_page = request.args.get('per_page', 100, type=int)  # 默认改为100
            city = request.args.get('city')
            district = request.args.getlist('district')  # 使用getlist获取多个district参数
            min_price = request.args.get('min_price', type=float)
            max_price = request.args.get('max_price', type=float)
            min_area = request.args.get('min_area', type=float)
            max_area = request.args.get('max_area', type=float)
            rooms = request.args.get('rooms', type=int)
            
            # 限制最大每页数量，防止性能问题
            if per_page > 1000:
                per_page = 1000
            
            # 调用服务获取房源
            houses, total = house_service.get_houses(
                page=page,
                per_page=per_page,
                city=city,
                district=district,
                min_price=min_price,
                max_price=max_price,
                min_area=min_area,
                max_area=max_area,
                rooms=rooms
            )
            
            return jsonify({
                'success': True,
                'data': {
                    'houses': houses,
                    'total': total,
                    'page': page,
                    'per_page': per_page,
                    'pages': (total + per_page - 1) // per_page
                }
            })
        
        except Exception as e:
            return jsonify({
                'success': False,
                'error': str(e)
            }), 500
    
    elif request.method == 'POST':
        try:
            data = request.get_json()
            
            # 验证必需字段
            required_fields = ['title', 'price', 'area', 'rooms', 'city', 'district']
            for field in required_fields:
                if field not in data or not data[field]:
                    return jsonify({
                        'success': False,
                        'error': f'缺少必需字段: {field}'
                    }), 400
            
            # 创建新房源
            house_data = {
                'title': data['title'],
                'price': float(data['price']),
                'area': float(data['area']),
                'rooms': int(data['rooms']),
                'city': data['city'],
                'district': data['district'],
                'address': data.get('address', ''),
                'building_type': data.get('building_type', '住宅'),
                'orientation': data.get('orientation', ''),
                'floor': data.get('floor', ''),
                'decoration': data.get('decoration', ''),
                'heating': data.get('heating', ''),
                'air_conditioning': data.get('air_conditioning', False),
                'balcony': data.get('balcony', False),
                'elevator': data.get('elevator', False),
                'subway_distance': data.get('subway_distance'),
                'bus_stops': data.get('bus_stops'),
                'parking': data.get('parking', False),
                'schools': data.get('schools', 0),
                'hospitals': data.get('hospitals', 0),
                'shopping_centers': data.get('shopping_centers', 0),
                'parks': data.get('parks', 0),
                'source': data.get('source', 'manual'),
                'source_id': data.get('source_id', f'manual_{int(time.time())}'),
                'url': data.get('url', '')
            }
            
            # 调用服务创建房源
            new_house = house_service.create_house(house_data)
            
            return jsonify({
                'success': True,
                'data': new_house,
                'message': '房源创建成功'
            }), 201
        
        except Exception as e:
            return jsonify({
                'success': False,
                'error': str(e)
            }), 500

# 将更具体的路由放在更通用的路由之前，避免路由匹配冲突
@bp.route('/houses/batch', methods=['DELETE'])
def batch_delete_houses():
    """批量删除房源"""
    try:
        data = request.get_json()
        house_ids = data.get('house_ids', [])
        
        if not house_ids:
            return jsonify({
                'success': False,
                'error': '请提供要删除的房源ID列表'
            }), 400
        
        # 调用服务批量删除房源
        deleted_count = house_service.batch_delete_houses(house_ids)
        
        return jsonify({
            'success': True,
            'message': f'成功删除{deleted_count}套房源',
            'data': {
                'deleted_count': deleted_count,
                'total_requested': len(house_ids)
            }
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@bp.route('/houses/all', methods=['DELETE'])
def delete_all_houses():
    """删除所有房源"""
    try:
        # 检查数据库连接
        try:
            # 测试数据库连接
            from sqlalchemy import text
            db.session.execute(text('SELECT 1'))
            print("数据库连接正常")
        except Exception as db_error:
            print(f"数据库连接失败: {db_error}")
            return jsonify({
                'success': False,
                'error': f'数据库连接失败: {str(db_error)}'
            }), 500
        
        # 检查是否有房源数据
        house_count = House.query.count()
        if house_count == 0:
            return jsonify({
                'success': True,
                'message': '数据库中没有房源数据',
                'data': {
                    'deleted_count': 0
                }
            })
        
        print(f"准备删除 {house_count} 套房源")
        
        # 调用服务删除所有房源
        deleted_count = house_service.delete_all_houses()
        
        print(f"删除完成，共删除 {deleted_count} 套房源")
        
        return jsonify({
            'success': True,
            'message': f'成功删除所有房源，共{deleted_count}套',
            'data': {
                'deleted_count': deleted_count
            }
        })
    
    except Exception as e:
        print(f"删除所有房源异常: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@bp.route('/houses/<int:house_id>', methods=['GET', 'PUT', 'DELETE'])
def manage_house(house_id):
    """获取、更新或删除单个房源"""
    if request.method == 'GET':
        try:
            house = house_service.get_house_by_id(house_id)
            if house:
                return jsonify({
                    'success': True,
                    'data': house
                })
            else:
                return jsonify({
                    'success': False,
                    'error': '房源不存在'
                }), 404
        
        except Exception as e:
            return jsonify({
                'success': False,
                'error': str(e)
            }), 500
    
    elif request.method == 'PUT':
        try:
            data = request.get_json()
            
            # 验证房源是否存在
            existing_house = house_service.get_house_by_id(house_id)
            if not existing_house:
                return jsonify({
                    'success': False,
                    'error': '房源不存在'
                }), 404
            
            # 更新房源信息
            updated_house = house_service.update_house(house_id, data)
            
            return jsonify({
                'success': True,
                'data': updated_house,
                'message': '房源更新成功'
            })
        
        except Exception as e:
            return jsonify({
                'success': False,
                'error': str(e)
            }), 500
    
    elif request.method == 'DELETE':
        try:
            # 验证房源是否存在
            existing_house = house_service.get_house_by_id(house_id)
            if not existing_house:
                return jsonify({
                    'success': False,
                    'error': '房源不存在'
                }), 404
            
            # 删除房源
            house_service.delete_house(house_id)
            
            return jsonify({
                'success': True,
                'message': '房源删除成功'
            })
        
        except Exception as e:
            return jsonify({
                'success': False,
                'error': str(e)
            }), 500



@bp.route('/recommendations', methods=['POST'])
def get_recommendations():
    """获取推荐房源"""
    try:
        data = request.get_json()
        user_preferences = data.get('preferences', {})
        algorithm = data.get('algorithm', 'TOPSIS')
        n_recommendations = data.get('n_recommendations', 10)
        filters = data.get('filters', {})

        # 获取推荐结果
        result = recommendation_service.get_recommendations(
            user_preferences=user_preferences,
            algorithm=algorithm,
            n_recommendations=n_recommendations,
            filters=filters
        )

        return jsonify({
            'success': True,
            'data': result
        })
    
    except ValueError as e:
        # 算法不支持等参数错误
        return jsonify({
            'success': False,
            'error': str(e)
        }), 400
    
    except Exception as e:
        # 其他服务器内部错误
        print(f"推荐API异常: {e}")
        return jsonify({
            'success': False,
            'error': f'服务器内部错误: {str(e)}'
        }), 500

@bp.route('/algorithms', methods=['GET'])
def get_algorithms():
    """获取支持的算法列表"""
    algorithms = [
        {
            'id': 'TOPSIS', 
            'name': 'TOPSIS', 
            'description': '逼近理想解排序法',
            'full_name': 'Technique for Order Preference by Similarity to an Ideal Solution',
            'features': ['数学基础严谨', '结果稳定', '考虑所有备选方案'],
            'best_for': '综合评价多个量化指标'
        },
        {
            'id': 'AHP', 
            'name': 'AHP', 
            'description': '层次分析法',
            'full_name': 'Analytic Hierarchy Process',
            'features': ['层次结构清晰', '处理定性指标', '一致性检验'],
            'best_for': '处理定性和定量混合指标'
        },
        {
            'id': 'ELECTRE', 
            'name': 'ELECTRE', 
            'description': '消去和选择转换算法',
            'full_name': 'Elimination and Choice Translating Reality',
            'features': ['优势关系明确', '阈值判断', '处理不可比方案'],
            'best_for': '明确优劣关系且允许部分不可比'
        },
        {
            'id': 'PARETO', 
            'name': 'PARETO', 
            'description': '帕累托最优解算法',
            'full_name': 'Pareto Optimal Solution',
            'features': ['多目标优化', '非支配解集', '权衡分析'],
            'best_for': '多目标决策和权衡分析'
        }
    ]
    
    return jsonify({
        'success': True,
        'data': algorithms
    })

@bp.route('/algorithms/compare', methods=['POST'])
def compare_algorithms():
    """比较不同算法的推荐结果"""
    try:
        data = request.get_json()
        user_preferences = data.get('preferences', {})
        filters = data.get('filters', {})
        algorithms_to_compare = data.get('algorithms', ['TOPSIS', 'AHP', 'ELECTRE', 'PARETO'])
        n_recommendations = data.get('n_recommendations', 5)
        
        # 获取所有算法的推荐结果
        comparison_results = {}
        
        for algorithm in algorithms_to_compare:
            try:
                result = recommendation_service.get_recommendations(
                    user_preferences=user_preferences,
                    algorithm=algorithm,
                    n_recommendations=n_recommendations,
                    filters=filters
                )
                comparison_results[algorithm] = result
            except Exception as e:
                comparison_results[algorithm] = {
                    'error': str(e),
                    'recommendations': [],
                    'algorithm': algorithm
                }
        
        # 生成对比分析
        comparison_analysis = recommendation_service.analyze_algorithm_comparison(
            comparison_results, user_preferences
        )
        
        return jsonify({
            'success': True,
            'data': {
                'results': comparison_results,
                'analysis': comparison_analysis,
                'timestamp': str(datetime.now())
            }
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': f'算法对比失败: {str(e)}'
        }), 500

@bp.route('/statistics', methods=['GET'])
def get_statistics():
    """获取系统统计信息"""
    try:
        # 获取筛选参数
        city = request.args.get('city')
        district = request.args.get('district')
        time_range = request.args.get('time_range')
        
        # 调用服务获取统计数据（支持筛选）
        stats = house_service.get_system_statistics(
            city=city,
            district=district,
            time_range=time_range
        )
        
        return jsonify({
            'success': True,
            'data': stats
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500



@bp.route('/crawl', methods=['POST'])
def start_crawling():
    """启动数据爬取"""
    try:
        data = request.get_json()
        source = data.get('source', 'lianjia')
        
        # 这里应该启动异步爬虫任务
        # 暂时返回成功消息
        return jsonify({
            'success': True,
            'message': f'已启动{source}数据爬取任务',
            'data': {'source': source, 'status': 'started'}
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@bp.route('/health', methods=['GET'])
def health_check():
    """健康检查端点"""
    try:
        from datetime import datetime
        
        # 检查数据库连接
        db.session.execute(db.text('SELECT 1'))
        
        # 检查房源数据
        from models.house import House
        house_count = House.query.count()
        
        return jsonify({
            'status': 'healthy',
            'timestamp': datetime.now().isoformat(),
            'database': 'connected',
            'house_count': house_count,
            'services': {
                'database': 'running',
                'api': 'running',
                'algorithms': 'available'
            }
        })
    except Exception as e:
        return jsonify({
            'status': 'unhealthy',
            'timestamp': datetime.now().isoformat(),
            'error': str(e),
            'services': {
                'database': 'error',
                'api': 'running',
                'algorithms': 'unknown'
            }
        }), 500
