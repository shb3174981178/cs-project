#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
行政边界服务
用于获取真实的行政边界数据并生成符合边界的坐标
"""

import requests
import random
import logging
from typing import Dict, List, Tuple, Optional
import json

logger = logging.getLogger(__name__)

class BoundaryService:
    """行政边界服务类"""
    
    def __init__(self):
        """初始化边界服务"""
        self.city_codes = {
            '北京': '110000',
            '上海': '310000', 
            '广州': '440100',
            '深圳': '440300'
        }
        
        # 缓存边界数据
        self.boundary_cache = {}
        
        # 城市中心坐标（备用）
        self.city_centers = {
            '北京': (39.9042, 116.4074),
            '上海': (31.2304, 121.4737),
            '广州': (23.1291, 113.2644),
            '深圳': (22.5431, 114.0579)
        }
    
    def get_city_boundaries(self, city_name: str) -> Dict:
        """
        获取城市的所有区域边界数据
        
        Args:
            city_name: 城市名称（中文）
            
        Returns:
            boundaries: 区域边界数据字典
        """
        if city_name in self.boundary_cache:
            return self.boundary_cache[city_name]
        
        city_code = self.city_codes.get(city_name)
        if not city_code:
            logger.warning(f"未找到城市代码: {city_name}")
            return {}
        
        try:
            # 从阿里云数据可视化获取边界数据
            url = f"https://geo.datav.aliyun.com/areas_v3/bound/{city_code}_full.json"
            response = requests.get(url, timeout=10)
            response.raise_for_status()
            
            data = response.json()
            boundaries = {}
            
            # 解析GeoJSON数据
            for feature in data.get('features', []):
                properties = feature.get('properties', {})
                geometry = feature.get('geometry', {})
                
                if geometry.get('type') == 'MultiPolygon':
                    coordinates = geometry.get('coordinates', [])
                    if coordinates and coordinates[0]:  # MultiPolygon的第一个多边形
                        # 提取区域信息
                        name = properties.get('name', '')
                        adcode = properties.get('adcode', '')
                        center = properties.get('center', [0, 0])  # [lng, lat]
                        
                        # 添加"区"后缀以保持一致性
                        if not name.endswith('区'):
                            name = f"{name}区"
                        
                        # 转换坐标格式：从[lng, lat]转换为[lat, lng]用于计算
                        polygon_coords = coordinates[0][0]  # 第一个多边形的外环
                        
                        boundaries[name] = {
                            'name': name,
                            'fullname': properties.get('name', ''),
                            'code': adcode,
                            'coordinates': polygon_coords,  # 保持[lng, lat]格式用于射线法
                            'center': (center[1], center[0])  # 转换为(lat, lng)格式
                        }
            
            # 缓存数据
            self.boundary_cache[city_name] = boundaries
            logger.info(f"成功获取{city_name}的边界数据，共{len(boundaries)}个区域")
            
            return boundaries
            
        except Exception as e:
            logger.error(f"获取{city_name}边界数据失败: {e}")
            return {}
    
    def _calculate_polygon_center(self, coordinates: List[List[float]]) -> Tuple[float, float]:
        """
        计算多边形中心点
        
        Args:
            coordinates: 多边形坐标点列表 [[lng, lat], ...]
            
        Returns:
            center: 中心点坐标 (lat, lng)
        """
        if not coordinates:
            return (0, 0)
        
        # 计算质心
        total_lat = 0
        total_lng = 0
        count = len(coordinates)
        
        for coord in coordinates:
            lng, lat = coord
            total_lat += lat
            total_lng += lng
        
        center_lat = total_lat / count
        center_lng = total_lng / count
        
        return (center_lat, center_lng)
    
    def is_point_in_polygon(self, point: Tuple[float, float], polygon_coords: List[List[float]]) -> bool:
        """
        判断点是否在多边形内（射线法）
        
        Args:
            point: 点坐标 (lat, lng)
            polygon_coords: 多边形坐标 [[lng, lat], ...]
            
        Returns:
            is_inside: 是否在多边形内
        """
        if not polygon_coords:
            return False
        
        lat, lng = point
        inside = False
        
        j = len(polygon_coords) - 1
        for i in range(len(polygon_coords)):
            xi, yi = polygon_coords[i]  # xi=lng, yi=lat
            xj, yj = polygon_coords[j]  # xj=lng, yj=lat
            
            if ((yi > lat) != (yj > lat)) and (lng < (xj - xi) * (lat - yi) / (yj - yi) + xi):
                inside = not inside
            j = i
        
        return inside
    
    def generate_point_in_district(self, city_name: str, district_name: str, max_attempts: int = 100) -> Tuple[float, float]:
        """
        在指定区域内生成随机点
        
        Args:
            city_name: 城市名称
            district_name: 区域名称
            max_attempts: 最大尝试次数
            
        Returns:
            point: 生成的坐标点 (lat, lng)
        """
        # 获取城市边界数据
        boundaries = self.get_city_boundaries(city_name)
        district_boundary = boundaries.get(district_name)
        
        if not district_boundary:
            logger.warning(f"未找到{district_name}的边界数据，使用默认中心点")
            # 使用城市中心点
            center_lat, center_lng = self.city_centers.get(city_name, (39.9042, 116.4074))
            return (
                center_lat + random.uniform(-0.02, 0.02),
                center_lng + random.uniform(-0.02, 0.02)
            )
        
        coordinates = district_boundary['coordinates']
        center = district_boundary['center']
        
        # 计算边界框
        lats = [coord[1] for coord in coordinates]
        lngs = [coord[0] for coord in coordinates]
        
        min_lat, max_lat = min(lats), max(lats)
        min_lng, max_lng = min(lngs), max(lngs)
        
        # 在边界框内生成随机点，直到找到在多边形内的点
        for _ in range(max_attempts):
            lat = random.uniform(min_lat, max_lat)
            lng = random.uniform(min_lng, max_lng)
            
            if self.is_point_in_polygon((lat, lng), coordinates):
                return (lat, lng)
        
        # 如果无法生成在多边形内的点，返回中心点
        logger.warning(f"无法在{district_name}内生成有效点，使用中心点")
        return center
    
    def get_district_center(self, city_name: str, district_name: str) -> Tuple[float, float]:
        """
        获取区域中心点
        
        Args:
            city_name: 城市名称
            district_name: 区域名称
            
        Returns:
            center: 中心点坐标 (lat, lng)
        """
        boundaries = self.get_city_boundaries(city_name)
        district_boundary = boundaries.get(district_name)
        
        if district_boundary:
            return district_boundary['center']
        else:
            # 使用城市中心点
            return self.city_centers.get(city_name, (39.9042, 116.4074))

# 全局实例
boundary_service = BoundaryService()
