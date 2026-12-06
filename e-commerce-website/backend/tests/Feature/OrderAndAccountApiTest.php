<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class OrderAndAccountApiTest extends TestCase
{
    use RefreshDatabase;

    private array $shipping = [
        'shipping_name' => 'Sara Ali',
        'shipping_phone' => '+20 100 000 0000',
        'shipping_address' => '12 Nile Street',
        'shipping_city' => 'Cairo',
        'shipping_country' => 'Egypt',
        'payment_method' => 'cod',
    ];

    // ---- Auth & account ------------------------------------------------

    public function test_user_can_register_login_and_logout(): void
    {
        $this->postJson('/api/register', [
            'name' => 'Sara',
            'email' => 'sara@example.com',
            'password' => 'secret-pass',
            'password_confirmation' => 'secret-pass',
        ])->assertCreated()
            ->assertJsonStructure(['user' => ['id', 'email', 'role'], 'token'])
            ->assertJsonPath('user.role', 'customer');

        $this->postJson('/api/login', ['email' => 'sara@example.com', 'password' => 'wrong'])
            ->assertUnprocessable();

        $token = $this->postJson('/api/login', ['email' => 'sara@example.com', 'password' => 'secret-pass'])
            ->assertOk()->json('token');

        $this->withToken($token)->getJson('/api/user')
            ->assertOk()->assertJsonPath('data.email', 'sara@example.com');

        $this->withToken($token)->postJson('/api/logout')->assertOk();
    }

    public function test_registration_cannot_set_the_admin_role(): void
    {
        $this->postJson('/api/register', [
            'name' => 'Mallory',
            'email' => 'm@example.com',
            'password' => 'secret-pass',
            'password_confirmation' => 'secret-pass',
            'role' => 'admin',
        ])->assertCreated()->assertJsonPath('user.role', 'customer');
    }

    public function test_user_can_update_profile_and_password(): void
    {
        Sanctum::actingAs($user = User::factory()->create(['password' => 'old-password']));

        $this->putJson('/api/user', [
            'name' => 'New Name',
            'email' => $user->email,
            'phone' => '0123',
            'address' => 'Somewhere 1',
        ])->assertOk()->assertJsonPath('data.name', 'New Name');

        $this->putJson('/api/user/password', [
            'current_password' => 'nope',
            'password' => 'brand-new-pass',
            'password_confirmation' => 'brand-new-pass',
        ])->assertUnprocessable();

        $this->putJson('/api/user/password', [
            'current_password' => 'old-password',
            'password' => 'brand-new-pass',
            'password_confirmation' => 'brand-new-pass',
        ])->assertOk();

        $this->assertTrue(Hash::check('brand-new-pass', $user->fresh()->password));
    }

    // ---- Checkout --------------------------------------------------------

    public function test_checkout_creates_order_reduces_stock_and_clears_cart(): void
    {
        Sanctum::actingAs($user = User::factory()->create());
        $a = Product::factory()->create(['price' => 10, 'stock' => 5]);
        $b = Product::factory()->create(['price' => 2.5, 'stock' => 3]);
        $user->cartItems()->create(['product_id' => $a->id, 'quantity' => 2]);
        $user->cartItems()->create(['product_id' => $b->id, 'quantity' => 2]);

        $this->postJson('/api/orders', $this->shipping)
            ->assertCreated()
            ->assertJsonPath('data.status', 'pending')
            ->assertJson(fn (\Illuminate\Testing\Fluent\AssertableJson $j) => $j->where('data.total', fn ($v) => abs($v - 25) < 0.001)->etc())
            ->assertJsonCount(2, 'data.items');

        $this->assertSame(3, $a->fresh()->stock);
        $this->assertSame(1, $b->fresh()->stock);
        $this->assertDatabaseCount('cart_items', 0);
    }

    public function test_checkout_fails_on_empty_cart_or_insufficient_stock_without_side_effects(): void
    {
        Sanctum::actingAs($user = User::factory()->create());

        $this->postJson('/api/orders', $this->shipping)
            ->assertUnprocessable()->assertJsonValidationErrors('cart');

        $product = Product::factory()->create(['stock' => 5]);
        $user->cartItems()->create(['product_id' => $product->id, 'quantity' => 4]);
        $product->update(['stock' => 1]); // someone else bought it meanwhile

        $this->postJson('/api/orders', $this->shipping)->assertUnprocessable();

        $this->assertDatabaseCount('orders', 0);
        $this->assertSame(1, $product->fresh()->stock);
        $this->assertDatabaseCount('cart_items', 1);
    }

    public function test_checkout_requires_shipping_details(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->postJson('/api/orders', [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['shipping_name', 'shipping_address', 'payment_method']);
    }

    // ---- Customer order history ------------------------------------------

    public function test_user_sees_only_their_own_orders(): void
    {
        $mine = $this->makeOrder($user = User::factory()->create());
        $theirs = $this->makeOrder(User::factory()->create());

        Sanctum::actingAs($user);

        $this->getJson('/api/orders')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson("/api/orders/{$mine->id}")->assertOk();
        $this->getJson("/api/orders/{$theirs->id}")->assertNotFound();
    }

    public function test_customer_can_cancel_pending_order_and_stock_is_restored(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->create(['stock' => 5]);
        $order = $this->makeOrder($user, $product, 2);
        $product->update(['stock' => 3]);

        Sanctum::actingAs($user);

        $this->postJson("/api/orders/{$order->id}/cancel")
            ->assertOk()->assertJsonPath('data.status', 'cancelled');

        $this->assertSame(5, $product->fresh()->stock);

        // Cancelling twice is rejected.
        $this->postJson("/api/orders/{$order->id}/cancel")->assertUnprocessable();
    }

    public function test_customer_cannot_cancel_a_shipped_order(): void
    {
        $user = User::factory()->create();
        $order = $this->makeOrder($user);
        $order->update(['status' => 'shipped']);

        Sanctum::actingAs($user);

        $this->postJson("/api/orders/{$order->id}/cancel")->assertUnprocessable();
    }

    // ---- Admin order management --------------------------------------------

    public function test_admin_can_list_filter_and_update_orders(): void
    {
        $order = $this->makeOrder(User::factory()->create());
        $this->makeOrder(User::factory()->create())->update(['status' => 'shipped']);

        Sanctum::actingAs(User::factory()->create(['role' => 'admin']));

        $this->getJson('/api/admin/orders')->assertOk()->assertJsonCount(2, 'data');
        $this->getJson('/api/admin/orders?status=pending')->assertOk()->assertJsonCount(1, 'data');

        $this->patchJson("/api/admin/orders/{$order->id}/status", ['status' => 'processing'])
            ->assertOk()->assertJsonPath('data.status', 'processing');

        $this->patchJson("/api/admin/orders/{$order->id}/status", ['status' => 'bogus'])
            ->assertUnprocessable();
    }

    public function test_admin_cancelling_restores_stock_and_final_states_are_locked(): void
    {
        $product = Product::factory()->create(['stock' => 10]);
        $order = $this->makeOrder(User::factory()->create(), $product, 4);
        $product->update(['stock' => 6]);

        Sanctum::actingAs(User::factory()->create(['role' => 'admin']));

        $this->patchJson("/api/admin/orders/{$order->id}/status", ['status' => 'cancelled'])->assertOk();
        $this->assertSame(10, $product->fresh()->stock);

        $this->patchJson("/api/admin/orders/{$order->id}/status", ['status' => 'processing'])
            ->assertUnprocessable();
    }

    public function test_customers_cannot_use_admin_order_endpoints(): void
    {
        $order = $this->makeOrder($user = User::factory()->create());
        Sanctum::actingAs($user);

        $this->getJson('/api/admin/orders')->assertForbidden();
        $this->patchJson("/api/admin/orders/{$order->id}/status", ['status' => 'delivered'])->assertForbidden();
    }

    public function test_admin_stats(): void
    {
        $this->makeOrder(User::factory()->create());
        Sanctum::actingAs(User::factory()->create(['role' => 'admin']));

        $this->getJson('/api/admin/stats')
            ->assertOk()
            ->assertJsonStructure(['data' => ['products', 'low_stock', 'customers', 'orders', 'pending_orders', 'revenue']])
            ->assertJsonPath('data.orders', 1);
    }

    private function makeOrder(User $user, ?Product $product = null, int $quantity = 1): Order
    {
        $product ??= Product::factory()->create(['price' => 10]);

        $order = $user->orders()->create([
            ...$this->shipping,
            'status' => 'pending',
            'total' => $product->price * $quantity,
        ]);

        $order->items()->create([
            'product_id' => $product->id,
            'product_name' => $product->name,
            'unit_price' => $product->price,
            'quantity' => $quantity,
        ]);

        return $order;
    }
}
