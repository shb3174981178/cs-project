@echo off
title 智能租房推荐系统 - 启动器
color 0A

echo ========================================
echo    智能租房推荐系统启动器
echo ========================================
echo.

echo 正在检查系统环境...
echo.

REM 检查Python
echo [1/4] 检查Python环境...
python --version >nul 2>&1
if errorlevel 1 (
    echo    错误：未找到Python环境
    echo    请先安装Python 3.8+：https://www.python.org/downloads/
    echo.
    pause
    exit /b 1
) else (
    echo    成功：Python环境已就绪
)

echo.
echo [2/4] 检查Node.js环境...
node --version >nul 2>&1
if errorlevel 1 (
    echo    错误：未找到Node.js环境
    echo    请先安装Node.js 16+：https://nodejs.org/
    echo.
    pause
    exit /b 1
) else (
    echo    成功：Node.js环境已就绪
)

echo.
echo [3/4] 检查npm环境...
npm --version >nul 2>&1
if errorlevel 1 (
    echo    错误：未找到npm环境
    echo    请先安装npm
    echo.
    pause
    exit /b 1
) else (
    echo    成功：npm环境已就绪
)

echo.
echo [4/4] 环境检查完成！
echo.

echo ========================================
echo 选择启动模式：
echo ========================================
echo 1. 启动后端服务 (Flask API)
echo 2. 启动前端服务 (React 应用)
echo 3. 启动完整系统 (后端 + 前端)
echo 4. 安装依赖包
echo 5. 退出
echo ========================================
echo.

set /p choice=请输入选择 (1-5): 

if "%choice%"=="1" goto start_backend
if "%choice%"=="2" goto start_frontend
if "%choice%"=="3" goto start_full
if "%choice%"=="4" goto install_deps
if "%choice%"=="5" goto exit
goto invalid_choice

:start_backend
echo.
echo 启动后端服务...
echo.
cd backend
echo 安装Python依赖...
pip install -r requirements.txt
if errorlevel 1 (
    echo 依赖安装失败，请检查网络连接或手动安装
    pause
    exit /b 1
)
echo.
echo 启动Flask应用...
echo 后端服务将在 http://localhost:5000 启动
echo 按 Ctrl+C 停止服务
echo.
python app.py
goto end

:start_frontend
echo.
echo 启动前端服务...
echo.
cd frontend
echo 安装Node.js依赖...
npm install
if errorlevel 1 (
    echo 依赖安装失败，请检查网络连接或手动安装
    pause
    exit /b 1
)
echo.
echo 启动React开发服务器...
echo 前端应用将在 http://localhost:3000 启动
echo 按 Ctrl+C 停止服务
echo.
npm start
goto end

:start_full
echo.
echo 启动完整系统...
echo.
echo 注意：这将启动两个服务，需要两个命令行窗口
echo.
echo 请按任意键继续...
pause >nul

echo 启动后端服务...
start "后端服务" cmd /k "cd backend && pip install -r requirements.txt && python app.py"

echo 等待后端服务启动...
timeout /t 5 /nobreak >nul

echo 启动前端服务...
start "前端服务" cmd /k "cd frontend && npm install && npm start"

echo.
echo 系统启动完成！
echo 后端API: http://localhost:5000
echo 前端应用: http://localhost:3000
echo.
echo 请保持这两个窗口开启
echo.
pause
goto end

:install_deps
echo.
echo 安装依赖包...
echo.

echo 安装Python依赖...
cd backend
pip install -r requirements.txt
if errorlevel 1 (
    echo Python依赖安装失败
) else (
    echo Python依赖安装成功
)

echo.
echo 安装Node.js依赖...
cd ../frontend
npm install
if errorlevel 1 (
    echo Node.js依赖安装失败
) else (
    echo Node.js依赖安装成功
)

echo.
echo 依赖安装完成！
pause
goto end

:invalid_choice
echo.
echo 无效选择，请输入 1-5
echo.
pause
goto end

:exit
echo.
echo 感谢使用智能租房推荐系统！
echo.
exit /b 0

:end
echo.
echo 按任意键返回主菜单...
pause >nul
cls
goto start_project
