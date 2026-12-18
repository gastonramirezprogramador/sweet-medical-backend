# Sweet Medical - Backend

Backend de **Sweet Medical**, plataforma de gestión de turnos médicos para el TP de Diseño de Sistemas. Expone una API REST con Node.js, Express y MongoDB para autenticación, pacientes, médicos, disponibilidad, búsqueda de slots, reserva/cancelación/reprogramación de turnos y notificaciones.

## Stack

- Node.js + Express
- MongoDB + Mongoose
- Autenticación con JWT access/refresh token
- Validación con Zod
- Logs con Winston/Morgan
- Swagger UI en `/api-docs`
- Tests con Jest, Supertest y MongoMemoryServer
- Docker Compose para MongoDB local

## Requisitos

- Node.js 20 o superior (recomendado: Node 22)
- npm
- Docker Desktop, para levantar MongoDB local
- MongoDB Compass, opcional para inspeccionar datos

## Instalación

```bash
npm install
```

## Configuración local

Crear el archivo `.env` a partir del ejemplo:

```bash
cp .env.example .env
```

Variables principales:

| Variable | Descripción |
| --- | --- |
| `PORT` | Puerto HTTP local. Por defecto `3000`. |
| `NODE_ENV` | Entorno de ejecución (`develop`, `test`, `production`). |
| `MONGO_URI` | URI de conexión a MongoDB. En local: `mongodb://localhost:27017/sweet_medical`. |
| `JWT_ACCESS_SECRET` | Secreto para firmar access tokens. |
| `JWT_REFRESH_SECRET` | Secreto para firmar refresh tokens. |
| `JWT_ACCESS_EXPIRES_IN` | Duración del access token, en segundos. |
| `JWT_REFRESH_EXPIRES_IN` | Duración del refresh token, en segundos. |
| `ALLOWED_ORIGINS` | Orígenes permitidos por CORS, separados por coma. |
| `MONGO_MAX_RETRIES` | Reintentos de conexión a MongoDB. |
| `MONGO_RETRY_DELAY_MS` | Espera entre reintentos de conexión. |
| `MONGO_SERVER_SELECTION_TIMEOUT_MS` | Timeout de selección de servidor MongoDB. |
| `MONGO_SOCKET_TIMEOUT_MS` | Timeout de socket MongoDB. |

No commitear credenciales reales, URIs de Atlas ni secretos JWT.

## Ejecución local

Levantar MongoDB local:

```bash
docker-compose up -d
```

Iniciar la API en modo desarrollo:

```bash
npm run dev
```

La API queda disponible en:

- Healthcheck: `http://localhost:3000/health`
- Swagger: `http://localhost:3000/api-docs/`

Para apagar MongoDB local:

```bash
docker-compose down
```

## Scripts

| Comando | Uso |
| --- | --- |
| `npm start` | Inicia el servidor en modo producción con `node src/server.js`. |
| `npm run dev` | Inicia el servidor con watch sobre `src`. Requiere MongoDB local o `MONGO_URI` válido. |
| `npm test` | Ejecuta Jest en serie con MongoDB en memoria. No requiere Docker. |
| `npm run lint` | Ejecuta ESLint. |
| `npm run lint:fix` | Aplica correcciones automáticas de ESLint cuando es posible. |
| `npm run seed` | Carga datos iniciales/ficticios en la base configurada. |

## Estructura del proyecto

```text
src/
  app.js              # Configuración de Express, middlewares, Swagger y rutas
  server.js           # Entrada productiva: conecta MongoDB y levanta el servidor
  clients/            # Clientes de infraestructura, por ejemplo MongoDB
  config/             # Lectura de variables de entorno
  controllers/        # Adaptadores HTTP
  domain/             # Entidades, value objects y reglas de dominio
  errors/             # Errores propios de la aplicación
  middlewares/        # Auth, roles, CORS, logs, errores, ownership
  models/             # Modelos Mongoose
  repositories/       # Acceso a datos
  routes/             # Definición de endpoints
  seeders/            # Carga inicial de datos
  services/           # Casos de uso y lógica de aplicación
  utils/              # Utilidades compartidas
  validators/         # Schemas Zod

test/                 # Tests unitarios e integración
postman/              # Colección Postman
docs/                 # Documentación técnica, deploy, releases y git-flow
```

