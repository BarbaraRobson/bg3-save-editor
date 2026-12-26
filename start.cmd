@echo off
rem The ready-made download brings its own Node.js
set "NODE=%~dp0node.exe"
if exist "%NODE%" goto run
set "NODE=node"
where node >nul 2>nul || (echo Node.js is needed. Get it from https://nodejs.org and start again.& pause & exit /b 1)
node -e "process.exit(require('zlib').zstdDecompressSync?0:1)" || (echo Node.js 22.15 or later is needed. Get it from https://nodejs.org and start again.& pause & exit /b 1)
:run
start "" conhost.exe --headless "%NODE%" "%~dp0src\server.js"
