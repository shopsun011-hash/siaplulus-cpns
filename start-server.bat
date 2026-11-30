@echo off
title SiapLulus Server CPNS
echo ==============================================
echo       MENYALAKAN SERVER SIAPLULUS CPNS
echo ==============================================
echo.
echo Server berjalan di: http://localhost:3000
echo Buka di browser: http://localhost:3000
echo Tekan Ctrl+C untuk mematikan server.
echo.
cd /d "%~dp0"
node server/server.js
pause
