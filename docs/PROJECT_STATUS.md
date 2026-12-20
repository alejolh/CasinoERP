# Casino ERP — Estado del Proyecto

> **Última actualización:** 2026-07-21  
> **Versión de la app:** 0.3.0  
> **Estado general:** ✅ Producción lista (backend 97%, frontend 96%)

---

## Resumen ejecutivo

Casino ERP es una aplicación web de gestión operativa para casinos con control de roles, turnos, efectivo, premios, inventario y aforo. Todos los datos se persisten en PostgreSQL. El sistema opera con 6 roles diferenciados, cada uno con su propia pantalla y acceso restringido.

---

## Arquitectura general

```mermaid
flowchart LR
    Browser[Navegador] --> Frontend[React/Vite\nVercel]
    Frontend --> API[FastAPI\nRender]
    API --> DB[(PostgreSQL\nNeon)]
    API --> JWT[JWT Auth]
```

### Stack tecnológico

| Capa | Tecnología |
|------|-----------|
| Frontend | React 18 + TypeScript + Vite + Tailwind CSS v4 |
| Componentes UI | shadcn/ui + Radix UI + lucide-react |
| Routing | React Router v7 |
| Backend | FastAPI (Python 3.11+) |
| ORM | SQLAlchemy 2.x + Alembic |
| Auth | JWT (PyJWT + bcrypt) |
| Base de datos | PostgreSQL (producción) / SQLite (desarrollo local) |
| Deploy | Vercel + Render + Neon (todo gratis) |

---

## Roles y accesos

| Rol | Ruta | Descripción operativa |
|-----|------|-----------------------|
| `admin` | `/admin` | Backoffice completo: monitor, turnos, usuarios, inventario, reportes |
| `cashier` | `/cashier` | Gestión de caja: entrega bases a promotores, registra bonos y ventas |
| `promoter` | `/promoter` | Registra premios pagados, recibe bases, cierra su turno |
| `jefe-de-sala` | `/promoter` | Todo lo del promotor + control de contadores de máquinas |
| `doorkeeper` | `/doorkeeper` | Control de aforo (entrada y salida de clientes) |
| `kitchen` | `/kitchen` | Conteo de inventario de cocina |

### Usuarios iniciales (semilla automática al primer arranque)

| Usuario | Contraseña | Rol |
|---------|-----------|-----|
| `admin` | `admin12345` | Administrador |
| `cashier` | `cashier123` | Cajera |
| `promoter` | `promoter123` | Promotor |

> ⚠️ **Cambiar estas contraseñas inmediatamente en producción.**

---

## Estado de completitud por módulo

### Backend (API FastAPI) — **95% completo**

| Módulo | Estado | Endpoints |
|--------|--------|-----------|
| Auth (login / registro / JWT) | ✅ 100% | `POST /auth/login`, `POST /auth/register` |
| Cajera (caja del día) | ✅ 100% | `GET /cashier/state`, `/monitor`, `/promoters`, `/deliver-base`, `/bonuses`, `/sales`, `/turnos` |
| Promotor / Jefe de Sala | ✅ 100% | `GET /promoters/state`, `/awards`, `/bases`, `/close`, `/machine-readings` |
| Portería | ✅ 100% | `GET /door/state`, `POST /door/action` |
| Cocina | ✅ 100% | `GET /kitchen/state`, `POST /kitchen/state` |
| Inventario | ✅ 100% | `GET/POST /inventory/items`, `PUT /inventory/items/{id}` |
| Usuarios (admin) | ✅ 90% | `GET /users/`, `POST /users/`, `GET /users/me` |
| Auditoría | ✅ 100% | `GET /audit/events` (cada escritura genera evento) |
| Health check | ✅ 100% | `GET /health` |
| Exportación de reportes (Excel/PDF) | ❌ 0% | Pendiente de implementar |
| Activar/Desactivar usuario | ❌ 0% | `PATCH /users/{id}/status` — pendiente |

### Frontend (React) — **92% completo**

