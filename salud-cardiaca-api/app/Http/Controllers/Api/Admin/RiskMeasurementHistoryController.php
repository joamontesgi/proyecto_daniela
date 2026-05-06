<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\RiskMeasurement;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RiskMeasurementHistoryController extends Controller
{
    /**
     * Histórico global de todas las mediciones (con filtros opcionales).
     *
     * Filtros: ?user_id=, ?cedula=, ?desde=YYYY-MM-DD, ?hasta=YYYY-MM-DD,
     *          ?clasificacion_ic=A|B|C|D
     */
    public function index(Request $request): JsonResponse
    {
        $query = RiskMeasurement::query()->with('user:id,cedula,nombres,apellidos,email');

        if ($userId = $request->query('user_id')) {
            $query->where('user_id', $userId);
        }

        if ($cedula = $request->query('cedula')) {
            $query->whereHas('user', fn ($q) => $q->where('cedula', $cedula));
        }

        if ($desde = $request->query('desde')) {
            $query->whereDate('fecha_medicion', '>=', $desde);
        }

        if ($hasta = $request->query('hasta')) {
            $query->whereDate('fecha_medicion', '<=', $hasta);
        }

        if ($clasif = $request->query('clasificacion_ic')) {
            $query->where('clasificacion_ic', $clasif);
        }

        return response()->json(
            $query->orderByDesc('fecha_medicion')->orderByDesc('id')->paginate(20)
        );
    }

    /**
     * Histórico completo de un paciente específico.
     */
    public function porUsuario(User $user): JsonResponse
    {
        return response()->json([
            'user'         => $user->only([
                'id', 'cedula', 'nombres', 'apellidos', 'email', 'rol',
            ]),
            'measurements' => $user->riskMeasurements()
                ->orderByDesc('fecha_medicion')
                ->orderByDesc('id')
                ->paginate(20),
        ]);
    }

    /**
     * Detalle de una medición.
     */
    public function show(RiskMeasurement $riskMeasurement): JsonResponse
    {
        $riskMeasurement->load('user:id,cedula,nombres,apellidos,email');

        return response()->json(['measurement' => $riskMeasurement]);
    }
}
