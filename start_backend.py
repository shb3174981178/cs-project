#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
启动后端服务
"""

import os
import sys

# 添加backend目录到Python路径
backend_dir = os.path.join(os.path.dirname(__file__), 'backend')
sys.path.insert(0, backend_dir)

try:
    from app import create_app
    print("✅ Flask应用导入成功")
    
    app = create_app()
    print("✅ 应用创建成功")
    
    print("🚀 正在启动后端服务...")
    print("📍 服务地址: http://localhost:5000")
    print("📚 API文档: http://localhost:5000/api/algorithms")
    print("🔍 健康检查: http://localhost:5000/api/health")
    print("-" * 50)
    
    app.run(host='0.0.0.0', port=5000, debug=True, use_reloader=False)
    
except Exception as e:
    print(f"❌ 启动失败: {e}")
    print("详细错误信息:")
    import traceback
    traceback.print_exc()
    input("按回车键退出...")
    sys.exit(1)
