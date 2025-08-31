@echo off
title 启动系统
color 0A

echo 智能租房推荐系统启动器
echo ========================
echo.

echo 检查目录...
if not exist "backend" (
    echo 错误: 未找到 backend 目录
    pause
    exit /b 1
)

if not exist "frontend" (
    echo 错误: 未找到 frontend 目录
    pause
    exit /b 1
)

echo 目录检查通过
echo.

echo 检查Python...
python --version >nul 2>&1
if errorlevel 1 (
    echo 错误: 未找到 Python
    pause
    exit /b 1
)

echo 检查Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo 错误: 未找到 Node.js
    pause
    exit /b 1
)

echo 环境检查通过
echo.

echo 启动后端服务...
start "后端" cmd /k "cd backend && pip install -r requirements.txt && python app.py"

echo 等待后端启动...
timeout /t 8 /nobreak >nul

echo 启动前端服务...
start "前端" cmd /k "cd frontend && npm install && npm run start-no-browser"

echo 等待前端启动...
timeout /t 10 /nobreak >nul

echo 打开浏览器...
start http://localhost:3000

echo.
echo 系统启动完成！
echo 后端: http://localhost:5000
echo 前端: http://localhost:3000
echo.
echo 按任意键退出...
pause >nul
