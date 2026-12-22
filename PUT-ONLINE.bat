@echo off
title Put my website online
cd /d "%~dp0"
where git >nul 2>nul
if errorlevel 1 (
  echo Git is not installed yet. Opening the download page.
  echo Install it, then double-click this file again.
  start https://git-scm.com/download/win
  pause
  exit /b 1
)
if not exist .git (
  echo This folder is only a copy. It is not connected to your GitHub, so it cannot go online from here.
  echo Use the folder on your own laptop.
  pause
  exit /b 1
)

rem First check that the website still works. If a quote or comma is missing, nothing is sent.
call "%~dp0SAVE-CHANGES.bat" quiet
if errorlevel 1 exit /b 1

rem Only files of the website are sent. Other files you put in this folder stay on your computer.
echo.
echo Sending your changes to GitHub...
git add -u
git add src public
git diff --cached --quiet
if errorlevel 1 git commit -q -m "Update website"
git pull -q --rebase
if errorlevel 1 goto mixed
set NEW=0
for /f %%n in ('git rev-list --count "@{u}..HEAD"') do set NEW=%%n
if "%NEW%"=="0" goto same
git push -q
if errorlevel 1 goto nosend

echo.
echo Done. In about one minute everybody sees it here:
echo   https://deekshith-portfolio-site.vercel.app
echo.
pause
exit /b 0

:same
echo.
echo You changed nothing since the last time, so there is nothing to send.
echo Did you press Ctrl and S in VS Code? Only saved changes go online.
echo.
pause
exit /b 0

:mixed
git rebase --abort >nul 2>nul
echo.
echo GitHub did not answer, or the same line was also changed on the GitHub website.
echo Your change is safe on this computer. Check your internet and try again.
echo.
pause
exit /b 1

:nosend
echo.
echo The change could not be sent. Check your internet. If a GitHub window opens, sign in there.
echo Your change is safe on this computer. Double-click this file again to retry.
echo.
pause
exit /b 1
