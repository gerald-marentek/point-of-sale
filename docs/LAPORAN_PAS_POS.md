# LAPORAN PENILAIAN AKHIR SEMESTER (PROJECT-BASED)
**SMK KONSENTRASI KEAHLIAN PPLG • TAHUN AJARAN 2026/2027**  
*Dokumentasi Pengembangan Aplikasi Web Berbasis Proyek PKL: Analisis Sistem, Desain, Implementasi, dan Pengujian*

---

## A. IDENTITAS PROYEK & PENYUSUN

| Komponen Identitas | Keterangan Data |
|---|---|
| **Judul Aplikasi / Proyek** | Aplikasi Point of Sale (POS) Retail & Minimarket Berbasis Web (*KasirKu POS*) |
| **Sumber / Basis Proyek** | Proyek Aplikasi Web PKL (Lanjutan / Penyempurnaan Mandiri) |
| **Mata Pelajaran** | Konsentrasi Keahlian PPLG — Penilaian Akhir Semester (Project-Based) |
| **Stack Teknologi** | HTML5, CSS3 (Tailwind CSS v4), TypeScript, React 18, Inertia.js v2, Zustand, Recharts, ExcelJS, PHP 8.2, Laravel 12, DomPDF, MySQL 8.0 |
| **Nama Siswa / Developer** | `[Diisi sendiri]` |
| **NIS / NISN** | `[Diisi sendiri]` |
| **Kelas / Fase** | `[Diisi sendiri]` |
| **Guru Pengampu / Penguji** | `[Diisi sendiri]` |
| **Satuan Pendidikan** | `[Diisi sendiri]` |

---

## B. RINGKASAN EKSEKUTIF (ABSTRAK)

Pengelolaan operasional toko retail secara manual membuat pencatatan transaksi, pembaruan stok barang, dan penyusunan laporan penjualan berjalan secara terpisah serta belum terintegrasi dalam satu sistem. Sebagai solusi, dikembangkan aplikasi web **KasirKu POS** yang mendukung dua peran pengguna, yaitu **Admin** dan **Kasir**, dengan pembatasan hak akses berbasis *role* (RBAC). Aplikasi dibangun menggunakan **Laravel 12 (PHP 8.2)**, **Inertia.js**, **React (TypeScript)**, **Tailwind CSS**, dan **MySQL 8.0**, mencakup transaksi kasir cepat siap *barcode*, pembaruan stok otomatis, struk thermal 58mm/80mm, pembatalan, retur barang, laporan laba kotor, ekspor PDF/Excel, pengaturan toko, serta audit log. Hasil pengujian akhir menunjukkan tingkat kelulusan **100%** pada 16 skenario *Black Box Testing* dan 10 *suite* uji otomatis PHPUnit.

---

# BAB I. ANALISIS SISTEM (REQUIREMENT & PROBLEM ANALYSIS)

Tahap analisis sistem bertujuan mengidentifikasi akar permasalahan pada proses bisnis studi kasus proyek, menentukan aktor pengguna, menetapkan batasan ruang lingkup pengembangan, serta merumuskan spesifikasi kebutuhan perangkat lunak (SRS) secara mandiri.

## 1.1 Ringkasan Permasalahan & Solusi

| Aspek Analisis | Uraian Kondisi & Analisis |
|---|---|
| **Kondisi Saat Ini (As-Is)** | Pencatatan transaksi penjualan, data produk/stok, dan rekap laporan masih dilakukan secara manual dan terpisah. |
| **Permasalahan Utama** | Belum tersedianya sistem terpusat yang menghubungkan transaksi penjualan, pembaruan stok otomatis, pencatatan riwayat kasir, dan pembuatan laporan secara langsung. |
| **Pihak Terdampak** | Admin dan Kasir. |
| **Dampak Operasional** | Perubahan stok dan rekap laporan penjualan harus dicatat ulang secara manual setelah transaksi, serta penelusuran riwayat transaksi belum terstruktur. |
| **Solusi yang Diusulkan (To-Be)** | Membangun aplikasi web **KasirKu POS** berbasis **Laravel 12, Inertia.js (React TypeScript), dan MySQL** yang mengintegrasikan data produk, transaksi kasir, pembaruan stok otomatis, cetak struk thermal, pembatalan/retur barang, serta laporan penjualan otomatis. |

## 1.2 Ruang Lingkup Proyek (Project Scope)

**Termasuk dalam Proyek (In Scope):**
- Autentikasi multi-role (Admin & Kasir), pembatasan akses (*middleware* RBAC), pemblokiran akun nonaktif, dan halaman profil/ubah password.
- Dashboard Admin (KPI penjualan, transaksi, estimasi laba kotor hari ini, grafik penjualan periodik, produk terlaris, alert stok menipis/habis, transaksi terbaru, notifikasi pengajuan batal) dan Dashboard Kasir (ringkasan aktivitas pribadi).
- Manajemen Kategori Produk, Manajemen Produk (CRUD, SKU, barcode, harga beli & jual, foto produk, *soft-deactivation*), Manajemen Stok (`Stock In`, `Stock Out`, `Adjustment`, serta riwayat pergerakan stok), dan Manajemen Pengguna (CRUD, ubah role, aktif/nonaktif, reset password).
- Halaman Mesin Kasir (POS) *split-screen* interaktif (pencarian cepat & *barcode-ready*, *audio beep* opsional, keranjang *real-time*, pembayaran Tunai/QRIS/Transfer, kalkulasi kembalian & tombol nominal cepat, pencegahan transaksi ganda dengan `idempotency_key`).
- Struk pembelian thermal (`58mm` dan `80mm`) siap cetak dan cetak ulang dari riwayat transaksi.
- Riwayat transaksi (seluruh toko untuk Admin; terisolasi per akun untuk Kasir), alur **Pembatalan Transaksi** (pengajuan oleh Kasir & persetujuan/eksekusi oleh Admin dengan pengembalian stok otomatis), serta **Retur Barang** (validasi batas sisa retur, opsi barang layak jual kembali untuk menambah stok, dan penyesuaian nilai laporan).
- Laporan Penjualan lengkap (harian, mingguan, bulanan, rentang tanggal, filter kasir & metode bayar, estimasi laba kotor berbasis *snapshot* harga beli/jual) beserta **Ekspor PDF** dan **Ekspor Excel (`.xlsx`)**.
- **Pengaturan Toko** (identitas toko, logo, footer struk, batas min. stok default + *live preview* struk) dan **Riwayat Aktivitas Sistem (Audit Log)**.

**Tidak Termasuk dalam Proyek (Out of Scope):**
- Sistem akuntansi pembukuan lengkap (*general ledger*, neraca, arus kas akuntansi).
- Manajemen penggajian (*payroll*) dan absensi karyawan.
- Integrasi *marketplace* eksternal dan layanan perbankan / *payment gateway* otomatis.
- Aplikasi *mobile native* (Android/iOS).
- Sistem *membership*, *loyalty points*, dan rekomendasi berbasis AI.
- Operasional multi-cabang (*single store* pada versi 1.0).

## 1.3 Identifikasi Aktor / Role Pengguna

| No | Aktor / Role | Deskripsi Peran | Kebutuhan Utama Sistem |
|---|---|---|---|
| 1 | **Admin** | Pengelola utama yang memiliki kewenangan penuh mengatur operasional toko, data master, persediaan, keuangan, dan pengawasan kasir. | Akses Dashboard Admin, CRUD Kategori & Produk, kelola Stok & riwayat mutasi, melihat seluruh riwayat transaksi, menyetujui/menolak/melakukan Pembatalan Transaksi, memproses Retur Barang, melihat & mengekspor Laporan Penjualan (PDF/Excel), kelola Akun Pengguna, Pengaturan Toko, dan memantau Log Aktivitas Sistem. |
| 2 | **Kasir** | Staf operasional garis depan yang bertugas melayani transaksi penjualan kepada pelanggan secara cepat dan akurat. | Akses Dashboard Kasir (data pribadi), mencari/memindai produk, mengelola keranjang belanja, memproses pembayaran Tunai/QRIS/Transfer, mencetak & melihat ulang struk pembelian, melihat riwayat transaksi miliknya sendiri, mengajukan pembatalan transaksi kepada Admin, serta mengelola profil & password sendiri. |

## 1.4 Spesifikasi Kebutuhan Perangkat Lunak (SRS)

### A. Kebutuhan Fungsional (Functional Requirements)

