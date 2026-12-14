<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\StoreSetting;
use App\Models\User;
use App\Services\ReportService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class ReportController extends Controller
{
    public function __construct(private readonly ReportService $reportService) {}

    public function index(Request $request): Response
    {
        [$startDate, $endDate, $preset, $cashierId, $paymentMethod] = $this->resolveFilters($request);

        $report = $this->reportService->getSalesReport($startDate, $endDate, $cashierId, $paymentMethod);

        return Inertia::render('Admin/Reports/Index', [
            'report' => $report,
            'cashiers' => User::orderBy('name')->get(['id', 'name']),
            'filters' => [
                'preset' => $preset,
                'date_from' => $startDate->format('Y-m-d'),
                'date_to' => $endDate->format('Y-m-d'),
                'cashier_id' => $cashierId ? (string) $cashierId : '',
                'payment_method' => $paymentMethod ?? '',
            ],
        ]);
    }

    public function exportPdf(Request $request): HttpResponse
    {
        [$startDate, $endDate, , $cashierId, $paymentMethod] = $this->resolveFilters($request);

        $report = $this->reportService->getSalesReport($startDate, $endDate, $cashierId, $paymentMethod);
        $store = StoreSetting::current();
        $cashierName = $cashierId ? User::find($cashierId)?->name : 'Semua Kasir';

        $pdf = Pdf::loadView('reports.sales-pdf', [
            'report' => $report,
            'store' => $store,
            'dateFrom' => $startDate->translatedFormat('d M Y'),
            'dateTo' => $endDate->translatedFormat('d M Y'),
            'cashierName' => $cashierName,
            'paymentMethod' => $paymentMethod ? strtoupper($paymentMethod) : 'Semua Metode',
            'generatedAt' => now()->format('d M Y, H:i'),
        ])->setPaper('a4', 'portrait');

        $filename = sprintf('laporan-penjualan-%s-sd-%s.pdf', $startDate->format('Ymd'), $endDate->format('Ymd'));

        return $pdf->download($filename);
    }

    private function resolveFilters(Request $request): array
    {
        $preset = $request->string('preset', 'weekly')->toString();
        $cashierId = $request->integer('cashier_id') ?: null;
        $paymentMethod = $request->string('payment_method')->toString() ?: null;

        if ($preset === 'custom' && $request->filled(['date_from', 'date_to'])) {
            $startDate = Carbon::parse($request->string('date_from')->toString())->startOfDay();
            $endDate = Carbon::parse($request->string('date_to')->toString())->endOfDay();
        } else {
            [$startDate, $endDate] = match ($preset) {
                'daily' => [now()->startOfDay(), now()->endOfDay()],
                'monthly' => [now()->startOfMonth(), now()->endOfDay()],
                default => [now()->subDays(6)->startOfDay(), now()->endOfDay()],
            };
        }

        if ($startDate->gt($endDate)) {
            [$startDate, $endDate] = [$endDate->copy()->startOfDay(), $startDate->copy()->endOfDay()];
        }

        return [$startDate, $endDate, $preset, $cashierId, $paymentMethod];
    }
}
