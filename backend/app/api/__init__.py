#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
API蓝图初始化
"""

from flask import Blueprint

bp = Blueprint('api', __name__)

# 导入路由
from . import routes
from . import crawler_routes
from . import favorite_routes
from . import import_routes
