#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
贝壳找房租房数据爬虫
支持抓取北京、上海、广州、深圳等主要城市的租房数据
"""

import requests
import json
import time
import random
from datetime import datetime
from typing import List, Dict, Optional
import logging
from urllib.parse import urljoin, urlparse
import re

# 配置日志
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('beike_spider.log', encoding='utf-8'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

class BeikeSpider:
    """贝壳找房爬虫类"""
    
    def __init__(self):
        """初始化爬虫"""
        self.session = requests.Session()
        self.base_url = "https://www.ke.com"
        self.api_base = "https://www.ke.com/api"
        
        # 请求头
        self.headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
            'Accept-Encoding': 'gzip, deflate, br',
            'Connection': 'keep-alive',
            'Upgrade-Insecure-Requests': '1',
            'Sec-Fetch-Dest': 'document',
            'Sec-Fetch-Mode': 'navigate',
            'Sec-Fetch-Site': 'none',
            'Cache-Control': 'max-age=0'
        }
        
        # 城市配置
        self.city_configs = {
            'beijing': {
                'name': '北京',
                'code': '110000',
                'url': 'https://bj.ke.com',
                'districts': ['朝阳区', '海淀区', '西城区', '东城区', '丰台区', '石景山区', '昌平区', '大兴区', '通州区', '顺义区']
            },
            'shanghai': {
                'name': '上海',
                'code': '310000',
                'url': 'https://sh.ke.com',
                'districts': ['浦东新区', '黄浦区', '徐汇区', '长宁区', '静安区', '普陀区', '虹口区', '杨浦区', '闵行区', '宝山区']
            },
            'guangzhou': {
                'name': '广州',
                'code': '440100',
                'url': 'https://gz.ke.com',
                'districts': ['天河区', '越秀区', '荔湾区', '海珠区', '白云区', '黄埔区', '番禺区', '花都区', '南沙区', '从化区']
            },
            'shenzhen': {
                'name': '深圳',
                'code': '440300',
                'url': 'https://sz.ke.com',
                'districts': ['南山区', '福田区', '罗湖区', '宝安区', '龙岗区', '龙华区', '坪山区', '光明区', '盐田区', '大鹏新区']
            }
        }
        
        # 价格区间配置
        self.price_ranges = [
            (0, 3000), (3000, 5000), (5000, 8000), (8000, 12000), 
            (12000, 15000), (15000, 20000), (20000, 30000), (30000, 999999)
        ]
        
        # 面积区间配置
        self.area_ranges = [
            (0, 50), (50, 80), (80, 100), (100, 120), 
            (120, 150), (150, 200), (200, 999999)
        ]
        
        # 房间数配置
        self.room_configs = [1, 2, 3, 4, 5]
        
    def get_rental_list(self, city: str, district: str = None, 
                        price_range: tuple = None, area_range: tuple = None,
                        rooms: int = None, page: int = 1) -> List[Dict]:
        """
        获取租房列表
        
        Args:
            city: 城市代码
            district: 区域名称
            price_range: 价格区间 (min, max)
            area_range: 面积区间 (min, max)
            rooms: 房间数
            page: 页码
            
        Returns:
            房源列表
        """
        try:
            city_config = self.city_configs.get(city)
            if not city_config:
                logger.error(f"不支持的城市: {city}")
                return []
            
            # 构建搜索参数
            params = {
                'city': city_config['code'],
                'page': page,
                'limit': 30
            }
            
            if district:
                params['district'] = district
            if price_range:
                params['price_min'] = price_range[0]
                params['price_max'] = price_range[1]
            if area_range:
                params['area_min'] = area_range[0]
                params['area_max'] = area_range[1]
            if rooms:
                params['rooms'] = rooms
            
            # 构建搜索URL
            search_url = f"{city_config['url']}/zufang/"
            
            # 添加筛选条件到URL
            filters = []
            if district:
                filters.append(f"rs{district}")
            if price_range:
                filters.append(f"rt{price_range[0]}-{price_range[1]}")
            if area_range:
                filters.append(f"ra{area_range[0]}-{area_range[1]}")
            if rooms:
                filters.append(f"rb{rooms}室")
            
            if filters:
                search_url += "/".join(filters) + "/"
            
            if page > 1:
                search_url += f"pg{page}/"
            
            logger.info(f"搜索URL: {search_url}")
            
            # 发送请求
            response = self.session.get(search_url, headers=self.headers, timeout=30)
            response.raise_for_status()
            
            # 解析HTML
            houses = self._parse_rental_list(response.text, city_config['name'])
            
            logger.info(f"成功获取 {len(houses)} 条房源数据")
            return houses
            
        except Exception as e:
            logger.error(f"获取租房列表失败: {e}")
            return []
    
    def _parse_rental_list(self, html: str, city_name: str) -> List[Dict]:
        """解析租房列表HTML"""
        houses = []
        
        try:
            from bs4 import BeautifulSoup
            soup = BeautifulSoup(html, 'html.parser')
            
            # 尝试多种可能的房源列表选择器
            house_selectors = [
                '.content__list .content__list--item',
                '.house-list .house-item',
                '.rent-list .rent-item',
                '.list-item',
                '[data-component="list"] .item'
            ]
            
            house_elements = []
            for selector in house_selectors:
                house_elements = soup.select(selector)
                if house_elements:
                    logger.info(f"使用选择器 '{selector}' 找到 {len(house_elements)} 个房源元素")
                    break
            
            if not house_elements:
                # 如果CSS选择器都失败，尝试正则表达式
                logger.info("CSS选择器未找到房源，尝试正则表达式解析")
                houses = self._parse_with_regex(html, city_name)
                return houses
            
            for element in house_elements:
                try:
                    house_data = self._extract_house_from_element(element, city_name)
                    if house_data:
                        houses.append(house_data)
                except Exception as e:
                    logger.warning(f"解析房源元素失败: {e}")
                    continue
            
            logger.info(f"成功解析 {len(houses)} 条房源数据")
            return houses
            
        except Exception as e:
            logger.error(f"解析租房列表失败: {e}")
            return []
    
    def _parse_with_regex(self, html: str, city_name: str) -> List[Dict]:
        """使用正则表达式解析HTML"""
        houses = []
        
        try:
            # 尝试多种正则表达式模式
            patterns = [
                # 模式1: 标题-价格-地址
                r'<div[^>]*class="[^"]*title[^"]*"[^>]*>\s*<a[^>]*>([^<]+)</a>.*?<div[^>]*class="[^"]*price[^"]*"[^>]*>\s*<span[^>]*>(\d+)</span>.*?<div[^>]*class="[^"]*address[^"]*"[^>]*>\s*<span[^>]*>([^<]+)</span>',
                # 模式2: 简化的房源信息
                r'<a[^>]*href="([^"]*)"[^>]*>([^<]+)</a>.*?(\d+)\s*元/月',
                # 模式3: 更宽松的模式
                r'([^<>\n]{10,50})\s*(\d+)\s*元/月'
            ]
            
            for pattern in patterns:
                matches = re.findall(pattern, html, re.DOTALL | re.IGNORECASE)
                if matches:
                    logger.info(f"正则表达式模式匹配到 {len(matches)} 条数据")
                    for match in matches:
                        try:
                            if len(match) >= 3:
                                title = match[0].strip()
                                price = int(match[1])
                                address = match[2].strip()
                                
                                house_data = {
                                    'title': title,
                                    'price': price,
                                    'address': address,
                                    'city': city_name,
                                    'source': 'beike',
                                    'source_url': '',
                                    'crawled_at': datetime.now().isoformat(),
                                    'area': 0.0,
                                    'rooms': 1,
                                    'district': '未知区域',
                                    'building_type': '住宅',
                                    'orientation': '未知',
                                    'floor': '未知',
                                    'decoration': '未知',
                                    'heating': '未知',
                                    'air_conditioning': '未知',
                                    'balcony': '未知',
                                    'elevator': '未知',
                                    'subway_distance': 0,
                                    'bus_stops': 0,
                                    'parking': '未知',
                                    'schools': 0,
                                    'hospitals': 0,
                                    'shopping_centers': 0,
                                    'parks': 0
                                }
                                houses.append(house_data)
                        except Exception as e:
                            logger.warning(f"处理正则匹配结果失败: {e}")
                            continue
                    break
            
            return houses
            
        except Exception as e:
            logger.error(f"正则表达式解析失败: {e}")
            return []
    
    def _extract_house_from_element(self, element, city_name: str) -> Dict:
        """从HTML元素中提取房源信息"""
        try:
            # 提取标题
            title_element = element.select_one('.content__list--item--title, .title, .house-title, .item-title')
            title = title_element.get_text(strip=True) if title_element else '未知标题'
            
            # 提取价格
            price_element = element.select_one('.content__list--item-price, .price, .house-price, .item-price')
            price_text = price_element.get_text(strip=True) if price_element else '0'
            price = self._extract_price_from_text(price_text)
            
            # 提取地址
            address_element = element.select_one('.content__list--item--des, .address, .house-address, .item-address')
            address = address_element.get_text(strip=True) if address_element else '未知地址'
            
            # 提取面积和房间数
            area_text = address
            area = self._extract_area_from_text(area_text)
            rooms = self._extract_rooms_from_text(area_text)
            
            # 提取区域
            district = self._extract_district_from_text(address)
            
            house_data = {
                'title': title,
                'price': price,
                'address': address,
                'city': city_name,
                'source': 'beike',
                'source_url': '',
                'crawled_at': datetime.now().isoformat(),
                'area': area,
                'rooms': rooms,
                'district': district,
                'building_type': '住宅',
                'orientation': '未知',
                'floor': '未知',
                'decoration': '未知',
                'heating': '未知',
                'air_conditioning': '未知',
                'balcony': '未知',
                'elevator': '未知',
                'subway_distance': 0,
                'bus_stops': 0,
                'parking': '未知',
                'schools': 0,
                'hospitals': 0,
                'shopping_centers': 0,
                'parks': 0
            }
            
            return house_data
            
        except Exception as e:
            logger.warning(f"从元素提取房源信息失败: {e}")
            return None
    
    def _extract_price_from_text(self, text: str) -> float:
        """从文本中提取价格"""
        try:
            import re
            price_match = re.search(r'(\d+)', text)
            return float(price_match.group(1)) if price_match else 0.0
        except:
            return 0.0
    
    def _extract_area_from_text(self, text: str) -> float:
        """从文本中提取面积"""
        try:
            import re
            area_match = re.search(r'(\d+(?:\.\d+)?)\s*㎡', text)
            return float(area_match.group(1)) if area_match else 0.0
        except:
            return 0.0
    
    def _extract_rooms_from_text(self, text: str) -> int:
        """从文本中提取房间数"""
        try:
            import re
            room_match = re.search(r'(\d+)室', text)
            return int(room_match.group(1)) if room_match else 1
        except:
            return 1
    
    def _extract_district_from_text(self, text: str) -> str:
        """从文本中提取区域"""
        try:
            import re
            district_match = re.search(r'([^·\s]+区)', text)
            return district_match.group(1) if district_match else '未知区域'
        except:
            return '未知区域'
    
    def get_house_detail(self, house_url: str) -> Optional[Dict]:
        """获取房源详细信息"""
        try:
            response = self.session.get(house_url, headers=self.headers, timeout=30)
            response.raise_for_status()
            
            # 解析详情页
            details = self._parse_house_detail(response.text)
            details['source_url'] = house_url
            
            return details
            
        except Exception as e:
            logger.error(f"获取房源详情失败: {e}")
            return None
    
    def _parse_house_detail(self, html: str) -> Dict:
        """解析房源详情页"""
        details = {}
        
        try:
            # 提取经纬度
            lat_match = re.search(r'"latitude":"([^"]+)"', html)
            lng_match = re.search(r'"longitude":"([^"]+)"', html)
            
            if lat_match and lng_match:
                details['latitude'] = float(lat_match.group(1))
                details['longitude'] = float(lng_match.group(1))
            
            # 提取地铁距离
            subway_match = re.search(r'距([^站]+)站(\d+(?:\.\d+)?)米', html)
            if subway_match:
                details['subway_station'] = subway_match.group(1)
                details['subway_distance'] = float(subway_match.group(2))
            
            # 提取更多设施信息
            # 这里可以根据实际HTML结构进行扩展
            
        except Exception as e:
            logger.warning(f"解析详情页失败: {e}")
        
        return details
    
    def crawl_city_rentals(self, city: str, max_pages: int = 10) -> List[Dict]:
        """爬取指定城市的租房数据"""
        all_houses = []
        
        try:
            logger.info(f"开始爬取 {city} 的租房数据...")
            
            for page in range(1, max_pages + 1):
                logger.info(f"正在爬取第 {page} 页...")
                
                houses = self.get_rental_list(city, page=page)
                if not houses:
                    logger.warning(f"第 {page} 页没有数据，停止爬取")
                    break
                
                all_houses.extend(houses)
                
                # 随机延迟，避免被封
                time.sleep(random.uniform(1, 3))
                
                # 如果数据量较少，可能已经到最后一页
                if len(houses) < 20:
                    break
            
            logger.info(f"爬取完成，共获取 {len(all_houses)} 条房源数据")
            return all_houses
            
        except Exception as e:
            logger.error(f"爬取城市数据失败: {e}")
            return all_houses
    
    def save_to_database(self, houses: List[Dict], db_session):
        """保存房源数据到数据库"""
        try:
            from models.house import House
            
            saved_count = 0
            for house_data in houses:
                try:
                    # 检查是否已存在
                    existing = db_session.query(House).filter_by(
                        source='beike',
                        source_id=house_data.get('source_id')
                    ).first()
                    
                    if existing:
                        # 更新现有数据
                        for key, value in house_data.items():
                            if hasattr(existing, key):
                                setattr(existing, key, value)
                        existing.updated_at = datetime.now()
                    else:
                        # 创建新记录
                        house = House(**house_data)
                        house.house_hash = house.generate_house_hash()
                        house.calculate_data_quality_score()
                        db_session.add(house)
                    
                    saved_count += 1
                    
                except Exception as e:
                    logger.warning(f"保存房源数据失败: {e}")
                    continue
            
            db_session.commit()
            logger.info(f"成功保存 {saved_count} 条房源数据")
            
        except Exception as e:
            logger.error(f"保存到数据库失败: {e}")
            db_session.rollback()

def main():
    """主函数 - 测试爬虫"""
    spider = BeikeSpider()
    
    # 测试爬取北京租房数据
    houses = spider.crawl_city_rentals('beijing', max_pages=3)
    
    print(f"爬取完成，共获取 {len(houses)} 条房源数据")
    
    # 显示前几条数据
    for i, house in enumerate(houses[:5]):
        print(f"\n房源 {i+1}:")
        print(f"标题: {house.get('title')}")
        print(f"价格: {house.get('price')}元/月")
        print(f"地址: {house.get('address')}")
        print(f"面积: {house.get('area')}㎡")
        print(f"房间数: {house.get('rooms')}室")

if __name__ == "__main__":
    main()
