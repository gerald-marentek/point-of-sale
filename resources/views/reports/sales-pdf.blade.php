<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>Laporan Penjualan — {{ $store->store_name }}</title>
    <style>
        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 11px;
            color: #1e293b;
            margin: 0;
            padding: 10px;
        }
        .header {
            border-bottom: 2px solid #059669;
            padding-bottom: 12px;
            margin-bottom: 16px;
        }
        .store-name {
            font-size: 18px;
            font-weight: bold;
            color: #0f172a;
            margin: 0;
        }
        .store-meta {
            color: #64748b;
            font-size: 10px;
            margin-top: 2px;
        }
        .report-title {
            font-size: 14px;
            font-weight: bold;
            color: #059669;
            margin-top: 8px;
        }
        .kpi-table {
            width: 100%;
            border-collapse: separate;
            border-spacing: 8px 0;
            margin: 0 -8px 16px -8px;
        }
        .kpi-box {
            border: 1px solid #e2e8f0;
            background: #f8fafc;
            border-radius: 6px;
            padding: 10px;
            width: 25%;
        }
        .kpi-label {
            font-size: 9px;
            color: #64748b;
            text-transform: uppercase;
            font-weight: bold;
        }
        .kpi-value {
            font-size: 14px;
            font-weight: bold;
            color: #0f172a;
            margin-top: 4px;
        }
        .kpi-sub {
            font-size: 9px;
            color: #059669;
            margin-top: 2px;
        }
        h3 {
            font-size: 12px;
            color: #0f172a;
            margin: 16px 0 6px 0;
            border-left: 3px solid #059669;
            padding-left: 8px;
        }
        table.data {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 12px;
        }
        table.data th {
            background: #0f172a;
            color: #ffffff;
            text-align: left;
            padding: 7px 8px;
            font-size: 10px;
        }
        table.data td {
            border-bottom: 1px solid #e2e8f0;
            padding: 6px 8px;
            font-size: 10px;
        }
        table.data tr:nth-child(even) td {
            background: #f8fafc;
        }
        .right { text-align: right !important; }
        .center { text-align: center !important; }
        .emerald { color: #059669; font-weight: bold; }
        .rose { color: #e11d48; font-weight: bold; }
        .footer {
            margin-top: 20px;
            border-top: 1px solid #e2e8f0;
            padding-top: 8px;
            font-size: 9px;
            color: #94a3b8;
            text-align: right;
        }
    </style>
</head>
<body>
    <div class="header">
        <p class="store-name">{{ $store->store_name }}</p>
        <p class="store-meta">{{ $store->address }} {{ $store->phone ? '· Telp: ' . $store->phone : '' }}</p>
        <p class="report-title">LAPORAN PENJUALAN</p>
        <p class="store-meta">
            Periode: <strong>{{ $dateFrom }} s/d {{ $dateTo }}</strong> ·
            Kasir: <strong>{{ $cashierName }}</strong> ·
            Metode: <strong>{{ $paymentMethod }}</strong>
        </p>
    </div>

    @php($s = $report['summary'])
    <table class="kpi-table">
        <tr>
            <td class="kpi-box">
                <div class="kpi-label">Pendapatan Bersih</div>
                <div class="kpi-value">Rp {{ number_format($s['total_revenue'], 0, ',', '.') }}</div>
                <div class="kpi-sub">Bruto: Rp {{ number_format($s['gross_sales'], 0, ',', '.') }}</div>
            </td>
            <td class="kpi-box">
                <div class="kpi-label">Est. Laba Kotor</div>
                <div class="kpi-value emerald">Rp {{ number_format($s['gross_profit'], 0, ',', '.') }}</div>
                <div class="kpi-sub">Margin: {{ $s['profit_margin'] }}%</div>
            </td>
            <td class="kpi-box">
                <div class="kpi-label">Transaksi Valid</div>
                <div class="kpi-value">{{ number_format($s['total_transactions'], 0, ',', '.') }}</div>
                <div class="kpi-sub">{{ number_format($s['total_items_sold'], 0, ',', '.') }} item terjual</div>
            </td>
            <td class="kpi-box">
                <div class="kpi-label">Total Retur / Refund</div>
                <div class="kpi-value rose">Rp {{ number_format($s['total_returns'], 0, ',', '.') }}</div>
                <div class="kpi-sub">{{ $s['returns_count'] }} dokumen retur</div>
            </td>
        </tr>
    </table>

    <h3>Ringkasan Metode Pembayaran</h3>
    <table class="data">
        <thead>
            <tr>
                <th>Metode Pembayaran</th>
                <th class="center">Jumlah Transaksi</th>
                <th class="right">Total Nilai</th>
            </tr>
        </thead>
        <tbody>
            @forelse($report['byPaymentMethod'] as $pm)
                <tr>
                    <td>{{ $pm['label'] }}</td>
                    <td class="center">{{ $pm['tx_count'] }}</td>
                    <td class="right">Rp {{ number_format($pm['total_amount'], 0, ',', '.') }}</td>
                </tr>
            @empty
                <tr><td colspan="3" class="center">Tidak ada data.</td></tr>
            @endforelse
        </tbody>
    </table>

    <h3>Performa Penjualan Per Kasir</h3>
    <table class="data">
        <thead>
            <tr>
                <th>Nama Kasir</th>
                <th>Username</th>
                <th class="center">Transaksi</th>
                <th class="center">Item</th>
                <th class="right">Total Penjualan</th>
            </tr>
        </thead>
        <tbody>
            @forelse($report['byCashier'] as $c)
                <tr>
                    <td>{{ $c['name'] }}</td>
                    <td>{{ '@' . $c['username'] }}</td>
                    <td class="center">{{ $c['tx_count'] }}</td>
                    <td class="center">{{ $c['total_items'] }}</td>
                    <td class="right emerald">Rp {{ number_format($c['total_amount'], 0, ',', '.') }}</td>
                </tr>
            @empty
                <tr><td colspan="5" class="center">Tidak ada data.</td></tr>
            @endforelse
        </tbody>
    </table>

    <h3>Produk Terlaris</h3>
    <table class="data">
        <thead>
            <tr>
                <th>#</th>
                <th>Produk</th>
                <th>SKU</th>
                <th class="center">Terjual</th>
                <th class="right">Pendapatan</th>
                <th class="right">Est. Laba</th>
            </tr>
        </thead>
        <tbody>
            @forelse($report['topProducts'] as $idx => $p)
                <tr>
                    <td>{{ $idx + 1 }}</td>
                    <td>{{ $p['name'] }}</td>
                    <td>{{ $p['sku'] }}</td>
                    <td class="center">{{ number_format($p['total_qty'], 0, ',', '.') }}</td>
                    <td class="right">Rp {{ number_format($p['total_revenue'], 0, ',', '.') }}</td>
                    <td class="right emerald">Rp {{ number_format($p['total_profit'], 0, ',', '.') }}</td>
                </tr>
            @empty
                <tr><td colspan="6" class="center">Tidak ada produk terjual pada periode ini.</td></tr>
            @endforelse
        </tbody>
    </table>

    <div class="footer">
        Dicetak otomatis oleh {{ $store->store_name }} POS pada {{ $generatedAt }} WIB
    </div>
</body>
</html>
