<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function stats(): JsonResponse
    {
        return response()->json([
            'data' => [
                'products' => Product::count(),
                'low_stock' => Product::where('stock', '<=', 5)->count(),
                'customers' => User::where('role', User::ROLE_CUSTOMER)->count(),
                'orders' => Order::count(),
                'pending_orders' => Order::where('status', Order::PENDING)->count(),
                'revenue' => (float) Order::where('status', '!=', Order::CANCELLED)->sum('total'),
            ],
        ]);
    }
}