## Rutas principales

Las rutas públicas son:

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/health` | Verifica que la API responde. |
| `POST` | `/auth/login` | Inicia sesión y devuelve token de acceso. |
| `POST` | `/auth/logout` | Cierra sesión. |
| `POST` | `/auth/refresh` | Renueva el access token usando refresh token. |

El resto de las rutas pasan por `authMiddleware` y requieren autenticación:

| Recurso | Rutas |
| --- | --- |
| Turnos | `GET/POST /appointments`, `GET /appointments/:id`, `PATCH /appointments/:id/cancel`, `POST /appointments/:id/confirm`, `POST /appointments/:id/complete`, `POST/PATCH /appointments/:id/reschedule` |
| Slots | `GET /slots` con filtros `doctorId`, `patientId`, `specialtyId`, `procedureId`, `locationId`, `from`, `to`, `page`, `limit`, `sort` |
| Médicos | `GET/POST /doctors`, `GET/PUT/PATCH/DELETE /doctors/:id`, servicios, especialidades, prácticas, sedes, disponibilidades y acciones sobre turnos del médico |
| Pacientes | `GET/POST /patients`, `GET /patients/:id`, historial, reserva, cancelación, reprogramación y confirmación de turnos |
| Catálogos | `GET /locations`, `GET /providers`, `GET /plans`, `GET /specialties`, `GET /procedures` |
| Usuarios | `GET /users`, `GET /users/me`, `GET /users/:userId/notifications` |
| Disponibilidades | `GET/POST /availabilities`, `GET/PUT/PATCH/DELETE /availabilities/:id` |
| Notificaciones | Rutas bajo `/notifications` según Swagger y controlador correspondiente |

Para el detalle de requests/responses, usar Swagger en `/api-docs/` o importar la colección `postman/SweetMedical.postman_collection.json`.

## Ejemplos de payloads

### Crear disponibilidad

```json
{
  "doctorId": "65f1a2b3c4d5e6f7a8b90123",
  "dayOfWeek": "MONDAY",
  "hourFrom": "10:00",
  "hourTo": "11:00"
}
```

### Crear turno

```json
{
  "doctorId": "65f1a2b3c4d5e6f7a8b90123",
  "patientId": "65f1a2b3c4d5e6f7a8b90123",
  "availabilityId": "65f1a2b3c4d5e6f7a8b90123",
  "locationId": "65f1a2b3c4d5e6f7a8b90123",
  "procedureId": "65f1a2b3c4d5e6f7a8b90123",
  "costs": 50,
  "startsAt": "2026-05-10T10:15:00.000Z"
}
```

### Cancelar turno

```json
{
  "reason": "No puedo asistir"
}
```

## Tests y calidad

Antes de considerar cerrado un cambio de backend:

```bash
npm run lint
npm test
```

Los tests usan MongoDB en memoria mediante `mongodb-memory-server`, por lo que no necesitan el contenedor de Docker.

## Deploy

El backend productivo está desplegado en Render y utiliza MongoDB Atlas.

- Backend: `https://two026-1c-backend-mn-grupo-03.onrender.com/`
- Health: `https://two026-1c-backend-mn-grupo-03.onrender.com/health`
- Swagger: `https://two026-1c-backend-mn-grupo-03.onrender.com/api-docs/`

La guía operativa está en [`docs/deployment.md`](docs/deployment.md). La política de publicación/versionado está en [`docs/releases.md`](docs/releases.md).

## Git flow

El flujo del equipo usa ramas:

- `main`
- `develop`
- `feature/*`
- `release/*`
- `hotfix/*`

Más detalle en [`docs/git-flow.md`](docs/git-flow.md).

## Documentación adicional

- [`docs/deployment.md`](docs/deployment.md): despliegue en Render, Railway y MongoDB Atlas.
- [`docs/releases.md`](docs/releases.md): opciones de versionado y publicación.
- [`docs/git-flow.md`](docs/git-flow.md): estrategia de ramas.
- [`postman/SweetMedical.postman_collection.json`](postman/SweetMedical.postman_collection.json): colección Postman.

## Enunciado original

[`docs/Enunciado.md`](docs/Enunciado.md)
