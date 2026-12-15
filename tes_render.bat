@echo off
cd /d "%~dp0"
title Tes Render (3 detik)
if not exist node_modules call npm install
node render.js tes.mp4 --cepat --dari 0 --sampai 90
start "" "%~dp0tes.mp4"
pause
