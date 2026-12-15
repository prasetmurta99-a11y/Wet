@echo off
cd /d "%~dp0"
title Render Dolarisasi Mendadak
where node >nul 2>nul
if errorlevel 1 goto nonode
if exist node_modules goto sudahpaket
echo Memasang paket - pertama kali saja, butuh internet...
call npm install
if errorlevel 1 goto gagal
call npm install-scripts approve ffmpeg-static >nul 2>nul
call npm rebuild ffmpeg-static >nul 2>nul
if not exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" if not exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" call npx playwright install chromium
:sudahpaket
echo.
echo Mulai render 1080x1920, 30 fps, 54 detik dengan suara (GPU dipakai otomatis bila ada)...
node render.js hasil.mp4
if errorlevel 1 goto gagal
if not exist hasil.mp4 goto gagal
echo.
echo Selesai. Hasil: %~dp0hasil.mp4
start "" "%~dp0hasil.mp4"
goto akhir
:nonode
echo Node.js belum terpasang. Pasang dari https://nodejs.org lalu jalankan lagi.
goto akhir
:gagal
echo.
echo Render gagal. Baca pesan error di atas.
:akhir
echo.
pause
