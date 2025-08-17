from typing import List, Dict, Tuple, Optional
from app import db
from models.house import House
from models.user_preference import UserPreference
from models.evaluation_result import EvaluationResult
import json

class HouseService:
    """房源服务类"""
    
    def __init__(self):
        """初始化服务"""
        pass
    
    def get_houses(self, page: int = 1, per_page: int = 20, 
                   district: Optional[str] = None,
                   min_price: Optional[float] = None,
                   max_price: Optional[float] = None,
                   min_area: Optional[float] = None,
                   max_area: Optional[float] = None) -> Tuple[List[Dict], int]:
        """
        获取房源列表
        
        Args:
            page: 页码
            per_page: 每页数量
            district: 区域筛选
            min_price: 最低价格
            max_price: 最高价格
            min_area: 最小面积
            max_area: 最大面积
            
        Returns:
            houses: 房源列表
            total: 总数
        """
        query = House.query
        
        # 应用筛选条件
        if district:
            query = query.filter(House.district == district)
        
        if min_price is not None:
            query = query.filter(House.price >= min_price)
        
        if max_price is not None:
            query = query.filter(House.price <= max_price)
        
        if min_area is not None:
            query = query.filter(House.area >= min_area)
        
        if max_area is not None:
            query = query.filter(House.area <= max_area)
        
        # 获取总数
        total = query.count()
        
        # 分页
        houses = query.offset((page - 1) * per_page).limit(per_page).all()
        
        # 转换为字典格式
        houses_dict = [house.to_dict() for house in houses]
        
        return houses_dict, total
    
    def get_house_by_id(self, house_id: int) -> Optional[Dict]:
        """
        根据ID获取房源
        
        Args:
            house_id: 房源ID
            
        Returns:
            house: 房源信息
        """
        house = House.query.get(house_id)
        if house:
            return house.to_dict()
        return None
    
    def get_all_houses(self) -> List[House]:
        """
        获取所有房源
        
        Returns:
            houses: 房源列表
        """
        return House.query.all()
    
    def get_houses_by_district(self, district: str) -> List[Dict]:
        """
        根据区域获取房源
        
        Args:
            district: 区域名称
            
        Returns:
            houses: 房源列表
        """
        houses = House.query.filter(House.district == district).all()
        return [house.to_dict() for house in houses]
    
    def search_houses(self, keyword: str, page: int = 1, 
                     per_page: int = 20) -> Tuple[List[Dict], int]:
        """
        搜索房源
        
        Args:
            keyword: 搜索关键词
            page: 页码
            per_page: 每页数量
            
        Returns:
            houses: 房源列表
            total: 总数
        """
        query = House.query.filter(
            db.or_(
                House.title.contains(keyword),
                House.address.contains(keyword),
                House.district.contains(keyword)
            )
        )
        
        total = query.count()
        houses = query.offset((page - 1) * per_page).limit(per_page).all()
        
        return [house.to_dict() for house in houses], total
    
    def get_statistics(self) -> Dict:
        """
        获取统计信息
        
        Returns:
            stats: 统计信息
        """
        # 总房源数
        total_houses = House.query.count()
        
        # 按区域统计
        district_stats = db.session.query(
            House.district,
            db.func.count(House.id).label('count')
        ).group_by(House.district).all()
        
        # 按价格区间统计
        price_ranges = [
            (0, 3000, '0-3000'),
            (3000, 5000, '3000-5000'),
            (5000, 8000, '5000-8000'),
            (8000, 12000, '8000-12000'),
            (12000, float('inf'), '12000+')
        ]
        
        price_stats = []
        for min_price, max_price, label in price_ranges:
            if max_price == float('inf'):
                count = House.query.filter(House.price >= min_price).count()
            else:
                count = House.query.filter(
                    House.price >= min_price,
                    House.price < max_price
                ).count()
            price_stats.append({'range': label, 'count': count})
        
        # 按面积区间统计
        area_ranges = [
            (0, 50, '0-50'),
            (50, 80, '50-80'),
            (80, 120, '80-120'),
            (120, 150, '120-150'),
            (150, float('inf'), '150+')
        ]
        
        area_stats = []
        for min_area, max_area, label in area_ranges:
            if max_area == float('inf'):
                count = House.query.filter(House.area >= min_area).count()
            else:
                count = House.query.filter(
                    House.area >= min_area,
                    House.area < max_area
                ).count()
            area_stats.append({'range': label, 'count': count})
        
        # 按数据来源统计
        source_stats = db.session.query(
            House.source,
            db.func.count(House.id).label('count')
        ).group_by(House.source).all()
        
        return {
            'total_houses': total_houses,
            'district_stats': [{'district': d, 'count': c} for d, c in district_stats],
            'price_stats': price_stats,
            'area_stats': area_stats,
            'source_stats': [{'source': s, 'count': c} for s, c in source_stats]
        }
    
    def create_house(self, house_data: Dict) -> Dict:
        """
        创建房源
        
        Args:
            house_data: 房源数据
            
        Returns:
            house: 创建的房源
        """
        house = House(**house_data)
        db.session.add(house)
        db.session.commit()
        
        return house.to_dict()
    
    def update_house(self, house_id: int, house_data: Dict) -> Optional[Dict]:
        """
        更新房源
        
        Args:
            house_id: 房源ID
            house_data: 更新数据
            
        Returns:
            house: 更新后的房源
        """
        house = House.query.get(house_id)
        if not house:
            return None
        
        # 更新字段
        for key, value in house_data.items():
            if hasattr(house, key):
                setattr(house, key, value)
        
        db.session.commit()
        return house.to_dict()
    
    def delete_house(self, house_id: int) -> bool:
        """
        删除房源
        
        Args:
            house_id: 房源ID
            
        Returns:
            success: 是否成功
        """
        house = House.query.get(house_id)
        if not house:
            return False
        
        db.session.delete(house)
        db.session.commit()
        return True
    
    def start_crawling(self, source: str) -> Dict:
        """
        启动爬虫任务
        
        Args:
            source: 数据源
            
        Returns:
            result: 爬虫结果
        """
        # 这里应该启动异步爬虫任务
        # 暂时返回模拟结果
        return {
            'source': source,
            'status': 'started',
            'message': f'已启动{source}数据爬取任务',
            'timestamp': db.func.now()
        }
    
    def get_user_preferences(self, user_id: str) -> Optional[Dict]:
        """
        获取用户偏好
        
        Args:
            user_id: 用户ID
            
        Returns:
            preferences: 用户偏好
        """
        preferences = UserPreference.query.filter_by(user_id=user_id).first()
        if preferences:
            return preferences.to_dict()
        return None
    
    def save_user_preferences(self, user_id: str, preferences_data: Dict) -> Dict:
        """
        保存用户偏好
        
        Args:
            user_id: 用户ID
            preferences_data: 偏好数据
            
        Returns:
            preferences: 保存的偏好
        """
        # 查找现有偏好
        preferences = UserPreference.query.filter_by(user_id=user_id).first()
        
        if preferences:
            # 更新现有偏好
            for key, value in preferences_data.items():
                if hasattr(preferences, key):
                    setattr(preferences, key, value)
        else:
            # 创建新偏好
            preferences_data['user_id'] = user_id
            preferences = UserPreference(**preferences_data)
            db.session.add(preferences)
        
        db.session.commit()
        return preferences.to_dict()
    
    def get_evaluation_results(self, user_id: str, algorithm: str = None) -> List[Dict]:
        """
        获取评估结果
        
        Args:
            user_id: 用户ID
            algorithm: 算法名称
            
        Returns:
            results: 评估结果列表
        """
        query = EvaluationResult.query.filter_by(user_id=user_id)
        
        if algorithm:
            query = query.filter_by(algorithm=algorithm)
        
        results = query.all()
        return [result.to_dict() for result in results]

    def get_system_statistics(self) -> Dict:
        """
        获取系统统计信息
        
        Returns:
            stats: 系统统计数据
        """
        try:
            # 获取总房源数
            total_houses = House.query.count()
            
            # 获取区域统计
            district_stats = db.session.query(
                House.district,
                db.func.count(House.id).label('count')
            ).group_by(House.district).all()
            
            district_stats = [
                {'district': stat.district, 'count': stat.count}
                for stat in district_stats
            ]
            
            # 获取数据来源统计
            source_stats = db.session.query(
                House.source,
                db.func.count(House.id).label('count')
            ).group_by(House.source).all()
            
            source_stats = [
                {'source': stat.source, 'count': stat.count}
                for stat in source_stats
            ]
            
            # 获取价格统计
            price_stats = db.session.query(
                db.func.avg(House.price).label('average_price'),
                db.func.min(House.price).label('min_price'),
                db.func.max(House.price).label('max_price')
            ).first()
            
            # 获取面积统计
            area_stats = db.session.query(
                db.func.avg(House.area).label('average_area'),
                db.func.min(House.area).label('min_area'),
                db.func.max(House.area).label('max_area')
            ).first()
            
            # 构建价格分布统计
            price_ranges = [
                {'range': '1000-3000', 'count': House.query.filter(House.price.between(1000, 3000)).count()},
                {'range': '3000-5000', 'count': House.query.filter(House.price.between(3000, 5000)).count()},
                {'range': '5000-8000', 'count': House.query.filter(House.price.between(5000, 8000)).count()},
                {'range': '8000-12000', 'count': House.query.filter(House.price.between(8000, 12000)).count()},
                {'range': '12000+', 'count': House.query.filter(House.price >= 12000).count()}
            ]
            
            # 构建面积分布统计
            area_ranges = [
                {'range': '30-50', 'count': House.query.filter(House.area.between(30, 50)).count()},
                {'range': '50-80', 'count': House.query.filter(House.area.between(50, 80)).count()},
                {'range': '80-120', 'count': House.query.filter(House.area.between(80, 120)).count()},
                {'range': '120-150', 'count': House.query.filter(House.area.between(120, 150)).count()},
                {'range': '150+', 'count': House.query.filter(House.area >= 150).count()}
            ]
            
            return {
                'total_houses': total_houses,
                'district_stats': district_stats,
                'source_stats': source_stats,
                'average_price': float(price_stats.average_price) if price_stats.average_price else 0,
                'min_price': float(price_stats.min_price) if price_stats.min_price else 0,
                'max_price': float(price_stats.max_price) if price_stats.max_price else 0,
                'average_area': float(area_stats.average_area) if area_stats.average_area else 0,
                'min_area': float(area_stats.min_area) if area_stats.min_area else 0,
                'max_area': float(area_stats.max_area) if area_stats.max_area else 0,
                'price_stats': price_ranges,
                'area_stats': area_ranges
            }
            
        except Exception as e:
            # 如果数据库中没有数据，返回默认统计
            return {
                'total_houses': 0,
                'district_stats': [],
                'source_stats': [],
                'average_price': 0,
                'min_price': 0,
                'max_price': 0,
                'average_area': 0,
                'min_area': 0,
                'max_area': 0,
                'price_stats': [],
                'area_stats': []
            }
