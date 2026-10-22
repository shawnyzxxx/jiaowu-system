@echo off
setlocal
title Smart Jiaowu - One-Click Deploy
cd /d "%~dp0"

echo.
echo ==========================================
echo   Smart Jiaowu System - One-Click Deploy
echo ==========================================
echo.

echo [1/6] Checking Node.js...
where node >nul 2>nul
if errorlevel 1 (
    echo   [ERROR] Node.js not found.
    echo   Please install Node.js LTS from https://nodejs.org first.
    pause
    exit /b 1
)
echo   OK

echo [2/6] Installing dependencies...
if not exist node_modules (
    call npm install
    if errorlevel 1 (
        echo   [ERROR] npm install failed. Check your network and retry.
        pause
        exit /b 1
    )
) else (
    echo   node_modules already exists, skip install.
)

echo [3/6] Checking Cloudflare login...
call npx wrangler whoami >nul 2>nul
if errorlevel 1 (
    echo   First run: please log in to your Cloudflare account in the browser window.
    call npx wrangler login
)

echo [4/6] Initializing database...
call node scripts\init-db.mjs
if errorlevel 1 (
    echo   [ERROR] Database initialization failed.
    echo   Make sure you are logged in and have D1 access.
    pause
    exit /b 1
)

echo [5/6] Building...
call npm run build
if errorlevel 1 (
    echo   [ERROR] Build failed.
    pause
    exit /b 1
)

echo [6/6] Deploying to Cloudflare...
call npx wrangler deploy

echo.
echo ==========================================
echo   Deploy complete!
echo   Open the URL shown above (Deployed ...).
echo ==========================================
echo.
pause
