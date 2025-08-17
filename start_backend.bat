@echo off
echo 启动智能租房推荐系统后端服务...
echo.

cd backend

echo 检查Python环境...
python --version
if errorlevel 1 (
    echo 错误：未找到Python环境，请先安装Python 3.8+
    pause
    exit /b 1
)

echo.
echo 安装依赖包...
pip install -r requirements.txt
if errorlevel 1 (
    echo 错误：依赖安装失败
    pause
    exit /b 1
)

echo.
echo 启动Flask应用...
python app.py

pause
