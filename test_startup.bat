@echo off
chcp 65001 >nul
title Test Startup Script
color 0D

echo ========================================
echo    Testing Startup Script
echo ========================================
echo.
echo Current Directory: %CD%
echo.

REM Check if we're in the right directory
if exist "backend" (
    echo ✅ Backend directory found
) else (
    echo ❌ Backend directory not found
)

if exist "frontend" (
    echo ✅ Frontend directory found
) else (
    echo ❌ Frontend directory not found
)

if exist "backend\app.py" (
    echo ✅ Backend app.py found
) else (
    echo ❌ Backend app.py not found
)

if exist "frontend\package.json" (
    echo ✅ Frontend package.json found
) else (
    echo ❌ Frontend package.json not found
)

echo.
echo ========================================
echo    Environment Check
echo ========================================
echo.

REM Check Python
echo Checking Python...
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python not found
) else (
    echo ✅ Python found
    python --version
)

echo.
echo Checking Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js not found
) else (
    echo ✅ Node.js found
    node --version
)

echo.
echo Checking npm...
npm --version >nul 2>&1
if errorlevel 1 (
    echo ❌ npm not found
) else (
    echo ✅ npm found
    npm --version
)

echo.
echo ========================================
echo    Test Complete
echo ========================================
echo.
echo Press any key to exit...
pause >nul
