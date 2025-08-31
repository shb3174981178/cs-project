#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
添加缺失的city字段到houses表
"""

import sys
import os

# 添加后端路径
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'backend'))

from app import create_app, db
from sqlalchemy import text

def add_city_field():
    """添加缺失的city字段"""
    app = create_app()
    
    with app.app_context():
        try:
            print("🔧 正在添加city字段到houses表...")
            
            # 检查city字段是否已存在
            result = db.session.execute(text('PRAGMA table_info(houses)'))
            columns = [row[1] for row in result]
            
            if 'city' in columns:
                print("✅ city字段已存在，无需添加")
                return
            
            print("📝 添加city字段...")
            
            # 添加city字段
            db.session.execute(text('ALTER TABLE houses ADD COLUMN city VARCHAR(50)'))
            
            # 提交更改
            db.session.commit()
            
            print("✅ city字段添加成功！")
            
            # 验证字段是否添加成功
            result = db.session.execute(text('PRAGMA table_info(houses)'))
            columns = [row[1] for row in result]
            
            if 'city' in columns:
                print("✅ 验证成功：city字段已添加到数据库")
                
                # 显示更新后的表结构
                print("\n📋 更新后的表结构:")
                for row in result:
                    print(f"   {row[1]} ({row[2]})")
            else:
                print("❌ 验证失败：city字段未成功添加")
                
        except Exception as e:
            print(f"❌ 添加city字段失败: {e}")
            db.session.rollback()
            raise

if __name__ == "__main__":
    add_city_field()
