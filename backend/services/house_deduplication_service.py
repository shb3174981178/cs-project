#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
房源去重服务
处理重复房源识别、对比和清理
"""

from typing import List, Dict, Tuple, Optional
from sqlalchemy import and_, or_, func
from models.house import House
from app import db
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

class HouseDeduplicationService:
    """房源去重和对比服务"""
    
    def __init__(self):
        """初始化服务"""
        pass
    
    def find_duplicate_houses(self, similarity_threshold: float = 0.8) -> List[Dict]:
        """
        查找重复房源
        
        Args:
            similarity_threshold: 相似度阈值
            
        Returns:
            重复房源组列表
        """
        try:
            # 基于地址、房间数、面积等关键信息查找重复房源
            duplicate_groups = []
            
            # 查询所有房源，按关键信息分组
            houses = House.query.all()
            
            # 创建房源组
            house_groups = {}
            
            for house in houses:
                # 生成房源组键
                group_key = self._generate_group_key(house)
                
                if group_key not in house_groups:
                    house_groups[group_key] = []
                
                house_groups[group_key].append(house)
            
            # 筛选出有重复的组
            for group_key, houses_in_group in house_groups.items():
                if len(houses_in_group) > 1:
                    # 计算组内房源的相似度
                    similar_houses = self._calculate_similarity(houses_in_group, similarity_threshold)
                    
                    if len(similar_houses) > 1:
                        # 按价格排序，价格低的在前
                        similar_houses.sort(key=lambda x: x.price)
                        
                        # 标记重复房源
                        self._mark_duplicate_houses(similar_houses, group_key)
                        
                        duplicate_groups.append({
                            'group_id': group_key,
                            'houses': [house.to_dict() for house in similar_houses],
                            'count': len(similar_houses),
                            'price_range': {
                                'min': similar_houses[0].price,
                                'max': similar_houses[-1].price,
                                'difference': similar_houses[-1].price - similar_houses[0].price
                            },
                            'sources': list(set([h.source for h in similar_houses]))
                        })
            
            logger.info(f"找到 {len(duplicate_groups)} 组重复房源")
            return duplicate_groups
            
        except Exception as e:
            logger.error(f"查找重复房源失败: {e}")
            return []
    
    def _generate_group_key(self, house: House) -> str:
        """生成房源组键"""
        # 基于关键信息生成组键
        key_parts = [
            house.district or '',
            house.address or '',
            str(house.rooms) if house.rooms else '',
            str(int(house.area)) if house.area else '',  # 面积取整
            house.building_type or ''
        ]
        
        return '_'.join(filter(None, key_parts))
    
    def _calculate_similarity(self, houses: List[House], threshold: float) -> List[House]:
        """计算房源相似度，返回相似度超过阈值的房源"""
        similar_houses = []
        
        for i, house1 in enumerate(houses):
            for j, house2 in enumerate(houses[i+1:], i+1):
                similarity = self._calculate_house_similarity(house1, house2)
                
                if similarity >= threshold:
                    if house1 not in similar_houses:
                        similar_houses.append(house1)
                    if house2 not in similar_houses:
                        similar_houses.append(house2)
        
        return similar_houses if similar_houses else houses[:1]
    
    def _calculate_house_similarity(self, house1: House, house2: House) -> float:
        """计算两个房源的相似度"""
        score = 0.0
        total_weight = 0.0
        
        # 地址相似度 (权重: 0.4)
        if house1.address and house2.address:
            address_sim = self._calculate_text_similarity(house1.address, house2.address)
            score += address_sim * 0.4
            total_weight += 0.4
        
        # 房间数相似度 (权重: 0.3)
        if house1.rooms and house2.rooms:
            room_sim = 1.0 if house1.rooms == house2.rooms else 0.0
            score += room_sim * 0.3
            total_weight += 0.3
        
        # 面积相似度 (权重: 0.2)
        if house1.area and house2.area:
            area_diff = abs(house1.area - house2.area)
            area_sim = max(0, 1 - area_diff / max(house1.area, house2.area))
            score += area_sim * 0.2
            total_weight += 0.2
        
        # 建筑类型相似度 (权重: 0.1)
        if house1.building_type and house2.building_type:
            type_sim = 1.0 if house1.building_type == house2.building_type else 0.0
            score += type_sim * 0.1
            total_weight += 0.1
        
        return score / total_weight if total_weight > 0 else 0.0
    
    def _calculate_text_similarity(self, text1: str, text2: str) -> float:
        """计算文本相似度"""
        # 简单的文本相似度计算
        words1 = set(text1.replace('号', '').replace('室', '').split())
        words2 = set(text2.replace('号', '').replace('室', '').split())
        
        if not words1 or not words2:
            return 0.0
        
        intersection = words1.intersection(words2)
        union = words1.union(words2)
        
        return len(intersection) / len(union)
    
    def _mark_duplicate_houses(self, houses: List[House], group_id: str):
        """标记重复房源"""
        try:
            for i, house in enumerate(houses):
                house.is_duplicate = True
                house.duplicate_group_id = group_id
                house.price_rank_in_group = i + 1
                
                # 更新数据库
                db.session.merge(house)
            
            db.session.commit()
            logger.info(f"已标记 {len(houses)} 个重复房源，组ID: {group_id}")
            
        except Exception as e:
            logger.error(f"标记重复房源失败: {e}")
            db.session.rollback()
    
    def get_duplicate_comparison(self, group_id: str) -> Optional[Dict]:
        """获取重复房源的对比信息"""
        try:
            houses = House.query.filter_by(duplicate_group_id=group_id).order_by(House.price).all()
            
            if not houses:
                return None
            
            # 按数据源分组
            source_groups = {}
            for house in houses:
                source = house.source
                if source not in source_groups:
                    source_groups[source] = []
                source_groups[source].append(house)
            
            # 构建对比信息
            comparison = {
                'group_id': group_id,
                'total_count': len(houses),
                'price_range': {
                    'min': houses[0].price,
                    'max': houses[-1].price,
                    'difference': houses[-1].price - houses[0].price
                },
                'source_comparison': [],
                'best_deals': []
            }
            
            # 各数据源对比
            for source, source_houses in source_groups.items():
                source_houses.sort(key=lambda x: x.price)
                best_house = source_houses[0]
                
                comparison['source_comparison'].append({
                    'source': source,
                    'count': len(source_houses),
                    'lowest_price': best_house.price,
                    'highest_price': source_houses[-1].price,
                    'average_price': sum(h.price for h in source_houses) / len(source_houses),
                    'best_house': best_house.to_dict()
                })
            
            # 最佳推荐（价格最低的房源）
            comparison['best_deals'] = [
                {
                    'rank': i + 1,
                    'house': house.to_dict(),
                    'price_advantage': house.price - houses[0].price
                }
                for i, house in enumerate(houses[:5])  # 前5个最便宜的
            ]
            
            return comparison
            
        except Exception as e:
            logger.error(f"获取重复房源对比失败: {e}")
            return None
    
    def merge_duplicate_houses(self, group_id: str, keep_source: str = None) -> bool:
        """
        合并重复房源
        
        Args:
            group_id: 重复房源组ID
            keep_source: 保留的数据源，如果为None则保留价格最低的
            
        Returns:
            是否合并成功
        """
        try:
            houses = House.query.filter_by(duplicate_group_id=group_id).all()
            
            if len(houses) < 2:
                return True
            
            # 确定要保留的房源
            if keep_source:
                keep_house = next((h for h in houses if h.source == keep_source), None)
                if not keep_house:
                    keep_house = min(houses, key=lambda x: x.price)
            else:
                keep_house = min(houses, key=lambda x: x.price)
            
            # 删除其他重复房源
            for house in houses:
                if house.id != keep_house.id:
                    db.session.delete(house)
            
            # 重置保留房源的重复标记
            keep_house.is_duplicate = False
            keep_house.duplicate_group_id = None
            keep_house.price_rank_in_group = None
            
            db.session.commit()
            logger.info(f"成功合并重复房源组 {group_id}，保留房源ID: {keep_house.id}")
            
            return True
            
        except Exception as e:
            logger.error(f"合并重复房源失败: {e}")
            db.session.rollback()
            return False
    
    def deduplicate_houses(self, houses: List[Dict]) -> List[Dict]:
        """
        对房源列表进行去重处理
        
        Args:
            houses: 房源字典列表
            
        Returns:
            去重后的房源列表
        """
        try:
            if not houses:
                return []
            
            logger.info(f"开始对 {len(houses)} 套房源进行去重处理")
            
            # 如果房源数量较少，直接返回（避免过度去重）
            if len(houses) <= 10:
                logger.info("房源数量较少，跳过去重处理")
                return houses
            
            # 基于关键信息进行去重
            unique_houses = []
            seen_keys = set()
            
            for house in houses:
                # 生成去重键
                dedup_key = self._generate_dedup_key(house)
                
                if dedup_key not in seen_keys:
                    seen_keys.add(dedup_key)
                    unique_houses.append(house)
                else:
                    logger.debug(f"发现重复房源: {house.get('title', '无标题')}")
            
            removed_count = len(houses) - len(unique_houses)
            logger.info(f"去重完成: 原始 {len(houses)} 套，去重后 {len(unique_houses)} 套，移除 {removed_count} 套")
            
            return unique_houses
            
        except Exception as e:
            logger.error(f"房源去重失败: {e}")
            # 如果去重失败，返回原始列表
            return houses
    
    def _generate_dedup_key(self, house: Dict) -> str:
        """生成去重键"""
        key_parts = [
            house.get('district', ''),
            house.get('address', ''),
            str(house.get('rooms', '')),
            str(int(house.get('area', 0))) if house.get('area') else '',
            house.get('building_type', ''),
            house.get('source', '')
        ]
        
        return '_'.join(filter(None, key_parts))
    
    def get_source_statistics(self) -> Dict:
        """获取各数据源的统计信息"""
        try:
            stats = db.session.query(
                House.source,
                func.count(House.id).label('count'),
                func.avg(House.price).label('avg_price'),
                func.min(House.price).label('min_price'),
                func.max(House.price).label('max_price'),
                func.avg(House.data_quality_score).label('avg_quality')
            ).group_by(House.source).all()
            
            result = {}
            for stat in stats:
                result[stat.source] = {
                    'count': stat.count,
                    'average_price': round(stat.avg_price, 2) if stat.avg_price else 0,
                    'price_range': {
                        'min': stat.min_price,
                        'max': stat.max_price
                    },
                    'average_quality': round(stat.avg_quality, 3) if stat.avg_quality else 0
                }
            
            return result
            
        except Exception as e:
            logger.error(f"获取数据源统计失败: {e}")
            return {}
    
    def clean_duplicate_data(self, similarity_threshold: float = 0.8) -> Dict:
        """
        清理重复数据
        
        Args:
            similarity_threshold: 相似度阈值
            
        Returns:
            清理结果统计
        """
        try:
            # 查找重复房源
            duplicate_groups = self.find_duplicate_houses(similarity_threshold)
            
            cleaned_count = 0
            merged_groups = 0
            
            for group in duplicate_groups:
                if self.merge_duplicate_houses(group['group_id']):
                    cleaned_count += group['count'] - 1  # 减去保留的1个
                    merged_groups += 1
            
            result = {
                'total_duplicate_groups': len(duplicate_groups),
                'merged_groups': merged_groups,
                'cleaned_houses': cleaned_count,
                'remaining_houses': House.query.filter_by(is_duplicate=False).count()
            }
            
            logger.info(f"数据清理完成: {result}")
            return result
            
        except Exception as e:
            logger.error(f"清理重复数据失败: {e}")
            return {}

def main():
    """测试函数"""
    service = HouseDeduplicationService()
    
    # 查找重复房源
    duplicates = service.find_duplicate_houses()
    print(f"找到 {len(duplicates)} 组重复房源")
    
    # 获取数据源统计
    stats = service.get_source_statistics()
    print("\n数据源统计:")
    for source, data in stats.items():
        print(f"{source}: {data['count']} 条房源，平均价格: {data['average_price']}元")
    
    # 清理重复数据
    if duplicates:
        result = service.clean_duplicate_data()
        print(f"\n清理结果: {result}")

if __name__ == "__main__":
    main()
