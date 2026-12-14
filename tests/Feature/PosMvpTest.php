<?php

namespace Tests\Feature;

use App\Enums\RoleName;
use App\Enums\StockMovementType;
use App\Models\Category;
use App\Models\Product;
use App\Models\Role;
use App\Models\StockMovement;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Tests\TestCase;

class PosMvpTest extends TestCase
{
    use RefreshDatabase;

    private Role $adminRole;

    private Role $kasirRole;

    private User $admin;

    private User $kasir1;

    private User $kasir2;

    protected function setUp(): void
    {
        parent::setUp();

        $this->adminRole = Role::create([
            'name' => RoleName::ADMIN->value,
            'display_name' => 'Administrator',
        ]);

        $this->kasirRole = Role::create([
            'name' => RoleName::KASIR->value,
            'display_name' => 'Kasir',
        ]);

        $this->admin = User::create([
            'role_id' => $this->adminRole->id,
            'name' => 'Admin Toko',
            'username' => 'admin',
            'email' => 'admin@test.local',
            'password' => Hash::make('password'),
            'is_active' => true,
        ]);

        $this->kasir1 = User::create([
            'role_id' => $this->kasirRole->id,
            'name' => 'Kasir Satu',
            'username' => 'kasir1',
            'email' => 'kasir1@test.local',
            'password' => Hash::make('password'),
            'is_active' => true,
        ]);

        $this->kasir2 = User::create([
            'role_id' => $this->kasirRole->id,
            'name' => 'Kasir Dua',
            'username' => 'kasir2',
            'email' => 'kasir2@test.local',
            'password' => Hash::make('password'),
            'is_active' => true,
        ]);
    }

    public function test_users_redirect_according_to_role_and_inactive_user_cannot_login(): void
    {
        $this->post('/login', ['login' => 'admin', 'password' => 'password'])
            ->assertRedirect(route('admin.dashboard'));

        $this->post('/logout')->assertRedirect(route('login'));

        $this->post('/login', ['login' => 'kasir1', 'password' => 'password'])
            ->assertRedirect(route('cashier.dashboard'));

        $this->post('/logout');

        $this->kasir2->update(['is_active' => false]);
        $this->post('/login', ['login' => 'kasir2', 'password' => 'password'])
            ->assertSessionHasErrors('login');
        $this->assertGuest();
    }

    public function test_role_based_access_control_is_enforced(): void
    {
        $this->actingAs($this->kasir1)
            ->get(route('admin.dashboard'))
            ->assertForbidden();

        $this->actingAs($this->kasir1)
            ->get(route('admin.products.index'))
            ->assertForbidden();

        $this->actingAs($this->admin)
            ->get(route('cashier.pos'))
            ->assertForbidden();

        $this->actingAs($this->admin)
            ->get(route('admin.dashboard'))
            ->assertOk();

        $this->actingAs($this->kasir1)
            ->get(route('cashier.pos'))
            ->assertOk();
    }