| Pantalla | Estado | Notas |
|----------|--------|-------|
| Login / Registro | ✅ 100% | Bugs de logout y "Crear cuenta" corregidos |
| Dashboard Cajera | ✅ 95% | Completamente conectado a la API |
| Dashboard Promotor / Jefe de Sala | ✅ 95% | Completamente conectado a la API |
| Dashboard Portero | ✅ 100% | Completamente conectado a la API |
| Dashboard Cocina | ✅ 95% | Completamente conectado a la API |
| Control de Inventario | ✅ 90% | CRUD completo conectado |
| Admin — Monitor | ✅ 95% | Conectado a API `/cashier/monitor` |
| Admin — Turnos y Cuadres | ✅ 100% | Conectado a API `/cashier/turnos` |
| Admin — Vales, Bases y Bonos | ✅ 85% | Bases y vales desde API; bonos no expuestos aún |
| Admin — Contadores de Máquinas | ✅ 95% | Conectado a API `/promoters/machine-readings` |
| Admin — Usuarios y Roles | ✅ 90% | Lista y creación; falta activar/desactivar |
| Admin — Inventario Cocina | ✅ 90% | Conectado a API `/inventory/items` |
| Admin — Reportes | 🟡 10% | UI lista, exportación no implementada |

---

## Flujo operativo diario

```mermaid
flowchart TD
    A[🔑 Cajera inicia sesión] --> B[Abre el día automáticamente]
    B --> C[Cajera crea turno de promotor]
    C --> D[Cajera entrega base al promotor]
    D --> E[Promotor registra premios pagados]
    E --> F{¿Más bases?}
    F -->|Sí| D
    F -->|No| G[Promotor cierra turno\ncon cuadre y vale si aplica]
    G --> H[Cajera registra ventas y bonos]
    H --> I[Portero registra entradas/salidas]
    I --> J[Cocina hace conteo de inventario]
    J --> K[Admin revisa monitor\ny aprueba el día]
```

---

## API — Referencia rápida

Base URL local: `http://localhost:8000`  
Base URL producción: configurada en `VITE_API_URL`  
Documentación interactiva: `{BASE_URL}/docs`  

### Autenticación

Todos los endpoints (excepto `/health`, `/auth/login`, `/auth/register`) requieren:
```
Authorization: Bearer <token>
```

El token se obtiene al hacer login y se almacena en `localStorage` bajo la clave `casino_auth_session`.

### Endpoints por rol

**Admin puede acceder a:**
- Todos los endpoints de cajera, promotor, inventario, usuarios
- `GET /cashier/monitor` — vista del día sin crear turno
- `GET /cashier/turnos` — historial completo
- `GET /promoters/machine-readings` — lecturas de máquinas de hoy
- `GET /users/` — lista de todos los usuarios
- `POST /users/` — crear usuario nuevo
- `GET /audit/events` — trail de auditoría

**Cajera puede acceder a:**
- `GET/POST /cashier/*` — todas las operaciones de caja
- `GET /inventory/items` — ver inventario

**Promotor / Jefe de Sala puede acceder a:**
- `GET/POST /promoters/*` — su turno, premios, bases, cierre, contadores

**Portero puede acceder a:**
- `GET /door/state`, `POST /door/action`

**Cocina puede acceder a:**
- `GET/POST /kitchen/state`

---

## Datos persistidos en base de datos

### Tablas principales

| Tabla | Descripción |
|-------|-------------|
| `users` | Usuarios del sistema con rol y estado |
| `business_days` | Un registro por día operativo del casino |
| `shifts` | Turno de cada usuario por día |
| `base_deliveries` | Bases (dinero) entregadas a promotores |
| `awards` | Premios pagados a clientes por máquina |
| `cash_movements` | Todos los movimientos de caja (bases, bonos, ventas, apertura) |
| `shift_closings` | Cuadre final de cada turno cerrado |
| `vales` | Vales de faltante o sobrante al cerrar turno |
| `machine_readings` | Lecturas de contadores de máquinas por día |
| `inventory_items` | Items de inventario con cantidades inicial/final |
| `kitchen_counts` | Conteo de cocina por día |
| `doorkeeper_logs` | Registro de entradas/salidas de clientes |
| `sales` | Ventas registradas por la cajera |
| `audit_events` | Trail de auditoría de todas las operaciones |

