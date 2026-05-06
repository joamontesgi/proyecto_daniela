# Salud Cardiaca App (React Native + Expo)

App móvil para la API **Salud Cardiaca** (Laravel + Sanctum). Implementa
todas las funcionalidades del backend con dos flujos de usuario:

- **Paciente**: registrarse, iniciar sesión, registrar nuevas mediciones
  cardiovasculares, ver su histórico, ver el detalle de cada medición y
  consultar / actualizar su perfil.
- **Administrador**: gestión completa de usuarios (listar / crear /
  editar / eliminar), histórico global de mediciones con filtros (cédula,
  fecha desde/hasta, clasificación IC) y consulta del histórico por
  paciente.

## Requisitos

- Node.js 18+ y npm
- Expo CLI (no se requiere instalar globalmente, se usa `npx expo`)
- El backend `salud-cardiaca-api` corriendo (ver su README).

## Instalación

```bash
cd salud-cardiaca-app
npm install
```

## Configuración del API

La URL base del API se define en `src/config.js`. Por defecto usa:

- **iOS Simulator / Web**: `http://127.0.0.1:8000`
- **Android Emulator**: `http://10.0.2.2:8000`

Si vas a probar en un **dispositivo físico** con Expo Go, debes:

1. Iniciar el backend Laravel aceptando conexiones externas:

   ```bash
   php artisan serve --host=0.0.0.0 --port=8000
   ```

2. Editar `src/config.js` y reemplazar la URL por la IP LAN de tu PC,
   por ejemplo:

   ```js
   const LOCAL_HOSTS = {
     android: 'http://192.168.1.50:8000',
     ios:     'http://192.168.1.50:8000',
     web:     'http://127.0.0.1:8000',
     default: 'http://192.168.1.50:8000',
   };
   ```

## Ejecutar la app

```bash
npm start          # abre Expo Dev Tools
npm run android    # abre en emulador Android
npm run ios        # abre en simulador iOS (solo macOS)
npm run web        # abre versión web
```

## Cuentas de prueba

El backend incluye un seeder con un administrador por defecto:

- **email:** `admin@salud.test`
- **password:** `password123`

Para crear pacientes, usa la pantalla de **Registro** en la app (botón
"Crear cuenta de paciente" en el login).

## Estructura

```
salud-cardiaca-app/
├── App.js                           # Punto de entrada (AuthProvider + RootNavigator)
├── index.js                         # Bootstrap de Expo
├── app.json
├── src/
│   ├── config.js                    # URL del API
│   ├── api/
│   │   ├── client.js                # axios + interceptor de token
│   │   ├── auth.js                  # /login, /register, /me, /logout
│   │   ├── measurements.js          # /risk-measurements (paciente)
│   │   └── admin.js                 # /admin/users, /admin/risk-measurements
│   ├── context/
│   │   └── AuthContext.js           # Sesión persistida con AsyncStorage
│   ├── components/
│   │   ├── Button.js
│   │   ├── Card.js
│   │   ├── Header.js
│   │   ├── Input.js
│   │   ├── Screen.js
│   │   ├── Select.js
│   │   └── Switch.js
│   ├── navigation/
│   │   ├── RootNavigator.js         # Decide auth / paciente / admin
│   │   ├── AuthNavigator.js
│   │   ├── PacienteNavigator.js
│   │   └── AdminNavigator.js
│   ├── screens/
│   │   ├── auth/
│   │   │   ├── LoginScreen.js
│   │   │   └── RegisterScreen.js
│   │   ├── paciente/
│   │   │   ├── HomeScreen.js
│   │   │   ├── MeasurementsListScreen.js
│   │   │   ├── NewMeasurementScreen.js
│   │   │   ├── MeasurementDetailScreen.js
│   │   │   └── ProfileScreen.js
│   │   └── admin/
│   │       ├── HomeScreen.js
│   │       ├── UsersListScreen.js
│   │       ├── UserFormScreen.js
│   │       ├── UserDetailScreen.js
│   │       ├── HistoryScreen.js
│   │       └── UserMeasurementsScreen.js
│   ├── theme/
│   │   └── colors.js                # paleta, espaciado, radio, fuentes
│   └── utils/
│       └── format.js
└── package.json
```

## Mapeo a endpoints del backend

| Pantalla                        | Endpoint                                              |
| ------------------------------- | ----------------------------------------------------- |
| Login                           | `POST /api/login`                                     |
| Registro de paciente            | `POST /api/register`                                  |
| Logout                          | `POST /api/logout`                                    |
| Perfil (carga/refresh)          | `GET  /api/me`                                        |
| Mis mediciones                  | `GET  /api/risk-measurements`                         |
| Detalle de mi medición          | `GET  /api/risk-measurements/{id}`                    |
| Nueva medición                  | `POST /api/risk-measurements`                         |
| (Admin) Lista de usuarios       | `GET  /api/admin/users` (`?rol=`, `?q=`)              |
| (Admin) Crear usuario           | `POST /api/admin/users`                               |
| (Admin) Editar usuario          | `PUT  /api/admin/users/{id}`                          |
| (Admin) Eliminar usuario        | `DELETE /api/admin/users/{id}`                        |
| (Admin) Histórico global        | `GET  /api/admin/risk-measurements`                   |
| (Admin) Detalle de medición     | `GET  /api/admin/risk-measurements/{id}`              |
| (Admin) Mediciones por paciente | `GET  /api/admin/users/{id}/risk-measurements`        |

## Notas

- El token de Sanctum se guarda en `AsyncStorage` y se inyecta como
  `Authorization: Bearer <token>` en cada petición vía interceptor de axios.
- Al iniciar la app se hace un `GET /api/me` automático para validar el
  token; si está vencido, se cierra la sesión local.
- Las fechas se ingresan en formato `YYYY-MM-DD` (mismo formato que
  espera el backend).
- El IMC y el rango de edad se calculan en el backend, la app sólo los
  muestra.
