<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\RiskMeasurement\StoreRiskMeasurementRequest;
use App\Models\RiskMeasurement;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RiskMeasurementController extends Controller
{
    /**
     * Lista las mediciones del usuario autenticado.
     */
    public function index(Request $request): JsonResponse
    {
        $measurements = $request->user()
            ->riskMeasurements()
            ->orderByDesc('fecha_medicion')
            ->orderByDesc('id')
            ->paginate(15);

        return response()->json($measurements);
    }

    /**
     * El paciente (o cualquier usuario autenticado) registra una medición propia.
     */
    public function store(StoreRiskMeasurementRequest $request): JsonResponse
    {
        $data = $request->validated();

        $data['rango_edad'] = RiskMeasurement::calcularRangoEdad((int) $data['edad']);
        $data['imc'] = RiskMeasurement::calcularImc(
            (float) $data['peso_kg'],
            (float) $data['altura_m'],
        );

        $measurement = $request->user()->riskMeasurements()->create($data);

        return response()->json([
            'message'     => 'Medición registrada correctamente.',
            'measurement' => $measurement,
        ], 201);
    }

    /**
     * Detalle de una medición propia.
     */
    public function show(Request $request, RiskMeasurement $riskMeasurement): JsonResponse
    {
        if ($riskMeasurement->user_id !== $request->user()->id) {
            return response()->json([
                'message' => 'No autorizado para ver esta medición.',
            ], 403);
        }

        return response()->json([
            'measurement' => $riskMeasurement,
        ]);
    }
}
