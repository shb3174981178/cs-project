@echo off
echo ========================================
echo 启动智能租房推荐系统
echo ========================================

echo 启动后端服务器...
start "Backend Server" cmd /k "cd /d %~dp0backend && python app.py"

echo 等待后端启动...
timeout /t 3 /nobreak > nul

echo 启动前端服务器...
start "Frontend Server" cmd /k "cd /d %~dp0frontend && npm start"

echo ========================================
echo 服务启动完成！
echo 后端: http://localhost:5000
echo 前端: http://localhost:3000
echo ========================================
echo.
echo 按任意键退出此窗口...
pause > nul
