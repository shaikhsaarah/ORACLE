@echo off
setlocal
cd /d "%~dp0"

echo ==========================================
echo  ORACLE - local study preview
echo ==========================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo ERROR: Node.js is not installed or not on PATH.
  echo Install the current Node.js LTS version, then reopen this folder.
  pause
  exit /b 1
)
where npm >nul 2>nul
if errorlevel 1 (
  echo ERROR: npm is not installed or not on PATH.
  pause
  exit /b 1
)

if not exist "node_modules\vite\bin\vite.js" (
  echo Installing the pinned project dependencies. Internet is required once.
  call npm install
  if errorlevel 1 (
    echo.
    echo ERROR: Dependency installation failed.
    echo Check your internet connection, then run this file again.
    pause
    exit /b 1
  )
)

echo.
echo Starting ORACLE. Keep this window open while using the app.
echo The browser should open at http://localhost:5173
call npm run dev -- --host 127.0.0.1 --open
pause
