# Casino ERP — guía operativa local

## Arranque diario

1. Abrir Docker Desktop.
2. Ejecutar `start.bat` (Postgres + API + frontend).
3. Entrar con tu usuario/rol en http://localhost:5173

## Usuarios iniciales

- admin / admin12345
- cashier / cashier123
- promoter / promoter123

## Anti-pérdida de datos

- Toda operación crítica (bases, premios, bonos, ventas, cierres, vales, portería, cocina, inventario) se guarda en PostgreSQL.
- Los cierres son append-only: no se borran.
- Cada escritura deja evento en `audit_events`.
- Si la API falla, la UI muestra error y **no** finge que guardó.

## Backup (recomendado al cerrar el día)

```powershell
docker exec casino_postgres pg_dump -U postgres casino_erp > backups\casino_%DATE:~-4,4%%DATE:~-7,2%%DATE:~-10,2%.sql
```

Crea la carpeta `backups` si no existe.

## Migraciones

```powershell
cd apps\api
$env:PYTHONPATH = "src"
..\..\ .venv\Scripts\alembic.exe upgrade head
```

En desarrollo, `init_db()` también crea tablas al arrancar la API.

## Vercel

Solo frontend estático. No apunta a Postgres local. Cuando haya API en la nube, configura `VITE_API_URL`.
