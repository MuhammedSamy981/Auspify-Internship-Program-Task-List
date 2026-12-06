<?php

use App\Http\Controllers\Api\StudentController;
use Illuminate\Support\Facades\Route;

Route::get('/students/stats', [StudentController::class, 'stats']);
Route::apiResource('students', StudentController::class);
