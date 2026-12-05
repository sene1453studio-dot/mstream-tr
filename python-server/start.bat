@echo off
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (
  py -3 server.py
) else (
  where python >nul 2>nul
  if errorlevel 1 (
    echo Python 3 bulunamadi. https://www.python.org/downloads/ adresinden kurun.
    pause
    exit /b 1
  )
  python server.py
)
pause