| Kode | Role | Kebutuhan Fungsional | Prioritas | Kriteria Penerimaan (Acceptance Criteria) |
|---|---|---|---|---|
| **FR-01** | Semua Role | Autentikasi Login, Logout, Proteksi Role & Profil | Must | Pengguna masuk dengan username/email & password valid, akun nonaktif ditolak, diarahkan otomatis sesuai role, akses lintas role ditolak (HTTP 403), dan pengguna dapat melihat profil serta mengubah password sendiri. |
| **FR-02** | Admin | Dashboard Admin | Must | Menampilkan penjualan hari ini, estimasi laba kotor, jumlah transaksi, total produk, alert stok menipis/habis, produk terlaris, grafik penjualan periodik (`7d`/`14d`/`30d`/`month`), transaksi terbaru, dan notifikasi pengajuan batal. |
| **FR-03** | Kasir | Dashboard Kasir | Must | Menampilkan ringkasan penjualan, jumlah transaksi, dan item terjual hari ini khusus milik kasir yang sedang login, riwayat transaksi miliknya, serta tombol akses cepat ke Mesin Kasir (POS). |
| **FR-04** | Admin | Manajemen Kategori Produk | Must | Admin dapat menampilkan daftar kategori beserta jumlah produk, mencari, menambah, mengubah, dan menghapus kategori hanya apabila tidak sedang digunakan produk. |
| **FR-05** | Admin | Manajemen Produk | Must | Admin dapat menampilkan, mencari (nama/SKU/barcode), memfilter (kategori & status stok), menambah/mengubah produk beserta foto opsional, kalkulasi laba live, dan menonaktifkan produk tanpa menghapus histori transaksi. |
| **FR-06** | Admin | Manajemen Stok & Riwayat Pergerakan | Must | Admin dapat melihat persediaan seluruh produk, menyaring produk menipis/habis, mencatat `Stock In`, `Stock Out`, dan `Adjustment` disertai alasan wajib, serta memantau riwayat perubahan stok (`stock_movements`). |
| **FR-07** | Kasir | Transaksi Penjualan (POS) | Must | Kasir dapat mencari/memindai produk aktif (`F1`/`Enter`), menambah/mengubah/menghapus item keranjang, melihat perhitungan subtotal & total otomatis, serta memproses checkout secara atomik. |
| **FR-08** | Kasir | Pembayaran Multi-Metode | Must | Kasir dapat memilih metode **Tunai**, **QRIS**, atau **Transfer Bank**, memasukkan nominal tunai/referensi non-tunai, melihat validasi kecukupan bayar & kembalian otomatis, dan mencegah transaksi ganda (`idempotency_key`). |
| **FR-09** | Kasir & Admin | Struk Pembelian Thermal (58mm/80mm) | Must | Menampilkan struk lengkap otomatis setelah pembayaran berhasil maupun dari riwayat transaksi, dengan pilihan lebar kertas thermal `58mm` dan `80mm` siap cetak. |
| **FR-10** | Kasir & Admin | Riwayat Transaksi Terisolasi | Must | Admin dapat mencari & memfilter seluruh transaksi toko (nomor, tanggal, kasir, status); Kasir hanya dapat melihat daftar & detail transaksi miliknya sendiri (akses milik kasir lain ditolak 403). |
| **FR-11** | Kasir & Admin | Pembatalan Transaksi | Should | Kasir dapat mengajukan pembatalan transaksi disertai alasan; Admin dapat menolak pengajuan, menyetujui, atau membatalkan langsung. Data tidak dihapus dari DB, pembayaran menjadi `refunded`, dan sisa stok dikembalikan otomatis. |
| **FR-12** | Admin | Retur Barang | Should | Admin dapat mencari transaksi selesai, memilih produk & jumlah retur (maksimal sisa belum diretur), menentukan status layak jual (menambah stok otomatis) atau rusak (tanpa tambah stok), dan mencatat nilai refund. |
| **FR-13** | Admin | Laporan Penjualan & Ekspor PDF/Excel | Must | Admin dapat memfilter laporan harian/mingguan/bulanan/rentang tanggal, per kasir, dan per metode bayar; menampilkan bruto, retur, pendapatan bersih, estimasi laba kotor, grafik, produk terlaris, serta ekspor **PDF** dan **Excel (`.xlsx`)**. |
| **FR-14** | Admin | Manajemen Pengguna | Must | Admin dapat menampilkan, mencari, menambah, mengubah data & role, mengaktifkan/menonaktifkan akun (selain akun sendiri), serta mereset password pengguna. |
| **FR-15** | Admin | Pengaturan Toko | Should | Admin dapat mengubah nama toko, alamat, nomor telepon, logo toko, pesan footer struk, dan batas minimum stok default disertai pratinjau langsung (*live preview*) struk thermal. |
| **FR-16** | Admin | Riwayat Aktivitas Sistem (*Audit Log*) | Should | Sistem otomatis merekam aktivitas penting (login/logout, CRUD produk/kategori/user, mutasi stok, transaksi, pembatalan, retur, perubahan pengaturan) dan Admin dapat memfilternya berdasarkan modul, pengguna, dan tanggal. |

### B. Kebutuhan Non-Fungsional (Non-Functional Requirements)

| Kode | Kategori | Spesifikasi & Standar Teknis |
|---|---|---|
| **NFR-01** | **Keamanan (Security)** | Password wajib dienkripsi menggunakan *bcrypt hashing* (`Hash::make()`). Seluruh halaman internal dilindungi *session guard* Laravel (`auth`), pengecekan status aktif (`active`), pembatasan role (`role:admin`/`role:kasir`), proteksi CSRF token, serta validasi ketat di sisi server. |
| **NFR-02** | **Keandalan & Integritas Data (Reliability & Integrity)** | Proses checkout, pembatalan, dan retur wajib berjalan dalam transaksi basis data ACID (`DB::transaction`) dengan penguncian baris (`SELECT ... FOR UPDATE`) guna mencegah stok minus saat multi-kasir aktif bersamaan. Dilengkapi `idempotency_key` (`UNIQUE`) untuk mencegah transaksi ganda serta *snapshot* harga beli & jual pada detail transaksi. |
| **NFR-03** | **Performa (Performance)** | Navigasi antarmuka menggunakan arsitektur SPA (*Single Page Application*) berbasis Inertia.js + React sehingga perpindahan halaman, pencarian produk, dan perhitungan keranjang berjalan instan tanpa *full-page reload*. |
| **NFR-04** | **Usabilitas (Usability)** | Antarmuka responsif untuk desktop dan tablet, dilengkapi tema *Light/Dark Mode*, notifikasi *toast* interaktif, *keyboard shortcuts* kasir (`F1` cari/scan, `Enter` tambah item, `F2` bayar), serta umpan balik suara *beep* saat pemindaian produk. |
| **NFR-05** | **Auditabilitas (Auditability)** | Data transaksi historis tidak boleh dihapus permanen. Setiap mutasi stok dicatat pada `stock_movements` (lengkap dengan stok sebelum/sesudah dan pelaku), dan seluruh aksi penting sistem terekam pada `activity_logs`. |

---

# BAB II. DESAIN SISTEM (SYSTEM & DATABASE DESIGN)

## 2.1 Arsitektur Struktur Folder Proyek

Aplikasi dibangun menggunakan arsitektur **MVC + Service Layer** pada Laravel 12 yang terhubung langsung dengan antarmuka **React + TypeScript** melalui Inertia.js:

```text
project-pkl-pointofsale2/
├── app/
│   ├── Enums/                    # RoleName, StockMovementType, TransactionStatus, PaymentMethod
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── Auth/             # AuthController (Login & Logout)
│   │   │   ├── Admin/            # Dashboard, Product, Category, Stock, Transaction, Return, Report, User, StoreSetting, ActivityLog
│   │   │   ├── Cashier/          # Dashboard, PosController, TransactionController
│   │   │   └── ProfileController.php
│   │   └── Middleware/           # HandleInertiaRequests, EnsureUserIsActive, EnsureUserHasRole
│   ├── Models/                   # 12 Eloquent Models + relasi & query scopes
│   └── Services/                 # CheckoutService, StockService, ReportService, TransactionCancellationService, ReturnService
├── database/
│   ├── migrations/               # Skema 12 tabel relasional POS (InnoDB, PK/FK constraints)
│   ├── seeders/                  # DatabaseSeeder (Role, User, Kategori, 21 Produk, StoreSetting, Histori 7 hari)
│   └── kasirku_pos.sql           # File dump SQL basis data lengkap
├── resources/
│   ├── css/app.css               # Tailwind CSS v4, tema Light/Dark, & CSS cetak struk thermal 58mm/80mm
│   ├── js/
│   │   ├── Components/           # Primitives UI (Button, Card, Modal, Badge, Pagination) & ThermalReceipt
│   │   ├── Layouts/AppLayout.tsx # Sidebar dinamis Admin/Kasir, live clock, & theme toggle
│   │   ├── Pages/                # Halaman Auth, Admin/*, Cashier/*, Transactions/Show, Profile/Show
│   │   ├── lib/                  # utils.ts (formatRupiah, UUID) & exportExcel.ts (ExcelJS multi-sheet)
│   │   ├── stores/               # useCartStore.ts (Zustand state keranjang & idempotencyKey)
│   │   └── types/index.ts        # Definisi tipe TypeScript end-to-end
│   └── views/
│       ├── app.blade.php         # Root layout Inertia + Ziggy + Vite
│       └── reports/sales-pdf.blade.php  # Template cetak laporan PDF (DomPDF)
├── routes/web.php                # Definisi seluruh rute terproteksi middleware guest/auth/active/role
└── tests/Feature/                # PosMvpTest.php & Phase2EnhancementTest.php (PHPUnit)
```

## 2.2 Alur Sistem (Flowchart)

