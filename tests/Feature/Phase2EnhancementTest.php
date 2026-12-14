<?php

namespace Tests\Feature;

use App\Enums\RoleName;
use App\Enums\TransactionStatus;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductReturn;
use App\Models\Role;
use App\Models\StoreSetting;
use App\Models\Transaction;
use App\Models\User;
use App\Services\ReportService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Tests\TestCase;

class Phase2EnhancementTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private User $kasir;

    private Product $productA;

    private Product $productB;

    protected function setUp(): void
    {
        parent::setUp();

        $adminRole = Role::create(['name' => RoleName::ADMIN->value, 'display_name' => 'Administrator']);
        $kasirRole = Role::create(['name' => RoleName::KASIR->value, 'display_name' => 'Kasir']);

        $this->admin = User::create([
            'role_id' => $adminRole->id,
            'name' => 'Admin',
            'username' => 'admin',
            'password' => Hash::make('password'),
            'is_active' => true,
        ]);

        $this->kasir = User::create([
            'role_id' => $kasirRole->id,
            'name' => 'Kasir 1',
            'username' => 'kasir1',
            'password' => Hash::make('password'),
            'is_active' => true,
        ]);

        $category = Category::create(['name' => 'Makanan', 'slug' => 'makanan']);

        $this->productA = Product::create([
            'category_id' => $category->id,
            'name' => 'Mie Instan',
            'sku' => 'MIE-01',
            'cost_price' => 2500,
            'selling_price' => 4000,
            'stock' => 20,
            'min_stock' => 5,
            'unit' => 'pcs',
            'is_active' => true,
        ]);

        $this->productB = Product::create([
            'category_id' => $category->id,
            'name' => 'Keripik',
            'sku' => 'KRP-01',
            'cost_price' => 7000,
            'selling_price' => 10000,
            'stock' => 15,
            'min_stock' => 3,
            'unit' => 'pack',
            'is_active' => true,
        ]);
    }

    private function createSampleCheckout(): Transaction
    {
        $this->actingAs($this->kasir)->post(route('cashier.pos.checkout'), [
            'idempotency_key' => (string) Str::uuid(),
            'payment_method' => 'cash',
            'amount_paid' => 50000,
            'items' => [
                ['product_id' => $this->productA->id, 'quantity' => 5], // 20,000 (cost 12,500)
                ['product_id' => $this->productB->id, 'quantity' => 2], // 20,000 (cost 14,000)
            ],
        ])->assertRedirect(route('cashier.pos'));

        return Transaction::with(['details', 'payment'])->latest('id')->firstOrFail();
    }

    public function test_cashier_cancel_request_and_admin_reject_then_approve_restores_stock(): void
    {
        $tx = $this->createSampleCheckout();
        $this->assertEquals(15, $this->productA->fresh()->stock);
        $this->assertEquals(13, $this->productB->fresh()->stock);

        // Cashier requests cancellation
        $this->actingAs($this->kasir)
            ->post(route('cashier.transactions.request-cancel', $tx->id), [
                'reason' => 'Pelanggan salah ambil barang',
            ])
            ->assertSessionHas('success');

        $this->assertEquals(TransactionStatus::CANCEL_REQUESTED, $tx->fresh()->status);

        // Admin rejects request
        $this->actingAs($this->admin)
            ->post(route('admin.transactions.reject-cancel', $tx->id))
            ->assertSessionHas('success');

        $this->assertEquals(TransactionStatus::COMPLETED, $tx->fresh()->status);
        $this->assertNull($tx->fresh()->cancel_reason);

        // Admin directly cancels transaction
        $this->actingAs($this->admin)
            ->post(route('admin.transactions.cancel', $tx->id), [
                'reason' => 'Disetujui batal oleh manajer toko',
            ])
            ->assertSessionHas('success');

        $tx->refresh();
        $this->assertEquals(TransactionStatus::CANCELLED, $tx->status);
        $this->assertEquals($this->admin->id, $tx->cancelled_by);
        $this->assertNotNull($tx->cancelled_at);
        $this->assertEquals('refunded', $tx->payment->status);

        // Transaction still exists in DB (never deleted) and stock fully restored
        $this->assertDatabaseHas('transactions', ['id' => $tx->id]);
        $this->assertEquals(20, $this->productA->fresh()->stock);
        $this->assertEquals(15, $this->productB->fresh()->stock);
    }

    public function test_returns_enforce_limits_update_stock_only_when_resellable_and_adjust_reports(): void
    {
        $tx = $this->createSampleCheckout();
        $detailA = $tx->details->firstWhere('product_id', $this->productA->id);
        $detailB = $tx->details->firstWhere('product_id', $this->productB->id);

        // Attempt to return more than purchased -> rejected
        $this->actingAs($this->admin)
            ->post(route('admin.returns.store'), [
                'transaction_id' => $tx->id,
                'reason' => 'Melebihi jumlah',
                'items' => [
                    ['transaction_detail_id' => $detailA->id, 'quantity' => 6, 'is_resellable' => true],
                ],
            ])
            ->assertSessionHasErrors('items');

        // Valid return: 2 pcs Mie Instan (resellable -> stock +2), 1 pack Keripik (damaged -> stock unchanged)
        $this->actingAs($this->admin)
            ->post(route('admin.returns.store'), [
                'transaction_id' => $tx->id,
                'reason' => 'Sebagian kemasan rusak',
                'items' => [
                    ['transaction_detail_id' => $detailA->id, 'quantity' => 2, 'is_resellable' => true],
                    ['transaction_detail_id' => $detailB->id, 'quantity' => 1, 'is_resellable' => false],
                ],
            ])
            ->assertRedirect(route('admin.returns.index'));

        $this->assertEquals(1, ProductReturn::count());
        $ret = ProductReturn::first();
        // Refund: 2 * 4000 + 1 * 10000 = 18000
        $this->assertEquals(18000, $ret->total_refund_amount);

        // Stock A: 15 + 2 = 17; Stock B: still 13 (not resellable)
        $this->assertEquals(17, $this->productA->fresh()->stock);
        $this->assertEquals(13, $this->productB->fresh()->stock);

        // Verify ReportService accounts for return
        $report = app(ReportService::class)->getSalesReport(now()->startOfDay(), now()->endOfDay());
        $this->assertEquals(40000, $report['summary']['gross_sales']);
        $this->assertEquals(18000, $report['summary']['total_returns']);
        $this->assertEquals(22000, $report['summary']['total_revenue']);

        // Sales gross profit = 5*(4000-2500) + 2*(10000-7000) = 7500 + 6000 = 13500
        // Return profit adjustment = 2*(4000-2500) [resellable] + 1*10000 [damaged] = 3000 + 10000 = 13000
        // Net gross profit = 500
        $this->assertEquals(500, $report['summary']['gross_profit']);
    }

    public function test_pdf_export_store_settings_and_activity_logs_work_with_rbac(): void
    {
        $this->createSampleCheckout();

        // PDF Export
        $pdfResponse = $this->actingAs($this->admin)->get(route('admin.reports.export-pdf', ['preset' => 'daily']));
        $pdfResponse->assertOk();
        $this->assertStringContainsString('application/pdf', (string) $pdfResponse->headers->get('content-type'));

        // Store settings update
        $this->actingAs($this->admin)
            ->post(route('admin.settings.update'), [
                'store_name' => 'Minimarket Jaya Baru',
                'address' => 'Jl. Sudirman No. 10',
                'phone' => '08123456789',
                'receipt_footer' => 'Sampai jumpa lagi!',
                'default_min_stock' => 8,
            ])
            ->assertSessionHas('success');

        $this->assertEquals('Minimarket Jaya Baru', StoreSetting::current()->store_name);
        $this->assertEquals(8, StoreSetting::current()->default_min_stock);

        // Activity logs accessible by Admin, forbidden for Cashier
        $this->actingAs($this->admin)->get(route('admin.activity-logs.index'))->assertOk();
        $this->actingAs($this->kasir)->get(route('admin.activity-logs.index'))->assertForbidden();
        $this->actingAs($this->kasir)->get(route('admin.settings.edit'))->assertForbidden();
        $this->actingAs($this->kasir)->get(route('admin.returns.index'))->assertForbidden();
    }
}
