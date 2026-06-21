@echo off
title Grains ^& Spices Trading ERP
cd /d "%~dp0"

echo Starting Grains ^& Spices Trading ERP...
echo (first run will take a few minutes to build, later runs are fast)
echo.

docker compose up -d --build
if errorlevel 1 (
    echo.
    echo Could not start. Is Docker Desktop installed and running?
    pause
    exit /b 1
)

echo.
echo Waiting for the app to become ready...
set tries=0
:waitloop
set /a tries+=1
curl -s -o nul -w "" http://localhost:8000/api/health
if errorlevel 1 (
    if %tries% GEQ 60 (
        echo.
        echo Still not ready after 2 minutes. Check Docker Desktop is running and try again.
        pause
        exit /b 1
    )
    ping -n 2 127.0.0.1 >nul
    goto waitloop
)

echo.
echo App is ready.
echo.
echo On THIS computer:   http://localhost:8000
echo From OTHER computers on the same network, use this PC's IP address shown below:
echo.
ipconfig | findstr /R /C:"IPv4 Address"
echo.
echo Example: http://192.168.1.X:8000  (replace with the IPv4 address above)
echo.

start http://localhost:8000

pause
