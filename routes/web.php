<?php

use App\Http\Controllers\Admin\ActivityLogController;
use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\ProductController;
use App\Http\Controllers\Admin\ReportController;
use App\Http\Controllers\Admin\ReturnController;
use App\Http\Controllers\Admin\StockController;
use App\Http\Controllers\Admin\StoreSettingController;
use App\Http\Controllers\Admin\TransactionController as AdminTransactionController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\Cashier\DashboardController as CashierDashboardController;
use App\Http\Controllers\Cashier\PosController;
use App\Http\Controllers\Cashier\TransactionController as CashierTransactionController;
use App\Http\Controllers\ProfileController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/', function (Request $request) {
    $user = $request->user()?->loadMissing('role');

    if (! $user) {
        return redirect()->route('login');
    }

    return redirect()->route($user->isAdmin() ? 'admin.dashboard' : 'cashier.dashboard');
})->name('home');

Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])->name('login.store');
});

Route::middleware(['auth', 'active'])->group(function () {
    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

    Route::get('/profile', [ProfileController::class, 'show'])->name('profile.show');
    Route::put('/profile/password', [ProfileController::class, 'updatePassword'])->name('profile.password');

    // Admin Routes
    Route::prefix('admin')
        ->name('admin.')
        ->middleware('role:admin')
        ->group(function () {
            Route::get('/dashboard', [AdminDashboardController::class, 'index'])->name('dashboard');

            Route::get('/categories', [CategoryController::class, 'index'])->name('categories.index');
            Route::post('/categories', [CategoryController::class, 'store'])->name('categories.store');
            Route::put('/categories/{category}', [CategoryController::class, 'update'])->name('categories.update');
            Route::delete('/categories/{category}', [CategoryController::class, 'destroy'])->name('categories.destroy');

            Route::get('/products', [ProductController::class, 'index'])->name('products.index');
            Route::post('/products', [ProductController::class, 'store'])->name('products.store');
            Route::post('/products/{product}', [ProductController::class, 'update'])->name('products.update');
            Route::patch('/products/{product}/toggle-status', [ProductController::class, 'toggleStatus'])->name('products.toggle');
            Route::delete('/products/{product}', [ProductController::class, 'destroy'])->name('products.destroy');

            Route::get('/stocks', [StockController::class, 'index'])->name('stocks.index');
            Route::post('/stocks/adjust', [StockController::class, 'adjust'])->name('stocks.adjust');

            Route::get('/transactions', [AdminTransactionController::class, 'index'])->name('transactions.index');
            Route::get('/transactions/{transaction}', [AdminTransactionController::class, 'show'])->name('transactions.show');
            Route::post('/transactions/{transaction}/cancel', [AdminTransactionController::class, 'cancel'])->name('transactions.cancel');
            Route::post('/transactions/{transaction}/reject-cancel', [AdminTransactionController::class, 'rejectCancel'])->name('transactions.reject-cancel');

            Route::get('/returns', [ReturnController::class, 'index'])->name('returns.index');
            Route::post('/returns', [ReturnController::class, 'store'])->name('returns.store');

            Route::get('/reports', [ReportController::class, 'index'])->name('reports.index');
            Route::get('/reports/export/pdf', [ReportController::class, 'exportPdf'])->name('reports.export-pdf');

            Route::get('/users', [UserController::class, 'index'])->name('users.index');
            Route::post('/users', [UserController::class, 'store'])->name('users.store');
            Route::put('/users/{user}', [UserController::class, 'update'])->name('users.update');
            Route::patch('/users/{user}/toggle-status', [UserController::class, 'toggleStatus'])->name('users.toggle');
            Route::patch('/users/{user}/reset-password', [UserController::class, 'resetPassword'])->name('users.reset-password');

            Route::get('/settings', [StoreSettingController::class, 'edit'])->name('settings.edit');
            Route::post('/settings', [StoreSettingController::class, 'update'])->name('settings.update');

            Route::get('/activity-logs', [ActivityLogController::class, 'index'])->name('activity-logs.index');
        });

    // Cashier Routes
    Route::prefix('cashier')
        ->name('cashier.')
        ->middleware('role:kasir')
        ->group(function () {
            Route::get('/dashboard', [CashierDashboardController::class, 'index'])->name('dashboard');
            Route::get('/pos', [PosController::class, 'index'])->name('pos');
            Route::post('/pos/checkout', [PosController::class, 'checkout'])->name('pos.checkout');

            Route::get('/transactions', [CashierTransactionController::class, 'index'])->name('transactions.index');
            Route::get('/transactions/{transaction}', [CashierTransactionController::class, 'show'])->name('transactions.show');
            Route::post('/transactions/{transaction}/request-cancel', [CashierTransactionController::class, 'requestCancel'])->name('transactions.request-cancel');
        });
});
