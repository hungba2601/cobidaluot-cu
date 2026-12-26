'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Search,
  RefreshCw,
  Lock,
  MessageCircle,
  MapPin,
  EyeOff,
  Eye,
  Phone,
  ArrowUpDown,
} from 'lucide-react';
import { Product, ProductCategory, StoreData } from '@/types/product';
import {
  fetchStoreData,
  getCachedStoreData,
  IS_GAS_CONFIGURED,
} from '@/lib/api';
import { createMockStoreData, DEFAULT_SETTINGS } from '@/lib/mockData';
import { ProductCard } from './ProductCard';
import { ProductDetailModal } from './ProductDetailModal';
import { ZaloQrModal } from './ZaloQrModal';

export function StorefrontClient() {
  const [store, setStore] = useState<StoreData>(() => createMockStoreData());
  const [activeTab, setActiveTab] = useState<ProductCategory>('co-bida');
  const [searchQuery, setSearchQuery] = useState('');
  const [hideEmpty, setHideEmpty] = useState(false);
  const [sortBy, setSortBy] = useState<'default' | 'price_asc' | 'price_desc'>('default');
  const [syncing, setSyncing] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [zaloQrOpen, setZaloQrOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadData = async (showSpinner = true) => {
    if (showSpinner) setSyncing(true);
    setErrorMsg(null);
    try {
      const fresh = await fetchStoreData();
      setStore(fresh);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Lỗi đồng bộ dữ liệu');
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    let active = true;
    const init = async () => {
      const cached = getCachedStoreData();
      if (active && cached && cached.products.length > 0) {
        setStore(cached);
      }
      try {
        const fresh = await fetchStoreData();
        if (active) setStore(fresh);
      } catch (err) {
        if (active) {
          setErrorMsg(err instanceof Error ? err.message : 'Lỗi đồng bộ dữ liệu');
        }
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, []);

  const settings = store.settings || DEFAULT_SETTINGS;

  const cueProducts = useMemo(
    () =>
      store.products
        .filter((p) => p.category === 'co-bida')
        .sort((a, b) => a.slot_number - b.slot_number),
    [store.products]
  );

  const accessoryProducts = useMemo(
    () =>
      store.products
        .filter((p) => p.category === 'phu-kien')
        .sort((a, b) => a.slot_number - b.slot_number),
    [store.products]
  );

  const cueFilledCount = useMemo(
    () => cueProducts.filter((p) => p.status !== 'empty' && p.name.trim()).length,
    [cueProducts]
  );

  const accFilledCount = useMemo(
    () =>
      accessoryProducts.filter((p) => p.status !== 'empty' && p.name.trim()).length,
    [accessoryProducts]
  );

  const filteredProducts = useMemo(() => {
    const base = activeTab === 'co-bida' ? cueProducts : accessoryProducts;
    const q = searchQuery.trim().toLowerCase();

    const filtered = base.filter((item) => {
      const isEmpty = item.status === 'empty' || !item.name.trim();
      if (hideEmpty && isEmpty) return false;
      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.short_desc.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'default') return filtered;

    return [...filtered].sort((a, b) => {
      const aEmpty = a.status === 'empty' || !a.name.trim();
      const bEmpty = b.status === 'empty' || !b.name.trim();
      if (aEmpty !== bEmpty) return aEmpty ? 1 : -1;
      if (aEmpty && bEmpty) return a.slot_number - b.slot_number;

      const aPrice = a.price > 0 ? a.price : Number.MAX_SAFE_INTEGER;
      const bPrice = b.price > 0 ? b.price : Number.MAX_SAFE_INTEGER;

      if (sortBy === 'price_asc') {
        return aPrice - bPrice || a.slot_number - b.slot_number;
      }
      // price_desc: priced items descending, "Liên hệ" (price <= 0) at end of populated items
      const aDesc = a.price > 0 ? a.price : -1;
      const bDesc = b.price > 0 ? b.price : -1;
      return bDesc - aDesc || a.slot_number - b.slot_number;
    });
  }, [activeTab, cueProducts, accessoryProducts, searchQuery, hideEmpty, sortBy]);

  return (
    <div className="flex min-h-screen flex-col bg-[#EBEEF3] text-[#0F172A]">
      {/* Top Red Scrolling Marquee */}
      <div className="w-full overflow-hidden border-b border-red-100 bg-red-50 py-2">
        <div className="animate-marquee-rtl text-xs font-bold text-red-600 sm:text-sm">
          <span className="inline-flex items-center gap-1.5">
            <span>🎱 {settings.store_name} — Cơ Bida &amp; Phụ Kiện Chính Hãng</span>
          </span>
          {settings.address && (
            <span className="ml-8 inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              Địa chỉ: {settings.address}
            </span>
          )}
          <span className="ml-8 inline-flex items-center gap-1.5">
            <Phone className="h-3.5 w-3.5 shrink-0" />
            Hotline / Zalo: {settings.zalo_phone}
          </span>
        </div>
      </div>

      {/* Demo Notice Banner */}
      {!IS_GAS_CONFIGURED && (
        <div className="bg-amber-50 px-4 py-1.5 text-center text-xs font-medium text-amber-800 border-b border-amber-200">
          Chế độ Demo (chưa gắn <code className="font-mono font-bold">NEXT_PUBLIC_GAS_URL</code>) —
          Mọi thay đổi ở Admin vẫn được lưu tạm trên trình duyệt của bạn.
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1640px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          {/* Logo & Brand */}
          <div className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo-circle.jpg"
              alt={settings.store_name}
              className="h-10 w-10 rounded-full object-cover shadow-xs ring-1 ring-amber-400/60"
            />
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-[#0F172A] sm:text-lg">
                {settings.store_name}
              </h1>
              <p className="hidden text-[11px] font-medium text-slate-500 sm:block">
                Cơ Bida & Phụ Kiện Chính Hãng
              </p>
            </div>
          </div>

          {/* Search Bar */}
          <div className="order-3 w-full sm:order-2 sm:w-auto sm:min-w-[280px] md:min-w-[340px]">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm tên sản phẩm hoặc mã ô (VD: CO-01)..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0D9488] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="order-2 flex items-center gap-2 sm:order-3">
            <button
              type="button"
              onClick={() => loadData(true)}
              title="Đồng bộ dữ liệu mới nhất"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#0D9488] hover:text-[#0D9488]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
              <span className="hidden md:inline">Làm mới</span>
            </button>

            <button
              type="button"
              onClick={() => setZaloQrOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-blue-700"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>Zalo Tư Vấn</span>
            </button>

            <Link
              href="/admin"
              title="Trang quản trị Admin"
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-500 transition hover:border-slate-300 hover:bg-slate-100 hover:text-[#0F172A]"
            >
              <Lock className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Banner Full-Width */}
      <section className="relative w-full overflow-hidden border-b border-slate-300/70 bg-[#DFE4EA]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hinh1-clean.png"
          alt={`${settings.store_name} — Cơ Bida & Phụ Kiện Chuyên Nghiệp`}
          className="block h-auto w-full object-cover"
        />
        <button
          type="button"
          onClick={() => setZaloQrOpen(true)}
          className="absolute bottom-[5%] left-[9.2%] inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#1E293B] to-[#334155] px-2.5 py-1 text-[10px] font-bold text-white shadow-md transition hover:from-[#0F172A] hover:to-[#1E293B] sm:gap-2 sm:px-4 sm:py-1.5 sm:text-xs md:px-5 md:py-2 md:text-sm"
        >
          <Phone className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4" />
          <span>Hotline / Zalo: {settings.zalo_phone}</span>
        </button>
      </section>

      {/* Main Content */}
      <main id="san-pham" className="mx-auto w-full max-w-[1640px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {errorMsg && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMsg}
          </div>
        )}

        {/* Tabs & Filter Toolbar */}
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1 shadow-xs">
            <button
              type="button"
              onClick={() => setActiveTab('co-bida')}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
                activeTab === 'co-bida'
                  ? 'bg-[#0D9488] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              <span>Cơ Bida (50 ô)</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] ${
                  activeTab === 'co-bida'
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {cueFilledCount}/50
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('phu-kien')}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
                activeTab === 'phu-kien'
                  ? 'bg-[#0D9488] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              <span>Phụ Kiện (30 ô)</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] ${
                  activeTab === 'phu-kien'
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {accFilledCount}/30
              </span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex items-center">
              <ArrowUpDown className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as 'default' | 'price_asc' | 'price_desc')
                }
                aria-label="Sắp xếp sản phẩm"
                className="rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-8 text-xs font-semibold text-slate-700 transition hover:border-slate-300 focus:border-[#0D9488] focus:outline-none"
              >
                <option value="default">Mặc định (theo ô)</option>
                <option value="price_asc">Giá: Tăng dần</option>
                <option value="price_desc">Giá: Giảm dần</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setHideEmpty((v) => !v)}
              className={`inline-flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                hideEmpty
                  ? 'border-[#0D9488] bg-teal-50 text-[#0D9488]'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
              }`}
            >
              {hideEmpty ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              {hideEmpty ? 'Đang ẩn ô trống' : 'Ẩn ô trống'}
            </button>
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <p className="text-sm font-medium text-slate-500">
              Không tìm thấy sản phẩm phù hợp.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3.5 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={setSelectedProduct}
              />
            ))}
          </div>
        )}
      </main>

      {/* SEO Intro Section */}
      <section className="mx-auto mt-10 w-full max-w-[1640px] px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-5 text-xs leading-relaxed text-slate-600 sm:p-6">
          <h2 className="text-sm font-bold text-[#0F172A]">
            {settings.store_name} — Chuyên Cơ Bida Cũ, Cơ Bi Da Cũ &amp; Phụ Kiện Chính Hãng
          </h2>
          <p className="mt-1.5">
            Cửa hàng chuyên mua bán, trao đổi <strong>cơ bida cũ</strong>,{' '}
            <strong>cơ bi da cũ</strong>, cơ bida lướt tuyển chọn (Predator, Mezz,
            Longoni, Fury, Cuetec...) và phụ kiện bida (bao tay, lơ, đầu cơ, hộp cơ).
            Tất cả sản phẩm đều được kiểm tra thẳng ngọn kỹ lưỡng, bảo hành uy tín
            {settings.address ? ` tại ${settings.address}` : ''} và giao hàng toàn quốc.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-6 border-t border-slate-200 bg-white py-5">
        <div className="mx-auto flex max-w-[1640px] flex-col items-center justify-between gap-3 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo-circle.jpg"
              alt={settings.store_name}
              className="h-6 w-6 rounded-full object-cover ring-1 ring-amber-400/50"
            />
            <span>
              <span className="font-bold text-[#0F172A]">{settings.store_name}</span>
              {settings.address ? ` • ${settings.address}` : ''}
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            {settings.zalo_phone && (
              <>
                <a
                  href={`tel:${settings.zalo_phone.replace(/\D/g, '')}`}
                  className="inline-flex items-center gap-1 font-semibold text-[#0F172A] hover:text-[#0D9488]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#0D9488]" />
                  SĐT: {settings.zalo_phone}
                </a>
                <button
                  type="button"
                  onClick={() => setZaloQrOpen(true)}
                  className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Zalo: {settings.zalo_phone}
                </button>
              </>
            )}
            {settings.social_links?.facebook && (
              <a
                href={settings.social_links.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium hover:text-[#0D9488]"
              >
                Facebook
              </a>
            )}
            {settings.social_links?.tiktok && (
              <a
                href={settings.social_links.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium hover:text-[#0D9488]"
              >
                TikTok
              </a>
            )}
            <Link href="/admin" className="font-medium hover:text-[#0D9488]">
              Quản trị
            </Link>
          </div>
        </div>
      </footer>

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        settings={settings}
        onClose={() => setSelectedProduct(null)}
      />

      <ZaloQrModal
        open={zaloQrOpen}
        settings={settings}
        onClose={() => setZaloQrOpen(false)}
      />
    </div>
  );
}
