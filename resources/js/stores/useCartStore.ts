import { create } from 'zustand';
import { generateUuid } from '@/lib/utils';
import type { Product } from '@/types';

export interface CartItem {
    product_id: number;
    name: string;
    sku: string;
    unit: string;
    unit_price: number;
    stock: number;
    quantity: number;
    image_url?: string | null;
}

interface CartState {
    items: CartItem[];
    idempotencyKey: string;
    addItem: (product: Product) => { ok: boolean; message?: string };
    increment: (productId: number) => { ok: boolean; message?: string };
    decrement: (productId: number) => void;
    setQuantity: (productId: number, qty: number) => { ok: boolean; message?: string };
    removeItem: (productId: number) => void;
    clearCart: () => void;
    rotateIdempotencyKey: () => void;
}

export const useCartStore = create<CartState>((set, get) => ({
    items: [],
    idempotencyKey: generateUuid(),

    addItem: (product) => {
        if (!product.is_active) {
            return { ok: false, message: 'Produk sedang tidak aktif.' };
        }
        if (product.stock <= 0) {
            return { ok: false, message: `Stok "${product.name}" habis.` };
        }

        const existing = get().items.find((i) => i.product_id === product.id);
        if (existing) {
            if (existing.quantity >= product.stock) {
                return {
                    ok: false,
                    message: `Maksimal stok "${product.name}" adalah ${product.stock} ${product.unit}.`,
                };
            }
            set({
                items: get().items.map((i) =>
                    i.product_id === product.id
                        ? { ...i, quantity: i.quantity + 1, stock: product.stock }
                        : i
                ),
            });
            return { ok: true };
        }

        set({
            items: [
                ...get().items,
                {
                    product_id: product.id,
                    name: product.name,
                    sku: product.sku,
                    unit: product.unit,
                    unit_price: product.selling_price,
                    stock: product.stock,
                    quantity: 1,
                    image_url: product.image_url,
                },
            ],
        });
        return { ok: true };
    },

    increment: (productId) => {
        const item = get().items.find((i) => i.product_id === productId);
        if (!item) return { ok: false };
        if (item.quantity >= item.stock) {
            return {
                ok: false,
                message: `Stok "${item.name}" hanya tersedia ${item.stock} ${item.unit}.`,
            };
        }
        set({
            items: get().items.map((i) =>
                i.product_id === productId ? { ...i, quantity: i.quantity + 1 } : i
            ),
        });
        return { ok: true };
    },

    decrement: (productId) => {
        const item = get().items.find((i) => i.product_id === productId);
        if (!item) return;
        if (item.quantity <= 1) {
            set({ items: get().items.filter((i) => i.product_id !== productId) });
            return;
        }
        set({
            items: get().items.map((i) =>
                i.product_id === productId ? { ...i, quantity: i.quantity - 1 } : i
            ),
        });
    },

    setQuantity: (productId, qty) => {
        const item = get().items.find((i) => i.product_id === productId);
        if (!item) return { ok: false };
        if (qty <= 0) {
            set({ items: get().items.filter((i) => i.product_id !== productId) });
            return { ok: true };
        }
        if (qty > item.stock) {
            set({
                items: get().items.map((i) =>
                    i.product_id === productId ? { ...i, quantity: item.stock } : i
                ),
            });
            return {
                ok: false,
                message: `Stok "${item.name}" hanya tersedia ${item.stock} ${item.unit}.`,
            };
        }
        set({
            items: get().items.map((i) =>
                i.product_id === productId ? { ...i, quantity: qty } : i
            ),
        });
        return { ok: true };
    },

    removeItem: (productId) => {
        set({ items: get().items.filter((i) => i.product_id !== productId) });
    },

    clearCart: () => {
        set({ items: [], idempotencyKey: generateUuid() });
    },

    rotateIdempotencyKey: () => {
        set({ idempotencyKey: generateUuid() });
    },
}));
