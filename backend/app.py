#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
智能租房推荐系统后端主应用
"""

import os
import sys
from dotenv import load_dotenv

# 添加项目根目录到Python路径
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app import create_app

# 加载环境变量
load_dotenv()

# 创建Flask应用
app = create_app()

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
