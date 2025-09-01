@echo off
echo ========================================
echo 智能租房推荐系统 - 服务启动
echo ========================================

echo.
echo 正在启动后端服务器...
start "Backend Server" cmd /k "cd /d %~dp0backend && python app.py"

echo 等待后端启动...
timeout /t 5 /nobreak > nul

echo.
echo 正在启动前端服务器...
start "Frontend Server" cmd /k "cd /d %~dp0frontend && npm start"

echo.
echo ========================================
echo 服务启动完成！
echo.
echo 后端地址: http://localhost:5000
echo 前端地址: http://localhost:3000
echo.
echo 请等待前端编译完成...
echo ========================================
echo.
echo 按任意键退出此窗口...
pause > nul
