<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    public const ROL_PACIENTE = 'paciente';
    public const ROL_ADMIN = 'administrador';

    protected $fillable = [
        'cedula',
        'nombres',
        'apellidos',
        'email',
        'fecha_nacimiento',
        'sexo_biologico',
        'telefono',
        'pais',
        'departamento',
        'ciudad',
        'direccion',
        'password',
        'rol',
        'activo',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'fecha_nacimiento'  => 'date',
            'email_verified_at' => 'datetime',
            'password'          => 'hashed',
            'activo'            => 'boolean',
        ];
    }

    public function getNombreCompletoAttribute(): string
    {
        return trim("{$this->nombres} {$this->apellidos}");
    }

    public function esAdministrador(): bool
    {
        return $this->rol === self::ROL_ADMIN;
    }

    public function esPaciente(): bool
    {
        return $this->rol === self::ROL_PACIENTE;
    }

    public function riskMeasurements(): HasMany
    {
        return $this->hasMany(RiskMeasurement::class);
    }
}
