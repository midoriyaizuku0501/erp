@echo off
title Grains ^& Spices Trading ERP - Stop
cd /d "%~dp0"

echo Stopping Grains ^& Spices Trading ERP...
docker compose stop

echo.
echo Stopped. Your data is kept and will be there next time you run Start_ERP.bat.
pause
