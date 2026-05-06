<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('risk_measurements', function (Blueprint $table) {
            $table->id();

            $table->foreignId('user_id')
                ->constrained('users')
                ->cascadeOnDelete();

            // Datos demográficos clínicos
            $table->unsignedTinyInteger('edad'); // 1-100
            $table->string('rango_edad', 10); // 1-10, 11-20, 21-40, 41-50, 51-60, 61-70, 71-80, 81-90, 91-100
            $table->enum('sexo_biologico', ['Femenino', 'Masculino']);
            $table->enum('grupo_etnico', [
                'Indigena',
                'Afrocolombiano',
                'Raizal',
                'Palenquero',
                'Gitano',
                'Ninguno',
            ]);

            // Clínicos
            $table->enum('clasificacion_ic', ['A', 'B', 'C', 'D']);
            $table->string('eps', 120)->nullable();

            // Comorbilidades
            $table->boolean('fumador');
            $table->boolean('bebedor');
            $table->boolean('actividad_fisica');
            $table->boolean('hipertension');

            // Medidas físicas
            $table->decimal('peso_kg', 5, 2);   // 0-999.99
            $table->decimal('altura_m', 4, 2);  // 0-99.99
            $table->decimal('imc', 5, 2);       // calculado: peso/altura^2
            $table->unsignedSmallInteger('frecuencia_cardiaca'); // 50-220
            $table->unsignedSmallInteger('presion_sistolica');   // 50-200
            $table->unsignedSmallInteger('presion_diastolica');  // 40-150
            $table->unsignedTinyInteger('saturacion_oxigeno');   // 70-100

            // Opcionales
            $table->decimal('colesterol', 6, 2)->nullable();
            $table->decimal('glucosa', 6, 2)->nullable();

            $table->date('fecha_medicion');

            $table->timestamps();

            $table->index(['user_id', 'fecha_medicion']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('risk_measurements');
    }
};
