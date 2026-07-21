# Deploy gratis: Neon + Render + Vercel

Stack 100% free para uso personal. La primera carga puede tardar ~30–60 s si Render “duerme” la API.

```mermaid
flowchart LR
  User[Tu_navegador] --> Vercel[Frontend_Vercel]
  Vercel --> Render[API_Render]
  Render --> Neon[(Postgres_Neon)]
```

---

## 1) Neon (Postgres gratis)

1. Entra a https://neon.tech y crea cuenta (GitHub ok).
2. Create project → nombre `casino-erp`.
3. Copia la **connection string** (Connection string → URI).  
   Ejemplo: `postgresql://user:pass@ep-xxxx.aws.neon.tech/neondb?sslmode=require`
4. Guárdala: será `POSTGRES_URL` en Render.

---

## 2) Sube el código a GitHub

Si el repo aún no está en GitHub:

```powershell
git remote -v
# Si no hay remote, crea un repo vacío en GitHub y:
# git remote add origin https://github.com/TU_USUARIO/AppCasinov1.git
# git push -u origin HEAD
```

Render y Vercel despliegan desde ese repo.

---

## 3) Render (API FastAPI gratis)

1. https://render.com → Sign up con GitHub.
2. **New** → **Blueprint** (o Web Service) → conecta el repo.
3. Si usas Blueprint: detecta `render.yaml` en la raíz.
4. Variables de entorno (obligatorias):

| Key | Valor |
|-----|--------|
| `POSTGRES_URL` | URI de Neon (pegar completa) |
| `CORS_ORIGINS` | `https://TU-PROYECTO.vercel.app` (la pondrás tras crear Vercel; mientras: `*` temporal) |
| `ENVIRONMENT` | `production` |
| `JWT_SECRET_KEY` | cadena larga aleatoria (Render puede generar) |

5. Deploy → espera URL tipo `https://casino-erp-api.onrender.com`
6. Prueba: `https://TU-API.onrender.com/health` → `{"status":"ok",...}`
7. Docs: `https://TU-API.onrender.com/docs`

Usuarios seed (se crean solos al primer arranque):

- `admin` / `admin12345`
- `cashier` / `cashier123`
- `promoter` / `promoter123`

**Cambia esas contraseñas** después del primer login en producción (o crea usuarios nuevos por registro).

---

## 4) Vercel (frontend gratis)

1. https://vercel.com → Import GitHub repo.
2. Framework: Vite. Build: `npm run build`. Output: `dist`.
3. Environment Variable:

| Key | Valor |
|-----|--------|
| `VITE_API_URL` | `https://TU-API.onrender.com` (sin barra final) |

4. Deploy → URL `https://tu-app.vercel.app`
5. Vuelve a Render y actualiza `CORS_ORIGINS` con esa URL exacta (sin barra final), redeploy si hace falta.

---

## 5) Checklist anti-fallos

- [ ] `/health` de la API responde OK
- [ ] Login desde Vercel funciona (no error CORS)
- [ ] Creas una base / premio y al recargar sigue ahí
- [ ] Apagas tu PC: la web en Vercel sigue abriendo

---

## Límites free (normales)

| Servicio | Qué pasa |
|----------|----------|
| Render free | API se duerme ~15 min sin tráfico; 1ª petición lenta |
| Neon free | Cuota de storage/compute; suficiente para uso personal |
| Vercel free | Ideal para este frontend |

---

## Datos locales vs nube

- Lo que guardaste en Docker local **no** se copia solo a Neon.
- Empiezas limpio en Neon (usuarios seed).
- Si algún día quieres migrar: `pg_dump` local → restore en Neon.

---

## Desarrollo local sigue igual

`start.bat` + Docker Postgres local no cambia. Solo producción usa Neon/Render/Vercel.
