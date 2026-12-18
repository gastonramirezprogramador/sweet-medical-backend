# Despliegue productivo - Sweet Medical

## Arquitectura desplegada

```text
Usuario
  -> Frontend (Railway)
  -> Backend API (Render)
  -> Base de datos (MongoDB Atlas)
```

## URLs productivas verificadas

| Recurso | URL | Verificacion esperada |
| --- | --- | --- |
| Frontend | `https://2026-1c-frontend-mn-grupo-03-production.up.railway.app/` | Responde `200 OK` y carga la landing. |
| Backend health | `https://two026-1c-backend-mn-grupo-03.onrender.com/health` | Responde `200 OK` con payload de salud. |
| Backend Swagger | `https://two026-1c-backend-mn-grupo-03.onrender.com/api-docs/` | Responde `200 OK` despues de la redireccion a `/api-docs/`. |

## Variables de entorno

### Backend - Render

| Variable | Obligatoria | Secreta | Descripcion |
| --- | --- | --- | --- |
| `NODE_ENV` | Si | No | Usar `production`. |
| `PORT` | No | No | Puerto del servidor. Default `3000`. |
| `MONGO_URI` | Si | Si | URI de MongoDB Atlas para la base `sweet_medical`. |
| `JWT_ACCESS_SECRET` | Si | Si | Secreto largo para firmar access tokens. |
| `JWT_REFRESH_SECRET` | Si | Si | Secreto largo para firmar refresh tokens. |
| `JWT_ACCESS_EXPIRES_IN` | No | No | Duracion del access token en segundos. Default `900` (15 min). |
| `JWT_REFRESH_EXPIRES_IN` | No | No | Duracion del refresh token en segundos. Default `604800` (7 dias). |
| `ALLOWED_ORIGINS` | Si | No | Origenes permitidos por CORS, separados por coma. Debe incluir Railway. |
| `RESEND_API_KEY` | Si | Si | API key de Resend para envio de emails. Obtener en resend.com. |
| `RESEND_FROM_EMAIL` | Si | No | Direccion de origen de los emails. Debe pertenecer a un dominio verificado en Resend. |
| `RESEND_TO_EMAIL` | Si | No | Direccion de destino para pruebas. En produccion con dominio propio, se usa el email real del usuario. |
| `FRONTEND_URL` | Si | No | URL base del frontend. Se usa para armar el enlace de recuperacion de contrasena. |
| `RESET_PASSWORD_EXPIRES_MS` | No | No | Tiempo de expiracion del token de recuperacion en milisegundos. Default `3600000` (1 hora). |

No se debe publicar `MONGO_URI`, `RESEND_API_KEY`, ni secretos JWT en el repositorio.

### Frontend - Railway

| Variable | Obligatoria | Secreta | Descripcion |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Si | No | URL publica del backend en Render, sin slash final. |

Las variables `NEXT_PUBLIC_*` son visibles en el navegador. Nunca deben contener secretos.

## Primer despliegue

### 1. Preparar MongoDB Atlas

1. Crear o seleccionar el cluster de Atlas.
2. Crear un usuario de base de datos con permisos sobre `sweet_medical`.
3. Configurar Network Access para permitir conexiones desde Render.
4. Copiar la URI de conexion y guardarla como `MONGO_URI` en Render.
5. Cargar datos iniciales o usuarios de demo desde un entorno seguro, sin commitear credenciales.

### 2. Preparar ramas y CI

1. Integrar cambios mediante PR hacia `develop`.
2. Confirmar que GitHub Actions pase en `develop`.
3. Si el equipo usa release formal, abrir PR de `develop` hacia `main`.
4. Si las plataformas despliegan desde `develop`, verificar que Render/Railway apunten a esa rama.

### 3. Configurar backend en Render

1. Crear un Web Service conectado al repositorio backend.
2. Configurar:

| Campo | Valor |
| --- | --- |
| Runtime | Node |
| Build Command | `npm ci` |
| Start Command | `npm start` |
| Health Check Path | `/health` |
| Branch | `develop` o `main`, segun la politica de release acordada |

3. Cargar variables de entorno.
4. Desplegar y revisar logs hasta confirmar conexion a MongoDB e inicio del servidor.
5. Validar `/health` y `/api-docs/`.

### 4. Configurar frontend en Railway

1. Conectar el repositorio frontend.
2. Configurar la rama de despliegue segun la politica acordada (`develop` o `main`).
3. Definir `NEXT_PUBLIC_API_URL` con la URL del backend en Render.
4. Desplegar y abrir la URL publica.

### 5. Cerrar CORS

1. En Render, configurar `ALLOWED_ORIGINS` con la URL publica de Railway.
2. Si se necesitan varios origenes, separarlos por coma.
3. Redeployar backend.
4. Validar desde navegador que el frontend pueda llamar al backend sin errores de CORS.

## Validacion posterior al deploy

1. Abrir frontend productivo.
2. Ejecutar login con usuarios de demo compartidos por canal privado.
3. Validar home por rol: paciente, medico y admin si existen usuarios para cada rol.
4. Probar busqueda/preseleccion/reserva de turno como paciente.
5. Probar agenda/disponibilidad como medico.
6. Verificar notificaciones y perfil.
7. Revisar logs de Render y consola del navegador.

## Nueva release en produccion

1. Integrar los cambios por PR hacia `develop`.
2. Confirmar que GitHub Actions termine sin errores.
3. Validar manualmente el flujo afectado.
4. Si Render y Railway despliegan desde `develop`, confirmar que ambas plataformas hayan redeployado correctamente.
5. Si el equipo usa `main` como rama estable, abrir PR de `develop` hacia `main` y esperar nuevamente el CI.
6. Despues del deploy, repetir la validacion posterior: frontend, `/health`, `/api-docs/`, login, flujo principal y logs.
7. Registrar la release segun el criterio acordado en [`releases.md`](releases.md): tag SemVer si el equipo adopta versionado formal, o commit/deploy ID si no se usan tags.

## Rollback

1. Identificar el ultimo commit estable.
2. Revertir el cambio problematico o redeployar la version estable desde Render/Railway.
3. Ejecutar las validaciones de la release.
4. Publicar el hotfix por el mismo circuito de PR y CI.
