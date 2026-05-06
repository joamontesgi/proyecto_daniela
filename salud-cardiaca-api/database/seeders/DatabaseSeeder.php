<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@salud.test'],
            [
                'cedula'           => '0000000001',
                'nombres'          => 'Admin',
                'apellidos'        => 'Sistema',
                'fecha_nacimiento' => '1990-01-01',
                'sexo_biologico'   => 'Masculino',
                'telefono'         => '0000000000',
                'pais'             => 'Colombia',
                'departamento'     => 'Bogotá',
                'ciudad'           => 'Bogotá',
                'direccion'        => 'N/A',
                'password'         => 'password123',
                'rol'              => User::ROL_ADMIN,
                'activo'           => true,
            ]
        );
    }
}
