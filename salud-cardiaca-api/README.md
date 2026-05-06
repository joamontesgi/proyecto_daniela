# Salud Cardiaca API (Laravel + Sanctum + MySQL)

API REST en Laravel 11 para registrar pacientes y sus mediciones de riesgo
cardiovascular. Autenticación con **Laravel Sanctum** (tokens) y dos roles:
`paciente` y `administrador`.

## Requisitos

- PHP >= 8.2
- Composer 2.x
- MySQL 8.x (en Laragon ya viene incluido)

## Instalación

```bash
cd salud-cardiaca-api
composer install
cp .env.example .env   # ya está creado, solo si no existe
php artisan key:generate
```

Edita `.env` y ajusta credenciales de MySQL:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=salud_cardiaca
DB_USERNAME=root
DB_PASSWORD=
```

Crea la base de datos y corre migraciones + seeder:

```bash
# desde MySQL CLI (o phpMyAdmin / HeidiSQL):
CREATE DATABASE salud_cardiaca CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

php artisan migrate --seed
```

El seeder crea un administrador por defecto:

- **email:** `admin@salud.test`
- **password:** `password123`

Levanta el servidor:

```bash
php artisan serve
# http://127.0.0.1:8000
```

## Modelo de datos

### `users`

Identificación + ubicación + auth + rol:

`cedula`, `nombres`, `apellidos`, `email`, `fecha_nacimiento`,
`sexo_biologico` (Femenino|Masculino), `telefono`, `pais`, `departamento`,
`ciudad`, `direccion`, `password`, `rol` (paciente|administrador), `activo`.

### `risk_measurements`

Asociada a un usuario (`user_id`):

- Demográficos: `edad` (1–100), `rango_edad` (calculado),
  `sexo_biologico`, `grupo_etnico`
  (Indigena|Afrocolombiano|Raizal|Palenquero|Gitano|Ninguno).
- Clínicos: `clasificacion_ic` (A|B|C|D), `eps`.
- Comorbilidades (boolean): `fumador`, `bebedor`, `actividad_fisica`,
  `hipertension`.
- Medidas: `peso_kg`, `altura_m`, `imc` (calculado = peso/altura²),
  `frecuencia_cardiaca` (50–220), `presion_sistolica` (50–200),
  `presion_diastolica` (40–150), `saturacion_oxigeno` (70–100),
  `colesterol`, `glucosa`, `fecha_medicion`.

`rango_edad` e `imc` se calculan automáticamente en el servidor.

## Endpoints

Todas las rutas están bajo el prefijo `/api`.

### Públicas

| Método | Ruta             | Descripción                                |
| ------ | ---------------- | ------------------------------------------ |
| POST   | `/api/register`  | Registro público (siempre crea `paciente`) |
| POST   | `/api/login`     | Login, retorna `access_token` (Bearer)     |

### Autenticadas (header `Authorization: Bearer <token>`)

| Método | Ruta                                  | Rol                       | Descripción                          |
| ------ | ------------------------------------- | ------------------------- | ------------------------------------ |
| GET    | `/api/me`                             | cualquier autenticado     | Datos del usuario logueado           |
| POST   | `/api/logout`                         | cualquier autenticado     | Revoca el token actual               |
| GET    | `/api/risk-measurements`              | paciente / administrador  | Listado paginado de **sus** medidas  |
| POST   | `/api/risk-measurements`              | paciente / administrador  | Registra una nueva medición          |
| GET    | `/api/risk-measurements/{id}`         | paciente / administrador  | Detalle de una medición propia       |

### Solo administrador

| Método | Ruta                                              | Descripción                                          |
| ------ | ------------------------------------------------- | ---------------------------------------------------- |
| GET    | `/api/admin/users`                                | Listar usuarios (filtros `?rol=`, `?q=`)             |
| POST   | `/api/admin/users`                                | Crear usuario (paciente o administrador)             |
| GET    | `/api/admin/users/{id}`                           | Ver usuario                                          |
| PUT    | `/api/admin/users/{id}`                           | Actualizar usuario                                   |
| DELETE | `/api/admin/users/{id}`                           | Eliminar usuario                                     |
| GET    | `/api/admin/risk-measurements`                    | Histórico global (filtros `?user_id=`, `?cedula=`, `?desde=`, `?hasta=`, `?clasificacion_ic=`) |
| GET    | `/api/admin/risk-measurements/{id}`               | Detalle de cualquier medición                        |
| GET    | `/api/admin/users/{id}/risk-measurements`         | Histórico completo de un paciente                    |

## Ejemplos rápidos (curl)

### Registro de paciente

```bash
curl -X POST http://127.0.0.1:8000/api/register \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{
    "cedula": "1234567890",
    "nombres": "Daniela",
    "apellidos": "Salcedo",
    "email": "daniela@test.com",
    "fecha_nacimiento": "1995-05-20",
    "sexo_biologico": "Femenino",
    "telefono": "3001234567",
    "pais": "Colombia",
    "departamento": "Bolívar",
    "ciudad": "Cartagena",
    "direccion": "Calle 1 #2-3",
    "password": "password123",
    "password_confirmation": "password123"
  }'
```

### Login

```bash
curl -X POST http://127.0.0.1:8000/api/login \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{"email":"daniela@test.com","password":"password123"}'
```

Respuesta:

```json
{
  "message": "Inicio de sesión exitoso.",
  "user": { "...": "..." },
  "access_token": "1|abc123...",
  "token_type": "Bearer"
}
```

### Crear medición de riesgo

```bash
curl -X POST http://127.0.0.1:8000/api/risk-measurements \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer 1|abc123..." \
  -d '{
    "edad": 31,
    "sexo_biologico": "Femenino",
    "grupo_etnico": "Ninguno",
    "clasificacion_ic": "B",
    "eps": "Sura",
    "fumador": false,
    "bebedor": false,
    "actividad_fisica": true,
    "hipertension": false,
    "peso_kg": 65.5,
    "altura_m": 1.65,
    "frecuencia_cardiaca": 78,
    "presion_sistolica": 120,
    "presion_diastolica": 80,
    "saturacion_oxigeno": 98,
    "colesterol": 180.0,
    "glucosa": 92.0,
    "fecha_medicion": "2026-04-28"
  }'
```

### Logout

```bash
curl -X POST http://127.0.0.1:8000/api/logout \
  -H "Authorization: Bearer 1|abc123..."
```

## Roles

- **paciente**: puede registrar y consultar **sus** mediciones.
- **administrador**: además puede crear/editar/eliminar usuarios y consultar
  el histórico global de mediciones de cualquier paciente.

El registro público siempre crea pacientes; los administradores se crean
desde `/api/admin/users` (o por seeder).

## Estructura clave

```
app/
  Http/
    Controllers/Api/
      AuthController.php
      RiskMeasurementController.php
      Admin/
        UserController.php
        RiskMeasurementHistoryController.php
    Middleware/RoleMiddleware.php
    Requests/
      Auth/{RegisterRequest, LoginRequest}.php
      Admin/{StoreUserRequest, UpdateUserRequest}.php
      RiskMeasurement/StoreRiskMeasurementRequest.php
  Models/
    User.php
    RiskMeasurement.php
database/migrations/
  0001_01_01_000000_create_users_table.php
  2026_04_28_174344_create_risk_measurements_table.php
routes/api.php
```