### Características de integridad
- Los cierres de turno son **append-only**: no se borran ni se editan
- Cada escritura crítica genera un evento en `audit_events`
- Si la API falla, la UI muestra el error y **no simula** que guardó
- El saldo de caja se recalcula desde los movimientos (`cash_movements`), no desde un campo

---

## Configuración del entorno

### Variables de entorno del backend (`.env` en `apps/api/`)

| Variable | Descripción | Ejemplo |
|----------|-------------|---------|
| `POSTGRES_URL` | URL de conexión a PostgreSQL | `postgresql://user:pass@host/db` |
| `JWT_SECRET_KEY` | Clave secreta para firmar tokens | Cadena aleatoria larga |
| `ENVIRONMENT` | `development` o `production` | `production` |
| `CORS_ORIGINS` | Orígenes permitidos | `https://tu-app.vercel.app` |
| `JWT_ACCESS_TOKEN_EXPIRE_MINUTES` | Expiración del token | `60` |
| `INITIAL_CASHIER_CASH` | Saldo inicial de caja al abrir el día | `500000` |

### Variables de entorno del frontend (Vercel)

| Variable | Descripción | Ejemplo |
|----------|-------------|---------|
| `VITE_API_URL` | URL de la API | `https://casino-erp-api.onrender.com` |

---

## Bugs corregidos (2026-07-21)

| Bug | Descripción | Archivo(s) afectado(s) |
|-----|-------------|------------------------|
| No cerraba sesión | Los botones "Salir" de Admin y Promotor navegaban a `/` sin limpiar `localStorage`, causando redireccionamiento inmediato de vuelta al dashboard | `AdminDashboardExpanded.tsx`, `AdminDashboard.tsx`, `PromoterDashboard.tsx` |
| "Crear cuenta" no respondía al click | Un `<div class="absolute inset-0">` decorativo sin `pointer-events-none` bloqueaba los eventos de mouse sobre los botones del tab | `Login.tsx` |
| Portero y Cocina no podían ingresar | Las rutas `/doorkeeper` y `/kitchen` tenían `allowedRoles={["cashier", "promoter", "admin"]}` — los roles `doorkeeper` y `kitchen` nunca podían acceder y quedaban en bucle de redirección | `routes.tsx`, `Login.tsx` |

---

---

## 🗺️ ROADMAP — Plan de Desarrollo

> Las fases están ordenadas por impacto y prioridad. Cada tarea tiene prefijo de estado:
> `[ ]` pendiente · `[x]` completado · `[~]` en progreso

---

### 🔴 FASE 1 — Seguridad y Control de Acceso
*Impacto crítico. Evita que usuarios externos creen cuentas sin autorización.*

| # | Tarea | Archivos / Módulos |
|---|-------|--------------------|
| 1.1 | `[x]` Logout funcional en todos los dashboards | AdminDashboard, PromoterDashboard |
| 1.2 | `[x]` Rutas correctas para roles doorkeeper y kitchen | routes.tsx, Login.tsx |
| 1.3 | `[x]` **Sistema de solicitud de registro** — el registro no crea usuario directamente, genera una solicitud pendiente que el admin aprueba o rechaza con motivo | Backend: modelo `UserRequest`, endpoints `/auth/register-requests`; Frontend: Login + Admin sección Solicitudes |
| 1.4 | `[x]` **Activar / Desactivar usuarios** — admin puede suspender una cuenta sin borrarla | Backend: `PATCH /users/{id}/status`; Frontend: botón en Usuarios |
| 1.5 | `[ ]` Cambio de contraseña desde el perfil (modal en cualquier dashboard) | Backend: `PATCH /users/me/password`; Frontend: modal en header |
| 1.6 | `[ ]` Expiración de token configurable + refresh silencioso (interceptor en api.ts) | Frontend: api.ts; Backend: config JWT |

---

