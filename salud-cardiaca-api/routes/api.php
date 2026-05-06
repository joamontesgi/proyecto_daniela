<?php

use App\Http\Controllers\Api\Admin\RiskMeasurementHistoryController;
use App\Http\Controllers\Api\Admin\UserController as AdminUserController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\RiskMeasurementController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Rutas públicas
|--------------------------------------------------------------------------
*/
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login',    [AuthController::class, 'login']);

/*
|--------------------------------------------------------------------------
| Rutas autenticadas (Sanctum)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {

    // Auth básica
    Route::get('/me',      [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Mediciones de riesgo (paciente y administrador)
    Route::middleware('role:paciente,administrador')->group(function () {
        Route::get('/risk-measurements',          [RiskMeasurementController::class, 'index']);
        Route::post('/risk-measurements',         [RiskMeasurementController::class, 'store']);
        Route::get('/risk-measurements/{riskMeasurement}', [RiskMeasurementController::class, 'show']);
    });

    /*
    |----------------------------------------------------------------------
    | Solo administradores
    |----------------------------------------------------------------------
    */
    Route::middleware('role:administrador')->prefix('admin')->group(function () {

        // Gestión de usuarios
        Route::apiResource('users', AdminUserController::class);

        // Histórico global de mediciones
        Route::get('risk-measurements',                        [RiskMeasurementHistoryController::class, 'index']);
        Route::get('risk-measurements/{riskMeasurement}',      [RiskMeasurementHistoryController::class, 'show']);
        Route::get('users/{user}/risk-measurements',           [RiskMeasurementHistoryController::class, 'porUsuario']);
    });
});