```mermaid
flowchart TD
    A([Mulai]) --> B[Buka Halaman Login]
    B --> C[/Input Username/Email & Password/]
    C --> D{Kredensial Valid &<br/>Akun Aktif?}
    D -- Tidak --> E[Tampilkan Pesan Error Login] --> C
    D -- Ya --> F[Buat Sesi & Catat Activity Log]
    F --> G{Cek Role Pengguna}

    G -- Admin --> H[Dashboard Admin]
    H --> I{Pilih Modul Admin}
    I --> I1[Master Kategori, Produk & Pengguna]
    I --> I2[Manajemen Stok & Riwayat Mutasi]
    I --> I3[Riwayat Transaksi, Pembatalan & Retur]
    I --> I4[Laporan Penjualan & Ekspor PDF/Excel]
    I --> I5[Pengaturan Toko & Log Aktivitas]
    I1 & I2 & I3 & I4 & I5 --> J[Validasi Server & Simpan ke MySQL]

    G -- Kasir --> K[Dashboard Kasir]
    K --> L[Halaman Mesin Kasir POS]
    L --> M[/Cari / Scan Barcode Produk & Isi Keranjang/]
    M --> N[/Pilih Metode Bayar Tunai/QRIS/Transfer/]
    N --> O{Validasi Server:<br/>Stok Cukup & Bayar Valid?}
    O -- Tidak --> P[Tolak Transaksi & Tampilkan Peringatan] --> M
    O -- Ya --> Q[DB Transaction + Row Lock:<br/>Simpan Transaksi, Snapshot Harga,<br/>Kurangi Stok & Catat Stock Movement]
    Q --> R[Tampilkan & Cetak Struk Thermal 58mm/80mm]

    J --> S{Logout?}
    R --> S
    S -- Tidak --> G
    S -- Ya --> T[Hapus Sesi & Catat Logout] --> U([Selesai])
```

