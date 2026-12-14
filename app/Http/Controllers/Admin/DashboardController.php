<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\ReportService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(private readonly ReportService $reportService) {}

    public function index(Request $request): Response
    {
        $period = $request->string('period', '7d')->toString();
        if (! in_array($period, ['7d', '14d', '30d', 'month'], true)) {
            $period = '7d';
        }

        return Inertia::render('Admin/Dashboard', $this->reportService->getAdminDashboardData($period));
    }
}
