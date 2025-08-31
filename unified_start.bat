@echo off
chcp 65001 >nul
title 智能租房推荐系统 - 统一启动器
color 0A

echo.
echo ========================================
echo    智能租房推荐系统 - 统一启动器
echo ========================================
echo.

REM 检查项目目录结构
echo [1/5] 检查项目目录结构...
if not exist "backend" (
    echo 错误: 未找到 backend 目录
    echo 请确保在项目根目录下运行此脚本
    echo.
    pause
    exit /b 1
)

if not exist "frontend" (
    echo 错误: 未找到 frontend 目录
    echo 请确保在项目根目录下运行此脚本
    echo.
    pause
    exit /b 1
)

echo 目录结构检查通过
echo.

REM 检查环境依赖
echo [2/5] 检查环境依赖...

REM 检查Python
echo 检查 Python...
python --version >nul 2>&1
if errorlevel 1 (
    echo 错误: 未找到 Python
    pause
    exit /b 1
)

REM 检查Node.js
echo 检查 Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo 错误: 未找到 Node.js
    pause
    exit /b 1
)

echo 环境检查通过
echo.

REM 检查必要文件
echo [3/5] 检查必要文件...
if not exist "backend\app.py" (
    echo 错误: 未找到 backend\app.py
    pause
    exit /b 1
)

if not exist "backend\requirements.txt" (
    echo 错误: 未找到 backend\requirements.txt
    pause
    exit /b 1
)

if not exist "frontend\package.json" (
    echo 错误: 未找到 frontend\package.json
    pause
    exit /b 1
)

echo 文件检查通过
echo.

echo ========================================
echo 开始启动系统...
echo ========================================
echo.

REM 启动后端服务（完全后台运行）
echo [4/5] 启动后端服务 (Flask)...
echo 地址: http://localhost:5000
echo 状态: 正在启动...

REM 使用start /b 完全隐藏后台进程
start /b cmd /c "cd /d "%~dp0backend" && pip install -r requirements.txt && python app.py"

echo 等待后端服务启动...
timeout /t 8 /nobreak >nul

REM 启动前端服务（完全后台运行）
echo [5/5] 启动前端服务 (React)...
echo 地址: http://localhost:3000
echo 状态: 正在启动...

REM 使用start /b 完全隐藏后台进程，使用自定义启动脚本防止自动打开浏览器
start /b cmd /c "cd /d "%~dp0frontend" && start-no-browser.bat"

echo 等待前端服务启动...
timeout /t 12 /nobreak >nul

REM 只打开一次浏览器
echo 打开前端页面...
start http://localhost:3000

echo.
echo ========================================
echo 系统启动完成！
echo ========================================
echo.
echo 服务状态:
echo - 后端API: http://localhost:5000 [运行中]
echo - 前端应用: http://localhost:3000 [运行中]
echo.
echo 使用说明:
echo - 后端和前端服务已在后台运行
echo - 前端页面已自动在浏览器中打开
echo - 所有服务都在后台静默运行
echo.
echo 停止服务:
echo - 关闭此窗口不会停止服务
echo - 请在任务管理器中结束相关的cmd进程
echo - 或重启计算机
echo.

echo 按任意键退出启动器...
pause >nul

echo.
echo 感谢使用智能租房推荐系统！
echo 注意：服务仍在后台运行
echo.
timeout /t 3 /nobreak >nul
exit
