@echo off
title Traceability System Launcher
echo ========================================
echo   Starting Supply Chain Traceability
echo ========================================
echo.

cd /d "%~dp0blockchain"
start "Node1-Supplier-3001" cmd /k "npm run node:gongyingshang"
start "Node2-Logistics-3002" cmd /k "npm run node:wuliu"
start "Node3-Customs-3003" cmd /k "npm run node:haiguan"

cd /d "%~dp0backend"
start "Backend-4000" cmd /k "npm start"

cd /d "%~dp0frontend"
start "Frontend-5173" cmd /k "npm run dev"

echo.
echo Waiting for services to start...
timeout /t 8 /nobreak >nul
start http://localhost:5173
echo.
echo ========================================
echo  All services started!
echo  Browser opened at http://localhost:5173
echo  Close the 5 service windows to stop.
echo ========================================
pause