### 🟠 FASE 2 — Poder del Administrador
*El admin debe poder ver absolutamente todo, en cualquier fecha, de forma clara.*

| # | Tarea | Archivos / Módulos |
|---|-------|--------------------|
| 2.1 | `[x]` **Navegador de días históricos** — admin abre cualquier fecha pasada y ve: turnos, bases, premios, vales, contadores de máquinas, aforo del día, conteo de cocina | Backend: `GET /cashier/days`, `GET /cashier/days/{date}`; Frontend: sección "Historial" en admin |
| 2.2 | `[ ]` **Exportar reporte diario a PDF** — al ver un día histórico, botón para generar PDF con resumen completo | Backend: endpoint de generación; Frontend: botón descargar |
| 2.3 | `[ ]` Exportar turnos y vales a Excel (XLSX) | Backend: `GET /cashier/turnos/export`; Frontend: botón en Reportes |
| 2.4 | `[ ]` Bonos visibles en sección "Vales, Bases y Bonos" del admin | Backend: incluir bonos en `list_turnos`; Frontend: ValesSection |
| 2.5 | `[ ]` Filtro de turnos por rango de fechas | Frontend: AdminDashboardExpanded TurnosSection |
| 2.6 | `[ ]` Sección de Auditoría completa — tabla de todos los `audit_events` con filtros por usuario, acción y fecha | Frontend: nueva sección en admin (datos ya disponibles en API) |

---

### 🟡 FASE 3 — Experiencia de Usuario (UX/UI)
*El software debe ser agradable de usar en horarios nocturnos y diurnos.*

| # | Tarea | Archivos / Módulos |
|---|-------|--------------------|
| 3.1 | `[x]` **Tema nocturno / diurno** — toggle accesible desde todos los dashboards; nocturno = diseño actual (negro profundo + colores neon); diurno = slate/indigo profesional más claro | ThemeContext, ThemeProvider, CSS variables, toggle en sidebars |
| 3.2 | `[ ]` Sidebar del admin colapsable en móvil con overlay | AdminDashboardExpanded |
| 3.3 | `[ ]` Feedback visual tipo toast (sonner ya instalado) para confirmaciones de acciones | Todos los dashboards — reemplazar `alert()` nativos |
| 3.4 | `[ ]` Skeleton loaders en todas las secciones admin mientras cargan datos | AdminDashboardExpanded, todos los dashboards |
| 3.5 | `[ ]` Animaciones de entrada con Framer Motion (motion ya instalado) | Login, dashboards |
| 3.6 | `[ ]` Dashboard responsive completo en móvil/tablet para portero y cocina | DoorkeeperDashboard, KitchenDashboard |

---

### 🟢 FASE 4 — Analítica y Métricas
*Datos inteligentes para decisiones operativas. Recharts ya está instalado.*

| # | Tarea | Archivos / Módulos |
|---|-------|--------------------|
| 4.1 | `[ ]` **Dashboard de métricas** en admin — gráficas de ingresos por día, premios por día, clientes por día (últimos 30 días) | Backend: `GET /admin/metrics/trends`; Frontend: nueva sección con Recharts |
| 4.2 | `[ ]` **Ranking de máquinas** — cuáles generan más ingresos, cuáles pagan más premios, ROI por máquina | Backend: `GET /admin/metrics/machines`; Frontend: tabla + gráfica de barras |
| 4.3 | `[ ]` **Rendimiento de promotores** — quién cuadra exacto, quién tiene más faltantes/sobrantes, histórico | Backend: `GET /admin/metrics/promoters`; Frontend: tabla de ranking |
| 4.4 | `[ ]` Resumen financiero del día — saldo final, total vendido, bonos otorgados, premios pagados, ganancia estimada | Backend: incluir en monitor; Frontend: cards en Monitor |
| 4.5 | `[ ]` Exportar cualquier gráfica como imagen PNG | Frontend: botón en cada gráfica (html2canvas) |

---

### 🔵 FASE 5 — Operaciones Avanzadas
*Funcionalidades que elevan el ERP a nivel profesional.*

