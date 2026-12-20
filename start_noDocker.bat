@echo off
title Casino ERP - Sin Docker (SQLite)
color 0B

echo.
echo  ==========================================
echo   Casino ERP - Modo SIN Docker (SQLite)
echo  ==========================================
echo.

:: --- Verificar Python ---
python --version >nul 2>&1
if errorlevel 1 (
    echo  [ERROR] Python no encontrado en PATH.
    echo  Descargalo de: https://www.python.org/downloads/
    echo  Marca "Add Python to PATH" durante la instalacion.
    pause
    exit /b 1
)

:: --- Crear venv si no existe ---
if not exist ".venv\Scripts\python.exe" (
    echo  [SETUP] Creando entorno virtual .venv ...
    python -m venv .venv
    if errorlevel 1 (
        echo  [ERROR] No se pudo crear el entorno virtual.
        pause
        exit /b 1
    )
    echo  [SETUP] Instalando dependencias del backend...
    .venv\Scripts\python.exe -m pip install --upgrade pip --quiet
    .venv\Scripts\python.exe -m pip install -r apps\api\requirements.txt --quiet
    echo  [SETUP] Dependencias instaladas.
)

:: --- Verificar node_modules ---
if not exist "node_modules" (
    echo  [SETUP] Instalando dependencias del frontend...
    npm install --silent
    echo  [SETUP] Frontend listo.
)

echo.
echo  [1/2] Iniciando Backend en http://localhost:8000 ...
start "Casino ERP - Backend" cmd /k "cd /d "%~dp0apps\api" && set PYTHONPATH=src && "%~dp0.venv\Scripts\python.exe" -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"

timeout /t 4 /nobreak > nul

echo  [2/2] Iniciando Frontend en http://localhost:5173 ...
start "Casino ERP - Frontend" cmd /k "cd /d "%~dp0" && npm run dev"

timeout /t 5 /nobreak > nul

start "" "http://localhost:5173"

echo.
echo  ==========================================
echo   App corriendo SIN Docker (base SQLite)
echo  ==========================================
echo.
echo  Frontend:  http://localhost:5173
echo  Backend:   http://localhost:8000
echo  API Docs:  http://localhost:8000/docs
echo.
echo  USUARIOS (se crean solos al primer arranque):
echo    admin    / admin12345
echo    cashier  / cashier123
echo    promoter / promoter123
echo.
echo  Base de datos: apps\api\.dev.db  (SQLite, local)
echo.
echo  Para pasar a PostgreSQL cuando Docker funcione:
echo    Edita apps\api\.env y cambia POSTGRES_URL
echo.
pause
