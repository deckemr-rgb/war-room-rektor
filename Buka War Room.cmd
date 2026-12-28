@echo off
rem Klik dua kali untuk membuka War Room. Tutup jendela ini untuk menghentikannya.
title War Room
cd /d "%~dp0"
start "" http://localhost:4717
node aplikasi\server.mjs
pause
