<?php

namespace Database\Seeders;

use App\Enums\PaymentMethod;
use App\Enums\RoleName;
use App\Enums\StockMovementType;
use App\Enums\TransactionStatus;
use App\Models\Category;
use App\Models\Payment;
use App\Models\Product;
use App\Models\Role;
use App\Models\StockMovement;
use App\Models\StoreSetting;
use App\Models\Transaction;
use App\Models\TransactionDetail;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Roles
        $adminRole = Role::firstOrCreate(
            ['name' => RoleName::ADMIN->value],
            ['display_name' => 'Administrator', 'description' => 'Akses penuh seluruh operasional toko']
        );

        $kasirRole = Role::firstOrCreate(
            ['name' => RoleName::KASIR->value],
            ['display_name' => 'Kasir', 'description' => 'Melayani transaksi penjualan & struk']
        );

        // 2. Users
        $admin = User::firstOrCreate(
            ['username' => 'admin'],
            [
                'role_id' => $adminRole->id,
                'name' => 'Gerald Marentek',
                'email' => 'admin@kasirku.test',
                'password' => Hash::make('password'),
                'is_active' => true,
            ]
        );

        $kasir1 = User::firstOrCreate(
            ['username' => 'kasir1'],
            [
                'role_id' => $kasirRole->id,
                'name' => 'Grace Marentek',
                'email' => 'kasir1@kasirku.test',
                'password' => Hash::make('password'),
                'is_active' => true,
            ]
        );

        $kasir2 = User::firstOrCreate(
            ['username' => 'kasir2'],
            [
                'role_id' => $kasirRole->id,
                'name' => 'Budi Santoso',
                'email' => 'kasir2@kasirku.test',
                'password' => Hash::make('password'),
                'is_active' => true,
            ]
        );

        // 3. Store Settings
        StoreSetting::firstOrCreate([], [
            'store_name' => 'KasirKu Minimarket',
            'address' => 'Cimanggis, Depok',
            'phone' => '022-7123456',
            'receipt_footer' => 'Terima kasih sudah berbelanja di KasirKu Minimarket!',
            'default_min_stock' => 5,
        ]);

        // 4. Categories (sesuai PRD 4.5)
        $categoriesData = [
            ['name' => 'Makanan', 'description' => 'Makanan ringan, mie instan, roti, dan sembako'],
            ['name' => 'Minuman', 'description' => 'Air mineral, teh, kopi siap minum, susu, dan jus'],
            ['name' => 'Peralatan Rumah Tangga', 'description' => 'Kebutuhan dapur dan perlengkapan harian rumah'],
            ['name' => 'Produk Kebersihan', 'description' => 'Detergen, sabun cuci piring, pembersih lantai'],
            ['name' => 'Kebutuhan Pribadi', 'description' => 'Sabun mandi, sampo, pasta gigi, dan perawatan diri'],
        ];

        $categories = [];
        foreach ($categoriesData as $cat) {
            $categories[$cat['name']] = Category::firstOrCreate(
                ['slug' => Str::slug($cat['name'])],
                ['name' => $cat['name'], 'description' => $cat['description']]
            );
        }

        // 5. Products (20 produk realistis retail Indonesia)
        $productsData = [
            ['Makanan', 'Indomie Goreng Original 85g', 'MKN-001', '8998866200011', 2600, 3500, 120, 20, 'pcs'],
            ['Makanan', 'Indomie Soto Mie 70g', 'MKN-002', '8998866200028', 2500, 3500, 85, 20, 'pcs'],
            ['Makanan', 'Chitato Sapi Panggang 68g', 'MKN-003', '8998866200035', 8500, 11500, 42, 10, 'pack'],
            ['Makanan', 'Roti Tawar Sari Roti Kupas', 'MKN-004', '8998866200042', 13500, 17500, 4, 8, 'pack'],
            ['Makanan', 'Biskuit Roma Kelapa 300g', 'MKN-005', '8998866200059', 9000, 12500, 28, 8, 'pack'],
            ['Makanan', 'Minyak Goreng Bimoli 1L', 'MKN-006', '8998866200066', 16500, 20500, 3, 10, 'pouch'],
            ['Makanan', 'Gula Pasir Gulaku 1kg', 'MKN-007', '8998866200073', 15000, 18500, 0, 10, 'pack'],
            ['Minuman', 'Aqua Air Mineral 600ml', 'MNM-001', '8998866200103', 2800, 4500, 150, 24, 'botol'],
            ['Minuman', 'Teh Pucuk Harum 350ml', 'MNM-002', '8998866200110', 3200, 5000, 96, 20, 'botol'],
            ['Minuman', 'Ultra Milk Full Cream 250ml', 'MNM-003', '8998866200127', 5200, 7500, 54, 12, 'kotak'],
            ['Minuman', 'Good Day Cappuccino 250ml', 'MNM-004', '8998866200134', 5500, 8000, 36, 10, 'botol'],
            ['Minuman', 'Pocari Sweat 500ml', 'MNM-005', '8998866200141', 6200, 9000, 5, 10, 'botol'],
            ['Minuman', 'Yakult 5 Pack', 'MNM-006', '8998866200158', 8800, 11500, 22, 6, 'pack'],
            ['Produk Kebersihan', 'Sunlight Jeruk Nipis 650ml', 'KBR-001', '8998866200202', 12000, 16500, 32, 8, 'pouch'],
            ['Produk Kebersihan', 'Rinso Anti Noda 770g', 'KBR-002', '8998866200219', 18500, 24000, 18, 6, 'pack'],
            ['Produk Kebersihan', 'Super Pell Pembersih Lantai 770ml', 'KBR-003', '8998866200226', 11000, 15000, 2, 6, 'pouch'],
            ['Kebutuhan Pribadi', 'Lifebuoy Sabun Cair 400ml', 'PRB-001', '8998866200301', 19000, 25500, 26, 6, 'pouch'],
            ['Kebutuhan Pribadi', 'Pepsodent White 190g', 'PRB-002', '8998866200318', 11500, 15500, 40, 10, 'pcs'],
            ['Kebutuhan Pribadi', 'Tissue Paseo Smart 250 Sheets', 'PRB-003', '8998866200325', 10500, 14500, 0, 8, 'pack'],
            ['Peralatan Rumah Tangga', 'Baterai ABC Alkaline AA Isi 2', 'PRT-001', '8998866200400', 10000, 14500, 30, 8, 'pack'],
            ['Peralatan Rumah Tangga', 'Spons Cuci Piring Scotch-Brite', 'PRT-002', '8998866200417', 6500, 9500, 25, 6, 'pcs'],
        ];

        $products = [];
        foreach ($productsData as [$catName, $name, $sku, $barcode, $cost, $sell, $stock, $minStock, $unit]) {
            $product = Product::firstOrCreate(
                ['sku' => $sku],
                [
                    'category_id' => $categories[$catName]->id,
                    'name' => $name,
                    'barcode' => $barcode,
                    'cost_price' => $cost,
                    'selling_price' => $sell,
                    'stock' => $stock,
                    'min_stock' => $minStock,
                    'unit' => $unit,
                    'is_active' => true,
                ]
            );
            $products[] = $product;

            if ($product->wasRecentlyCreated && $stock > 0) {
                StockMovement::create([
                    'product_id' => $product->id,
                    'user_id' => $admin->id,
                    'type' => StockMovementType::STOCK_IN,
                    'quantity_change' => $stock,
                    'stock_before' => 0,
                    'stock_after' => $stock,
                    'reason' => 'Stok awal pembukaan toko',
                    'created_at' => Carbon::now()->subDays(10),
                ]);
            }
        }

        // 6. Sample Transactions across last 7 days (hanya jika belum ada transaksi)
        if (Transaction::count() === 0) {
            $sellableProducts = collect($products)->filter(fn ($p) => $p->stock >= 15)->values();
            $cashiers = [$kasir1, $kasir2];
            $methods = [PaymentMethod::CASH, PaymentMethod::CASH, PaymentMethod::QRIS, PaymentMethod::TRANSFER];

            for ($daysAgo = 6; $daysAgo >= 0; $daysAgo--) {
                $txCount = $daysAgo === 0 ? 5 : rand(3, 5);
                $dateBase = Carbon::now()->subDays($daysAgo);

                for ($seq = 1; $seq <= $txCount; $seq++) {
                    $txTime = $dateBase->copy()->setTime(9 + ($seq * 2), rand(5, 55));
                    $cashier = $cashiers[($seq + $daysAgo) % count($cashiers)];
                    $method = $methods[($seq + $daysAgo) % count($methods)];

                    $picked = $sellableProducts->random(rand(2, 4));
                    $subtotal = 0;
                    $totalItems = 0;
                    $lineItems = [];

                    foreach ($picked as $prod) {
                        $qty = rand(1, 3);
                        $lineSubtotal = $prod->selling_price * $qty;
                        $subtotal += $lineSubtotal;
                        $totalItems += $qty;
                        $lineItems[] = [
                            'product' => $prod,
                            'qty' => $qty,
                            'subtotal' => $lineSubtotal,
                        ];
                    }

                    $txNumber = sprintf('TRX-%s-%04d', $txTime->format('Ymd'), $seq);

                    $transaction = Transaction::create([
                        'transaction_number' => $txNumber,
                        'idempotency_key' => (string) Str::uuid(),
                        'cashier_id' => $cashier->id,
                        'total_items' => $totalItems,
                        'subtotal' => $subtotal,
                        'total_amount' => $subtotal,
                        'status' => TransactionStatus::COMPLETED,
                        'transacted_at' => $txTime,
                        'created_at' => $txTime,
                        'updated_at' => $txTime,
                    ]);

                    foreach ($lineItems as $item) {
                        $prod = $item['product'];
                        TransactionDetail::create([
                            'transaction_id' => $transaction->id,
                            'product_id' => $prod->id,
                            'product_name_snapshot' => $prod->name,
                            'sku_snapshot' => $prod->sku,
                            'unit_snapshot' => $prod->unit,
                            'cost_price_snapshot' => $prod->cost_price,
                            'unit_price_snapshot' => $prod->selling_price,
                            'quantity' => $item['qty'],
                            'subtotal' => $item['subtotal'],
                            'created_at' => $txTime,
                            'updated_at' => $txTime,
                        ]);
                    }

                    $amountPaid = $method === PaymentMethod::CASH
                        ? (int) (ceil($subtotal / 5000) * 5000)
                        : $subtotal;

                    Payment::create([
                        'transaction_id' => $transaction->id,
                        'payment_method' => $method,
                        'amount_paid' => $amountPaid,
                        'change_amount' => $amountPaid - $subtotal,
                        'reference_number' => $method === PaymentMethod::CASH ? null : 'REF-' . strtoupper(Str::random(6)),
                        'status' => 'paid',
                        'paid_at' => $txTime,
                        'created_at' => $txTime,
                        'updated_at' => $txTime,
                    ]);
                }
            }
        }
    }
}