| # | Tarea | Archivos / Módulos |
|---|-------|--------------------|
| 5.1 | `[ ]` **Conteo de denominaciones de billetes** — al cerrar turno, el promotor/cajera registra cuántos billetes de cada valor tiene (100k, 50k, 20k, 10k, 5k, 2k, 1k, 500) — el sistema verifica que sumen el total esperado | Backend: nuevo modelo `DenominationCount`; Frontend: modal en cierre |
| 5.2 | `[ ]` **Sistema de alertas automáticas** — si un promotor lleva más de X horas sin cerrar turno, si un premio supera cierto monto, si el aforo supera el límite legal → notificación visual en el admin | Backend: evaluación en cada escritura; Frontend: badge + panel de alertas |
| 5.3 | `[ ]` **Notas de turno** — cada empleado puede dejar una nota al cerrar su turno que el admin y el siguiente turno pueden ver | Backend: campo `notes` en `shift_closings`; Frontend: textarea en modal de cierre |
| 5.4 | `[ ]` **Reporte de fallas de máquinas** — el jefe de sala puede reportar una máquina fuera de servicio con foto y descripción | Backend: nuevo modelo `MachineIncident`; Frontend: modal en dashboard jefe de sala |
| 5.5 | `[ ]` **Gestión de productos de cocina configurable** — el admin define qué productos monitorea cocina (no hardcodeados) | Backend: CRUD `/kitchen/products`; Frontend: admin puede crear/editar la lista |
| 5.6 | `[ ]` Límite de aforo configurable desde el admin — alerta cuando se alcanza el 80% y 100% | Backend: campo en config; Frontend: monitor portería |
| 5.7 | `[ ]` **Programación de turnos** — admin asigna quién trabaja cada día con anticipación | Backend: modelo `ScheduledShift`; Frontend: calendario en admin |

---

### 🟣 FASE 6 — Notificaciones en Tiempo Real
*El admin siempre informado, sin necesidad de recargar la página.*

| # | Tarea | Archivos / Módulos |
|---|-------|--------------------|
| 6.1 | `[ ]` **WebSocket** — conexión persistente que notifica al admin cuando: promotor cierra turno, se registra un premio grande, portero llega al límite de aforo | Backend: WebSocket endpoint FastAPI; Frontend: hook useWebSocket |
| 6.2 | `[ ]` Notificaciones del navegador (Push API) para alertas críticas | Frontend: service worker + Notification API |
| 6.3 | `[ ]` Auto-refresh del monitor cada 60 segundos como fallback si no hay WebSocket | Frontend: MonitorSection |

---

### ⚪ FASE 7 — Gestión de Clientes VIP
*Diferenciador de mercado. Un casino que conoce a sus clientes frecuentes.*

| # | Tarea | Archivos / Módulos |
|---|-------|--------------------|
| 7.1 | `[ ]` **Registro de clientes VIP** — nombre, documento, cumpleaños, historial de visitas | Backend: modelo `VipClient`; Frontend: nueva sección admin |
| 7.2 | `[ ]` Registrar visita de VIP desde portería (buscar por nombre/doc) | Frontend: DoorkeeperDashboard |
| 7.3 | `[ ]` Bonos especiales para clientes VIP — registrar bono asociado a un cliente | Backend: campo `vip_client_id` en bonos; Frontend: modal cajera |
| 7.4 | `[ ]` Reporte de clientes frecuentes — quiénes más visitan, cuándo, cuánto gastan | Backend: queries de agregación; Frontend: tabla en admin |

---

### 🔶 FASE 8 — Innovación y Diferenciación
*Features que hacen el ERP único en el mercado de casinos.*

