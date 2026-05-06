<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class UpdateUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() && $this->user()->esAdministrador();
    }

    public function rules(): array
    {
        $userId = $this->route('user')?->id ?? $this->route('user');

        return [
            'cedula'           => ['sometimes', 'string', 'max:20', Rule::unique('users', 'cedula')->ignore($userId)],
            'nombres'          => ['sometimes', 'string', 'max:100'],
            'apellidos'        => ['sometimes', 'string', 'max:100'],
            'email'            => ['sometimes', 'email', 'max:255', Rule::unique('users', 'email')->ignore($userId)],
            'fecha_nacimiento' => ['sometimes', 'date', 'before_or_equal:today'],
            'sexo_biologico'   => ['sometimes', 'in:Femenino,Masculino'],
            'telefono'         => ['sometimes', 'string', 'max:30'],
            'pais'             => ['sometimes', 'string', 'max:80'],
            'departamento'     => ['sometimes', 'string', 'max:80'],
            'ciudad'           => ['sometimes', 'string', 'max:80'],
            'direccion'        => ['sometimes', 'string', 'max:200'],
            'password'         => ['sometimes', 'nullable', Password::min(8)],
            'rol'              => ['sometimes', 'in:paciente,administrador'],
            'activo'           => ['sometimes', 'boolean'],
        ];
    }
}
