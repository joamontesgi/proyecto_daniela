<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

class StoreUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() && $this->user()->esAdministrador();
    }

    public function rules(): array
    {
        return [
            'cedula'           => ['required', 'string', 'max:20', 'unique:users,cedula'],
            'nombres'          => ['required', 'string', 'max:100'],
            'apellidos'        => ['required', 'string', 'max:100'],
            'email'            => ['required', 'email', 'max:255', 'unique:users,email'],
            'fecha_nacimiento' => ['required', 'date', 'before_or_equal:today'],
            'sexo_biologico'   => ['required', 'in:Femenino,Masculino'],
            'telefono'         => ['required', 'string', 'max:30'],
            'pais'             => ['required', 'string', 'max:80'],
            'departamento'     => ['required', 'string', 'max:80'],
            'ciudad'           => ['required', 'string', 'max:80'],
            'direccion'        => ['required', 'string', 'max:200'],
            'password'         => ['required', Password::min(8)],
            'rol'              => ['required', 'in:paciente,administrador'],
            'activo'           => ['sometimes', 'boolean'],
        ];
    }
}
