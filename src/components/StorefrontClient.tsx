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
  ShieldCheck,
  Award,
  Truck,
  SlidersHorizontal,
  RotateCcw,
} from 'lucide-react';
import { Product, ProductCategory, StoreData } from '@/types/product';
import {
  fetchStoreData,
  formatVND,
  getCachedStoreData,
  IS_GAS_CONFIGURED,
} from '@/lib/api';
import { createMockStoreData, DEFAULT_SETTINGS } from '@/lib/mockData';
import { ProductCard } from './ProductCard';
import { ProductDetailModal } from './ProductDetailModal';
import { ZaloQrModal } from './ZaloQrModal';
import { BrandLogos } from './BrandLogos';

const MIN_PRICE = 100000;
const MAX_PRICE = 20000000;
const PRICE_STEP = 100000;

const CUE_TYPE_OPTIONS: { label: string; patterns: string[] }[] = [
  { label: 'Gậy Mộc', patterns: ['gậy mộc', 'mộc', 'maple', 'gỗ'] },
  { label: 'Carbon', patterns: ['carbon'] },
  { label: 'Phá nhảy', patterns: ['phá nhảy', 'phá', 'nhảy', 'break', 'jump', 'rush'] },
  {
    label: 'Lẻ ngọn hoặc chuôi',
    patterns: ['lẻ ngọn hoặc chuôi', 'ngọn lẻ', 'chuôi lẻ', 'lẻ ngọn', 'lẻ chuôi', 'ngọn', 'chuôi'],
  },
];

