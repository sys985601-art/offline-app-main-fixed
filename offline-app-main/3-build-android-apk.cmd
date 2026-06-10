@echo off
chcp 65001 >nul
setlocal
title Build Android APK - Tauri 2

cd /d "%~dp0"

echo ==========================================
echo Building Android APK Production Build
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

if not exist "src-tauri\gen\android" (
    echo.
    echo Initializing Android project for the first time...
    call npx @tauri-apps/cli android init
    if errorlevel 1 goto :fail
)

echo.
echo Building Android APK...
call npx @tauri-apps/cli android build --apk
if errorlevel 1 goto :fail

echo.
echo Build Successful! Output APK files are located here:
dir /b /s "*.apk"
echo.
pause
exit /b 0

:fail
echo.
echo APK Build Failed.
echo If the error is related to Android SDK, please open Android Studio once to complete the setup and try again.
echo Make sure your project is correctly initialized with Tauri first.
pause
exit /b 1
