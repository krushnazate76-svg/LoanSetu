@echo off
cd /d "%~dp0"
echo Starting LoanSetu from: %CD%
if not exist node_modules (
  echo Installing project dependencies...
  call npm install
  if errorlevel 1 pause & exit /b 1
)
echo Starting frontend and backend...
call npm run dev
pause
