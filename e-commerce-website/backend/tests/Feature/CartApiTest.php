<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CartApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_cart_requires_authentication(): void
    {
        $this->getJson('/api/cart')->assertUnauthorized();
    }

    public function test_adding_the_same_product_twice_increases_quantity(): void
    {
        Sanctum::actingAs($user = User::factory()->create());
        $product = Product::factory()->create(['price' => 10, 'stock' => 10]);

        $this->postJson('/api/cart/items', ['product_id' => $product->id, 'quantity' => 2])->assertCreated();
        $this->postJson('/api/cart/items', ['product_id' => $product->id, 'quantity' => 3])
            ->assertCreated()
            ->assertJsonPath('data.total_quantity', 5)
            ->assertJson(fn (\Illuminate\Testing\Fluent\AssertableJson $j) => $j->whereType('data.subtotal', ['integer', 'double'])->where('data.subtotal', fn ($v) => abs($v - 50) < 0.001)->etc())
            ->assertJsonCount(1, 'data.items');

        $this->assertDatabaseCount('cart_items', 1);
    }

    public function test_cannot_add_more_than_stock_or_inactive_products(): void
    {
        Sanctum::actingAs(User::factory()->create());
        $product = Product::factory()->create(['stock' => 2]);
        $inactive = Product::factory()->inactive()->create();

        $this->postJson('/api/cart/items', ['product_id' => $product->id, 'quantity' => 3])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('quantity');

        $this->postJson('/api/cart/items', ['product_id' => $inactive->id, 'quantity' => 1])
            ->assertUnprocessable();
    }

    public function test_quantity_can_be_updated_and_items_removed(): void
    {
        Sanctum::actingAs($user = User::factory()->create());
        $product = Product::factory()->create(['price' => 4, 'stock' => 10]);
        $item = $user->cartItems()->create(['product_id' => $product->id, 'quantity' => 1]);

        $this->patchJson("/api/cart/items/{$item->id}", ['quantity' => 4])
            ->assertOk()
            ->assertJson(fn (\Illuminate\Testing\Fluent\AssertableJson $j) => $j->where('data.subtotal', fn ($v) => abs($v - 16) < 0.001)->etc());

        $this->deleteJson("/api/cart/items/{$item->id}")
            ->assertOk()
            ->assertJsonCount(0, 'data.items');
    }

    public function test_users_cannot_touch_other_users_cart_items(): void
    {
        $other = User::factory()->create();
        $item = $other->cartItems()->create([
            'product_id' => Product::factory()->create()->id,
            'quantity' => 1,
        ]);

        Sanctum::actingAs(User::factory()->create());

        $this->patchJson("/api/cart/items/{$item->id}", ['quantity' => 2])->assertNotFound();
        $this->deleteJson("/api/cart/items/{$item->id}")->assertNotFound();
    }

    public function test_cart_can_be_cleared(): void
    {
        Sanctum::actingAs($user = User::factory()->create());
        $user->cartItems()->create(['product_id' => Product::factory()->create()->id, 'quantity' => 1]);

        $this->deleteJson('/api/cart')->assertOk()->assertJsonPath('data.total_quantity', 0);
    }
}
