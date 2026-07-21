# Casino ERP — Aplicación de Gestión

Sistema ERP modular para operaciones de casino: control de caja, promotores, portería, cocina e inventario.

**Fuente de verdad:** PostgreSQL local (Docker). Los datos de negocio ya no viven en `localStorage`.

Ver también: [docs/operations.md](docs/operations.md)

---

## Requisitos

| Herramienta | Versión |
|-------------|--------|
| Node.js | v18+ |
| Python | 3.11+ |
| Docker Desktop | con Compose |

---

## Primera vez

```powershell
npm install
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r apps\api\requirements.txt
copy .env.example .env
```

---

## Arranque diario

1. Abre **Docker Desktop**.
2. Ejecuta `start.bat`.
3. Entra en http://localhost:5173

API docs: http://localhost:8000/docs

### Usuarios seed

| Usuario | Contraseña | Rol |
|---------|------------|-----|
| admin | admin12345 | admin |
| cashier | cashier123 | cashier |
| promoter | promoter123 | promoter |

---

## Backup

```powershell
mkdir backups -ErrorAction SilentlyContinue
docker exec casino_postgres pg_dump -U postgres casino_erp > backups\casino.sql
```

---

## Tests

```powershell
$env:ENVIRONMENT = "test"
$env:PYTHONPATH = "apps\api\src"
.venv\Scripts\python.exe -m unittest discover -s apps\api\tests -v
```

---

## Deploy gratis (PC apagado OK)

Guía completa: [docs/deploy-free.md](docs/deploy-free.md)

| Pieza | Servicio free |
|-------|----------------|
| Frontend | Vercel |
| API | Render |
| Postgres | Neon |

En Vercel define `VITE_API_URL=https://tu-api.onrender.com`.
