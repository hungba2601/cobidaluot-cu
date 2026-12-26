import { Product, StoreData, StoreSettings } from '@/types/product';
import { createMockStoreData, DEFAULT_SETTINGS } from './mockData';

const CACHE_KEY = 'bida_store_cache_v1';
const DEMO_KEY = 'bida_demo_store_v1';

// Dán trực tiếp Web App URL từ Google Apps Script vào đây nếu không dùng biến môi trường Vercel:
const HARDCODED_GAS_URL = 'https://script.google.com/macros/s/AKfycbx9W8pId8zM5WGzRqyQ_drCmgs-31dG2yZVfpWv7kxgdxB4yE59uPb9jThK_BG4y7Hn/exec';

export const GAS_URL = (
  process.env.NEXT_PUBLIC_GAS_URL || HARDCODED_GAS_URL
).trim();
export const IS_GAS_CONFIGURED = GAS_URL.length > 0;

export function formatVND(amount: number): string {
  if (!amount || amount <= 0) return 'Liên hệ';
  return new Intl.NumberFormat('vi-VN').format(amount) + ' đ';
}

export function buildZaloLink(phone: string, product?: Product): string {
  const cleanPhone = (phone || '0901234567').replace(/\D/g, '');
  const base = `https://zalo.me/${cleanPhone}`;
  if (!product || !product.name) return base;
  const text = `Chào shop, mình quan tâm sản phẩm ${product.name} - Mã ${product.id}`;
  return `${base}?text=${encodeURIComponent(text)}`;
}

export function getCachedStoreData(): StoreData | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(IS_GAS_CONFIGURED ? CACHE_KEY : DEMO_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoreData;
  } catch {
    return null;
  }
}

export function saveCachedStoreData(data: StoreData): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(
      IS_GAS_CONFIGURED ? CACHE_KEY : DEMO_KEY,
      JSON.stringify(data)
    );
  } catch {
    // Ignore storage quota errors
  }
}

function getOrInitDemoData(): StoreData {
  const existing = getCachedStoreData();
  if (existing && Array.isArray(existing.products) && existing.products.length === 80) {
    return { ...existing, isDemo: true };
  }
  const fresh = createMockStoreData();
  saveCachedStoreData(fresh);
  return fresh;
}

export async function fetchStoreData(): Promise<StoreData> {
  if (!IS_GAS_CONFIGURED) {
    return getOrInitDemoData();
  }

  const res = await fetch(GAS_URL, {
    method: 'GET',
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error(`Lỗi kết nối máy chủ (${res.status})`);
  }

  const json = await res.json();
  if (!json.ok) {
    throw new Error(json.error || 'Không thể tải dữ liệu từ Google Sheets');
  }

  const data: StoreData = {
    products: json.products || [],
    settings: { ...DEFAULT_SETTINGS, ...(json.settings || {}) },
    fetched_at: json.fetched_at || new Date().toISOString(),
    isDemo: false,
  };

  saveCachedStoreData(data);
  return data;
}

async function postToGas(payload: Record<string, unknown>) {
  const res = await fetch(GAS_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error(`Lỗi kết nối GAS (${res.status})`);
  }
  const json = await res.json();
  if (!json.ok) {
    throw new Error(json.error || 'Thao tác thất bại');
  }
  return json;
}

export async function adminLogin(password: string): Promise<{ token: string }> {
  if (!IS_GAS_CONFIGURED) {
    if (password === 'admin123') {
      return { token: 'demo-session-token' };
    }
    throw new Error('Mật khẩu demo mặc định là: admin123');
  }
  const res = await postToGas({ action: 'login', password });
  return { token: res.token };
}

export async function uploadImage(
  token: string,
  base64Data: string,
  mimeType: string,
  fileName: string
): Promise<string> {
  if (!IS_GAS_CONFIGURED) {
    // Trong chế độ Demo, lưu trực tiếp data URI đã nén
    return base64Data;
  }
  const res = await postToGas({
    action: 'upload_image',
    token,
    base64Data,
    mimeType,
    fileName,
  });
  return res.url as string;
}

export async function saveProduct(
  token: string,
  id: string,
  product: Partial<Product>
): Promise<string> {
  if (!IS_GAS_CONFIGURED) {
    const store = getOrInitDemoData();
    const now = new Date().toISOString();
    store.products = store.products.map((item) =>
      item.id === id
        ? {
          ...item,
          name: product.name ?? item.name,
          price: Number(product.price ?? item.price) || 0,
          status: product.status ?? item.status,
          short_desc: product.short_desc ?? item.short_desc,
          description: product.description ?? item.description,
          images: product.images ?? item.images,
          video_url: product.video_url ?? item.video_url,
          updated_at: now,
        }
        : item
    );
    saveCachedStoreData(store);
    return now;
  }

  const res = await postToGas({
    action: 'update_product',
    token,
    id,
    product,
  });
  return res.updated_at as string;
}

export async function clearProduct(token: string, id: string): Promise<string> {
  if (!IS_GAS_CONFIGURED) {
    const store = getOrInitDemoData();
    const now = new Date().toISOString();
    store.products = store.products.map((item) =>
      item.id === id
        ? {
          ...item,
          name: '',
          price: 0,
          status: 'empty',
          short_desc: '',
          description: '',
          images: [],
          video_url: '',
          updated_at: now,
        }
        : item
    );
    saveCachedStoreData(store);
    return now;
  }

  const res = await postToGas({
    action: 'clear_product',
    token,
    id,
  });
  return res.updated_at as string;
}

export async function saveSettings(
  token: string,
  settings: StoreSettings
): Promise<void> {
  if (!IS_GAS_CONFIGURED) {
    const store = getOrInitDemoData();
    store.settings = settings;
    saveCachedStoreData(store);
    return;
  }

  await postToGas({
    action: 'update_settings',
    token,
    settings,
  });
}
