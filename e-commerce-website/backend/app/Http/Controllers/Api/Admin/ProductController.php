<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\ProductRequest;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class ProductController extends Controller
{
    /** Admin list: includes inactive products. */
    public function index(Request $request)
    {
        $query = Product::query()->with('category')->orderByDesc('id');

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where('name', 'like', "%{$search}%");
        }

        return ProductResource::collection(
            $query->paginate(min((int) $request->query('per_page', 15), 100))->withQueryString()
        );
    }

    public function store(ProductRequest $request)
    {
        $data = $request->validated();

        $product = Product::create([
            ...$data,
            'is_active' => $data['is_active'] ?? true,
            'slug' => Product::uniqueSlug($data['name']),
        ]);

        return (new ProductResource($product->load('category')))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Product $product)
    {
        return new ProductResource($product->load('category'));
    }

    /** The slug stays stable on update so existing links keep working. */
    public function update(ProductRequest $request, Product $product)
    {
        $product->update($request->validated());

        return new ProductResource($product->load('category'));
    }

    public function destroy(Product $product): Response
    {
        // Order history keeps its own snapshot; order_items.product_id becomes null.
        $product->delete();

        return response()->noContent();
    }
}
