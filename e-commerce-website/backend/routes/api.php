<?php

use App\Http\Controllers\Api\AccountController;
use App\Http\Controllers\Api\Admin;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CartController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Middleware\EnsureAdmin;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| E-Commerce Website API  (all routes are prefixed with /api)
|--------------------------------------------------------------------------
*/

// ---- Public ---------------------------------------------------------------
Route::post('register', [AuthController::class, 'register'])->middleware('throttle:10,1');
Route::post('login', [AuthController::class, 'login'])->middleware('throttle:10,1');

Route::get('categories', [CategoryController::class, 'index']);
Route::get('products', [ProductController::class, 'index']);
Route::get('products/{product:slug}', [ProductController::class, 'show']);

// ---- Authenticated customers ----------------------------------------------
Route::middleware('auth:sanctum')->group(function () {
    Route::post('logout', [AuthController::class, 'logout']);

    Route::get('user', [AccountController::class, 'show']);
    Route::put('user', [AccountController::class, 'update']);
    Route::put('user/password', [AccountController::class, 'updatePassword']);

    Route::get('cart', [CartController::class, 'index']);
    Route::post('cart/items', [CartController::class, 'store']);
    Route::patch('cart/items/{cartItem}', [CartController::class, 'update']);
    Route::delete('cart/items/{cartItem}', [CartController::class, 'destroy']);
    Route::delete('cart', [CartController::class, 'clear']);

    Route::get('orders', [OrderController::class, 'index']);
    Route::post('orders', [OrderController::class, 'store']);
    Route::get('orders/{order}', [OrderController::class, 'show']);
    Route::post('orders/{order}/cancel', [OrderController::class, 'cancel']);
});

// ---- Administrators --------------------------------------------------------
Route::middleware(['auth:sanctum', EnsureAdmin::class])
    ->prefix('admin')
    ->group(function () {
        Route::get('stats', [Admin\DashboardController::class, 'stats']);

        Route::get('products', [Admin\ProductController::class, 'index']);
        Route::post('products', [Admin\ProductController::class, 'store']);
        Route::get('products/{product}', [Admin\ProductController::class, 'show']);
        Route::put('products/{product}', [Admin\ProductController::class, 'update']);
        Route::delete('products/{product}', [Admin\ProductController::class, 'destroy']);

        Route::get('categories', [Admin\CategoryController::class, 'index']);
        Route::post('categories', [Admin\CategoryController::class, 'store']);
        Route::put('categories/{category}', [Admin\CategoryController::class, 'update']);
        Route::delete('categories/{category}', [Admin\CategoryController::class, 'destroy']);

        Route::get('orders', [Admin\OrderController::class, 'index']);
        Route::get('orders/{order}', [Admin\OrderController::class, 'show']);
        Route::patch('orders/{order}/status', [Admin\OrderController::class, 'updateStatus']);
    });
