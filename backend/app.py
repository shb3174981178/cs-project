#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
智能租房推荐系统后端主应用
"""
import warnings
warnings.filterwarnings('ignore', message='This is a development server')

import os
import sys
import traceback
from dotenv import load_dotenv

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app import create_app

load_dotenv()

app = create_app()

if __name__ == '__main__':
    try:
        print("正在启动智能租房推荐系统后端服务...")
        print("服务地址: http://localhost:5000")
        print("API文档: http://localhost:5000/api/algorithms")
        print("按 Ctrl+C 停止服务")
        print("-" * 50)

        app.run(debug=True, host='0.0.0.0', port=5000)
    except Exception as e:
        print(f"❌ 服务启动失败: {e}")
        print("详细错误信息:")
        traceback.print_exc()
        print("\n请检查:")
        print("1. 数据库连接是否正常")
        print("2. 端口5000是否被占用")
        print("3. 依赖包是否完整安装")
        input("按回车键退出...")
        sys.exit(1)

    