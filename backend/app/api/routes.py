from flask import jsonify, request
from app import db
from app.api import bp
from models import House, UserPreference, EvaluationResult
from algorithms import TOPSIS, AHP, ELECTRE, ParetoAnalysis
from services.house_service import HouseService
from services.recommendation_service import RecommendationService

# 初始化服务
house_service = HouseService()
recommendation_service = RecommendationService()

@bp.route('/houses', methods=['GET'])
def get_houses():
    """获取房源列表"""
    try:
        # 获取查询参数
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        district = request.args.get('district')
        min_price = request.args.get('min_price', type=float)
        max_price = request.args.get('max_price', type=float)
        min_area = request.args.get('min_area', type=float)
        max_area = request.args.get('max_area', type=float)
        
        # 调用服务获取房源
        houses, total = house_service.get_houses(
            page=page,
            per_page=per_page,
            district=district,
            min_price=min_price,
            max_price=max_price,
            min_area=min_area,
            max_area=max_area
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

@bp.route('/houses/<int:house_id>', methods=['GET'])
def get_house(house_id):
    """获取单个房源详情"""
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

@bp.route('/recommendations', methods=['POST'])
def get_recommendations():
    """获取推荐房源"""
    try:
        data = request.get_json()
        user_preferences = data.get('preferences', {})
        algorithm = data.get('algorithm', 'TOPSIS')
        n_recommendations = data.get('n_recommendations', 10)

        # 获取推荐结果
        result = recommendation_service.get_recommendations(
            user_preferences=user_preferences,
            algorithm=algorithm,
            n_recommendations=n_recommendations
        )

        return jsonify({
            'success': True,
            'data': result
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@bp.route('/algorithms', methods=['GET'])
def get_algorithms():
    """获取支持的算法列表"""
    algorithms = [
        {'id': 'TOPSIS', 'name': 'TOPSIS', 'description': '逼近理想解排序法'},
        {'id': 'AHP', 'name': 'AHP', 'description': '层次分析法'},
        {'id': 'ELECTRE', 'name': 'ELECTRE', 'description': '消去和选择转换算法'}
    ]
    
    return jsonify({
        'success': True,
        'data': algorithms
    })

@bp.route('/statistics', methods=['GET'])
def get_statistics():
    """获取系统统计信息"""
    try:
        stats = house_service.get_system_statistics()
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
