<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class StudentFactory extends Factory
{
    public function definition(): array
    {
        $majors = ['Computer Science', 'Engineering', 'Business', 'Medicine', 'Law', 'Architecture', 'Biology', 'Mathematics'];

        return [
            'student_number' => 'S'.fake()->unique()->numerify('######'),
            'first_name' => fake()->firstName(),
            'last_name' => fake()->lastName(),
            'email' => fake()->unique()->safeEmail(),
            'phone' => fake()->phoneNumber(),
            'date_of_birth' => fake()->dateTimeBetween('-26 years', '-18 years')->format('Y-m-d'),
            'major' => fake()->randomElement($majors),
            'year' => fake()->numberBetween(1, 5),
            'gpa' => fake()->randomFloat(2, 1.8, 4.0),
            'status' => fake()->randomElement(['active', 'active', 'active', 'graduated', 'suspended']),
            'address' => fake()->address(),
        ];
    }
}
