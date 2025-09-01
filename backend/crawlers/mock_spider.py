#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
模拟爬虫
由于网站反爬虫机制，创建模拟数据用于演示系统功能
"""

import random
from datetime import datetime
from typing import List, Dict
import logging
import time
import sys
import os

# 添加services目录到路径
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'services'))
from boundary_service import boundary_service

logger = logging.getLogger(__name__)

class MockSpider:
    """模拟爬虫类"""
    
    def __init__(self):
        """初始化模拟爬虫"""
        self.cities = {
            'beijing': '北京',
            'shanghai': '上海',
            'guangzhou': '广州',
            'shenzhen': '深圳'
        }
        
        self.districts = {
            'beijing': ['朝阳区', '海淀区', '西城区', '东城区', '丰台区', '石景山区', '昌平区', '大兴区', '通州区', '顺义区', '房山区', '门头沟区', '怀柔区', '平谷区', '密云区', '延庆区'],
            'shanghai': ['黄浦区', '徐汇区', '长宁区', '静安区', '普陀区', '虹口区', '杨浦区', '闵行区', '宝山区', '嘉定区', '浦东新区', '金山区', '松江区', '青浦区', '奉贤区', '崇明区'],
            'guangzhou': ['越秀区', '海珠区', '荔湾区', '天河区', '白云区', '黄埔区', '番禺区', '花都区', '南沙区', '从化区', '增城区'],
            'shenzhen': ['福田区', '罗湖区', '南山区', '宝安区', '龙岗区', '盐田区', '龙华区', '坪山区', '光明区']
        }
        
        # 为每个城市的各个区域配置真实的地理坐标范围
        self.district_coordinates = {
            'beijing': {
                '朝阳区': {'lat': (39.85, 40.05), 'lng': (116.35, 116.55)},
                '海淀区': {'lat': (39.90, 40.10), 'lng': (116.25, 116.45)},
                '西城区': {'lat': (39.88, 39.95), 'lng': (116.35, 116.42)},
                '东城区': {'lat': (39.88, 39.95), 'lng': (116.40, 116.47)},
                '丰台区': {'lat': (39.80, 39.95), 'lng': (116.25, 116.40)},
                '石景山区': {'lat': (39.85, 39.95), 'lng': (116.15, 116.25)},
                '昌平区': {'lat': (40.00, 40.20), 'lng': (116.20, 116.40)},
                '大兴区': {'lat': (39.60, 39.80), 'lng': (116.30, 116.50)},
                '通州区': {'lat': (39.80, 40.00), 'lng': (116.50, 116.70)},
                '顺义区': {'lat': (40.00, 40.20), 'lng': (116.50, 116.70)},
                '房山区': {'lat': (39.60, 39.80), 'lng': (116.00, 116.20)},
                '门头沟区': {'lat': (39.90, 40.10), 'lng': (115.80, 116.00)},
                '怀柔区': {'lat': (40.20, 40.40), 'lng': (116.50, 116.70)},
                '平谷区': {'lat': (40.00, 40.20), 'lng': (116.80, 117.00)},
                '密云区': {'lat': (40.30, 40.50), 'lng': (116.70, 116.90)},
                '延庆区': {'lat': (40.40, 40.60), 'lng': (115.80, 116.00)}
            },
            'shanghai': {
                '黄浦区': {'lat': (31.20, 31.25), 'lng': (121.45, 121.50)},
                '徐汇区': {'lat': (31.15, 31.25), 'lng': (121.40, 121.50)},
                '长宁区': {'lat': (31.20, 31.30), 'lng': (121.35, 121.45)},
                '静安区': {'lat': (31.20, 31.30), 'lng': (121.40, 121.50)},
                '普陀区': {'lat': (31.20, 31.30), 'lng': (121.30, 121.40)},
                '虹口区': {'lat': (31.25, 31.35), 'lng': (121.45, 121.55)},
                '杨浦区': {'lat': (31.25, 31.35), 'lng': (121.50, 121.60)},
                '闵行区': {'lat': (31.00, 31.20), 'lng': (121.30, 121.50)},
                '宝山区': {'lat': (31.30, 31.50), 'lng': (121.40, 121.60)},
                '嘉定区': {'lat': (31.30, 31.50), 'lng': (121.20, 121.40)},
                '浦东新区': {'lat': (31.00, 31.30), 'lng': (121.50, 121.80)},
                '金山区': {'lat': (30.70, 30.90), 'lng': (121.20, 121.40)},
                '松江区': {'lat': (30.90, 31.10), 'lng': (121.10, 121.30)},
                '青浦区': {'lat': (31.10, 31.30), 'lng': (120.90, 121.10)},
                '奉贤区': {'lat': (30.80, 31.00), 'lng': (121.40, 121.60)},
                '崇明区': {'lat': (31.50, 31.70), 'lng': (121.30, 121.50)}
            },
            'guangzhou': {
                '越秀区': {'lat': (23.10, 23.15), 'lng': (113.25, 113.30)},
                '海珠区': {'lat': (23.05, 23.15), 'lng': (113.25, 113.35)},
                '荔湾区': {'lat': (23.10, 23.15), 'lng': (113.20, 113.30)},
                '天河区': {'lat': (23.10, 23.20), 'lng': (113.30, 113.40)},
                '白云区': {'lat': (23.15, 23.35), 'lng': (113.20, 113.40)},
                '黄埔区': {'lat': (23.00, 23.20), 'lng': (113.40, 113.60)},
                '番禺区': {'lat': (22.90, 23.10), 'lng': (113.30, 113.50)},
                '花都区': {'lat': (23.30, 23.50), 'lng': (113.10, 113.30)},
                '南沙区': {'lat': (22.70, 22.90), 'lng': (113.40, 113.60)},
                '从化区': {'lat': (23.50, 23.70), 'lng': (113.40, 113.60)},
                '增城区': {'lat': (23.20, 23.40), 'lng': (113.60, 113.80)}
            },
            'shenzhen': {
                '福田区': {'lat': (22.50, 22.60), 'lng': (114.00, 114.10)},
                '罗湖区': {'lat': (22.50, 22.60), 'lng': (114.10, 114.20)},
                '南山区': {'lat': (22.45, 22.55), 'lng': (113.90, 114.00)},
                '宝安区': {'lat': (22.50, 22.70), 'lng': (113.80, 114.00)},
                '龙岗区': {'lat': (22.60, 22.80), 'lng': (114.10, 114.30)},
                '盐田区': {'lat': (22.50, 22.60), 'lng': (114.20, 114.30)},
                '龙华区': {'lat': (22.60, 22.80), 'lng': (114.00, 114.20)},
                '坪山区': {'lat': (22.70, 22.90), 'lng': (114.30, 114.50)},
                '光明区': {'lat': (22.70, 22.90), 'lng': (113.90, 114.10)}
            }
        }
        
        # 为每个城市配置专门的街道名称
        self.city_streets = {
            'beijing': [
                '建国路', '复兴路', '长安街', '中关村大街', '西单大街', '王府井大街',
                '东直门大街', '西直门大街', '前门大街', '天安门大街', '景山前街', '地安门大街',
                '朝阳门外大街', '建国门外大街', '复兴门外大街', '阜成门外大街'
            ],
            'shanghai': [
                '南京路', '淮海路', '外滩', '陆家嘴', '人民广场', '徐家汇',
                '静安寺路', '衡山路', '陕西南路', '巨鹿路', '富民路', '长乐路',
                '新天地', '田子坊', '豫园路', '城隍庙路'
            ],
            'guangzhou': [
                '天河路', '北京路', '中山路', '江南大道', '珠江路', '环市路',
                '体育西路', '体育东路', '林和路', '华穗路', '金穗路', '花城大道',
                '猎德大道', '冼村路', '员村路', '棠下路'
            ],
            'shenzhen': [
                '深南大道', '福田路', '罗湖路', '南山路', '宝安路', '龙岗路',
                '华强北路', '华强南路', '振华路', '振中路', '振华路', '振中路',
                '红荔路', '红荔路', '红荔路', '红荔路'
            ]
        }
        
        self.building_types = ['住宅', '公寓', '别墅', '平房']
        self.orientations = ['东', '南', '西', '北', '东南', '西南', '东北', '西北']
        self.decorations = ['精装', '简装', '毛坯', '豪装']
        self.heating_types = ['集中供暖', '自采暖', '地暖', '空调']
        self.air_conditioning = ['有', '无']
        self.balcony = ['有', '无']
        self.elevator = ['有', '无']
        self.parking = ['有', '无']
        
        # 房源标题模板
        self.title_templates = [
            "{rooms}室{rooms}厅{rooms}卫 {area}㎡ {orientation}向 {decoration}",
            "{rooms}室{rooms}厅{rooms}卫 {area}㎡ {orientation}向 {decoration} {building_type}",
            "{rooms}室{rooms}厅{rooms}卫 {area}㎡ {orientation}向 {decoration} {building_type}出租",
            "{rooms}室{rooms}厅{rooms}卫 {area}㎡ {orientation}向 {decoration} {building_type}整租",
            "{rooms}室{rooms}厅{rooms}卫 {area}㎡ {orientation}向 {decoration} {building_type}精装修",
            "{rooms}室{rooms}厅{rooms}卫 {area}㎡ {orientation}向 {decoration} {building_type}拎包入住"
        ]
        
        # 地址模板
        self.address_templates = [
            "{district}{random_street}",
            "{district}{random_street}{random_number}号",
            "{district}{random_street}{random_number}号院",
            "{district}{random_street}{random_number}号楼",
            "{district}{random_street}{random_number}号小区"
        ]
        
        # 保留全局街道名称作为备用（向后兼容）
        self.streets = [
            '建国路', '复兴路', '长安街', '中关村大街', '西单大街', '王府井大街',
            '南京路', '淮海路', '外滩', '陆家嘴', '人民广场', '徐家汇',
            '天河路', '北京路', '中山路', '江南大道', '珠江路', '环市路',
            '深南大道', '福田路', '罗湖路', '南山路', '宝安路', '龙岗路'
        ]
    
    def _generate_coordinates_for_district(self, city: str, district: str) -> tuple:
        """为指定区域生成真实的地理坐标"""
        # 将英文城市代码转换为中文城市名
        city_name_map = {
            'beijing': '北京',
            'shanghai': '上海',
            'guangzhou': '广州',
            'shenzhen': '深圳'
        }
        city_name = city_name_map.get(city, '北京')
        
        try:
            # 使用边界服务生成符合真实行政边界的坐标
            lat, lng = boundary_service.generate_point_in_district(city_name, district)
            return (round(lat, 6), round(lng, 6))
        except Exception as e:
            logger.warning(f"使用边界服务生成坐标失败，回退到默认方法: {e}")
            # 回退到原来的方法
            city_coords = self.district_coordinates.get(city, {})
            district_coords = city_coords.get(district, {})
            
            if not district_coords:
                # 如果没有找到具体区域坐标，使用城市中心坐标
                city_centers = {
                    'beijing': (39.9042, 116.4074),
                    'shanghai': (31.2304, 121.4737),
                    'guangzhou': (23.1291, 113.2644),
                    'shenzhen': (22.5431, 114.0579)
                }
                center_lat, center_lng = city_centers.get(city, (39.9042, 116.4074))
                # 在中心点附近随机生成坐标
                lat = center_lat + random.uniform(-0.05, 0.05)
                lng = center_lng + random.uniform(-0.05, 0.05)
            else:
                # 在区域坐标范围内随机生成
                lat = random.uniform(district_coords['lat'][0], district_coords['lat'][1])
                lng = random.uniform(district_coords['lng'][0], district_coords['lng'][1])
            
            return (round(lat, 6), round(lng, 6))

    def generate_mock_houses(self, city: str, count: int = 20) -> List[Dict]:
        """生成模拟房源数据"""
        houses = []
        city_name = self.cities.get(city, '北京')
        city_districts = self.districts.get(city, self.districts['beijing'])
        
        for i in range(count):
            # 随机生成房源信息
            rooms = random.randint(1, 4)
            area = random.randint(30, 150)
            price = self._calculate_price(area, rooms, city)
            district = random.choice(city_districts)
            building_type = random.choice(self.building_types)
            orientation = random.choice(self.orientations)
            decoration = random.choice(self.decorations)
            heating = random.choice(self.heating_types)
            has_ac = random.choice(self.air_conditioning)
            has_balcony = random.choice(self.balcony)
            has_elevator = random.choice(self.elevator)
            has_parking = random.choice(self.parking)
            
            # 生成标题
            title = random.choice(self.title_templates).format(
                rooms=rooms,
                area=area,
                orientation=orientation,
                decoration=decoration,
                building_type=building_type
            )
            
            # 生成地址（使用城市特定的街道）
            address = self._generate_address_for_city(district, city)
            
            # 为指定区域生成真实的地理坐标
            latitude, longitude = self._generate_coordinates_for_district(city, district)
            
            # 生成房源数据
            house_data = {
                'title': title,
                'price': price,
                'area': area,
                'rooms': rooms,
                'city': city_name,  # 添加城市字段
                'district': district,
                'address': address,
                'latitude': latitude,
                'longitude': longitude,
                'source': 'mock',
                'source_id': f'mock_{random.randint(10000, 99999)}',
                'url': f'https://mock.example.com/house/{random.randint(10000, 99999)}',
                'building_type': building_type,
                'orientation': orientation,
                'floor': f'{random.randint(1, 30)}层',
                'decoration': decoration,
                'heating': heating,
                'air_conditioning': has_ac == '有',
                'balcony': has_balcony == '有',
                'elevator': has_elevator == '有',
                'subway_distance': random.randint(0, 2000),
                'bus_stops': random.randint(0, 10),
                'parking': has_parking == '有',
                'schools': random.randint(0, 5),
                'hospitals': random.randint(0, 3),
                'shopping_centers': random.randint(0, 5),
                'parks': random.randint(0, 3)
            }
            
            houses.append(house_data)
        
        return houses
    
    def _generate_address_for_city(self, district: str, city_code: str) -> str:
        """为特定城市生成地址"""
        # 获取城市特定的街道名称
        city_specific_streets = self.city_streets.get(city_code, self.streets)
        
        # 选择地址模板
        template = random.choice(self.address_templates)
        
        # 从城市特定的街道中选择
        street = random.choice(city_specific_streets)
        number = random.randint(1, 999)
        
        return template.format(
            district=district,
            random_street=street,
            random_number=number
        )
    
    def _calculate_price(self, area: int, rooms: int, city: str) -> float:
        """根据面积、房间数和城市计算价格"""
        # 基础价格（每平米月租金）
        base_prices = {
            'beijing': 80,
            'shanghai': 75,
            'guangzhou': 60,
            'shenzhen': 70
        }
        
        base_price = base_prices.get(city, 60)
        
        # 根据房间数调整
        room_multiplier = {1: 1.0, 2: 1.8, 3: 2.5, 4: 3.0}
        multiplier = room_multiplier.get(rooms, 1.0)
        
        # 计算基础价格
        price = area * base_price * multiplier
        
        # 添加随机波动
        price = price * random.uniform(0.8, 1.2)
        
        # 确保价格合理
        min_price = 1500
        max_price = 15000
        price = max(min_price, min(max_price, price))
        
        return round(price, 0)
    
    def crawl_city_rentals(self, city: str, max_pages: int = 3, config: Dict = None) -> List[Dict]:
        """
        爬取城市租房信息
        
        Args:
            city: 城市代码
            max_pages: 最大页数
            config: 模拟数据配置
            
        Returns:
            houses: 房源列表
        """
        if config is None:
            config = {}
        
        # 从配置中获取参数，如果没有则使用默认值
        count = config.get('count', max_pages * 20)  # 默认每页20套
        quality = config.get('quality', 'high')
        price_range = config.get('price_range', 'realistic')
        area_range = config.get('area_range', 'realistic')
        features = config.get('features', [])
        
        print(f"生成模拟数据: 城市={city}, 数量={count}, 质量={quality}, 价格范围={price_range}, 面积范围={area_range}")
        
        # 生成房源数据
        houses = self.generate_mock_houses_with_config(
            city, count, quality, price_range, area_range, features
        )
        
        return houses
    
    def generate_mock_houses_with_config(self, city: str, count: int, quality: str, 
                                       price_range: str, area_range: str, features: List[str]) -> List[Dict]:
        """根据配置生成模拟房源数据"""
        houses = []
        city_name = self.cities.get(city, '北京')
        city_districts = self.districts.get(city, self.districts['beijing'])
        
        # 根据质量调整数据完整性
        quality_multiplier = {'low': 0.3, 'medium': 0.7, 'high': 1.0}
        completeness = quality_multiplier.get(quality, 1.0)
        
        # 根据价格范围调整价格生成策略
        price_strategies = {
            'low': lambda area, rooms, city: random.randint(1000, 5000),
            'medium': lambda area, rooms, city: random.randint(3000, 8000),
            'high': lambda area, rooms, city: random.randint(5000, 15000),
            'realistic': self._calculate_price
        }
        price_func = price_strategies.get(price_range, self._calculate_price)
        
        # 根据面积范围调整面积生成策略
        area_strategies = {
            'small': lambda rooms: random.randint(20, 60),
            'medium': lambda rooms: random.randint(50, 100),
            'large': lambda rooms: random.randint(80, 150),
            'realistic': lambda rooms: random.randint(30, 150)
        }
        area_func = area_strategies.get(area_range, lambda rooms: random.randint(30, 150))
        
        for i in range(count):
            # 随机生成房源信息
            rooms = random.randint(1, 4)
            area = area_func(rooms)
            price = price_func(area, rooms, city)
            district = random.choice(city_districts)
            building_type = random.choice(self.building_types)
            orientation = random.choice(self.orientations)
            decoration = random.choice(self.decorations)
            heating = random.choice(self.heating_types)
            has_ac = random.choice(self.air_conditioning)
            has_balcony = random.choice(self.balcony)
            has_elevator = random.choice(self.elevator)
            has_parking = random.choice(self.parking)
            
            # 根据质量决定是否包含某些字段
            house_data = {
                'title': self._generate_title(rooms, area, orientation, decoration, building_type),
                'price': price,
                'area': area,
                'rooms': rooms,
                'city': city_name,  # 添加城市字段
                'district': district,
                'address': self._generate_address_for_city(district, city),  # 使用城市特定的地址生成
                'building_type': building_type,
                'orientation': orientation,
                'floor': f"{random.randint(1, 30)}层",
                'decoration': decoration,
                'heating': heating,
                'air_conditioning': has_ac == '有',
                'balcony': has_balcony == '有',
                'source': 'mock',
                'source_id': f'mock_{city}_{i}_{int(time.time())}',
                'url': f'https://mock.example.com/house/{city}_{i}',
                'created_at': datetime.now().isoformat(),
                'updated_at': datetime.now().isoformat()
            }
            
            # 根据质量添加额外字段
            if completeness > 0.5:
                # 为指定区域生成真实的地理坐标
                latitude, longitude = self._generate_coordinates_for_district(city, district)
                house_data.update({
                    'latitude': latitude,
                    'longitude': longitude,
                    'subway_distance': random.randint(100, 2000),
                    'elevator': has_elevator == '有',
                    'parking': has_parking == '有'
                })
            
            if completeness > 0.8:
                house_data.update({
                    'description': self._generate_description(house_data),
                    'tags': self._generate_tags(features),
                    'images': self._generate_images(house_data),
                    'contact_phone': f"1{random.randint(3, 9)}{random.randint(100000000, 999999999)}",
                    'contact_name': random.choice(['张先生', '李女士', '王经理', '陈顾问'])
                })
            
            houses.append(house_data)
        
        return houses
    
    def _generate_title(self, rooms: int, area: int, orientation: str, decoration: str, building_type: str) -> str:
        """生成房源标题"""
        template = random.choice(self.title_templates)
        return template.format(
            rooms=rooms,
            area=area,
            orientation=orientation,
            decoration=decoration,
            building_type=building_type
        )
    
    def _generate_address(self, district: str) -> str:
        """生成房源地址（保留向后兼容）"""
        template = random.choice(self.address_templates)
        street = random.choice(self.streets)
        number = random.randint(1, 999)
        return template.format(
            district=district,
            random_street=street,
            random_number=number
        )
    
    def _generate_description(self, house_data: Dict) -> str:
        """生成房源描述"""
        descriptions = [
            f"位于{house_data['district']}的{house_data['building_type']}，{house_data['rooms']}室{house_data['rooms']}厅，面积{house_data['area']}㎡。",
            f"房屋朝向{house_data['orientation']}，{house_data['decoration']}装修，{house_data['heating']}。",
            f"交通便利，配套设施齐全，适合居住。",
            f"房东直租，无中介费，价格实惠。",
            f"拎包入住，家具家电齐全。"
        ]
        return "".join(random.sample(descriptions, min(3, len(descriptions))))
    
    def _generate_tags(self, features: List[str]) -> List[str]:
        """生成房源标签"""
        base_tags = ['整租', '精装修', '交通便利']
        feature_tags = []
        
        feature_mapping = {
            'subway': '地铁房',
            'school': '学区房',
            'park': '公园房',
            'shopping': '商圈房',
            'hospital': '医院房',
            'airport': '机场房'
        }
        
        for feature in features:
            if feature in feature_mapping:
                feature_tags.append(feature_mapping[feature])
        
        return base_tags + feature_tags
    
    def _generate_images(self, house_data: Dict) -> List[str]:
        """生成房源图片URL"""
        image_count = random.randint(3, 8)
        images = []
        for i in range(image_count):
            images.append(f"https://mock.example.com/images/{house_data['district']}_{house_data['rooms']}室_{i}.jpg")
        return images

def fetch_mock_data(city='bj', pages=1):
    """模拟链家数据格式的函数"""
    city_mapping = {'bj': 'beijing', 'sh': 'shanghai', 'gz': 'guangzhou', 'sz': 'shenzhen'}
    city_code = city_mapping.get(city, 'beijing')
    
    spider = MockSpider()
    houses = spider.crawl_city_rentals(city_code, pages)
    
    # 转换为链家格式
    lianjia_houses = []
    for house in houses:
        lianjia_house = {
            'title': house['title'],
            'price': f"{int(house['price'])}元/月",
            'area': f"{house['area']}㎡ {house['rooms']}室{house['rooms']}厅 {house['district']}",
            'source': 'lianjia'
        }
        lianjia_houses.append(lianjia_house)
    
    return lianjia_houses

if __name__ == "__main__":
    # 测试模拟爬虫
    spider = MockSpider()
    houses = spider.crawl_city_rentals('beijing', 2)
    
    print(f"生成 {len(houses)} 条模拟房源数据")
    for i, house in enumerate(houses[:3]):
        print(f"{i+1}. {house['title']}")
        print(f"   价格: {house['price']}元/月")
        print(f"   地址: {house['address']}")
        print("---")