## 2.3 Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    roles ||--o{ users : "memiliki"
    categories ||--o{ products : "mengelompokkan"
    products ||--o{ stock_movements : "dicatat_dalam"
    users ||--o{ stock_movements : "dilakukan_oleh"
    users ||--o{ transactions : "kasir"
    users ||--o{ transactions : "dibatalkan_oleh"
    transactions ||--|{ transaction_details : "memiliki"
    products ||--o{ transaction_details : "terjual_pada"
    transactions ||--|| payments : "dibayar_dengan"
    transactions ||--o{ returns : "memiliki_retur"
    users ||--o{ returns : "diproses_oleh"
    returns ||--|{ return_details : "berisi"
    transaction_details ||--o{ return_details : "diretur_dari"
    products ||--o{ return_details : "produk_retur"
    users ||--o{ activity_logs : "merekam"

    roles {
        bigint id PK
        varchar name UK
        varchar display_name
    }
    users {
        bigint id PK
        bigint role_id FK
        varchar name
        varchar username UK
        varchar email UK
        varchar password
        boolean is_active
    }
    categories {
        bigint id PK
        varchar name UK
        varchar slug UK
        text description
    }
    products {
        bigint id PK
        bigint category_id FK
        varchar name
        varchar sku UK
        varchar barcode UK
        bigint cost_price
        bigint selling_price
        int stock
        int min_stock
        varchar unit
        varchar image_path
        boolean is_active
    }
    stock_movements {
        bigint id PK
        bigint product_id FK
        bigint user_id FK
        varchar type
        int quantity_change
        int stock_before
        int stock_after
        varchar reference_type
        bigint reference_id
        varchar reason
        timestamp created_at
    }
    transactions {
        bigint id PK
        varchar transaction_number UK
        varchar idempotency_key UK
        bigint cashier_id FK
        int total_items
        bigint subtotal
        bigint total_amount
        varchar status
        text cancel_reason
        bigint cancelled_by FK
        timestamp cancelled_at
        timestamp transacted_at
    }
    transaction_details {
        bigint id PK
        bigint transaction_id FK
        bigint product_id FK
        varchar product_name_snapshot
        varchar sku_snapshot
        varchar unit_snapshot
        bigint cost_price_snapshot
        bigint unit_price_snapshot
        int quantity
        bigint subtotal
    }
    payments {
        bigint id PK
        bigint transaction_id FK
        varchar payment_method
        bigint amount_paid
        bigint change_amount
        varchar reference_number
        varchar status
        timestamp paid_at
    }
    returns {
        bigint id PK
        varchar return_number UK
        bigint transaction_id FK
        bigint processed_by FK
        text reason
        bigint total_refund_amount
        timestamp returned_at
    }
    return_details {
        bigint id PK
        bigint return_id FK
        bigint transaction_detail_id FK
        bigint product_id FK
        int quantity
        bigint refund_subtotal
        boolean is_resellable
    }
    store_settings {
        bigint id PK
        varchar store_name
        text address
        varchar phone
        varchar logo_path
        text receipt_footer
        int default_min_stock
    }
    activity_logs {
        bigint id PK
        bigint user_id FK
        varchar action
        varchar subject_type
        bigint subject_id
        varchar description
        json properties
        varchar ip_address
        timestamp created_at
    }
```

## 2.4 Kamus Data (Data Dictionary)

| Nama Tabel | Nama Field | Tipe Data | Length | Keterangan & Relasi |
|---|---|---|---|---|
| **roles** | `id` | BIGINT UNSIGNED | 20 | Primary Key, Auto Increment. |
| `roles` | `name` | VARCHAR | 50 | Unique, kode role (`admin`, `kasir`). |
| `roles` | `display_name` | VARCHAR | 100 | Nama tampilan role (`Administrator`, `Kasir`). |
| `roles` | `description` | VARCHAR | 255 | Nullable, deskripsi kewenangan role. |
| `roles` | `created_at` / `updated_at` | TIMESTAMP | - | Waktu pembuatan & pembaruan record. |
| **users** | `id` | BIGINT UNSIGNED | 20 | Primary Key, Auto Increment. |
| `users` | `role_id` | BIGINT UNSIGNED | 20 | Foreign Key merujuk ke `roles.id` (RESTRICT). |
| `users` | `name` | VARCHAR | 255 | Nama lengkap pengguna. |
| `users` | `username` | VARCHAR | 60 | Unique, username untuk login. |
| `users` | `email` | VARCHAR | 255 | Nullable, Unique, alamat email opsional. |
| `users` | `password` | VARCHAR | 255 | Hash bcrypt kata sandi pengguna. |
| `users` | `is_active` | TINYINT (BOOLEAN) | 1 | Status akun (`1` = aktif, `0` = nonaktif), Indexed. |
| `users` | `remember_token` | VARCHAR | 100 | Nullable, token sesi *Remember Me*. |
| `users` | `created_at` / `updated_at` | TIMESTAMP | - | Waktu pembuatan & pembaruan akun. |
| **categories** | `id` | BIGINT UNSIGNED | 20 | Primary Key, Auto Increment. |
| `categories` | `name` | VARCHAR | 100 | Unique, nama kategori produk. |
| `categories` | `slug` | VARCHAR | 120 | Unique, slug URL kategori. |
| `categories` | `description` | TEXT | - | Nullable, deskripsi kategori. |
| `categories` | `created_at` / `updated_at` | TIMESTAMP | - | Waktu pembuatan & pembaruan kategori. |
| **products** | `id` | BIGINT UNSIGNED | 20 | Primary Key, Auto Increment. |
| `products` | `category_id` | BIGINT UNSIGNED | 20 | Foreign Key merujuk ke `categories.id` (RESTRICT). |
| `products` | `name` | VARCHAR | 160 | Nama produk, Indexed. |
| `products` | `sku` | VARCHAR | 64 | Unique, kode SKU produk. |
| `products` | `barcode` | VARCHAR | 64 | Nullable, Unique, kode barcode EAN/SKU. |
| `products` | `cost_price` | BIGINT UNSIGNED | 20 | Harga beli / HPP satuan (Rupiah). |
| `products` | `selling_price` | BIGINT UNSIGNED | 20 | Harga jual satuan (`> 0`, Rupiah). |
| `products` | `stock` | INT | 11 | Jumlah stok tersedia saat ini, Indexed. |
| `products` | `min_stock` | INT | 11 | Ambang batas peringatan stok menipis (default `5`). |
| `products` | `unit` | VARCHAR | 32 | Satuan produk (`pcs`, `botol`, `pack`, `pouch`, dll). |
| `products` | `image_path` | VARCHAR | 255 | Nullable, lokasi file foto produk di `storage/public`. |
| `products` | `is_active` | TINYINT (BOOLEAN) | 1 | Status jual produk (`1` = aktif, `0` = nonaktif). |
| `products` | `created_at` / `updated_at` | TIMESTAMP | - | Waktu pembuatan & pembaruan produk. |
| **stock_movements** | `id` | BIGINT UNSIGNED | 20 | Primary Key, Auto Increment. |
| `stock_movements` | `product_id` | BIGINT UNSIGNED | 20 | Foreign Key merujuk ke `products.id` (RESTRICT). |
| `stock_movements` | `user_id` | BIGINT UNSIGNED | 20 | Foreign Key merujuk ke `users.id` (pelaku perubahan). |
| `stock_movements` | `type` | VARCHAR | 24 | Jenis mutasi (`stock_in`, `stock_out`, `adjustment`, `sales`, `return`). |
| `stock_movements` | `quantity_change` | INT | 11 | Selisih perubahan stok (positif/negatif). |
| `stock_movements` | `stock_before` | INT | 11 | Saldo stok sebelum perubahan. |
| `stock_movements` | `stock_after` | INT | 11 | Saldo stok sesudah perubahan. |
| `stock_movements` | `reference_type` | VARCHAR | 40 | Nullable, referensi sumber (`transaction`, `return`, `transaction_cancel`). |
| `stock_movements` | `reference_id` | BIGINT UNSIGNED | 20 | Nullable, ID entitas referensi terkait. |
| `stock_movements` | `reason` | VARCHAR | 255 | Alasan perubahan stok (wajib). |
| `stock_movements` | `created_at` | TIMESTAMP | - | Waktu terjadinya pergerakan stok, Indexed. |
| **transactions** | `id` | BIGINT UNSIGNED | 20 | Primary Key, Auto Increment. |
| `transactions` | `transaction_number` | VARCHAR | 40 | Unique, format `TRX-YYYYMMDD-0001`. |
| `transactions` | `idempotency_key` | VARCHAR | 64 | Unique UUID dari frontend untuk mencegah double-submit. |
| `transactions` | `cashier_id` | BIGINT UNSIGNED | 20 | Foreign Key merujuk ke `users.id` (kasir pemroses). |
| `transactions` | `total_items` | INT UNSIGNED | 10 | Total kuantitas barang dalam transaksi. |
| `transactions` | `subtotal` | BIGINT UNSIGNED | 20 | Subtotal keseluruhan barang (Rupiah). |
| `transactions` | `total_amount` | BIGINT UNSIGNED | 20 | Total akhir yang harus dibayar (Rupiah). |
| `transactions` | `status` | VARCHAR | 24 | Status (`completed`, `cancel_requested`, `cancelled`). |
| `transactions` | `cancel_reason` | TEXT | - | Nullable, alasan pengajuan/eksekusi pembatalan. |
| `transactions` | `cancelled_by` | BIGINT UNSIGNED | 20 | Nullable, FK merujuk ke `users.id` (Admin pembatal). |
| `transactions` | `cancelled_at` | TIMESTAMP | - | Nullable, waktu transaksi dibatalkan. |
| `transactions` | `transacted_at` | TIMESTAMP | - | Waktu transaksi berhasil diproses, Indexed. |
| `transactions` | `created_at` / `updated_at` | TIMESTAMP | - | Timestamp sistem record transaksi. |
| **transaction_details** | `id` | BIGINT UNSIGNED | 20 | Primary Key, Auto Increment. |
| `transaction_details` | `transaction_id` | BIGINT UNSIGNED | 20 | Foreign Key merujuk ke `transactions.id` (RESTRICT). |
| `transaction_details` | `product_id` | BIGINT UNSIGNED | 20 | Foreign Key merujuk ke `products.id` (RESTRICT). |
| `transaction_details` | `product_name_snapshot` | VARCHAR | 160 | Snapshot nama produk saat transaksi terjadi. |
| `transaction_details` | `sku_snapshot` | VARCHAR | 64 | Snapshot SKU produk saat transaksi terjadi. |
| `transaction_details` | `unit_snapshot` | VARCHAR | 32 | Snapshot satuan produk. |
| `transaction_details` | `cost_price_snapshot` | BIGINT UNSIGNED | 20 | Snapshot harga beli saat transaksi (untuk laba kotor akurat). |
| `transaction_details` | `unit_price_snapshot` | BIGINT UNSIGNED | 20 | Snapshot harga jual satuan saat transaksi. |
| `transaction_details` | `quantity` | INT UNSIGNED | 10 | Jumlah unit produk dibeli. |
| `transaction_details` | `subtotal` | BIGINT UNSIGNED | 20 | `unit_price_snapshot × quantity`. |
| **payments** | `id` | BIGINT UNSIGNED | 20 | Primary Key, Auto Increment. |
| `payments` | `transaction_id` | BIGINT UNSIGNED | 20 | Foreign Key merujuk ke `transactions.id` (RESTRICT). |
| `payments` | `payment_method` | VARCHAR | 24 | Metode bayar (`cash`, `qris`, `transfer`). |
| `payments` | `amount_paid` | BIGINT UNSIGNED | 20 | Nominal uang diterima (Rupiah). |
| `payments` | `change_amount` | BIGINT UNSIGNED | 20 | Uang kembalian untuk pembayaran tunai (Rupiah). |
| `payments` | `reference_number` | VARCHAR | 100 | Nullable, nomor referensi/catatan QRIS atau transfer. |
| `payments` | `status` | VARCHAR | 24 | Status pembayaran (`paid`, `refunded`). |
| `payments` | `paid_at` | TIMESTAMP | - | Waktu pembayaran dikonfirmasi. |
| **returns** | `id` | BIGINT UNSIGNED | 20 | Primary Key, Auto Increment. |
| `returns` | `return_number` | VARCHAR | 40 | Unique, format `RET-YYYYMMDD-0001`. |
| `returns` | `transaction_id` | BIGINT UNSIGNED | 20 | Foreign Key merujuk ke `transactions.id` (transaksi asal). |
| `returns` | `processed_by` | BIGINT UNSIGNED | 20 | Foreign Key merujuk ke `users.id` (Admin pemroses). |
| `returns` | `reason` | TEXT | - | Alasan retur barang. |
| `returns` | `total_refund_amount` | BIGINT UNSIGNED | 20 | Total nilai pengembalian dana (Rupiah). |
| `returns` | `returned_at` | TIMESTAMP | - | Waktu retur diproses. |
| **return_details** | `id` | BIGINT UNSIGNED | 20 | Primary Key, Auto Increment. |
| `return_details` | `return_id` | BIGINT UNSIGNED | 20 | Foreign Key merujuk ke `returns.id`. |
| `return_details` | `transaction_detail_id` | BIGINT UNSIGNED | 20 | Foreign Key merujuk ke `transaction_details.id`. |
| `return_details` | `product_id` | BIGINT UNSIGNED | 20 | Foreign Key merujuk ke `products.id`. |
| `return_details` | `quantity` | INT UNSIGNED | 10 | Jumlah item yang diretur. |
| `return_details` | `refund_subtotal` | BIGINT UNSIGNED | 20 | Nilai refund item (`unit_price_snapshot × quantity`). |
| `return_details` | `is_resellable` | TINYINT (BOOLEAN) | 1 | `1` = layak jual kembali (tambah stok), `0` = rusak. |
| **store_settings** | `id` | BIGINT UNSIGNED | 20 | Primary Key, Auto Increment. |
| `store_settings` | `store_name` | VARCHAR | 150 | Nama toko yang tampil di aplikasi, struk, dan PDF. |
| `store_settings` | `address` | TEXT | - | Nullable, alamat toko (`Cimanggis, Depok`). |
| `store_settings` | `phone` | VARCHAR | 40 | Nullable, nomor telepon toko. |
| `store_settings` | `logo_path` | VARCHAR | 255 | Nullable, path file logo toko. |
| `store_settings` | `receipt_footer` | TEXT | - | Nullable, pesan penutup pada struk pembelian. |
| `store_settings` | `default_min_stock` | INT UNSIGNED | 10 | Nilai default batas minimum stok produk. |
| **activity_logs** | `id` | BIGINT UNSIGNED | 20 | Primary Key, Auto Increment. |
| `activity_logs` | `user_id` | BIGINT UNSIGNED | 20 | Nullable, Foreign Key merujuk ke `users.id` (SET NULL). |
| `activity_logs` | `action` | VARCHAR | 80 | Kode aktivitas (`auth.login`, `transaction.completed`, dll). |
| `activity_logs` | `subject_type` | VARCHAR | 80 | Nullable, nama model entitas terdampak. |
| `activity_logs` | `subject_id` | BIGINT UNSIGNED | 20 | Nullable, ID entitas terdampak. |
| `activity_logs` | `description` | VARCHAR | 255 | Deskripsi ringkas aktivitas pengguna. |
| `activity_logs` | `properties` | JSON | - | Nullable, detail metadata/snapshot perubahan. |
| `activity_logs` | `ip_address` | VARCHAR | 45 | Nullable, alamat IP pengguna. |
| `activity_logs` | `created_at` | TIMESTAMP | - | Waktu kejadian aktivitas, Indexed. |

## 2.5 Perancangan Antarmuka (Wireframe / Mockup UI)

### A. Panduan Sistem Desain (*Design System*)

| Elemen Desain | Standar Penerapan pada KasirKu POS |
|---|---|
| **Palet Warna** | Primer: **Emerald (`#059669` / `#10B981`)** untuk aksi utama & transaksi; Netral: **Slate (`#F8FAFC`–`#0F172A`)**; Semantik: **Amber** (stok menipis / pengajuan batal), **Rose** (stok habis / pembatalan / retur), **Sky & Violet** (QRIS / Transfer / role badge). |
| **Tipografi** | **Plus Jakarta Sans** untuk antarmuka utama dan **JetBrains Mono (`tabular-nums`)** untuk nominal Rupiah, kode SKU, nomor transaksi, barcode, dan cetak struk thermal agar angka selalu sejajar. |
| **Tata Letak & Responsivitas** | Sidebar navigasi tetap (`w-64`) pada desktop dan *slide-over drawer* pada tablet/mobile; halaman POS memakai *split-screen* 8:4 kolom dengan *independent scrolling*. |
| **Tema Tampilan** | Mendukung **Light Mode** dan **Dark Mode** yang tersimpan di `localStorage` dengan tombol pengubah tema di pojok kanan atas. |

### B. Rancangan Antarmuka Seluruh Halaman Utama (12 Layar)

Berikut rancangan tampilan antarmuka menyeluruh untuk seluruh peran dan modul utama pada aplikasi **KasirKu POS**:

![Gambar 2.1 Rancangan Halaman Login](./images/01_login.png)
*Gambar 2.1 — Rancangan Halaman Login Split-Screen (Panel Identitas Toko Kiri + Formulir Autentikasi Kanan).*

![Gambar 2.2 Rancangan Dashboard Admin](./images/02_admin_dashboard.png)
*Gambar 2.2 — Rancangan Dashboard Admin (4 Kartu KPI, Grafik Penjualan Periodik, Produk Terlaris, Transaksi Terbaru, & Alert Stok).*

![Gambar 2.3 Rancangan Dashboard Kasir](./images/10_cashier_dashboard.png)
*Gambar 2.3 — Rancangan Dashboard Kasir (Banner Shift Aktif, Akses Cepat POS, KPI Penjualan Pribadi, & Transaksi Terbaru Kasir).*

![Gambar 2.4 Rancangan Manajemen Kategori](./images/14_admin_categories.png)
*Gambar 2.4 — Rancangan Halaman Manajemen Kategori Produk (Pencarian, Jumlah Produk per Kategori, & Aksi CRUD).*

![Gambar 2.5 Rancangan Manajemen Produk](./images/03_admin_products.png)
*Gambar 2.5 — Rancangan Halaman Manajemen Produk (Kartu Filter Kondisi Stok, Filter Kategori, Tabel Harga Beli/Jual, & Paginasi).*

![Gambar 2.6 Rancangan Manajemen Stok](./images/04_admin_stocks.png)
*Gambar 2.6 — Rancangan Halaman Manajemen Stok (Ringkasan Persediaan, Filter Menipis/Habis, Tombol Atur Stok, & Tab Riwayat Pergerakan).*

![Gambar 2.7 Rancangan Mesin Kasir POS](./images/11_cashier_pos_cart.png)
*Gambar 2.7 — Rancangan Halaman Mesin Kasir (POS) Split-Screen (Kiri: Pencarian/Scan Barcode + Filter Kategori Pill + Grid Produk; Kanan: Panel Keranjang Sticky).*

![Gambar 2.8 Rancangan Riwayat & Detail Transaksi](./images/18_transaction_detail.png)
*Gambar 2.8 — Rancangan Halaman Detail Transaksi (Rincian Item, Aksi Proses Retur & Batalkan Transaksi, serta Pratinjau Struk Thermal 58mm/80mm).*

![Gambar 2.9 Rancangan Modul Retur Barang](./images/07_admin_returns.png)
*Gambar 2.9 — Rancangan Halaman Retur Barang (Ringkasan Retur, Pencarian Transaksi Asal, & Tabel Riwayat Retur).*

![Gambar 2.10 Rancangan Laporan Penjualan](./images/06_admin_reports.png)
*Gambar 2.10 — Rancangan Halaman Laporan Penjualan (Preset Periode, Filter Kasir & Metode Bayar, Ekspor Excel/PDF, KPI, & Grafik Batang).*

![Gambar 2.11 Rancangan Manajemen Pengguna](./images/15_admin_users.png)
*Gambar 2.11 — Rancangan Halaman Manajemen Pengguna (Daftar Akun, Role Badge, Status Aktif/Nonaktif, & Reset Password).*

![Gambar 2.12 Rancangan Pengaturan Toko & Live Preview Struk](./images/08_admin_settings.png)
*Gambar 2.12 — Rancangan Halaman Pengaturan Toko (Identitas Toko, Upload Logo, Footer Struk, & Live Preview Struk Thermal).*

---

# BAB III. IMPLEMENTASI SISTEM (DEVELOPMENT & CODE ANALYSIS)

## 3.1 Lingkungan Pengembangan (Development Environment)

| Komponen Lingkungan | Spesifikasi yang Digunakan |
|---|---|
| **Sistem Operasi** | Windows (64-bit) |
| **Web Server & Database** | PHP 8.2.12 (`php artisan serve` / XAMPP), MySQL 8.0.30 (Laragon) — Database `kasirku_pos` |
| **Code Editor & Tools** | `[Diisi sendiri, misal: Visual Studio Code, phpMyAdmin / HeidiSQL, Google Chrome, Composer 2.11, Node.js v24 & npm]` |
| **Teknologi Frontend & Backend** | **Backend:** Laravel 12, Inertia Laravel v2, Ziggy v2, DomPDF (`barryvdh/laravel-dompdf`)<br>**Frontend:** React 18, TypeScript 5.7, Vite 7, Tailwind CSS v4, Lucide Icons, Zustand, Recharts, Sonner, ExcelJS |

## 3.2 Implementasi Autentikasi Multi-Role & Session Guard

Sistem menerapkan autentikasi berbasis sesi Laravel (`auth`) yang dikombinasikan dengan dua *middleware* kustom: **`EnsureUserIsActive`** (memblokir dan mengeluarkan paksa akun yang dinonaktifkan Admin) serta **`EnsureUserHasRole`** (membatasi rute `/admin/*` khusus untuk role `admin` dan `/cashier/*` khusus untuk role `kasir`). Pengguna juga dapat mengakses halaman profil dan mengganti kata sandi sendiri melalui `ProfileController`.

![Gambar 3.1 Halaman Login & Pengalihan Otomatis Session Guard](./images/01_login.png)
*Gambar 3.1 — Halaman Login yang tampil otomatis ketika URL internal (`/admin/dashboard`) diakses tanpa sesi login aktif.*

![Gambar 3.2 Bukti Proteksi RBAC HTTP 403 Forbidden](./images/21_rbac_403.png)
*Gambar 3.2 — Bukti proteksi Middleware RBAC: saat akun role Kasir (`kasir1`) mencoba mengakses `/admin/products`, sistem menolak dengan respons **403 | ANDA TIDAK MEMILIKI HAK AKSES KE HALAMAN INI.***

![Gambar 3.3 Pengalihan Role Admin](./images/02_admin_dashboard.png)
*Gambar 3.3 — Pengalihan otomatis setelah login role Admin (`admin` — Gerald Marentek) dengan akses penuh seluruh menu operasional & sistem.*

![Gambar 3.4 Pengalihan Role Kasir](./images/10_cashier_dashboard.png)
*Gambar 3.4 — Pengalihan otomatis setelah login role Kasir (`kasir1` — Grace Marentek) dengan menu terbatas pada Dashboard Kasir, Mesin Kasir (POS), dan Riwayat Transaksi pribadi.*

![Gambar 3.5 Halaman Profil Akun & Ubah Password](./images/19_profile.png)
*Gambar 3.5 — Halaman Profil Akun & Formulir Ubah Password yang dapat diakses oleh Admin maupun Kasir.*

```php
// app/Http/Middleware/EnsureUserIsActive.php
public function handle(Request $request, Closure $next): Response
{
    $user = $request->user();

    if ($user && ! $user->is_active) {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('login')->withErrors([
            'login' => 'Akun Anda telah dinonaktifkan. Hubungi Administrator.',
        ]);
    }

    return $next($request);
}

// app/Http/Middleware/EnsureUserHasRole.php
public function handle(Request $request, Closure $next, string ...$roles): Response
{
    $user = $request->user()?->loadMissing('role');

    if (! $user || ! in_array($user->role?->name, $roles, true)) {
        abort(403, 'Anda tidak memiliki hak akses ke halaman ini.');
    }

    return $next($request);
}

// routes/web.php — Penerapan Grup Middleware RBAC
Route::middleware(['auth', 'active'])->group(function () {
    Route::prefix('admin')->name('admin.')->middleware('role:admin')->group(function () {
        // Rute Dashboard, Kategori, Produk, Stok, Transaksi, Retur, Laporan, User, Pengaturan, Log
    });

    Route::prefix('cashier')->name('cashier.')->middleware('role:kasir')->group(function () {
        // Rute Dashboard Kasir, POS, Checkout, dan Riwayat Transaksi Kasir
    });
});
```

## 3.3 Implementasi Modul Master Data (CRUD)

Seluruh 4 modul pengelolaan master data (**Kategori, Produk, Stok, dan Pengguna**) dikelola oleh Admin melalui controller terpisah dengan validasi *server-side* dan paginasi (`paginate(12)->withQueryString()`):

1. **Manajemen Kategori (`Admin\CategoryController`):** Menampilkan daftar kategori beserta jumlah produk (`withCount('products')`), pencarian, tambah/edit kategori via modal, serta proteksi penghapusan apabila kategori masih dipakai oleh produk.
2. **Manajemen Produk (`Admin\ProductController`):** Pencarian nama/SKU/barcode, filter kategori dan kondisi stok (*Semua*, *Aktif*, *Menipis*, *Habis*), modal form tambah/edit dengan unggah foto produk dan kalkulator estimasi laba kotor live, toggle aktif/nonaktif, serta *soft-deactivation* agar histori transaksi tetap utuh.
3. **Manajemen Stok (`Admin\StockController` & `StockService`):** Pemantauan stok seluruh produk, filter menipis/habis, pencatatan `Stock In`, `Stock Out`, dan `Adjustment` secara atomik dengan alasan wajib, serta tab **Riwayat Pergerakan Stok** (`stock_movements`).
4. **Manajemen Pengguna (`Admin\UserController`):** CRUD akun Admin & Kasir, pengubahan role, aktif/nonaktifkan akun (dilindungi agar Admin tidak bisa menonaktifkan akun sendiri), dan fitur reset password.

![Gambar 3.6 CRUD Manajemen Kategori](./images/14_admin_categories.png)
*Gambar 3.6 — Modul CRUD Manajemen Kategori dengan pencarian, badge jumlah produk, dan tombol Tambah/Edit/Hapus.*

![Gambar 3.7 CRUD Manajemen Produk & Paginasi](./images/03_admin_products.png)
*Gambar 3.7 — Modul CRUD Manajemen Produk dengan ringkasan kondisi stok, filter kategori, tombol aksi Edit/Nonaktifkan/Hapus, dan kontrol paginasi.*

![Gambar 3.8 Modal Formulir Tambah Produk Baru](./images/16_admin_product_modal.png)
*Gambar 3.8 — Modal Formulir Tambah Produk Baru dilengkapi kalkulator estimasi laba kotor otomatis dan unggah foto produk.*

![Gambar 3.9 Manajemen Persediaan Stok](./images/04_admin_stocks.png)
*Gambar 3.9 — Modul Manajemen Stok Barang dengan indikator kondisi stok (Aman/Menipis/Stok Habis), filter, dan tombol Atur Stok.*

![Gambar 3.10 Tab Riwayat Pergerakan Stok](./images/17_stock_history_tab.png)
*Gambar 3.10 — Tab Riwayat Pergerakan Stok (`stock_movements`) yang merekam setiap perubahan stok (Penjualan, Stok Masuk, Stok Keluar, Penyesuaian, Retur) beserta saldo sebelum/sesudah dan pelakunya.*

![Gambar 3.11 CRUD Manajemen Pengguna](./images/15_admin_users.png)
*Gambar 3.11 — Modul CRUD Manajemen Pengguna (Admin: Gerald Marentek; Kasir: Grace Marentek & Budi Santoso) dengan aksi Edit, Reset Password, dan Toggle Status Aktif.*

## 3.4 Implementasi Modul Transaksi & Query Relasi

Modul transaksi mengintegrasikan seluruh alur operasional penjualan, riwayat transaksi Admin & Kasir, detail transaksi (beserta aksi pembatalan & retur), dan pengembalian barang melalui relasi antar-tabel MySQL.

![Gambar 3.12 Halaman Mesin Kasir POS](./images/11_cashier_pos_cart.png)
*Gambar 3.12 — Halaman Mesin Kasir (POS) dengan 3 produk terpilih di keranjang belanja (Aqua 600ml, Biskuit Roma Kelapa, Chitato Sapi Panggang — Total Rp 28.500).*

![Gambar 3.13 Riwayat Transaksi Admin](./images/05_admin_transactions.png)
*Gambar 3.13 — Halaman Riwayat Transaksi Admin yang menggabungkan data seluruh kasir dengan filter nomor transaksi, rentang tanggal, status, dan kasir.*

![Gambar 3.14 Detail Transaksi, Aksi Retur/Batal & Struk](./images/18_transaction_detail.png)
*Gambar 3.14 — Halaman Detail Transaksi (`TRX-20261214-0005`) menampilkan daftar item, tombol Proses Retur, Batalkan Transaksi, Cetak Struk, dan pratinjau Struk Thermal 80mm.*

![Gambar 3.15 Riwayat Transaksi Kasir Terisolasi](./images/20_cashier_transactions.png)
*Gambar 3.15 — Halaman Riwayat Transaksi Kasir yang secara otomatis membatasi data hanya untuk transaksi milik akun yang sedang login (`Grace Marentek`).*

![Gambar 3.16 Modul Retur Barang](./images/07_admin_returns.png)
*Gambar 3.16 — Halaman Retur Barang yang terhubung langsung dengan transaksi penjualan asal serta riwayat dokumen retur.*

### A. Query SQL Relasional (JOIN)

**1. Query Riwayat Transaksi Lengkap & Estimasi Laba Kotor (4 Tabel JOIN):**
```sql
SELECT
    t.id,
    t.transaction_number,
    t.transacted_at,
    t.status,
    u.name AS cashier_name,
    p.payment_method,
    p.amount_paid,
    p.change_amount,
    t.total_items,
    t.total_amount,
    COALESCE(SUM((td.unit_price_snapshot - td.cost_price_snapshot) * td.quantity), 0) AS gross_profit,
    GROUP_CONCAT(
        CONCAT(td.product_name_snapshot, ' (', td.quantity, ' ', td.unit_snapshot, ')')
        SEPARATOR ', '
    ) AS daftar_produk
FROM transactions t
INNER JOIN users u ON u.id = t.cashier_id
INNER JOIN payments p ON p.transaction_id = t.id
INNER JOIN transaction_details td ON td.transaction_id = t.id
WHERE t.status = 'completed'
GROUP BY
    t.id, t.transaction_number, t.transacted_at, t.status,
    u.name, p.payment_method, p.amount_paid, p.change_amount,
    t.total_items, t.total_amount
ORDER BY t.transacted_at DESC;
```

**2. Query Penyesuaian Laba Kotor terhadap Retur Barang (4 Tabel JOIN):**
```sql
SELECT
    COALESCE(SUM(
        CASE
            WHEN rd.is_resellable = 1
                THEN (td.unit_price_snapshot - td.cost_price_snapshot) * rd.quantity
            ELSE td.unit_price_snapshot * rd.quantity
        END
    ), 0) AS return_profit_adjustment
FROM return_details rd
INNER JOIN returns r ON r.id = rd.return_id
INNER JOIN transactions t ON t.id = r.transaction_id
INNER JOIN transaction_details td ON td.id = rd.transaction_detail_id
WHERE t.status = 'completed'
  AND r.returned_at BETWEEN '2026-12-08 00:00:00' AND '2026-12-14 23:59:59';
```

### B. Analisis Logika Bisnis Krusial (Code Snippet)

```php
// app/Services/CheckoutService.php
$existing = Transaction::with(['details', 'payment', 'cashier'])
    ->where('idempotency_key', $payload['idempotency_key'])
    ->first();

if ($existing) {
    return $existing; // Cegah transaksi ganda akibat double-submit
}

return DB::transaction(function () use ($payload, $cashier) {
    // Urutkan ID dan kunci baris produk (FOR UPDATE) guna mencegah race condition & deadlock
    $products = Product::whereIn('id', $productIds)
        ->orderBy('id')
        ->lockForUpdate()
        ->get()
        ->keyBy('id');

    foreach ($productIds as $productId) {
        $product = $products->get($productId);
        $qty = $quantitiesByProduct[$productId];

        if (! $product || ! $product->is_active) {
            throw ValidationException::withMessages([
                'items' => "Produk sedang tidak aktif dan tidak dapat dijual.",
            ]);
        }

        if ($product->stock < $qty) {
            throw ValidationException::withMessages([
                'items' => "Stok \"{$product->name}\" tidak mencukupi (tersisa {$product->stock}).",
            ]);
        }
        // Hitung subtotal sepenuhnya di sisi server & simpan snapshot harga beli/jual
        $subtotal += $product->selling_price * $qty;
    }

    // Validasi nominal pembayaran tunai di sisi server
    if ($paymentMethod === PaymentMethod::CASH && $amountPaid < $totalAmount) {
        throw ValidationException::withMessages([
            'amount_paid' => 'Nominal uang tunai kurang dari total pembayaran.',
        ]);
    }
    // Simpan transactions, transaction_details (snapshot), payments, kurangi stok & catat stock_movements
});
```

**Penjelasan Cara Kerja Kode:**
1. **Pencegahan Transaksi Ganda (*Idempotency*):** Sebelum memulai penyimpanan, sistem memeriksa apakah `idempotency_key` (UUID unik per sesi checkout dari frontend) sudah pernah diproses. Jika ya, sistem langsung mengembalikan transaksi yang sudah ada tanpa membuat duplikat atau memotong stok dua kali.
2. **Transaksi Atomik & Penguncian Stok (`DB::transaction` + `lockForUpdate`):** Seluruh proses dibungkus transaksi database ACID. Baris produk dikunci secara terurut berdasarkan `id` agar ketika dua kasir menjual produk yang sama di detik yang sama, tidak terjadi *race condition* stok minus maupun *deadlock*.
3. **Validasi & Kalkulasi Sisi Server:** Sistem memverifikasi status aktif produk, ketersediaan stok (`stock >= qty`), dan menghitung ulang seluruh subtotal, total bayar, serta uang kembalian langsung dari harga database (tidak mempercayai perhitungan dari sisi klien).
4. **Snapshot Harga & Audit Stok:** Harga beli (`cost_price_snapshot`) dan harga jual (`unit_price_snapshot`) disimpan permanen pada `transaction_details` agar perubahan harga di masa depan tidak merusak laporan historis, kemudian stok dikurangi dan setiap pergerakan dicatat pada `stock_movements`. Mekanisme transaksi atomik dan penguncian serupa juga diterapkan pada `TransactionCancellationService` (pengembalian sisa stok saat pembatalan) dan `ReturnService` (validasi batas sisa retur serta pembaruan stok khusus barang layak jual).

## 3.5 Implementasi Interaktivitas Frontend & Modul Pelaporan

Pada sisi antarmuka, **React + TypeScript** digunakan untuk menghadirkan pengalaman kasir dan admin yang interaktif tanpa memuat ulang halaman:
- **State Keranjang & Validasi Real-Time (`useCartStore.ts`):** Memastikan kuantitas di keranjang tidak melampaui stok tersedia, menghitung subtotal/total instan, dan otomatis merotasi `idempotencyKey` setelah transaksi sukses.
- **Pencarian Cepat, Barcode Ready & Audio Beep (`Pos.tsx`):** Mendukung *live filtering* nama/SKU/barcode, *keyboard shortcut* (`F1` fokus kolom cari, `Enter` tambah produk cocok, `F2` buka modal pembayaran), tombol uang cepat (*Uang Pas*, Rp20.000, Rp50.000, Rp100.000), serta umpan balik audio *beep* berbasis *Web Audio API*.
- **Cetak Struk Thermal, Pelaporan, Pengaturan & Audit Log:** Struk dapat dipratinjau dan dicetak dalam ukuran `58mm` atau `80mm` melalui aturan CSS `@media print`. Modul Laporan Penjualan menyediakan grafik perbandingan pendapatan bersih vs estimasi laba kotor harian (Recharts), filter periode/kasir/metode bayar, serta ekspor dokumen **PDF (DomPDF)** dan **Excel multi-sheet `.xlsx` (ExcelJS)**.

![Gambar 3.17 Modal Pembayaran Interaktif & Kembalian Real-Time](./images/12_pos_payment_modal.png)
*Gambar 3.17 — Modal Pembayaran dengan pilihan metode Tunai/QRIS/Transfer, tombol nominal cepat, dan perhitungan kembalian otomatis secara real-time (Rp 50.000 − Rp 28.500 = Rp 21.500).*

![Gambar 3.18 Modal Transaksi Berhasil & Struk Thermal 58mm/80mm](./images/13_pos_receipt_modal.png)
*Gambar 3.18 — Modal Transaksi Berhasil (`TRX-20261214-0007`) menampilkan Struk Thermal siap cetak dengan pilihan ukuran kertas 58mm / 80mm.*

![Gambar 3.19 Halaman Laporan Penjualan & Ekspor PDF/Excel](./images/06_admin_reports.png)
*Gambar 3.19 — Halaman Laporan Penjualan lengkap dengan filter periode, grafik batang harian (Recharts), ringkasan retur, dan tombol Ekspor Excel (.xlsx) & PDF.*

![Gambar 3.20 Pengaturan Toko & Live Preview Struk](./images/08_admin_settings.png)
*Gambar 3.20 — Halaman Pengaturan Toko dengan pembaruan pratinjau struk secara real-time saat mengetik nama, alamat (`Cimanggis, Depok`), telepon, atau mengunggah logo.*

![Gambar 3.21 Riwayat Aktivitas Sistem (Audit Log)](./images/09_admin_activity_logs.png)
*Gambar 3.21 — Halaman Riwayat Aktivitas Sistem (*Audit Log*) dengan filter modul, pengguna, tanggal, pencarian, serta tombol inspeksi data JSON.*

---

# BAB IV. PENGUJIAN SISTEM (BLACK BOX TESTING)

Pengujian fungsional dilakukan menggunakan metode **Black Box Testing** yang berfokus pada kesesuaian antara masukan (*input*) pengguna dan keluaran (*output*) sistem, dilengkapi pengujian otomatis menggunakan **PHPUnit** untuk memastikan konsistensi logika bisnis.

## 4.1 Identitas & Lingkungan Pengujian

| Parameter Pengujian | Keterangan |
|---|---|
| **Nama Aplikasi yang Diuji** | Aplikasi Point of Sale (POS) Retail & Minimarket — *KasirKu POS* |
| **Alamat / URL Pengujian** | `http://127.0.0.1:8000` |
| **Tanggal Pengujian** | `[Diisi sendiri]` |
| **Perangkat, OS & Browser** | `[Diisi sendiri, misal: Laptop Windows 64-bit, Google Chrome]` |
| **Akun Uji yang Digunakan** | Admin (`admin` — Gerald Marentek), Kasir 1 (`kasir1` — Grace Marentek), Kasir 2 (`kasir2` — Budi Santoso) |

## 4.2 Tabel Skenario & Hasil Pengujian (Test Case Execution)

| Kode | Modul / Fitur | Skenario & Data Uji | Hasil yang Diharapkan | Hasil Aktual | Status |
|---|---|---|---|---|---|
| **TC-01** | Autentikasi Login Multi-Role | Input username `admin` / `kasir1` dan password valid lalu klik **Masuk ke Aplikasi**. | Login berhasil; `admin` diarahkan ke `/admin/dashboard` dan `kasir1` diarahkan ke `/cashier/dashboard`. | Sesuai harapan; kedua role masuk dan diarahkan ke dashboard masing-masing. | **Lulus** |
| **TC-02** | Validasi Akun Nonaktif | Nonaktifkan akun `kasir2` melalui menu Pengguna, lalu coba login dengan akun `kasir2`. | Login ditolak, muncul pesan akun telah dinonaktifkan, sesi tidak terbentuk. | Sesuai harapan; sistem menolak login dan menampilkan pesan error validasi. | **Lulus** |
| **TC-03** | Proteksi Session Guard & RBAC | (1) Akses `/admin/dashboard` tanpa login.<br>(2) Login sebagai `kasir1` lalu akses `/admin/products`, `/admin/settings`, dan `/admin/activity-logs`. | (1) Redirect otomatis ke `/login`.<br>(2) Sistem menolak akses dengan halaman **403 Forbidden**. | Sesuai harapan; guest diarahkan ke login dan kasir mendapat 403 Forbidden (Gambar 3.2). | **Lulus** |
| **TC-04** | Profil & Ubah Password | Buka `/profile`, masukkan password saat ini & password baru minimal 6 karakter lalu simpan. | Profil tampil akurat dan password berhasil diperbarui dengan validasi `current_password`. | Sesuai harapan; data profil tampil dan password terbarui dengan hash bcrypt. | **Lulus** |
| **TC-05** | CRUD Kategori & Proteksi Hapus | Tambah kategori baru, edit deskripsi, lalu coba hapus kategori yang masih dipakai produk. | Tambah & edit berhasil; penghapusan kategori yang masih dipakai ditolak dengan pesan peringatan. | Sesuai harapan; kategori terproteksi dari penghapusan selama masih memiliki produk. | **Lulus** |
| **TC-06** | CRUD Produk & Soft-Deactivation | Tambah produk baru via modal (dengan SKU unik & harga jual > 0); coba hapus produk yang sudah pernah terjual. | Produk baru tersimpan dengan stok awal tercatat; produk ber-riwayat dinonaktifkan (`is_active = false`), bukan dihapus permanen. | Sesuai harapan; CRUD produk & proteksi riwayat berjalan sesuai aturan bisnis. | **Lulus** |
| **TC-07** | Manajemen Stok & Riwayat Mutasi | Lakukan `Stock In` (+10 unit) dengan alasan `"Restock mingguan"` lalu cek tab Riwayat Pergerakan. | Stok produk bertambah 10 unit dan tercatat di `stock_movements` lengkap dengan stok sebelum/sesudah & pelaku. | Sesuai harapan; saldo stok dan log pergerakan tercatat akurat (Gambar 3.10). | **Lulus** |
| **TC-08** | Manajemen Pengguna & Reset Password | Tambah akun kasir baru, ubah role/nama, reset password, dan coba nonaktifkan akun sendiri. | Operasi user lain berhasil; menonaktifkan akun sendiri ditolak oleh server. | Sesuai harapan; seluruh aksi manajemen pengguna dan proteksi self-deactivate berjalan baik. | **Lulus** |
| **TC-09** | Transaksi POS, Kembalian & Struk Thermal | Login `kasir1`, pilih 3 produk (Total Rp28.500), bayar Tunai Rp50.000, lalu cetak struk. | Transaksi tersimpan (`TRX-...`), kembalian Rp21.500, stok berkurang otomatis, snapshot harga tersimpan, dan modal Struk Thermal (58mm/80mm) muncul. | Sesuai harapan; transaksi `TRX-20261214-0007` sukses, stok berkurang & struk tampil (Gambar 3.17–3.18). | **Lulus** |
| **TC-10** | Validasi Stok Tidak Cukup & Produk Nonaktif | Coba proses checkout melebihi stok tersedia atau menggunakan produk berstatus nonaktif. | Sistem menolak transaksi, menampilkan pesan peringatan, transaksi tidak tersimpan, dan stok tidak berubah. | Sesuai harapan; transaksi gagal atomik dan saldo stok tetap utuh. | **Lulus** |
| **TC-11** | Anti Transaksi Ganda (*Idempotency*) | Kirim permintaan checkout dua kali berturut-turut dengan `idempotency_key` yang sama. | Hanya 1 transaksi tercatat di database dan stok hanya berkurang 1 kali. | Sesuai harapan; tidak terjadi duplikasi transaksi maupun pemotongan stok ganda. | **Lulus** |
| **TC-12** | Isolasi Riwayat Transaksi Kasir | Login sebagai `kasir2`, lalu coba membuka URL detail transaksi milik `kasir1`. | Sistem menolak akses (HTTP 403) karena transaksi bukan milik kasir tersebut. | Sesuai harapan; setiap kasir hanya dapat melihat riwayat dan detail transaksi miliknya sendiri. | **Lulus** |
| **TC-13** | Pembatalan Transaksi | `kasir1` mengajukan pembatalan dengan alasan; Admin menolak, lalu membatalkan transaksi secara resmi. | Status berubah `cancel_requested` → `completed` → `cancelled`; sisa stok kembali otomatis, pembayaran `refunded`, data tetap tersimpan di DB. | Sesuai harapan; alur pengajuan, penolakan, persetujuan, dan pengembalian stok berjalan akurat. | **Lulus** |
| **TC-14** | Retur Barang & Dampak Laporan | Admin meretur 2 item layak jual dan 1 item rusak; coba retur melebihi sisa qty beli. | Retur berlebih ditolak; item layak jual menambah stok (+2), item rusak tidak menambah stok; pendapatan bersih & laba kotor di laporan otomatis terkoreksi. | Sesuai harapan; validasi batas retur, pembaruan stok selektif, dan koreksi laporan akurat. | **Lulus** |
| **TC-15** | Laporan Penjualan & Ekspor PDF/Excel | Filter laporan berdasarkan periode/kasir/metode lalu klik **Ekspor Excel (.xlsx)** dan **Ekspor PDF**. | File `.xlsx` (4 sheet terformat) dan file `.pdf` (A4 siap cetak) berhasil diunduh sesuai filter aktif. | Sesuai harapan; kedua format laporan terunduh lengkap dan akurat. | **Lulus** |
| **TC-16** | Pengaturan Toko & Riwayat Aktivitas | Perbarui alamat toko menjadi `Cimanggis, Depok`, simpan, lalu cek halaman Struk & Log Aktivitas. | Identitas toko langsung berubah di Login, Struk Thermal, dan PDF; seluruh aktivitas terekam di Log Aktivitas. | Sesuai harapan; perubahan tersinkronisasi di seluruh halaman dan tercatat di audit log. | **Lulus** |

## 4.3 Daftar Temuan Bug (Bug Report)

*Tidak ada bug yang tersisa selama proses pengujian akhir aplikasi.*  
Seluruh kendala teknis saat tahap integrasi (seperti konsistensi tipe data, validasi akses antar-role, dan penyesuaian perhitungan laba kotor terhadap retur) telah diperbaiki dan diverifikasi melalui 16 skenario *Black Box Testing* serta 10 pengujian otomatis PHPUnit (**86 assertions — 100% pass**).

## 4.4 Rekapitulasi Hasil Pengujian

| Total Test Case | Jumlah Lulus (Pass) | Jumlah Gagal (Fail) | Persentase Kelulusan |
|---|---|---|---|
| **16** | **16** | **0** | **100%** (16 ÷ 16 × 100%) |

---

# BAB V. PENUTUP

## 5.1 Kesimpulan

Pengembangan aplikasi web **Point of Sale (POS) Retail & Minimarket — KasirKu POS** telah berhasil diselesaikan secara menyeluruh mulai dari tahap analisis permasalahan operasional toko, perancangan basis data relasional 12 tabel yang menjaga integritas data historis, hingga implementasi seluruh fitur inti (Phase 1 MVP) dan fitur penyempurnaan (Phase 2) menggunakan **Laravel 12, Inertia.js, React (TypeScript), Tailwind CSS, dan MySQL**. Mekanisme keamanan *multi-role* (Admin dan Kasir), transaksi atomik dengan penguncian stok (`lockForUpdate`), *idempotency key*, *snapshot* harga beli/jual, pembatalan transaksi, retur barang, cetak struk thermal 58mm/80mm, pengaturan toko, audit log, serta ekspor laporan PDF dan Excel telah berjalan sesuai spesifikasi kebutuhan. Berdasarkan hasil pengujian *Black Box Testing* pada 16 skenario lengkap dan 10 *suite* uji otomatis PHPUnit (86 *assertions*), aplikasi mencapai tingkat kelulusan **100%** dan siap digunakan untuk mendukung operasional transaksi toko retail secara cepat, akurat, dan terstruktur.

## 5.2 Saran Pengembangan Selanjutnya

- **Pengembangan Fitur Fungsional:** Menambahkan modul **Phase 3** sesuai peta jalan PRD, antara lain **Manajemen Shift Kasir** (buka/tutup shift & rekonsiliasi selisih kas laci), **Sistem Diskon & Promosi**, **Manajemen Supplier & Pembelian Barang (Restock/PO)**, **Manajemen Pelanggan**, dukungan **Multi-Cabang**, serta integrasi **Payment Gateway** (QRIS dinamis otomatis).
- **Peningkatan Keamanan & Arsitektur:** Menerapkan *automated scheduled database backup* harian, *rate limiting* khusus pada halaman login untuk mencegah *brute-force*, optimasi *dynamic import / code-splitting* pada modul ekspor ExcelJS agar ukuran bundel halaman laporan semakin ringan, serta *deployment* produksi menggunakan HTTPS dan *reverse proxy* Nginx.

---

# LAMPIRAN

## Lampiran 1: Rekapitulasi Bukti Tangkapan Layar Pengujian (Black Box Testing)

Seluruh bukti tangkapan layar eksekusi pengujian terlampir pada Bab III dan dipetakan secara berurutan terhadap 16 skenario pengujian (*TC-01* s/d *TC-16*) berikut:

| Kode Uji | Modul / Fitur yang Diuji | Bukti Tangkapan Layar | Status |
|---|---|---|---|
| **TC-01** | Autentikasi Login Multi-Role (Admin & Kasir) | Gambar 3.1, Gambar 3.3, Gambar 3.4 | **Lulus** |
| **TC-02** | Validasi Penolakan Akun Nonaktif | Gambar 3.1, Gambar 3.11 | **Lulus** |
| **TC-03** | Proteksi Session Guard & RBAC (HTTP 403) | Gambar 3.1, Gambar 3.2 | **Lulus** |
| **TC-04** | Profil Akun & Ubah Password | Gambar 3.5 | **Lulus** |
| **TC-05** | CRUD Manajemen Kategori & Proteksi Hapus | Gambar 3.6 | **Lulus** |
| **TC-06** | CRUD Manajemen Produk & *Soft-Deactivation* | Gambar 3.7, Gambar 3.8 | **Lulus** |
| **TC-07** | Manajemen Stok & Riwayat Pergerakan (`stock_movements`) | Gambar 3.9, Gambar 3.10 | **Lulus** |
| **TC-08** | Manajemen Pengguna & Reset Password | Gambar 3.11 | **Lulus** |
| **TC-09** | Transaksi POS, Kalkulasi Kembalian & Struk Thermal | Gambar 3.12, Gambar 3.17, Gambar 3.18 | **Lulus** |
| **TC-10** | Validasi Stok Tidak Cukup & Produk Nonaktif | Gambar 3.12 (validasi server & PHPUnit) | **Lulus** |
| **TC-11** | Pencegahan Transaksi Ganda (*Idempotency Key*) | Gambar 3.18 (validasi server & PHPUnit) | **Lulus** |
| **TC-12** | Isolasi Riwayat Transaksi Kasir | Gambar 3.15 | **Lulus** |
| **TC-13** | Alur Pembatalan Transaksi & Pengembalian Stok | Gambar 3.13, Gambar 3.14 | **Lulus** |
| **TC-14** | Retur Barang & Penyesuaian Laporan | Gambar 3.14, Gambar 3.16 | **Lulus** |
| **TC-15** | Laporan Penjualan & Ekspor PDF / Excel (`.xlsx`) | Gambar 3.19 | **Lulus** |
| **TC-16** | Pengaturan Toko & Riwayat Aktivitas (*Audit Log*) | Gambar 3.20, Gambar 3.21 | **Lulus** |

## Lampiran 2: Repository Kode Sumber & Dump Basis Data

- **Tautan Repository Kode Sumber (*Source Code*):** `[Diisi tautan repository GitHub/GitLab Anda]`
- **File Dump Basis Data:** `database/kasirku_pos.sql` (diekspor langsung dari MySQL `kasirku_pos` berisi seluruh skema 12 tabel beserta data aktual).
