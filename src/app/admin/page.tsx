'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  LogOut,
  Settings,
  ExternalLink,
  Search,
  Edit3,
  ImageOff,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { Product, ProductCategory, StoreData, StoreSettings } from '@/types/product';
import {
  adminLogin,
  fetchStoreData,
  formatVND,
  getCachedStoreData,
  IS_GAS_CONFIGURED,
  saveCachedStoreData,
  saveProduct,
} from '@/lib/api';
import { createMockStoreData, DEFAULT_SETTINGS } from '@/lib/mockData';
import { AdminProductModal } from '@/components/AdminProductModal';
import { AdminSettingsModal } from '@/components/AdminSettingsModal';

const SESSION_TOKEN_KEY = 'bida_admin_token_v1';

export default function AdminPage() {
  const [token, setToken] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [store, setStore] = useState<StoreData>(() => createMockStoreData());
  const [activeTab, setActiveTab] = useState<ProductCategory>('co-bida');
  const [searchQuery, setSearchQuery] = useState('');
  const [syncing, setSyncing] = useState(false);

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const syncData = useCallback(
    async (showSpinner = true) => {
      if (showSpinner) setSyncing(true);
      try {
        const fresh = await fetchStoreData();
        setStore(fresh);
      } catch (err) {
        showToast('error', err instanceof Error ? err.message : 'Không thể đồng bộ');
      } finally {
        setSyncing(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    let active = true;
    const init = async () => {
      const saved = sessionStorage.getItem(SESSION_TOKEN_KEY);
      if (active && saved) setToken(saved);

      const cached = getCachedStoreData();
      if (active && cached && cached.products.length > 0) {
        setStore(cached);
      }
      await syncData(false);
    };
    void init();
    return () => {
      active = false;
    };
  }, [syncData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await adminLogin(password);
      sessionStorage.setItem(SESSION_TOKEN_KEY, res.token);
      setToken(res.token);
      setPassword('');
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Đăng nhập thất bại');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(SESSION_TOKEN_KEY);
    setToken(null);
  };

  const handleProductSaved = (updated: Product) => {
    setStore((prev) => {
      const next: StoreData = {
        ...prev,
        products: prev.products.map((p) => (p.id === updated.id ? updated : p)),
      };
      saveCachedStoreData(next);
      return next;
    });
  };

  const handleSettingsSaved = (nextSettings: StoreSettings) => {
    setStore((prev) => {
      const next: StoreData = { ...prev, settings: nextSettings };
      saveCachedStoreData(next);
      return next;
    });
  };

  const handleSeedDemo = async () => {
    if (!token || seeding) return;
    if (
      !window.confirm(
        'Nạp các sản phẩm mẫu (5 cơ + 4 phụ kiện) vào các ô đang trống?'
      )
    ) {
      return;
    }

    setSeeding(true);
    try {
      const demoSamples = createMockStoreData().products.filter(
        (p) => p.status !== 'empty' && p.name.trim()
      );
      const currentMap = new Map(store.products.map((p) => [p.id, p]));
      const toInsert = demoSamples.filter((sample) => {
        const existing = currentMap.get(sample.id);
        return !existing || existing.status === 'empty' || !existing.name.trim();
      });

      if (toInsert.length === 0) {
        showToast('error', 'Các ô mẫu (CO-01..CO-05, PK-01..PK-04) đều đã có dữ liệu.');
        return;
      }

      const updatedMap = new Map(currentMap);
      for (const sample of toInsert) {
        const updatedAt = await saveProduct(token, sample.id, sample);
        updatedMap.set(sample.id, { ...sample, updated_at: updatedAt });
      }

      const nextStore: StoreData = {
        ...store,
        products: Array.from(updatedMap.values()),
      };
      setStore(nextStore);
      saveCachedStoreData(nextStore);
      showToast('success', `Đã nạp ${toInsert.length} sản phẩm mẫu thành công!`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Nạp dữ liệu mẫu thất bại');
    } finally {
      setSeeding(false);
    }
  };

  const cueProducts = useMemo(
    () =>
      store.products
        .filter((p) => p.category === 'co-bida')
        .sort((a, b) => a.slot_number - b.slot_number),
    [store.products]
  );

  const accProducts = useMemo(
    () =>
      store.products
        .filter((p) => p.category === 'phu-kien')
        .sort((a, b) => a.slot_number - b.slot_number),
    [store.products]
  );

  const serviceProducts = useMemo(
    () =>
      store.products
        .filter((p) => p.category === 'dich-vu')
        .sort((a, b) => a.slot_number - b.slot_number),
    [store.products]
  );

  const cueCount = useMemo(
    () => cueProducts.filter((p) => p.status !== 'empty' && p.name.trim()).length,
    [cueProducts]
  );
  const accCount = useMemo(
    () => accProducts.filter((p) => p.status !== 'empty' && p.name.trim()).length,
    [accProducts]
  );
  const serviceCount = useMemo(
    () => serviceProducts.filter((p) => p.status !== 'empty' && p.name.trim()).length,
    [serviceProducts]
  );

  const visibleProducts = useMemo(() => {
    const list =
      activeTab === 'co-bida'
        ? cueProducts
        : activeTab === 'phu-kien'
        ? accProducts
        : serviceProducts;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (p) =>
        p.id.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q)
    );
  }, [activeTab, cueProducts, accProducts, serviceProducts, searchQuery]);

  // Login View
  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-4">
        <div className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-7 shadow-lg">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo-circle.jpg"
            alt="THE WALL CUE"
            className="mx-auto mb-4 h-16 w-16 rounded-full object-cover shadow-sm ring-2 ring-amber-400/60"
          />
          <h1 className="text-center text-xl font-extrabold text-[#0F172A]">
            Quản Trị Cửa Hàng
          </h1>
          <p className="mt-1 text-center text-xs text-slate-500">
            Nhập mật khẩu Admin để quản lý 80 ô sản phẩm
          </p>

          {!IS_GAS_CONFIGURED && (
            <div className="mt-4 rounded-xl bg-amber-50 p-3 text-center text-xs text-amber-800">
              Chế độ Demo: mật khẩu mặc định là{' '}
              <code className="font-mono font-bold">admin123</code>
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            <div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mật khẩu Admin..."
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-[#0D9488] focus:outline-none"
              />
            </div>

            {loginError && (
              <p className="text-xs font-medium text-red-600">{loginError}</p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0D9488] py-3 text-sm font-bold text-white transition hover:bg-teal-700 disabled:opacity-50"
            >
              {loggingIn && <Loader2 className="h-4 w-4 animate-spin" />}
              Đăng nhập
            </button>
          </form>

          <div className="mt-5 text-center">
            <Link
              href="/"
              className="text-xs font-semibold text-slate-500 hover:text-[#0D9488]"
            >
              ← Quay lại trang bán hàng
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Dashboard View
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed right-4 bottom-4 z-[70] flex items-center gap-2 rounded-2xl px-4 py-3 text-xs font-bold text-white shadow-xl ${
            toast.type === 'success' ? 'bg-emerald-600' : 'bg-red-600'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          {toast.message}
        </div>
      )}

      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo-circle.jpg"
              alt="THE WALL CUE"
              className="h-9 w-9 rounded-full object-cover shadow-xs ring-1 ring-amber-400/60"
            />
            <div>
              <h1 className="text-sm font-extrabold text-[#0F172A] sm:text-base">
                Quản Trị — {store.settings?.store_name || DEFAULT_SETTINGS.store_name}
              </h1>
              <div className="flex items-center gap-3 text-[11px] font-medium text-slate-500">
                <span>
                  Đã đăng <strong className="text-[#0D9488]">{cueCount}/50</strong> cơ
                </span>
                <span>•</span>
                <span>
                  Đã đăng <strong className="text-[#0D9488]">{accCount}/30</strong> phụ kiện
                </span>
                <span>•</span>
                <span>
                  Đã đăng <strong className="text-[#0D9488]">{serviceCount}/20</strong> dịch vụ
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSeedDemo}
              disabled={seeding}
              title="Chép 9 sản phẩm mẫu vào các ô đang trống"
              className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-semibold text-[#0D9488] hover:bg-teal-100 disabled:opacity-50"
            >
              {seeding ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              <span>{seeding ? 'Đang nạp...' : 'Nạp dữ liệu mẫu'}</span>
            </button>

            <button
              type="button"
              onClick={() => syncData(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-[#0D9488]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Đồng bộ</span>
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-[#0D9488]"
            >
              <Settings className="h-3.5 w-3.5" />
              <span>Cài đặt chung</span>
            </button>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Trang khách</span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Đăng xuất</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* Tabs & Search */}
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1 shadow-xs">
            <button
              type="button"
              onClick={() => setActiveTab('co-bida')}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                activeTab === 'co-bida'
                  ? 'bg-[#0D9488] text-white'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              Cơ Bida (50 ô)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('phu-kien')}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                activeTab === 'phu-kien'
                  ? 'bg-[#0D9488] text-white'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              Phụ Kiện (30 ô)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('dich-vu')}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                activeTab === 'dich-vu'
                  ? 'bg-[#0D9488] text-white'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              Dịch vụ &amp; Sửa chữa (20 ô)
            </button>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Lọc nhanh mã ô (CO-12) hoặc tên..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-9 text-xs focus:border-[#0D9488] focus:outline-none sm:text-sm"
            />
          </div>
        </div>

        {/* Admin Grid */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {visibleProducts.map((item) => {
            const isEmpty = item.status === 'empty' || !item.name.trim();
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setEditingProduct(item)}
                className={`group flex flex-col overflow-hidden rounded-2xl border text-left transition hover:-translate-y-0.5 hover:shadow-md ${
                  isEmpty
                    ? 'border-dashed border-slate-300 bg-white/70 hover:border-[#0D9488]'
                    : 'border-slate-200 bg-white hover:border-[#0D9488]'
                }`}
              >
                <div className="relative aspect-[4/3] w-full bg-slate-100">
                  {!isEmpty && item.images[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.images[0]}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-300">
                      <ImageOff className="h-6 w-6" />
                    </div>
                  )}

                  <span className="absolute top-2 left-2 rounded-md bg-[#0F172A] px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                    {item.id}
                  </span>

                  <span
                    className={`absolute top-2 right-2 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      isEmpty
                        ? 'bg-slate-200 text-slate-600'
                        : item.status === 'out_of_stock'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {isEmpty
                      ? 'Trống'
                      : item.status === 'out_of_stock'
                      ? 'Hết hàng'
                      : 'Đã có'}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-3">
                  <p className="line-clamp-2 text-xs font-bold text-[#0F172A]">
                    {isEmpty ? `Ô #${item.slot_number} — Bấm để thêm SP` : item.name}
                  </p>
                  <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2">
                    <span className="text-xs font-bold text-[#EA580C]">
                      {isEmpty ? '—' : formatVND(item.price)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0D9488]">
                      <Edit3 className="h-3 w-3" />
                      Sửa
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </main>

      <AdminProductModal
        product={editingProduct}
        token={token}
        onClose={() => setEditingProduct(null)}
        onSaved={handleProductSaved}
        onToast={showToast}
      />

      <AdminSettingsModal
        open={settingsOpen}
        settings={store.settings || DEFAULT_SETTINGS}
        token={token}
        onClose={() => setSettingsOpen(false)}
        onSaved={handleSettingsSaved}
        onToast={showToast}
      />
    </div>
  );
}
