@echo off
chcp 65001 >nul
setlocal
title Run Tauri Desktop App

cd /d "%~dp0"

if not exist "node_modules" (
    echo Installing project dependencies for the first time...
    call npm install
    if errorlevel 1 goto :fail
)

echo Starting your application in desktop mode...
call npm run tauri dev
if errorlevel 1 goto :fail

exit /b 0

:fail
echo.
echo Execution failed.
echo Make sure you ran the installation tools script successfully first.
pause
exit /b 1
