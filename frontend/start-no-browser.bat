@echo off
echo 启动React前端服务（不自动打开浏览器）...
echo 设置环境变量 BROWSER=none...

set BROWSER=none
set PORT=3000

echo 环境变量设置完成
echo BROWSER=%BROWSER%
echo PORT=%PORT%
echo.

echo 开始安装依赖...
call npm install

echo.
echo 依赖安装完成，启动React服务...
echo 注意：不会自动打开浏览器
echo.

call npm start
