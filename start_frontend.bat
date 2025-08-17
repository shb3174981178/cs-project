@echo off
echo 启动智能租房推荐系统前端服务...
echo.

cd frontend

echo 检查Node.js环境...
node --version
if errorlevel 1 (
    echo 错误：未找到Node.js环境，请先安装Node.js 16+
    pause
    exit /b 1
)

echo.
echo 检查npm环境...
npm --version
if errorlevel 1 (
    echo 错误：未找到npm环境，请先安装npm
    pause
    exit /b 1
)

echo.
echo 安装依赖包...
npm install
if errorlevel 1 (
    echo 错误：依赖安装失败
    pause
    exit /b 1
)

echo.
echo 启动React开发服务器...
npm start

pause
