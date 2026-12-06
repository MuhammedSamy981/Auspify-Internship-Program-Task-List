<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StudentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('student')?->id;

        return [
            'student_number' => ['required', 'string', 'max:30', Rule::unique('students', 'student_number')->ignore($id)],
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:255', Rule::unique('students', 'email')->ignore($id)],
            'phone' => ['nullable', 'string', 'max:30'],
            'date_of_birth' => ['nullable', 'date', 'before:today'],
            'major' => ['nullable', 'string', 'max:120'],
            'year' => ['required', 'integer', 'between:1,8'],
            'gpa' => ['nullable', 'numeric', 'between:0,4'],
            'status' => ['required', Rule::in(['active', 'graduated', 'suspended'])],
            'address' => ['nullable', 'string', 'max:500'],
        ];
    }
}
