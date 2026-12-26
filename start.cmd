@echo off
where node >nul 2>nul || (echo Node.js is needed. Get it from https://nodejs.org and start again.& pause & exit /b 1)
node -e "process.exit(require('zlib').zstdDecompressSync?0:1)" || (echo Node.js 22.15 or later is needed. Get it from https://nodejs.org and start again.& pause & exit /b 1)
start "" conhost.exe --headless node "%~dp0src\server.js"
