#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
检查数据库中的原始数据
"""

import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'backend'))

from app import create_app, db
from backend.models.house import House

def check_raw_data():
    """检查数据库中的原始数据"""
    app = create_app()
    
    with app.app_context():
        # 获取所有房源
        houses = House.query.all()
        
        print(f"=== 数据库中共有 {len(houses)} 套房源 ===")
        
        # 按区域统计
        district_count = {}
        for house in houses:
            district = house.district
            district_count[district] = district_count.get(district, 0) + 1
        
        print("\n=== 区域分布 ===")
        for district, count in sorted(district_count.items()):
            print(f"{district}: {count} 套")
        
        # 按数据源统计
        source_count = {}
        for house in houses:
            source = house.source
            source_count[source] = source_count.get(source, 0) + 1
        
        print("\n=== 数据源分布 ===")
        for source, count in sorted(source_count.items()):
            print(f"{source}: {count} 套")
        
        # 显示最新的几条数据
        print("\n=== 最新数据 ===")
        recent_houses = House.query.order_by(House.created_at.desc()).limit(10).all()
        for i, house in enumerate(recent_houses):
            print(f"{i+1}. {house.title}")
            print(f"   区域: {house.district}")
            print(f"   来源: {house.source}")
            print(f"   创建时间: {house.created_at}")
            print("---")

if __name__ == "__main__":
    check_raw_data()
