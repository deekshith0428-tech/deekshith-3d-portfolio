@echo off
if not "%~1"=="quiet" title Save my website
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed yet. Get the LTS version from https://nodejs.org and try again.
  pause
  exit /b 1
)
if not exist node_modules (
  echo First time: getting the tools. This takes a few minutes.
  call npm install
)
echo Saving your changes...
call npm run build:one
if errorlevel 1 goto bad
call npm run build
if errorlevel 1 goto bad
copy /y "dist-one\index.html" "OPEN-WEBSITE.html" >nul
if "%~1"=="quiet" exit /b 0
echo.
echo Done. OPEN-WEBSITE.html now shows your changes.
echo This is only on your computer. To change the live website, double-click PUT-ONLINE.bat
echo.
pause
exit /b 0
:bad
echo.
echo Something in your last change is not right, so nothing was replaced.
echo Look at the message above. It tells you the file and the line. Often a quote or a comma is missing.
echo.
pause
exit /b 1
