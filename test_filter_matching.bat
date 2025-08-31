@echo off
chcp 65001 >nul
echo 🔍 测试筛选条件与筛选结果是否匹配
echo ================================

echo.
echo 📋 检查Python环境...
python --version
if errorlevel 1 (
    echo ❌ Python未安装或不在PATH中
    pause
    exit /b 1
)

echo.
echo 📦 检查依赖...
python -c "import requests, numpy, flask" 2>nul
if errorlevel 1 (
    echo ❌ 缺少必要依赖，请先安装
    echo pip install requests numpy flask
    pause
    exit /b 1
)

echo.
echo 🔍 检查后端服务...
curl -s http://localhost:5000/api/health >nul 2>&1
if errorlevel 1 (
    echo ❌ 后端服务未运行，请先启动后端
    echo python start_backend.py
    pause
    exit /b 1
)

echo.
echo ✅ 环境检查通过，开始测试筛选条件与筛选结果是否匹配...
echo.

python test_filter_matching.py

echo.
echo 🎯 测试完成！
pause
