@echo off
chcp 65001 >nul
title Telegram
cd /d "%~dp0"
node scripts\setup-telegram.mjs
pause >nul
