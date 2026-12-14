export interface AuthUser {
    id: number;
    name: string;
    username: string;
    email: string | null;
    role: 'admin' | 'kasir';
    role_label: string;
    is_active: boolean;
}

export interface StoreInfo {
    store_name: string;
    address: string | null;
    phone: string | null;
    logo_url?: string | null;
    receipt_footer: string | null;
    default_min_stock: number;
}

export interface ReceiptDetailItem {
    id: number;
    product_name: string;
    sku: string;
    unit: string;
    unit_price: number;
    quantity: number;
    returned_quantity?: number;
    returnable_quantity?: number;
    subtotal: number;
}

export interface TransactionReturnSummary {
    id: number;
    return_number: string;
    processor_name: string;
    reason: string;
    total_refund_amount: number;
    returned_at: string;
    items_count: number;
}

export interface ReceiptData {
    id: number;
    transaction_number: string;
    cashier_name: string;
    transacted_at: string;
    total_items: number;
    subtotal: number;
    total_amount: number;
    status?: string;
    status_label?: string;
    cancel_reason?: string | null;
    cancelled_by_name?: string | null;
    cancelled_at?: string | null;
    has_returns?: boolean;
    returns?: TransactionReturnSummary[];
    payment: {
        method: 'cash' | 'qris' | 'transfer';
        method_label: string;
        amount_paid: number;
        change_amount: number;
        reference_number: string | null;
    };
    details: ReceiptDetailItem[];
}

export interface SharedPageProps {
    auth: {
        user: AuthUser | null;
    };
    store: StoreInfo;
    badges?: {
        pending_cancellations: number;
    };
    flash: {
        success: string | null;
        error: string | null;
        receipt: ReceiptData | null;
    };
    [key: string]: unknown;
}

export interface Category {
    id: number;
    name: string;
    slug?: string;
    description?: string | null;
    products_count?: number;
}

export interface Product {
    id: number;
    category_id: number;
    category?: { id: number; name: string };
    name: string;
    sku: string;
    barcode: string | null;
    cost_price?: number;
    selling_price: number;
    stock: number;
    min_stock: number;
    unit: string;
    image_path?: string | null;
    image_url?: string | null;
    is_active: boolean;
}

export interface Paginated<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: Array<{
        url: string | null;
        label: string;
        active: boolean;
    }>;
}

declare global {
    function route(name: string, params?: Record<string, unknown> | number | string, absolute?: boolean): string;
}
