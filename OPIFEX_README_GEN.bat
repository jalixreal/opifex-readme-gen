@echo off
chcp 65001 >nul 2>&1
title OPİFEX README GEN - GitHub README & SVG Önizleme Oluşturucu
node "%~dp0opifex_readme_gen.js" %*
pause
