# 🔧 智能推荐功能调试指南

## 📋 **问题描述**
智能推荐页面点击"开始推荐"按钮后显示"推荐失败"。

## ✅ **已确认正常的部分**
- 后端服务运行正常 (端口5000)
- 前端服务运行正常 (端口3000)
- 后端API `/api/recommendations` 工作正常
- 数据库连接正常，包含1260条房源数据
- TOPSIS算法计算正常

## 🔍 **调试步骤**

### **第一步：打开调试环境**
1. 确保前后端服务都在运行
2. 打开浏览器访问：http://localhost:3000/recommendations
3. 按F12打开开发者工具

### **第二步：在控制台运行调试脚本**
1. 在Console标签页中粘贴并运行 `fix_recommendation_debug.js` 的内容
2. 查看调试输出结果

### **第三步：检查网络请求**
1. 切换到Network标签页
2. 点击"开始推荐"按钮
3. 查看是否有 `/api/recommendations` 请求
4. 检查请求状态码和响应内容

### **第四步：使用页面内置调试功能**
在智能推荐页面上有几个调试按钮：
- **测试推荐** - 使用预设参数测试推荐功能
- **查看状态** - 显示当前表单状态
- **测试API连接** - 测试基础API连接
- **直接测试推荐API** - 绕过表单直接测试推荐API

## 🛠️ **可能的解决方案**

### **方案1：清除浏览器缓存**
```bash
# 硬刷新页面
Ctrl + Shift + R (Windows)
Cmd + Shift + R (Mac)

# 或清除浏览器缓存后重新访问
```

### **方案2：检查代理配置**
确认 `frontend/package.json` 中的代理设置：
```json
{
  "proxy": "http://localhost:5000"
}
```

### **方案3：重启服务**
```bash
# 重启前端服务
cd frontend
npm start

# 重启后端服务
python start_backend.py
```

### **方案4：检查权重计算**
权重总和必须等于100%，检查表单中的权重设置。

## 🐛 **常见错误及解决方法**

### **错误1：网络请求失败**
```
症状：控制台显示网络错误或CORS错误
解决：检查后端服务是否运行，重启前端服务
```

### **错误2：权重验证失败**
```
症状：提示"权重总和必须等于100%"
解决：使用"自动调整"按钮或"重置权重"按钮
```

### **错误3：API响应格式错误**
```
症状：收到数据但解析失败
解决：检查后端返回的数据格式是否正确
```

### **错误4：表单验证失败**
```
症状：表单提交前就失败
解决：检查必填字段是否都已填写
```

## 🔧 **手动测试方法**

### **方法1：使用curl测试后端**
```bash
curl -X POST http://localhost:5000/api/recommendations \
  -H "Content-Type: application/json" \
  -d '{
    "preferences": {
      "weights": {
        "price": 0.25,
        "area": 0.25,
        "location": 0.2,
        "transportation": 0.2,
        "facility": 0.1
      }
    },
    "algorithm": "TOPSIS",
    "n_recommendations": 5
  }'
```

### **方法2：使用浏览器测试**
打开 `test_frontend_api.html` 文件，点击"测试推荐API"按钮。

### **方法3：使用Python脚本测试**
```python
import requests
import json

data = {
    "preferences": {
        "weights": {
            "price": 0.25,
            "area": 0.25,
            "location": 0.2,
            "transportation": 0.2,
            "facility": 0.1
        }
    },
    "algorithm": "TOPSIS",
    "n_recommendations": 5
}

response = requests.post('http://localhost:5000/api/recommendations', json=data)
print(response.status_code)
print(response.json())
```

## 📊 **预期的正确响应**
```json
{
  "success": true,
  "data": {
    "algorithm": "TOPSIS",
    "recommendations": [...],
    "pareto_frontier": [...],
    "total_houses": 1260,
    "user_preferences": {...}
  }
}
```

## 🚨 **如果问题仍然存在**

1. **检查浏览器控制台的完整错误信息**
2. **检查Network标签页的具体请求和响应**
3. **尝试使用不同的浏览器**
4. **检查防火墙或安全软件是否阻止了请求**
5. **重启整个开发环境**

## 📞 **获取帮助**

如果以上方法都无法解决问题，请提供：
1. 浏览器控制台的完整错误信息
2. Network标签页的请求详情截图
3. 使用的浏览器类型和版本
4. 操作系统信息

---

**最后更新**: 2025-08-22  
**状态**: 调试中
