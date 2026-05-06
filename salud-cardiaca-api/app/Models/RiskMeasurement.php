<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RiskMeasurement extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'edad',
        'rango_edad',
        'sexo_biologico',
        'grupo_etnico',
        'clasificacion_ic',
        'eps',
        'fumador',
        'bebedor',
        'actividad_fisica',
        'hipertension',
        'peso_kg',
        'altura_m',
        'imc',
        'frecuencia_cardiaca',
        'presion_sistolica',
        'presion_diastolica',
        'saturacion_oxigeno',
        'colesterol',
        'glucosa',
        'fecha_medicion',
    ];

    protected function casts(): array
    {
        return [
            'fecha_medicion'   => 'date',
            'fumador'          => 'boolean',
            'bebedor'          => 'boolean',
            'actividad_fisica' => 'boolean',
            'hipertension'     => 'boolean',
            'peso_kg'          => 'decimal:2',
            'altura_m'         => 'decimal:2',
            'imc'              => 'decimal:2',
            'colesterol'       => 'decimal:2',
            'glucosa'          => 'decimal:2',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Calcula el rango de edad según la especificación dada.
     */
    public static function calcularRangoEdad(int $edad): string
    {
        return match (true) {
            $edad <= 10  => '1-10',
            $edad <= 20  => '11-20',
            $edad <= 40  => '21-40',
            $edad <= 50  => '41-50',
            $edad <= 60  => '51-60',
            $edad <= 70  => '61-70',
            $edad <= 80  => '71-80',
            $edad <= 90  => '81-90',
            default      => '91-100',
        };
    }

    /**
     * Calcula el IMC = peso(kg) / altura(m)^2.
     */
    public static function calcularImc(float $peso, float $altura): float
    {
        if ($altura <= 0) {
            return 0.0;
        }

        return round($peso / ($altura * $altura), 2);
    }
}
