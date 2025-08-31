#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
JSON序列化安全工具
处理无穷大、NaN等特殊值
"""

import json
import numpy as np
from typing import Any, Dict, List
import math

class SafeJSONEncoder(json.JSONEncoder):
    """安全的JSON编码器，处理无穷大和NaN值"""
    
    def default(self, obj):
        if isinstance(obj, np.integer):
            return int(obj)
        elif isinstance(obj, np.floating):
            if np.isnan(obj) or np.isinf(obj):
                return 0.0
            return float(obj)
        elif isinstance(obj, np.ndarray):
            return obj.tolist()
        return super().default(obj)
    
    def encode(self, obj):
        """重写encode方法，处理特殊值"""
        if isinstance(obj, float):
            if math.isnan(obj) or math.isinf(obj):
                return "0.0"
        return super().encode(obj)

def safe_json_serialize(obj: Any) -> str:
    """
    安全地序列化对象为JSON字符串
    
    Args:
        obj: 要序列化的对象
        
    Returns:
        JSON字符串
    """
    return json.dumps(obj, cls=SafeJSONEncoder, ensure_ascii=False)

def clean_data_for_json(data: Any) -> Any:
    """
    清理数据，确保可以安全地序列化为JSON
    
    Args:
        data: 要清理的数据
        
    Returns:
        清理后的数据
    """
    if isinstance(data, dict):
        cleaned = {}
        for key, value in data.items():
            cleaned[key] = clean_data_for_json(value)
        return cleaned
    elif isinstance(data, list):
        return [clean_data_for_json(item) for item in data]
    elif isinstance(data, np.integer):
        return int(data)
    elif isinstance(data, np.floating):
        if np.isnan(data) or np.isinf(data):
            return 0.0
        return float(data)
    elif isinstance(data, np.ndarray):
        return data.tolist()
    elif isinstance(data, float):
        # 处理Python内置的float类型
        if math.isnan(data) or math.isinf(data):
            return 0.0
        return data
    else:
        return data

def safe_float(value: Any, default: float = 0.0) -> float:
    """
    安全地转换为浮点数
    
    Args:
        value: 要转换的值
        default: 默认值
        
    Returns:
        浮点数
    """
    try:
        if isinstance(value, (int, float)):
            if math.isnan(value) or math.isinf(value):
                return default
            return float(value)
        elif isinstance(value, str):
            return float(value)
        else:
            return default
    except (ValueError, TypeError):
        return default

def deep_clean_for_json(data: Any) -> Any:
    """
    深度清理数据，递归处理所有嵌套结构
    
    Args:
        data: 要清理的数据
        
    Returns:
        清理后的数据
    """
    if isinstance(data, dict):
        cleaned = {}
        for key, value in data.items():
            cleaned[key] = deep_clean_for_json(value)
        return cleaned
    elif isinstance(data, list):
        return [deep_clean_for_json(item) for item in data]
    elif isinstance(data, (np.integer, np.floating)):
        if np.isnan(data) or np.isinf(data):
            return 0.0
        return float(data)
    elif isinstance(data, float):
        if math.isnan(data) or math.isinf(data):
            return 0.0
        return data
    elif isinstance(data, np.ndarray):
        return deep_clean_for_json(data.tolist())
    else:
        return data
