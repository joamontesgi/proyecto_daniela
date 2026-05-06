/**
 * URL base del API Laravel.
 *
 * Configurada para apuntar al backend en la red LAN: 10.137.208.154:8000
 *
 * Recuerda iniciar el backend con:
 *   php artisan serve --host=0.0.0.0 --port=8000
 * para aceptar conexiones desde otros dispositivos en la red.
 *
 * Si pruebas localmente sólo en este PC (sin dispositivo físico) puedes
 * cambiar a 'http://127.0.0.1:8000' para iOS / Web o 'http://10.0.2.2:8000'
 * para el emulador de Android.
 */
export const API_BASE_URL = 'http://10.137.208.154:8000';

export const API_PREFIX = '/api';
