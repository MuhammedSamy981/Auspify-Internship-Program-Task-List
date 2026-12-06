<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $request->validate([
            'status' => ['nullable', Rule::in(Order::STATUSES)],
        ]);

        $query = Order::query()->with(['user', 'items'])->latest('id');

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->whereRaw('CAST(id AS CHAR(50)) LIKE ?', ["%{$search}%"])
                  ->orWhere('shipping_name', 'like', "%{$search}%")
                  ->orWhereHas('user', function ($q) use ($search) {
                     $q->where('email', 'like', "%{$search}%");
                   });
            });
        }

        return OrderResource::collection($query->paginate(15)->withQueryString());
    }

    public function show(Order $order): OrderResource
    {
        return new OrderResource($order->load(['user', 'items']));
    }

    /**
     * Change an order's status. "delivered" and "cancelled" are final.
     * Cancelling returns the reserved stock to the catalogue.
     */
    public function updateStatus(Request $request, Order $order): OrderResource
    {
        $data = $request->validate([
            'status' => ['required', Rule::in(Order::STATUSES)],
        ]);

        DB::transaction(function () use ($order, $data) {
            $order = Order::whereKey($order->id)->lockForUpdate()->firstOrFail();

            if ($order->isFinal() && $order->status !== $data['status']) {
                throw ValidationException::withMessages([
                    'status' => "A {$order->status} order can no longer be changed.",
                ]);
            }

            if ($data['status'] === Order::CANCELLED && $order->status !== Order::CANCELLED) {
                $order->load('items')->restoreStock();
            }

            $order->update(['status' => $data['status']]);
        });

        return new OrderResource($order->fresh()->load(['user', 'items']));
    }
}
