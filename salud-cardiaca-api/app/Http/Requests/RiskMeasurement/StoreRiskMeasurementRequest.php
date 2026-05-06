<?php

namespace App\Http\Requests\RiskMeasurement;

use Illuminate\Foundation\Http\FormRequest;

class StoreRiskMeasurementRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user();
    }

    public function rules(): array
    {
        return [
            'edad'                => ['required', 'integer', 'between:1,100'],
            'sexo_biologico'      => ['required', 'in:Femenino,Masculino'],
            'grupo_etnico'        => ['required', 'in:Indigena,Afrocolombiano,Raizal,Palenquero,Gitano,Ninguno'],
            'clasificacion_ic'    => ['required', 'in:A,B,C,D'],
            'eps'                 => ['nullable', 'string', 'max:120'],

            'fumador'             => ['required', 'boolean'],
            'bebedor'             => ['required', 'boolean'],
            'actividad_fisica'    => ['required', 'boolean'],
            'hipertension'        => ['required', 'boolean'],

            'peso_kg'             => ['required', 'numeric', 'between:1,500'],
            'altura_m'            => ['required', 'numeric', 'between:0.30,2.50'],

            'frecuencia_cardiaca' => ['required', 'integer', 'between:50,220'],
            'presion_sistolica'   => ['required', 'integer', 'between:50,200'],
            'presion_diastolica'  => ['required', 'integer', 'between:40,150'],
            'saturacion_oxigeno'  => ['required', 'integer', 'between:70,100'],

            'colesterol'          => ['nullable', 'numeric', 'between:0,600'],
            'glucosa'             => ['nullable', 'numeric', 'between:0,600'],

            'fecha_medicion'      => ['required', 'date', 'before_or_equal:today'],
        ];
    }

    public function messages(): array
    {
        return [
            'between' => 'El campo :attribute debe estar entre :min y :max.',
        ];
    }
}
