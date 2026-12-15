@echo off
cd /d "%~dp0"
echo Render hanya dengan CPU (tanpa GPU)...
node render.js hasil.mp4 --cpu
pause