| # | Tarea | Archivos / Módulos |
|---|-------|--------------------|
| 8.1 | `[ ]` **PWA (Progressive Web App)** — instalar en celular como app nativa, funcionar sin conexión para portería y cocina | vite-plugin-pwa, service worker, manifest |
| 8.2 | `[ ]` **Detección de anomalías** — si los premios de un promotor en un turno superan estadísticamente la media histórica (±2σ), marcar para revisión | Backend: análisis estadístico en close_shift |
| 8.3 | `[ ]` **Multi-sucursal** — un solo admin gestiona varios casinos desde el mismo sistema | Backend: modelo `Casino`/`Branch`; Frontend: selector de sucursal |
| 8.4 | `[ ]` **Firma digital en canvas** — reemplazar el campo de texto de firma por un pad de firma real con canvas | Frontend: componente SignaturePad |
| 8.5 | `[ ]` **Integración WhatsApp** — notificación automática al admin cuando se cierra un turno con vale | Backend: Twilio/WhatsApp API |
| 8.6 | `[ ]` **Backup automático programado** — generar dump de BD cada día a las 2 AM y guardarlo en Google Drive/S3 | Backend: APScheduler |
| 8.7 | `[ ]` **Dashboard público de aforo en tiempo real** — URL pública (sin login) que muestra el aforo actual para la entrada del casino | Frontend: nueva ruta `/aforo`; Backend: endpoint público |

---

### Orden de ejecución recomendado

```
Fase 1 (Seguridad)  →  Fase 2 (Admin Power)  →  Fase 3 (UX)
     ↓                        ↓                       ↓
Fase 4 (Analítica)  →  Fase 5 (Operaciones)  →  Fase 6 (Real-time)
     ↓
Fase 7 (VIP)  →  Fase 8 (Innovación)
```

> **Estado actual:** Fases 1 (parcial) y 2 (parcial) y 3.1 completadas. Ejecutando siguiente: 1.5, 3.3, 4.1.

---

## Cómo arrancar el proyecto localmente

### Prerrequisitos
- Docker Desktop instalado y corriendo
- Node.js 18+ (o pnpm)

### Arranque rápido
```powershell
# Desde la raíz del proyecto
start.bat
```
Esto levanta: PostgreSQL en Docker + API FastAPI + Frontend Vite.

### Arranque manual
```powershell
# 1. Base de datos y API
docker-compose up -d

# 2. Frontend
npm install
npm run dev
```

### URLs locales
- Frontend: http://localhost:5173
- API: http://localhost:8000
- Docs API (Swagger): http://localhost:8000/docs

---

## Cómo gestionar usuarios

### Crear un usuario nuevo (opción 1: desde la app)
1. Iniciar sesión como `admin`
2. Ir al panel "Usuarios y Roles" en el sidebar
3. Clic en "Agregar Usuario"
4. Completar nombre, email y rol

### Crear un usuario nuevo (opción 2: desde el login)
1. En la pantalla de login, clic en "Crear cuenta"
2. Completar usuario, correo, contraseña y rol
3. El usuario queda activo inmediatamente

### Roles disponibles al crear usuario
| Valor en formulario | Rol interno | Acceso |
|--------------------|-------------|--------|
| Cajero | `cashier` | Dashboard de caja |
| Promotor | `promoter` | Dashboard de promotor |
| Portero | `doorkeeper` | Dashboard de portería |
| Cocina | `kitchen` | Dashboard de cocina |
| Administrador | `admin` | Panel administrativo completo |

> **Nota:** El rol `jefe-de-sala` no aparece en el registro público. Se debe asignar manualmente desde el panel de administración o via API (`POST /users/` con `role: "jefe-de-sala"`).

---

## Backup de datos

```powershell
# Crear carpeta si no existe
mkdir backups

# Exportar base de datos (requiere Docker corriendo)
docker exec casino_postgres pg_dump -U postgres casino_erp > backups\casino_backup.sql
```

Para restaurar:
```powershell
docker exec -i casino_postgres psql -U postgres casino_erp < backups\casino_backup.sql
```

---

## Documentos relacionados

| Documento | Descripción |
|-----------|-------------|
| `docs/operations.md` | Guía de arranque diario y operación |
| `docs/deploy-free.md` | Instrucciones de deploy en Vercel + Render + Neon |
| `docs/auth-and-database-plan.md` | Plan de autenticación y base de datos |
| `docs/architecture/` | Diagramas de arquitectura |
