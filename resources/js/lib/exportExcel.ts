import ExcelJS from 'exceljs';

export interface SalesReportExportPayload {
    storeName: string;
    dateFrom: string;
    dateTo: string;
    summary: {
        gross_sales: number;
        total_returns: number;
        returns_count: number;
        total_revenue: number;
        total_transactions: number;
        total_items_sold: number;
        gross_profit: number;
        average_order: number;
        profit_margin: number;
    };
    dailySeries: Array<{
        date: string;
        label: string;
        revenue: number;
        profit: number;
        returns?: number;
        transactions: number;
    }>;
    byPaymentMethod: Array<{
        method: string;
        label: string;
        tx_count: number;
        total_amount: number;
    }>;
    byCashier: Array<{
        id: number;
        name: string;
        username: string;
        tx_count: number;
        total_items: number;
        total_amount: number;
    }>;
    topProducts: Array<{
        product_id: number;
        name: string;
        sku: string;
        total_qty: number;
        total_revenue: number;
        total_profit: number;
    }>;
}

const CURRENCY_FMT = '"Rp "#,##0';

function styleHeaderRow(row: ExcelJS.Row) {
    row.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
    row.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF059669' },
    };
    row.alignment = { vertical: 'middle' };
    row.height = 24;
}

export async function exportSalesReportToExcel(payload: SalesReportExportPayload): Promise<void> {
    const wb = new ExcelJS.Workbook();
    wb.creator = payload.storeName;
    wb.created = new Date();

    // Sheet 1: Ringkasan
    const wsSummary = wb.addWorksheet('Ringkasan');
    wsSummary.columns = [
        { width: 32 },
        { width: 28 },
    ];

    wsSummary.addRow([payload.storeName.toUpperCase()]);
    wsSummary.getRow(1).font = { bold: true, size: 15, color: { argb: 'FF0F172A' } };
    wsSummary.addRow([`Laporan Penjualan Periode ${payload.dateFrom} s/d ${payload.dateTo}`]);
    wsSummary.getRow(2).font = { italic: true, size: 10, color: { argb: 'FF64748B' } };
    wsSummary.addRow([]);

    const sumHeader = wsSummary.addRow(['Metrik', 'Nilai']);
    styleHeaderRow(sumHeader);

    const summaryRows: Array<[string, number | string, boolean]> = [
        ['Penjualan Bruto', payload.summary.gross_sales, true],
        ['Total Retur / Refund', payload.summary.total_returns, true],
        ['Pendapatan Bersih', payload.summary.total_revenue, true],
        ['Estimasi Laba Kotor', payload.summary.gross_profit, true],
        ['Margin Laba (%)', `${payload.summary.profit_margin}%`, false],
        ['Jumlah Transaksi Valid', payload.summary.total_transactions, false],
        ['Jumlah Dokumen Retur', payload.summary.returns_count, false],
        ['Total Item Terjual', payload.summary.total_items_sold, false],
        ['Rata-rata Nilai Transaksi', payload.summary.average_order, true],
    ];

    summaryRows.forEach(([label, value, isCurrency]) => {
        const r = wsSummary.addRow([label, value]);
        r.getCell(1).font = { bold: true };
        if (isCurrency) {
            r.getCell(2).numFmt = CURRENCY_FMT;
        }
    });

    // Sheet 2: Penjualan Harian
    const wsDaily = wb.addWorksheet('Penjualan Harian');
    wsDaily.columns = [
        { header: 'Tanggal', key: 'date', width: 16 },
        { header: 'Transaksi', key: 'transactions', width: 14 },
        { header: 'Pendapatan Bersih', key: 'revenue', width: 22 },
        { header: 'Retur / Refund', key: 'returns', width: 20 },
        { header: 'Est. Laba Kotor', key: 'profit', width: 22 },
    ];
    styleHeaderRow(wsDaily.getRow(1));
    payload.dailySeries.forEach((d) => {
        const row = wsDaily.addRow({
            date: d.date,
            transactions: d.transactions,
            revenue: d.revenue,
            returns: d.returns ?? 0,
            profit: d.profit,
        });
        row.getCell(3).numFmt = CURRENCY_FMT;
        row.getCell(4).numFmt = CURRENCY_FMT;
        row.getCell(5).numFmt = CURRENCY_FMT;
    });

    // Sheet 3: Metode & Kasir
    const wsBreakdown = wb.addWorksheet('Metode & Kasir');
    wsBreakdown.columns = [
        { width: 26 },
        { width: 18 },
        { width: 14 },
        { width: 22 },
    ];
    const pmHeader = wsBreakdown.addRow(['Metode Pembayaran', 'Kode', 'Transaksi', 'Total Nilai']);
    styleHeaderRow(pmHeader);
    payload.byPaymentMethod.forEach((pm) => {
        const row = wsBreakdown.addRow([pm.label, pm.method.toUpperCase(), pm.tx_count, pm.total_amount]);
        row.getCell(4).numFmt = CURRENCY_FMT;
    });

    wsBreakdown.addRow([]);
    const cashierHeader = wsBreakdown.addRow(['Nama Kasir', 'Username', 'Transaksi', 'Total Penjualan']);
    styleHeaderRow(cashierHeader);
    payload.byCashier.forEach((c) => {
        const row = wsBreakdown.addRow([c.name, `@${c.username}`, c.tx_count, c.total_amount]);
        row.getCell(4).numFmt = CURRENCY_FMT;
    });

    // Sheet 4: Produk Terlaris
    const wsProducts = wb.addWorksheet('Produk Terlaris');
    wsProducts.columns = [
        { header: '#', key: 'rank', width: 6 },
        { header: 'SKU', key: 'sku', width: 14 },
        { header: 'Nama Produk', key: 'name', width: 34 },
        { header: 'Qty Terjual', key: 'qty', width: 14 },
        { header: 'Pendapatan', key: 'rev', width: 20 },
        { header: 'Est. Laba Kotor', key: 'profit', width: 20 },
    ];
    styleHeaderRow(wsProducts.getRow(1));
    payload.topProducts.forEach((p, idx) => {
        const row = wsProducts.addRow({
            rank: idx + 1,
            sku: p.sku,
            name: p.name,
            qty: p.total_qty,
            rev: p.total_revenue,
            profit: p.total_profit,
        });
        row.getCell(5).numFmt = CURRENCY_FMT;
        row.getCell(6).numFmt = CURRENCY_FMT;
    });

    const buffer = await wb.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `laporan-penjualan-${payload.dateFrom}-sd-${payload.dateTo}.xlsx`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}
