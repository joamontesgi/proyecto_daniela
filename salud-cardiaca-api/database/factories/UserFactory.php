<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    protected static ?string $password;

    public function definition(): array
    {
        return [
            'cedula'            => (string) fake()->unique()->numerify('##########'),
            'nombres'           => fake()->firstName(),
            'apellidos'         => fake()->lastName(),
            'email'             => fake()->unique()->safeEmail(),
            'fecha_nacimiento'  => fake()->date('Y-m-d', '2005-01-01'),
            'sexo_biologico'    => fake()->randomElement(['Femenino', 'Masculino']),
            'telefono'          => fake()->phoneNumber(),
            'pais'              => 'Colombia',
            'departamento'      => fake()->state(),
            'ciudad'            => fake()->city(),
            'direccion'         => fake()->streetAddress(),
            'email_verified_at' => now(),
            'password'          => static::$password ??= Hash::make('password'),
            'rol'               => User::ROL_PACIENTE,
            'activo'            => true,
            'remember_token'    => Str::random(10),
        ];
    }

    public function administrador(): static
    {
        return $this->state(fn () => ['rol' => User::ROL_ADMIN]);
    }

    public function unverified(): static
    {
        return $this->state(fn () => ['email_verified_at' => null]);
    }
}