export function StorefrontClient() {
  const [store, setStore] = useState<StoreData>(() => createMockStoreData());
  const [activeTab, setActiveTab] = useState<ProductCategory>('co-bida');
  const [searchQuery, setSearchQuery] = useState('');
  const [hideEmpty, setHideEmpty] = useState(false);
  const [sortBy, setSortBy] = useState<'default' | 'price_asc' | 'price_desc'>('default');
  const [minPrice, setMinPrice] = useState(MIN_PRICE);
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE);
  const [selectedCueTypes, setSelectedCueTypes] = useState<string[]>([]);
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

  const serviceProducts = useMemo(
    () =>
      store.products
        .filter((p) => p.category === 'dich-vu')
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

  const serviceFilledCount = useMemo(
    () =>
      serviceProducts.filter((p) => p.status !== 'empty' && p.name.trim()).length,
    [serviceProducts]
  );

  const hasPriceFilter = minPrice > MIN_PRICE || maxPrice < MAX_PRICE;
  const hasTypeFilter = selectedCueTypes.length > 0;

  const filteredProducts = useMemo(() => {
    const base =
      activeTab === 'co-bida'
        ? cueProducts
        : activeTab === 'phu-kien'
        ? accessoryProducts
        : serviceProducts;
    const q = searchQuery.trim().toLowerCase();

    const filtered = base.filter((item) => {
      const isEmpty = item.status === 'empty' || !item.name.trim();
      if ((hideEmpty || hasPriceFilter || hasTypeFilter) && isEmpty) return false;

      if (hasPriceFilter) {
        if (!item.price || item.price < minPrice || item.price > maxPrice) {
          return false;
        }
      }

      if (hasTypeFilter) {
        const haystack =
          `${item.name} ${item.short_desc} ${item.description}`.toLowerCase();
        const matchesAny = selectedCueTypes.some((typeLabel) => {
          const opt = CUE_TYPE_OPTIONS.find((o) => o.label === typeLabel);
          if (!opt) return false;
          return opt.patterns.some((kw) => haystack.includes(kw));
        });
        if (!matchesAny) return false;
      }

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
  }, [
    activeTab,
    cueProducts,
    accessoryProducts,
    serviceProducts,
    searchQuery,
    hideEmpty,
    sortBy,
    hasPriceFilter,
    hasTypeFilter,
    minPrice,
    maxPrice,
    selectedCueTypes,
  ]);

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
          </div>
        </div>
      </header>

      {/* Hero Banner Full-Width with 14 Brand Logos */}
      <section className="relative w-full overflow-hidden border-b border-slate-300/70 bg-[#DFE4EA]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero-banner.jpg"
          alt={`${settings.store_name} — Cơ Bida Lướt & Phụ Kiện Chính Hãng`}
          className="absolute inset-0 h-full w-full object-cover object-[90%_22%]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#E5E9EF] via-[#E5E9EF]/85 to-slate-900/20" />

        <div className="relative z-10 mx-auto grid max-w-[1640px] grid-cols-1 items-center gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:grid-cols-12 lg:px-8">
          {/* Left: Store Info */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-slate-700">
                {settings.store_name}®
              </span>
              <span className="h-[1.5px] w-14 bg-slate-500/70" />
            </div>

            <h2 className="mt-2 text-2xl font-black leading-tight tracking-tight text-[#0F172A] sm:text-3xl xl:text-4xl">
              Cơ Bida Lướt &amp; Phụ Kiện
              <span className="block font-serif italic font-bold text-slate-700">
                Chính Hãng
              </span>
            </h2>

            <p className="mt-2.5 max-w-lg text-xs font-semibold leading-relaxed text-black sm:text-sm">
              Tuyển chọn các thương hiệu hàng đầu và chính hãng + Phụ Kiện
            </p>

            <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-semibold text-slate-800 sm:text-xs">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#0D9488]" />
                Hàng chính hãng
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Award className="h-4 w-4 text-[#0D9488]" />
                Bảo hành chuẩn xác
              </span>
              <span className="inline-flex items-center gap-1.5 font-bold text-blue-600">
                <Truck className="h-4 w-4 text-blue-600" />
                Giao hàng toàn quốc và nước ngoài
              </span>
            </div>

            <div className="mt-4">
              <button
                type="button"
                onClick={() => setZaloQrOpen(true)}
                className="inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-red-700 sm:text-sm"
              >
                <Phone className="h-4 w-4" />
                <span>Hotline / Zalo: {settings.zalo_phone}</span>
              </button>
            </div>
          </div>

          {/* Right: 14 Brand Logos + 2 Billiard Balls below */}
          <div className="relative lg:col-span-7 lg:pb-6">
            <BrandLogos />

            {/* 2 Glossy Billiard Balls */}
            <div
              aria-hidden="true"
              className="pointer-events-none mt-3 hidden items-end justify-end gap-2 pr-2 sm:flex lg:mt-2"
            >
              <svg viewBox="0 0 120 64" className="h-14 w-28 drop-shadow-md">
                <defs>
                  <radialGradient id="ball9" cx="35%" cy="30%" r="70%">
                    <stop offset="0%" stopColor="#FEF9C3" />
                    <stop offset="45%" stopColor="#FACC15" />
                    <stop offset="100%" stopColor="#CA8A04" />
                  </radialGradient>
                  <radialGradient id="ball2" cx="35%" cy="30%" r="70%">
                    <stop offset="0%" stopColor="#93C5FD" />
                    <stop offset="45%" stopColor="#2563EB" />
                    <stop offset="100%" stopColor="#1E3A8A" />
                  </radialGradient>
                </defs>
                {/* Shadow */}
                <ellipse cx="36" cy="57" rx="22" ry="4" fill="rgba(15,23,42,0.28)" />
                <ellipse cx="86" cy="57" rx="22" ry="4" fill="rgba(15,23,42,0.28)" />
                {/* 9-Ball */}
                <circle cx="36" cy="31" r="24" fill="#F8FAFC" />
                <path d="M13 24 Q36 16 59 24 L59 38 Q36 46 13 38 Z" fill="url(#ball9)" />
                <circle cx="36" cy="31" r="10" fill="#FFFFFF" />
                <text
                  x="36"
                  y="35"
                  textAnchor="middle"
                  fontFamily="system-ui, sans-serif"
                  fontSize="12"
                  fontWeight="900"
                  fill="#0F172A"
                >
                  9
                </text>
                <ellipse cx="27" cy="19" rx="6" ry="3.5" transform="rotate(-25 27 19)" fill="rgba(255,255,255,0.65)" />
                {/* 2-Ball */}
                <circle cx="86" cy="31" r="24" fill="url(#ball2)" />
                <circle cx="86" cy="31" r="10" fill="#FFFFFF" />
                <text
                  x="86"
                  y="35"
                  textAnchor="middle"
                  fontFamily="system-ui, sans-serif"
                  fontSize="12"
                  fontWeight="900"
                  fill="#0F172A"
                >
                  2
                </text>
                <ellipse cx="77" cy="19" rx="6" ry="3.5" transform="rotate(-25 77 19)" fill="rgba(255,255,255,0.55)" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main id="san-pham" className="mx-auto w-full max-w-[1640px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {errorMsg && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMsg}
          </div>
        )}

        {/* Tabs & Filter Toolbar */}
        <div className="mb-4 flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div className="flex flex-wrap gap-1 rounded-2xl border border-slate-200 bg-white p-1 shadow-xs">
            <button
              type="button"
              onClick={() => setActiveTab('co-bida')}
              className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition sm:px-4 sm:text-sm ${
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
              className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition sm:px-4 sm:text-sm ${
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

            <button
              type="button"
              onClick={() => setActiveTab('dich-vu')}
              className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition sm:px-4 sm:text-sm ${
                activeTab === 'dich-vu'
                  ? 'bg-[#0D9488] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              <span>Dịch vụ &amp; Sửa chữa (20 ô)</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] ${
                  activeTab === 'dich-vu'
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {serviceFilledCount}/20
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

        {/* Price Range & Cue Type Filter Bar */}
        <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
          {/* Price Slider */}
          <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F172A] shrink-0">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#0D9488]" />
              <span>Khoảng giá:</span>
            </div>

            <div className="flex flex-1 flex-col gap-1.5 sm:max-w-md">
              <div className="flex items-center justify-between text-[11px] font-bold text-[#EA580C]">
                <span>Từ: {formatVND(minPrice)}</span>
                <span>Đến: {formatVND(maxPrice)}</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="range"
                  min={MIN_PRICE}
                  max={MAX_PRICE}
                  step={PRICE_STEP}
                  value={minPrice}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setMinPrice(Math.min(val, maxPrice));
                  }}
                  aria-label="Giá tối thiểu"
                  className="h-1.5 w-full cursor-pointer accent-[#0D9488]"
                />
                <input
                  type="range"
                  min={MIN_PRICE}
                  max={MAX_PRICE}
                  step={PRICE_STEP}
                  value={maxPrice}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setMaxPrice(Math.max(val, minPrice));
                  }}
                  aria-label="Giá tối đa"
                  className="h-1.5 w-full cursor-pointer accent-[#0D9488]"
                />
              </div>
            </div>
          </div>

          {/* 4 Cue Type Checkboxes */}
          <div className="flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-3 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-4">
            <span className="text-xs font-bold text-[#0F172A]">Loại cơ:</span>
            {CUE_TYPE_OPTIONS.map((opt) => {
              const checked = selectedCueTypes.includes(opt.label);
              return (
                <label
                  key={opt.label}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition select-none ${
                    checked
                      ? 'border-[#0D9488] bg-teal-50 text-[#0D9488]'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => {
                      setSelectedCueTypes((prev) =>
                        checked
                          ? prev.filter((item) => item !== opt.label)
                          : [...prev, opt.label]
                      );
                    }}
                    className="h-3.5 w-3.5 rounded accent-[#0D9488]"
                  />
                  <span>{opt.label}</span>
                </label>
              );
            })}

            {(hasPriceFilter || hasTypeFilter) && (
              <button
                type="button"
                onClick={() => {
                  setMinPrice(MIN_PRICE);
                  setMaxPrice(MAX_PRICE);
                  setSelectedCueTypes([]);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100"
              >
                <RotateCcw className="h-3 w-3" />
                Xóa lọc
              </button>
            )}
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
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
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
            JFlowers, Fury, Cuetec...) và phụ kiện bida (bao tay, lơ, đầu cơ, hộp cơ).
            Tất cả sản phẩm đều được kiểm tra thẳng ngọn kỹ lưỡng, bảo hành uy tín
            {settings.address ? ` tại ${settings.address}` : ''} và giao hàng toàn quốc.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-6 border-t border-slate-200 bg-white py-5">
        <div className="mx-auto flex max-w-[1640px] flex-col items-center justify-between gap-3 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <Link
              href="/admin"
              title="Quản trị"
              aria-label="Quản trị"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded border border-slate-200/80 bg-slate-50 text-slate-300 transition hover:border-slate-400 hover:text-slate-600"
            >
              <Lock className="h-3 w-3" />
            </Link>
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
