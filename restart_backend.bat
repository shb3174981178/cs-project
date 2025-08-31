@echo off
echo 正在重启后端服务...
echo.

echo 1. 停止当前服务（如果正在运行）
taskkill /f /im python.exe 2>nul
timeout /t 2 /nobreak >nul

echo 2. 启动后端服务
cd backend
python app.py

pause
