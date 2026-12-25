@echo off
setlocal
rem Hidamari - Deep Autumn. Modified 2026-12-24. GPL-3.0-only. See NOTICE.
chcp 65001 >nul
cd /d "%~dp0" || exit /b 1
for %%I in (node.exe) do set "NODE_EXE=%%~$PATH:I"
if not defined NODE_EXE (
  echo 需要 Node.js 22 或更高版本。请将 node.exe 加入 PATH 后重试。
  pause
  exit /b 1
)
"%NODE_EXE%" -e "process.exit(Number(process.versions.node.split('.')[0])>=22?0:1)"
if errorlevel 1 (
  echo 请使用 Node.js 22 或更高版本。
  pause
  exit /b 1
)
"%NODE_EXE%" bin\hidamari.mjs launch
set "RESULT=%ERRORLEVEL%"
if not "%RESULT%"=="0" pause
exit /b %RESULT%
