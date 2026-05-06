# Salud Cardiaca Web (React + Vite)

Frontend web para la API **Salud Cardiaca** (Laravel + Sanctum). Cubre las
mismas funcionalidades que la app móvil más un **dashboard con gráficas**
para el rol de administrador (Recharts).

## Funcionalidades

- **Login** y **Registro público** (siempre crea pacientes).
- **Protección por roles**: rutas `/admin/*` sólo accesibles a usuarios
  con `rol === 'administrador'`; rutas `/`, `/mediciones`, etc. sólo a
  pacientes. Los redirects son automáticos según el rol.
- Token Sanctum persistido en `localStorage`. Al iniciar la app se
  valida con `GET /api/me` y, si caduca (401), cierra la sesión y
  redirige a `/login`.
- **Paciente**:
  - Dashboard con KPIs y gráfica de tendencia (presión sistólica /
    diastólica / FC) de los últimos 6 meses.
  - Listado paginado de sus mediciones.
  - Formulario para registrar una nueva medición (todos los campos del
    `StoreRiskMeasurementRequest`).
  - Detalle de una medición.
  - Perfil.
- **Administrador**:
  - Dashboard con:
    - KPIs (mediciones totales, pacientes, administradores, hipertensos).
    - Gráfica de líneas: mediciones por mes + presión sist./diast.
      promedio.
    - Pie chart de distribución por sexo.
    - Bar chart de clasificación de IC (A/B/C/D).
    - Bar chart horizontal de hábitos / comorbilidades.
    - Tabla de últimas mediciones.
  - Gestión de usuarios (listar / buscar / filtrar por rol / crear /
    editar / eliminar).
  - Histórico global de mediciones con filtros (cédula, fecha desde /
    hasta, clasificación IC).
  - Histórico de mediciones por paciente.

## Requisitos

- Node.js 18+ y npm
- El backend `salud-cardiaca-api` corriendo y accesible.

## Instalación

```bash
cd salud-cardiaca-web
npm install
npm run dev
```

La app se abre en `http://localhost:5173`.

## Configuración del API

La URL base del API está en `src/config.js`. Por defecto:

```js
export const API_BASE_URL = 'http://10.137.208.154:8000';
```

Cámbiala según el entorno:

- Mismo PC (Laragon corriendo): `http://127.0.0.1:8000`
- Otro equipo en la LAN: `http://<IP>:8000` (asegúrate de iniciar el
  backend con `php artisan serve --host=0.0.0.0 --port=8000`)

> Laravel 11 trae CORS habilitado por defecto para `api/*`, por lo que
> no se requiere configuración adicional.

## Cuentas de prueba

El backend incluye un seeder con un administrador:

- **email:** `admin@salud.test`
- **password:** `password123`

Para probar el rol de paciente, usa el formulario de registro
(`/register`) o crea uno desde el panel de admin.

## Estructura

```
salud-cardiaca-web/
├── index.html
├── package.json
├── vite.config.js
├── public/
│   └── heart.svg
└── src/
    ├── main.jsx                  # Entry point + Router + AuthProvider
    ├── App.jsx                   # Rutas con protección por rol
    ├── config.js                 # URL del API
    ├── api/
    │   ├── client.js             # axios + interceptor + 401 handler
    │   ├── auth.js
    │   ├── measurements.js
    │   └── admin.js              # admin/users + admin/risk-measurements
    ├── context/
    │   └── AuthContext.jsx
    ├── components/
    │   ├── Field.jsx             # Input, Textarea, ChipsSelect, Toggle
    │   ├── Layout.jsx            # Sidebar + área principal
    │   ├── Loading.jsx
    │   └── ProtectedRoute.jsx    # ProtectedRoute + RoleRoute
    ├── pages/
    │   ├── auth/
    │   │   ├── LoginPage.jsx
    │   │   └── RegisterPage.jsx
    │   ├── paciente/
    │   │   ├── PatientDashboardPage.jsx
    │   │   ├── MyMeasurementsPage.jsx
    │   │   ├── NewMeasurementPage.jsx
    │   │   ├── MeasurementDetailPage.jsx
    │   │   └── ProfilePage.jsx
    │   └── admin/
    │       ├── AdminDashboardPage.jsx       # con gráficas (Recharts)
    │       ├── UsersListPage.jsx
    │       ├── UserFormPage.jsx
    │       ├── UserDetailPage.jsx
    │       ├── HistoryPage.jsx
    │       └── UserMeasurementsPage.jsx
    ├── styles/
    │   └── global.css            # tokens + componentes
    └── utils/
        └── format.js
```

## Stack

- **Vite + React 18**
- **React Router v6** (con `Outlet` y rutas anidadas para layout/protección)
- **Axios** (interceptor de Bearer + manejo de 401)
- **Recharts** (line, bar, pie)
- CSS plano con variables (sin Tailwind ni libs UI extras)
