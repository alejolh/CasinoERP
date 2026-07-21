@echo off
title Casino ERP - Lanzador
color 0A

echo.
echo  ==========================================
echo   Casino ERP - Iniciando la aplicacion...
echo  ==========================================
echo.

:: --- Verificar que el venv existe ---
if not exist ".venv\Scripts\python.exe" (
    echo  [ERROR] No se encontro el entorno virtual .venv
    echo  Ejecuta primero: python -m venv .venv
    echo  Luego: .venv\Scripts\python.exe -m pip install -r apps\api\requirements.txt
    pause
    exit /b 1
)

:: --- PostgreSQL via Docker ---
echo  [0/3] Levantando PostgreSQL (Docker)...
docker compose up -d
if errorlevel 1 (
    echo  [ERROR] No se pudo iniciar Postgres. Abre Docker Desktop e intenta de nuevo.
    pause
    exit /b 1
)

:: Esperar a que Postgres acepte conexiones
timeout /t 4 /nobreak > nul

:: --- Levantar el BACKEND (FastAPI) en una ventana separada ---
echo  [1/3] Iniciando Backend (FastAPI) en puerto 8000...
start "Casino ERP - Backend" cmd /k "cd /d "%~dp0apps\api" && set PYTHONPATH=src && set ENVIRONMENT=development && "%~dp0.venv\Scripts\python.exe" -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"

:: --- Esperar 3 segundos para que el backend arranque ---
timeout /t 3 /nobreak > nul

:: --- Levantar el FRONTEND (Vite) en otra ventana separada ---
echo  [2/3] Iniciando Frontend (Vite) en puerto 5173...
start "Casino ERP - Frontend" cmd /k "cd /d "%~dp0" && npm run dev"

:: --- Esperar 4 segundos y abrir el navegador ---
timeout /t 4 /nobreak > nul
echo.
echo  ==========================================
echo   Abriendo la app en el navegador...
echo  ==========================================
start "" "http://localhost:5173"

echo.
echo  Servidores:
echo    Frontend:  http://localhost:5173
echo    Backend:   http://localhost:8000
echo    API Docs:  http://localhost:8000/docs
echo    Postgres:  localhost:5432 (docker)
echo.
echo  Usuarios seed:
echo    admin / admin12345
echo    cashier / cashier123
echo    promoter / promoter123
echo.
echo  Backup diario recomendado:
echo    docker exec casino_postgres pg_dump -U postgres casino_erp ^> backup_%%DATE%%.sql
echo.
pause
