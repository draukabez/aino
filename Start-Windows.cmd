@echo off
cd /d "%~dp0"
wsl.exe -- bash -c "chmod +x bin/aino && python3 layer.py studio"
if errorlevel 1 (
 echo Requires WSL2 with Ubuntu and Python 3. See README.md.
 pause
)
