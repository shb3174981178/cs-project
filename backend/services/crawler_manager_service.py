#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
爬虫管理服务
统一管理多个数据源的爬虫，支持定时任务和数据同步
"""

import time
import threading
from datetime import datetime, timedelta
from typing import List, Dict, Optional
import logging
from concurrent.futures import ThreadPoolExecutor, as_completed
import schedule

from crawlers.beike_spider import BeikeSpider
from crawlers.lianjia_spider import fetch_lianjia_data
from crawlers.mock_spider import MockSpider, fetch_mock_data
from services.house_deduplication_service import HouseDeduplicationService
from app import db

logger = logging.getLogger(__name__)

class CrawlerManagerService:
    """爬虫管理服务"""
    
    def __init__(self):
        """初始化服务"""
        self.crawlers = {
            'beike': BeikeSpider(),
            'lianjia': None,  # 链家爬虫是函数形式
            'mock': MockSpider()  # 模拟爬虫
        }
        
        self.deduplication_service = HouseDeduplicationService()
        self.is_running = False
        self.executor = ThreadPoolExecutor(max_workers=3)
        
        # 城市代码映射
        self.city_mapping = {
            'beijing': 'beijing',
            'shanghai': 'shanghai', 
            'guangzhou': 'guangzhou',
            'shenzhen': 'shenzhen',
            'bj': 'beijing',
            'sh': 'shanghai',
            'gz': 'guangzhou',
            'sz': 'shenzhen'
        }
        
        # 中文城市名到英文代码的映射
        self.chinese_city_mapping = {
            '北京': 'beijing',
            '上海': 'shanghai',
            '广州': 'guangzhou',
            '深圳': 'shenzhen'
        }
        
        # 爬虫配置
        self.crawler_configs = {
            'beike': {
                'enabled': False,  # 由于反爬虫机制，暂时禁用
                'cities': ['beijing', 'shanghai', 'guangzhou', 'shenzhen'],
                'max_pages': 5,
                'interval_hours': 6,  # 每6小时爬取一次
                'last_run': None
            },
            'lianjia': {
                'enabled': False,  # 由于反爬虫机制，暂时禁用
                'cities': ['bj', 'sh', 'gz', 'sz'],
                'max_pages': 3,
                'interval_hours': 8,  # 每8小时爬取一次
                'last_run': None
            },
            'mock': {
                'enabled': True,  # 启用模拟爬虫
                'cities': ['beijing', 'shanghai', 'guangzhou', 'shenzhen'],
                'max_pages': 3,
                'interval_hours': 2,  # 每2小时生成一次
                'last_run': None
            }
        }
    
    def start_scheduled_crawling(self):
        """启动定时爬虫任务"""
        if self.is_running:
            logger.warning("爬虫服务已在运行中")
            return
        
        self.is_running = True
        logger.info("启动定时爬虫服务")
        
        # 设置定时任务
        schedule.every(1).hours.do(self._check_and_run_crawlers)
        
        # 启动调度器
        while self.is_running:
            schedule.run_pending()
            time.sleep(60)  # 每分钟检查一次
    
    def stop_scheduled_crawling(self):
        """停止定时爬虫任务"""
        self.is_running = False
        logger.info("停止定时爬虫服务")
    
    def _check_and_run_crawlers(self):
        """检查并运行爬虫"""
        current_time = datetime.now()
        
        for crawler_name, config in self.crawler_configs.items():
            if not config['enabled']:
                continue
            
            # 检查是否需要运行
            if (config['last_run'] is None or 
                current_time - config['last_run'] >= timedelta(hours=config['interval_hours'])):
                
                logger.info(f"启动爬虫: {crawler_name}")
                self._run_crawler_async(crawler_name, config)
                config['last_run'] = current_time
    
    def _run_crawler_async(self, crawler_name: str, config: Dict):
        """异步运行爬虫"""
        def run_crawler():
            try:
                if crawler_name == 'beike':
                    self._run_beike_crawler(config)
                elif crawler_name == 'lianjia':
                    self._run_lianjia_crawler(config)
                
                # 运行完成后进行去重处理
                self._process_duplicates()
                
            except Exception as e:
                logger.error(f"爬虫 {crawler_name} 运行失败: {e}")
        
        # 提交到线程池
        self.executor.submit(run_crawler)
    
    def _run_beike_crawler(self, config: Dict):
        """运行贝壳爬虫"""
        try:
            crawler = self.crawlers['beike']
            all_houses = []
            
            for city in config['cities']:
                logger.info(f"开始爬取贝壳 {city} 的租房数据...")
                houses = crawler.crawl_city_rentals(city, config['max_pages'])
                all_houses.extend(houses)
                
                # 避免请求过于频繁
                time.sleep(5)
            
            # 保存到数据库
            if all_houses:
                self._save_houses_to_db(all_houses, 'beike')
                logger.info(f"贝壳爬虫完成，共获取 {len(all_houses)} 条房源数据")
            
        except Exception as e:
            logger.error(f"贝壳爬虫运行失败: {e}")
    
    def _run_lianjia_crawler(self, config: Dict):
        """运行链家爬虫"""
        try:
            all_houses = []
            
            for city in config['cities']:
                logger.info(f"开始爬取链家 {city} 的租房数据...")
                houses = fetch_lianjia_data(city, config['max_pages'])
                
                # 转换数据格式
                converted_houses = []
                for house in houses:
                    converted_house = {
                        'title': house.get('title', ''),
                        'price': self._extract_price(house.get('price', '')),
                        'area': self._extract_area(house.get('area', '')),
                        'rooms': self._extract_rooms(house.get('area', '')),
                        'district': self._extract_district(house.get('area', '')),
                        'source': 'lianjia',
                        'crawled_at': datetime.now().isoformat()
                    }
                    converted_houses.append(converted_house)
                
                all_houses.extend(converted_houses)
                time.sleep(3)  # 避免请求过于频繁
            
            # 保存到数据库
            if all_houses:
                self._save_houses_to_db(all_houses, 'lianjia')
                logger.info(f"链家爬虫完成，共获取 {len(all_houses)} 条房源数据")
            
        except Exception as e:
            logger.error(f"链家爬虫运行失败: {e}")
    
    def _extract_price(self, price_str: str) -> float:
        """从价格字符串中提取数字"""
        try:
            import re
            price_match = re.search(r'(\d+)', price_str)
            return float(price_match.group(1)) if price_match else 0.0
        except:
            return 0.0
    
    def _extract_area(self, area_str: str) -> float:
        """从面积字符串中提取数字"""
        try:
            import re
            area_match = re.search(r'(\d+(?:\.\d+)?)', area_str)
            return float(area_match.group(1)) if area_match else 0.0
        except:
            return 0.0
    
    def _extract_rooms(self, info_str: str) -> int:
        """从信息字符串中提取房间数"""
        try:
            import re
            room_match = re.search(r'(\d+)室', info_str)
            return int(room_match.group(1)) if room_match else 1
        except:
            return 1
    
    def _extract_district(self, info_str: str) -> str:
        """从信息字符串中提取区域"""
        try:
            import re
            district_match = re.search(r'([^·]+区)', info_str)
            return district_match.group(1) if district_match else '未知区域'
        except:
            return '未知区域'
    
    def _save_houses_to_db(self, houses: List[Dict], source: str):
        """保存房源数据到数据库"""
        try:
            from models.house import House
            
            saved_count = 0
            for house_data in houses:
                try:
                    # 生成房源哈希
                    house_data['house_hash'] = self._generate_house_hash(house_data)
                    
                    # 过滤掉House模型中不存在的字段
                    valid_fields = {
                        'title', 'price', 'area', 'rooms', 'floor', 'building_type', 
                        'orientation', 'district', 'city', 'address', 'latitude', 'longitude',
                        'subway_distance', 'bus_stops', 'parking', 'schools', 'hospitals',
                        'shopping_centers', 'parks', 'decoration', 'heating', 
                        'air_conditioning', 'balcony', 'elevator', 'source', 'source_id',
                        'url', 'house_hash', 'is_duplicate', 'duplicate_group_id',
                        'price_rank_in_group', 'data_quality_score', 'last_verified',
                        'price_score', 'area_score', 'floor_score', 'transportation_score',
                        'house_type_score', 'overall_score'
                    }
                    
                    filtered_house_data = {k: v for k, v in house_data.items() if k in valid_fields}
                    
                    # 确保source字段正确设置
                    filtered_house_data['source'] = source
                    
                    # 检查是否已存在
                    existing = db.session.query(House).filter_by(
                        house_hash=filtered_house_data['house_hash']
                    ).first()
                    
                    if existing:
                        # 更新现有数据
                        for key, value in filtered_house_data.items():
                            if hasattr(existing, key) and key != 'id':
                                setattr(existing, key, value)
                        existing.updated_at = datetime.now()
                        existing.source = source  # 更新数据源
                    else:
                        # 创建新记录
                        house = House(**filtered_house_data)
                        house.calculate_data_quality_score()
                        db.session.add(house)
                    
                    saved_count += 1
                    
                except Exception as e:
                    logger.warning(f"保存房源数据失败: {e}")
                    continue
            
            db.session.commit()
            logger.info(f"成功保存 {saved_count} 条房源数据到数据库")
            return saved_count
            
        except Exception as e:
            logger.error(f"保存到数据库失败: {e}")
            db.session.rollback()
            return 0
    
    def _generate_house_hash(self, house_data: Dict) -> str:
        """生成房源哈希"""
        import hashlib
        
        key_info = f"{house_data.get('district', '')}_{house_data.get('address', '')}_{house_data.get('rooms', '')}_{int(house_data.get('area', 0))}_{house_data.get('building_type', '')}"
        return hashlib.sha256(key_info.encode('utf-8')).hexdigest()
    
    def _process_duplicates(self):
        """处理重复房源"""
        try:
            logger.info("开始处理重复房源...")
            
            # 查找重复房源
            duplicates = self.deduplication_service.find_duplicate_houses()
            
            if duplicates:
                # 清理重复数据
                result = self.deduplication_service.clean_duplicate_data()
                logger.info(f"重复房源处理完成: {result}")
            else:
                logger.info("未发现重复房源")
                
        except Exception as e:
            logger.error(f"处理重复房源失败: {e}")
    
    def run_manual_crawl(self, crawler_name: str, city: str = None, max_pages: int = 3, mock_config: Dict = None) -> Dict:
        """
        手动运行爬虫
        
        Args:
            crawler_name: 爬虫名称
            city: 城市名称
            max_pages: 最大页数
            mock_config: 模拟数据配置（仅用于mock爬虫）
            
        Returns:
            result: 爬虫运行结果
        """
        try:
            logger.info(f"手动启动爬虫: {crawler_name}")
            
            if crawler_name == 'beike':
                if city:
                    houses = self.crawlers['beike'].crawl_city_rentals(city, max_pages)
                else:
                    houses = self.crawlers['beike'].crawl_city_rentals('beijing', max_pages)
                    
            elif crawler_name == 'lianjia':
                if city:
                    houses = fetch_lianjia_data(city, max_pages)
                else:
                    houses = fetch_lianjia_data('beijing', max_pages)
                    
            elif crawler_name == 'mock':
                # 模拟数据爬虫支持详细配置
                if city:
                    mapped_city = self._map_city_name(city)
                    houses = self.crawlers['mock'].crawl_city_rentals(mapped_city, max_pages, mock_config)
                else:
                    houses = self.crawlers['mock'].crawl_city_rentals('beijing', max_pages, mock_config)
                    
            else:
                return {'success': False, 'error': f'不支持的爬虫: {crawler_name}'}
            
            if houses:
                # 去重处理
                deduplicated_houses = self.deduplication_service.deduplicate_houses(houses)
                
                # 保存到数据库
                saved_count = self._save_houses_to_db(deduplicated_houses, 'mock')
                
                return {
                    'success': True,
                    'crawler': crawler_name,
                    'city': city or 'beijing',
                    'total_found': len(houses),
                    'total_saved': saved_count,
                    'duplicates_removed': len(houses) - len(deduplicated_houses),
                    'message': f'爬虫 {crawler_name} 运行成功，找到 {len(houses)} 套房源，保存 {saved_count} 套'
                }
            else:
                return {
                    'success': False,
                    'error': f'爬虫 {crawler_name} 未找到房源数据'
                }
                
        except Exception as e:
            logger.error(f"爬虫 {crawler_name} 运行失败: {e}")
            return {
                'success': False,
                'error': f'爬虫 {crawler_name} 运行失败: {str(e)}'
            }
    
    def get_crawler_status(self) -> Dict:
        """获取爬虫状态"""
        try:
            status = {
                'is_running': self.is_running,
                'crawlers': {},
                'total_houses': 0,
                'source_statistics': {}
            }
            
            # 获取各爬虫状态
            for crawler_name, config in self.crawler_configs.items():
                status['crawlers'][crawler_name] = {
                    'enabled': config['enabled'],
                    'last_run': config['last_run'].isoformat() if config['last_run'] else None,
                    'next_run': self._calculate_next_run(config) if config['enabled'] else None
                }
            
            # 获取房源统计
            from models.house import House
            status['total_houses'] = House.query.count()
            
            # 获取数据源统计
            status['source_statistics'] = self.deduplication_service.get_source_statistics()
            
            return status
            
        except Exception as e:
            logger.error(f"获取爬虫状态失败: {e}")
            return {'error': str(e)}
    
    def _map_city_name(self, city: str) -> str:
        """
        映射城市名称到爬虫使用的城市代码
        
        Args:
            city: 城市名称（中文或英文）
            
        Returns:
            str: 城市代码
        """
        # 先尝试中文城市名映射
        if city in self.chinese_city_mapping:
            return self.chinese_city_mapping[city]
        
        # 再尝试英文城市名映射
        if city in self.city_mapping:
            return self.city_mapping[city]
        
        # 如果都不匹配，返回默认值
        logger.warning(f"未知的城市名称: {city}，使用默认城市: beijing")
        return 'beijing'
    
    def _calculate_next_run(self, config: Dict) -> str:
        """计算下次运行时间"""
        if config['last_run'] is None:
            return datetime.now().isoformat()
        
        next_run = config['last_run'] + timedelta(hours=config['interval_hours'])
        return next_run.isoformat()
    
    def update_crawler_config(self, crawler_name: str, config: Dict) -> bool:
        """更新爬虫配置"""
        try:
            if crawler_name not in self.crawler_configs:
                return False
            
            # 更新配置
            for key, value in config.items():
                if key in self.crawler_configs[crawler_name]:
                    self.crawler_configs[crawler_name][key] = value
            
            logger.info(f"更新爬虫配置: {crawler_name} -> {config}")
            return True
            
        except Exception as e:
            logger.error(f"更新爬虫配置失败: {e}")
            return False

def main():
    """测试函数"""
    manager = CrawlerManagerService()
    
    # 获取爬虫状态
    status = manager.get_crawler_status()
    print("爬虫状态:", status)
    
    # 手动运行贝壳爬虫
    result = manager.run_manual_crawl('beike', 'beijing', 2)
    print("爬取结果:", result)

if __name__ == "__main__":
    main()