    public function test_pos_checkout_deducts_stock_saves_price_snapshots_and_is_idempotent(): void
    {
        $category = Category::create(['name' => 'Minuman', 'slug' => 'minuman']);
        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Teh Botol 350ml',
            'sku' => 'MNM-901',
            'cost_price' => 3000,
            'selling_price' => 5000,
            'stock' => 10,
            'min_stock' => 2,
            'unit' => 'botol',
            'is_active' => true,
        ]);

        $idempotencyKey = (string) Str::uuid();
        $payload = [
            'idempotency_key' => $idempotencyKey,
            'payment_method' => 'cash',
            'amount_paid' => 20000,
            'items' => [
                ['product_id' => $product->id, 'quantity' => 3],
            ],
        ];

        $this->actingAs($this->kasir1)
            ->post(route('cashier.pos.checkout'), $payload)
            ->assertRedirect(route('cashier.pos'))
            ->assertSessionHas('receipt');

        // Re-submit same idempotency_key -> must NOT duplicate transaction or deduct stock twice
        $this->actingAs($this->kasir1)
            ->post(route('cashier.pos.checkout'), $payload)
            ->assertRedirect(route('cashier.pos'));

        $this->assertEquals(1, Transaction::count());
        $this->assertEquals(7, $product->fresh()->stock);

        $tx = Transaction::with(['details', 'payment'])->first();
        $this->assertEquals(15000, $tx->total_amount);
        $this->assertEquals(5000, $tx->payment->change_amount);
        $this->assertEquals(3000, $tx->details->first()->cost_price_snapshot);
        $this->assertEquals(5000, $tx->details->first()->unit_price_snapshot);

        // Stock movement recorded
        $this->assertDatabaseHas('stock_movements', [
            'product_id' => $product->id,
            'type' => StockMovementType::SALES->value,
            'quantity_change' => -3,
            'stock_before' => 10,
            'stock_after' => 7,
        ]);

        // Changing product price later must NOT alter historical snapshot
        $product->update(['selling_price' => 7500, 'cost_price' => 4500]);
        $this->assertEquals(5000, $tx->details()->first()->unit_price_snapshot);
        $this->assertEquals(3000, $tx->details()->first()->cost_price_snapshot);

        // Kasir2 cannot view Kasir1's transaction
        $this->actingAs($this->kasir2)
            ->get(route('cashier.transactions.show', $tx->id))
            ->assertForbidden();
    }

    public function test_checkout_rejects_insufficient_stock_and_inactive_products(): void
    {
        $category = Category::create(['name' => 'Makanan', 'slug' => 'makanan']);
        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Roti Manis',
            'sku' => 'MKN-901',
            'cost_price' => 5000,
            'selling_price' => 8000,
            'stock' => 2,
            'min_stock' => 1,
            'unit' => 'pcs',
            'is_active' => true,
        ]);

        $this->actingAs($this->kasir1)
            ->post(route('cashier.pos.checkout'), [
                'idempotency_key' => (string) Str::uuid(),
                'payment_method' => 'cash',
                'amount_paid' => 50000,
                'items' => [['product_id' => $product->id, 'quantity' => 5]],
            ])
            ->assertSessionHasErrors('items');

        $this->assertEquals(2, $product->fresh()->stock);
        $this->assertEquals(0, Transaction::count());

        // Inactive product cannot be sold
        $product->update(['is_active' => false]);
        $this->actingAs($this->kasir1)
            ->post(route('cashier.pos.checkout'), [
                'idempotency_key' => (string) Str::uuid(),
                'payment_method' => 'qris',
                'items' => [['product_id' => $product->id, 'quantity' => 1]],
            ])
            ->assertSessionHasErrors('items');
    }

    public function test_category_in_use_cannot_be_deleted_and_manual_stock_adjustment_logs_movement(): void
    {
        $category = Category::create(['name' => 'Kebersihan', 'slug' => 'kebersihan']);
        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Sabun Cair',
            'sku' => 'KBR-901',
            'cost_price' => 10000,
            'selling_price' => 15000,
            'stock' => 5,
            'min_stock' => 2,
            'unit' => 'pouch',
            'is_active' => true,
        ]);

        $this->actingAs($this->admin)
            ->delete(route('admin.categories.destroy', $category->id))
            ->assertSessionHas('error');
        $this->assertDatabaseHas('categories', ['id' => $category->id]);

        // Stock in
        $this->actingAs($this->admin)
            ->post(route('admin.stocks.adjust'), [
                'product_id' => $product->id,
                'type' => 'stock_in',
                'quantity' => 10,
                'reason' => 'Restock mingguan',
            ])
            ->assertSessionHas('success');

        $this->assertEquals(15, $product->fresh()->stock);
        $this->assertEquals(1, StockMovement::where('product_id', $product->id)->count());
    }
}
