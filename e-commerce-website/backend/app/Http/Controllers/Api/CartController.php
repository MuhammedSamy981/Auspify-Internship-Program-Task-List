<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CartItemResource;
use App\Models\CartItem;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class CartController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json($this->payload($request));
    }

    /** Add a product (or increase its quantity if it is already in the cart). */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'quantity' => ['required', 'integer', 'min:1', 'max:99'],
        ]);

        $product = Product::findOrFail($data['product_id']);

        if (! $product->is_active) {
            throw ValidationException::withMessages(['product_id' => 'This product is not available.']);
        }

        $item = $request->user()->cartItems()->firstOrNew(['product_id' => $product->id]);
        $newQuantity = ($item->exists ? $item->quantity : 0) + $data['quantity'];

        $this->assertInStock($product, $newQuantity);

        $item->quantity = $newQuantity;
        $item->save();

        return response()->json($this->payload($request), 201);
    }

    /** Set an exact quantity for a cart line. */
    public function update(Request $request, CartItem $cartItem): JsonResponse
    {
        $this->authorizeItem($request, $cartItem);

        $data = $request->validate([
            'quantity' => ['required', 'integer', 'min:1', 'max:99'],
        ]);

        $this->assertInStock($cartItem->product, $data['quantity']);

        $cartItem->update(['quantity' => $data['quantity']]);

        return response()->json($this->payload($request));
    }

    public function destroy(Request $request, CartItem $cartItem): JsonResponse
    {
        $this->authorizeItem($request, $cartItem);

        $cartItem->delete();

        return response()->json($this->payload($request));
    }

    public function clear(Request $request): JsonResponse
    {
        $request->user()->cartItems()->delete();

        return response()->json($this->payload($request));
    }

    private function authorizeItem(Request $request, CartItem $cartItem): void
    {
        // 404 rather than 403 so other users' cart ids are not revealed.
        abort_unless($cartItem->user_id === $request->user()->id, 404);
    }

    private function assertInStock(Product $product, int $quantity): void
    {
        if ($quantity > $product->stock) {
            $message = $product->stock > 0
                ? "Only {$product->stock} left in stock."
                : 'This product is out of stock.';

            throw ValidationException::withMessages(['quantity' => $message]);
        }
    }

    private function payload(Request $request): array
    {
        $items = $request->user()
            ->cartItems()
            ->with('product.category')
            ->orderBy('id')
            ->get();

        return [
            'data' => [
                'items' => CartItemResource::collection($items)->resolve($request),
                'total_quantity' => (int) $items->sum('quantity'),
                'subtotal' => round($items->sum(fn ($i) => (float) $i->product->price * $i->quantity), 2),
            ],
        ];
    }
}
