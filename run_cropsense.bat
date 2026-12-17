@echo off
title CropSense AI Launcher
echo ==================================================
echo Launching CropSense AI Dual Servers...
echo ==================================================

:: Launch Python Flask Backend
echo Starting Flask Backend on http://localhost:5000...
start "CropSense AI Backend" cmd /c "python flask_app.py"

:: Launch Vite Frontend
echo Starting Vite Frontend on http://localhost:5173...
start "CropSense AI Frontend" cmd /c "npm run dev"

:: Wait 3 seconds for servers to start, then open browser
echo Opening CropSense AI in your browser...
timeout /t 3 /nobreak >nul
start http://localhost:5173

echo.
echo ==================================================
echo Success! Both servers are running.
echo To stop them, simply close the respective command window.
echo ==================================================
exit
