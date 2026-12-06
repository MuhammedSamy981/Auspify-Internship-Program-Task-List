<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Demo accounts (password for both: "password")
        User::query()->firstOrCreate(
            ['email' => 'admin@example.com'],
            ['name' => 'Store Admin', 'password' => 'password']
        )->forceFill(['role' => User::ROLE_ADMIN])->save();

        User::query()->firstOrCreate(
            ['email' => 'customer@example.com'],
            ['name' => 'Demo Customer', 'password' => 'password']
        );

        $catalogue = [
            'Electronics' => [
                ['Wireless Noise-Cancelling Headphones', 129.99, 25, 'Over-ear Bluetooth headphones with active noise cancelling and 30 hours of battery life.'],
                ['Mechanical Keyboard', 89.50, 40, 'Compact 75% layout with hot-swappable switches and PBT keycaps.'],
                ['4K Action Camera', 199.00, 12, 'Waterproof to 10 m, image stabilisation, and a wide-angle lens for every adventure.'],
                ['Portable Bluetooth Speaker', 49.99, 60, 'Pocket-sized speaker with punchy bass and 12 hours of playtime.'],
                ['USB-C Fast Charger 65W', 29.90, 100, 'Charges a laptop, tablet and phone from a single compact GaN adapter.'],
            ],
            'Fashion' => [
                ['Classic Denim Jacket', 74.00, 30, 'A timeless mid-wash denim jacket with a comfortable relaxed fit.'],
                ['Leather Crossbody Bag', 98.00, 15, 'Full-grain leather bag with an adjustable strap and two inner pockets.'],
                ['Everyday Canvas Sneakers', 54.90, 45, 'Lightweight sneakers with a cushioned insole and a durable rubber sole.'],
                ['Merino Wool Scarf', 39.00, 22, 'Soft, warm and breathable scarf in a classic herringbone weave.'],
            ],
            'Home & Kitchen' => [
                ['Ceramic Pour-Over Coffee Set', 44.00, 18, 'Dripper, carafe and two cups for a slow, deliberate morning brew.'],
                ['Cast Iron Skillet 26cm', 36.50, 35, 'Pre-seasoned skillet that goes from stovetop to oven to table.'],
                ['Linen Duvet Cover Set', 119.00, 10, 'Stonewashed linen that gets softer with every wash. Queen size.'],
                ['Scented Soy Candle', 18.00, 80, 'Hand-poured soy wax candle with notes of cedar and fig. 45-hour burn time.'],
            ],
            'Books' => [
                ['The Pragmatic Programmer', 34.99, 50, 'Classic guide to software craft, now in a refreshed anniversary edition.'],
                ['Atlas of Ancient Egypt', 42.00, 14, 'Illustrated atlas covering monuments, trade routes and daily life along the Nile.'],
                ['Slow Cooking Cookbook', 27.50, 28, 'One hundred relaxed recipes for the oven, the stovetop and the slow cooker.'],
            ],
            'Sports & Outdoors' => [
                ['Yoga Mat 6mm', 24.99, 70, 'Non-slip, extra-cushioned mat with a carrying strap.'],
                ['Insulated Steel Water Bottle', 21.00, 90, 'Keeps drinks cold for 24 hours or hot for 12. 750 ml.'],
                ['Trail Running Backpack 12L', 64.00, 0, 'Lightweight vest-style pack with two soft flasks. Currently out of stock.'],
                ['Adjustable Dumbbell Pair', 149.00, 8, 'Replaces 15 sets of weights, adjustable from 2 to 24 kg each.'],
            ],
        ];

        foreach ($catalogue as $categoryName => $products) {
            $category = Category::firstOrCreate(
                ['name' => $categoryName],
                ['slug' => Category::uniqueSlug($categoryName), 'description' => "Shop {$categoryName}."]
            );

            foreach ($products as [$name, $price, $stock, $description]) {
                $slug = Product::uniqueSlug($name);

                Product::firstOrCreate(
                    ['name' => $name],
                    [
                        'category_id' => $category->id,
                        'slug' => $slug,
                        'description' => $description,
                        'price' => $price,
                        'stock' => $stock,
                        'image_url' => "https://picsum.photos/seed/{$slug}/640/480",
                        'is_active' => true,
                    ]
                );
            }
        }
    }
}
