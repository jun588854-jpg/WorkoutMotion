@echo off
setlocal
cd /d "%~dp0"
chcp 65001 >nul
if not exist node_modules\three\build\three.min.js (
  call npm ci
  if errorlevel 1 goto finish
)
node src/menu.cjs
:finish
pause
