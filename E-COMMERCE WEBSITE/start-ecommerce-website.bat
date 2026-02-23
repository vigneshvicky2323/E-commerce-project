@echo off
echo Starting E-COMMERCE WEBSITE - Complete System...
echo.
echo Starting Backend Server...
start "E-COMMERCE Backend" cmd /k "cd /d \"c:\Users\Hp\OneDrive\Documents\Desktop\E-commerce project\E-COMMERCE WEBSITE\backend\" && node server.js"
echo.
echo Starting Frontend Server...
timeout /t 3 /nobreak >nul
start "E-COMMERCE Frontend" cmd /k "cd /d \"c:\Users\Hp\OneDrive\Documents\Desktop\E-commerce project\E-COMMERCE WEBSITE\frontend\" && npm start"
echo.
echo Both servers are starting...
echo Frontend: http://localhost:3000
echo Backend: http://localhost:3001
echo.
pause
