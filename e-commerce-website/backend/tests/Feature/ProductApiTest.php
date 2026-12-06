<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ProductApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_listing_only_shows_active_products(): void
    {
        Product::factory()->count(3)->create();
        Product::factory()->inactive()->create();

        $this->getJson('/api/products')
            ->assertOk()
            ->assertJsonCount(3, 'data');
    }

    public function test_listing_can_be_searched_filtered_and_sorted(): void
    {
        $books = Category::factory()->create(['name' => 'Books', 'slug' => 'books']);
        Product::factory()->for($books)->create(['name' => 'Cheap Novel', 'price' => 10]);
        Product::factory()->for($books)->create(['name' => 'Pricey Atlas', 'price' => 90]);
        Product::factory()->create(['name' => 'Garden Hose', 'price' => 20]);

        $this->getJson('/api/products?category=books&sort=price_desc')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.name', 'Pricey Atlas');

        $this->getJson('/api/products?search=hose')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Garden Hose');

        $this->getJson('/api/products?min_price=15&max_price=50')
            ->assertOk()
            ->assertJsonCount(1, 'data');
    }

    public function test_listing_is_paginated(): void
    {
        Product::factory()->count(15)->create();

        $this->getJson('/api/products?per_page=10')
            ->assertOk()
            ->assertJsonCount(10, 'data')
            ->assertJsonPath('meta.last_page', 2);
    }

    public function test_product_can_be_viewed_by_slug_but_not_when_inactive(): void
    {
        $product = Product::factory()->create();
        $hidden = Product::factory()->inactive()->create();

        $this->getJson("/api/products/{$product->slug}")
            ->assertOk()
            ->assertJsonPath('data.id', $product->id);

        $this->getJson("/api/products/{$hidden->slug}")->assertNotFound();
    }

    public function test_guests_and_customers_cannot_manage_products(): void
    {
        $payload = ['name' => 'Thing', 'price' => 10, 'stock' => 5];

        $this->postJson('/api/admin/products', $payload)->assertUnauthorized();

        Sanctum::actingAs(User::factory()->create());
        $this->postJson('/api/admin/products', $payload)->assertForbidden();
    }

    public function test_admin_can_create_update_and_delete_products(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => 'admin']));
        $category = Category::factory()->create();

        $created = $this->postJson('/api/admin/products', [
            'name' => 'Desk Lamp',
            'category_id' => $category->id,
            'price' => 25.5,
            'stock' => 10,
        ])->assertCreated()
            ->assertJsonPath('data.slug', 'desk-lamp')
            ->assertJsonPath('data.is_active', true);

        $id = $created->json('data.id');

        // A second product with the same name gets a unique slug.
        $this->postJson('/api/admin/products', ['name' => 'Desk Lamp', 'price' => 1, 'stock' => 1])
            ->assertCreated()
            ->assertJsonPath('data.slug', 'desk-lamp-2');

        $this->putJson("/api/admin/products/{$id}", [
            'name' => 'Desk Lamp Pro',
            'price' => 30,
            'stock' => 4,
            'is_active' => false,
        ])->assertOk()
            ->assertJson(fn (\Illuminate\Testing\Fluent\AssertableJson $j) => $j->where('data.price', fn ($v) => abs($v - 30) < 0.001)->etc())
            ->assertJsonPath('data.slug', 'desk-lamp'); // slug is stable

        $this->assertDatabaseHas('products', ['id' => $id, 'is_active' => false]);

        $this->deleteJson("/api/admin/products/{$id}")->assertNoContent();
        $this->assertDatabaseMissing('products', ['id' => $id]);
    }

    public function test_product_validation_errors(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => 'admin']));

        $this->postJson('/api/admin/products', ['name' => '', 'price' => -1, 'stock' => 'x'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['name', 'price', 'stock']);
    }
}
