@echo off
title Edit my website
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed yet.
  echo Opening the download page. Install the LTS version, then double-click this file again.
  start https://nodejs.org
  pause
  exit /b 1
)
if not exist node_modules (
  echo First time: getting the tools. This takes a few minutes.
  call npm install
)
where code >nul 2>nul
if not errorlevel 1 call code "%cd%" "%cd%\src\content\profile.js"
echo.
echo VS Code opens with your files. Your website opens in the browser.
echo.
echo   1. Change the words between the quotes in src\content
echo   2. Press Ctrl and S. The website in the browser changes by itself
echo   3. When you like it, double-click PUT-ONLINE.bat
echo.
echo Keep this window open while you work. Close it when you are done.
echo.
call npm run dev
pause
