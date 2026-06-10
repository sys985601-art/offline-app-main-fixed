@echo off
chcp 65001 >nul
setlocal
title Build Windows EXE - Tauri 2

cd /d "%~dp0"

echo ==========================================
echo Building Windows EXE Production Build
echo ==========================================
echo.

if not exist "package.json" (
    echo This directory does not contain package.json
    echo Please place this file in the root of your project and restart.
    pause
    exit /b 1
)

if not exist "src-tauri" (
    echo This project is not a Tauri project yet.
    echo src-tauri folder is missing in this directory.
    echo You must transform the project into Tauri 2.0 first before running this script.
    pause
    exit /b 1
)

if exist "bun.lock" (
    echo Installing dependencies using bun...
    call bun install
    if errorlevel 1 goto :fail
) else (
    echo Installing dependencies using npm...
    call npm install
    if errorlevel 1 goto :fail
)

echo.
echo Building Windows production executable...
call npx @tauri-apps/cli build
if errorlevel 1 goto :fail

echo.
echo Build Successful! Output files are located here:
echo src-tauri\target\release\bundle
echo.
dir /b /s "src-tauri\target\release\bundle\*.exe"
dir /b /s "src-tauri\target\release\bundle\*.msi"
echo.
pause
exit /b 0

:fail
echo.
echo Build Failed.
echo Make sure you have successfully installed the tools via 1-install-tauri-tools.ps1 first.
pause
exit /b 1
