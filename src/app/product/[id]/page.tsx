'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  MessageCircle,
  Phone,
  ImageOff,
  Video,
  Copy,
  Check,
  ZoomIn,
} from 'lucide-react';
import { Product, StoreSettings } from '@/types/product';
import {
  fetchStoreData,
  formatVND,
  getCachedStoreData,
} from '@/lib/api';
import { createMockStoreData, DEFAULT_SETTINGS } from '@/lib/mockData';
import { VideoEmbed } from '@/components/VideoEmbed';
import { ZaloQrModal } from '@/components/ZaloQrModal';
import { ImageLightbox } from '@/components/ImageLightbox';

export default function ProductDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-sm text-slate-500">
          Đang tải thông tin sản phẩm...
        </div>
      }
    >
      <ProductDetailContent />
    </Suspense>
  );
}

function ProductDetailContent() {
  const params = useParams<{ id: string }>();
  const productId = String(params?.id || '').toUpperCase();

  const [product, setProduct] = useState<Product | null>(null);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [activeImage, setActiveImage] = useState(0);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [zaloQrOpen, setZaloQrOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const cached = getCachedStoreData() || createMockStoreData();
      const foundCached = cached.products.find((p) => p.id === productId) || null;
      if (active) {
        setProduct(foundCached);
        setSettings(cached.settings || DEFAULT_SETTINGS);
      }
      try {
        const fresh = await fetchStoreData();
        if (!active) return;
        const found = fresh.products.find((p) => p.id === productId) || null;
        setProduct(found);
        setSettings(fresh.settings || DEFAULT_SETTINGS);
      } catch {
        // Keep cached/mock data
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [productId]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-[#0D9488]"
          >
            <ArrowLeft className="h-4 w-4" />
            Quay lại {settings.store_name}
          </Link>
          <span className="rounded-lg bg-[#0F172A] px-2.5 py-1 font-mono text-xs font-bold text-white">
            {productId}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        {loading && !product ? (
          <div className="rounded-2xl bg-white p-12 text-center text-sm text-slate-500">
            Đang tải thông tin sản phẩm...
          </div>
        ) : !product || product.status === 'empty' || !product.name ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-base font-semibold text-slate-700">
              Ô {productId} hiện chưa có sản phẩm hoặc đang được cập nhật.
            </p>
            <Link
              href="/"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-4 py-2 text-sm font-bold text-white"
            >
              Xem danh sách sản phẩm
            </Link>
          </div>
        ) : (
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              <div className="space-y-3">
                <div className="group relative aspect-[3/4] max-h-[480px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                  {product.images[activeImage] ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={product.images[activeImage]}
                        alt={product.name}
                        onClick={() => setZoomed(true)}
                        className="h-full w-full cursor-zoom-in object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setZoomed(true)}
                        className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white opacity-90 backdrop-blur-xs transition hover:bg-black/80"
                      >
                        <ZoomIn className="h-3.5 w-3.5" />
                        Phóng to
                      </button>
                    </>
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-300">
                      <ImageOff className="h-10 w-10" />
                    </div>
                  )}
                </div>
                {product.images.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto">
                    {product.images.map((img, i) => (
                      <button
                        key={`${img}-${i}`}
                        type="button"
                        onClick={() => setActiveImage(i)}
                        className={`h-16 w-20 shrink-0 overflow-hidden rounded-xl border-2 ${
                          i === activeImage ? 'border-[#0D9488]' : 'border-slate-200'
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={img} alt="" className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col justify-between space-y-5">
                <div>
                  <span
                    className={`inline-block rounded-full px-3 py-0.5 text-xs font-semibold ${
                      product.status === 'out_of_stock'
                        ? 'bg-slate-100 text-slate-600'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {product.status === 'out_of_stock' ? 'Hết hàng' : 'Còn hàng'}
                  </span>
                  <h1 className="mt-2 text-2xl font-extrabold text-[#0F172A]">
                    {product.name}
                  </h1>
                  <div className="mt-2 text-2xl font-extrabold text-[#EA580C]">
                    {formatVND(product.price)}
                  </div>
                  {product.short_desc && (
                    <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm font-medium text-slate-700">
                      {product.short_desc}
                    </p>
                  )}
                  {product.description && (
                    <div className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                      {product.description}
                    </div>
                  )}
                </div>

                <div className="space-y-2.5 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => setZaloQrOpen(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-3 text-sm font-bold text-white hover:bg-blue-700"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Đặt mua / Tư vấn qua Zalo
                  </button>
                  <div className="grid grid-cols-2 gap-2.5">
                    <a
                      href={`tel:${(settings.zalo_phone || '').replace(/\D/g, '')}`}
                      className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold hover:border-[#0D9488]"
                    >
                      <Phone className="h-4 w-4" />
                      Gọi {settings.zalo_phone}
                    </a>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold hover:border-[#0D9488]"
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4 text-emerald-600" />
                          Đã copy
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          Copy link SP
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {product.video_url && (
              <div className="mt-8 border-t border-slate-100 pt-6">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold">
                  <Video className="h-4 w-4 text-[#0D9488]" />
                  Video thực tế
                </h3>
                <VideoEmbed url={product.video_url} title={product.name} />
              </div>
            )}
          </div>
        )}
      </main>

      <ZaloQrModal
        open={zaloQrOpen}
        settings={settings}
        product={product}
        onClose={() => setZaloQrOpen(false)}
      />

      <ImageLightbox
        open={zoomed}
        images={product?.images || []}
        initialIndex={activeImage}
        alt={product?.name || productId}
        onClose={() => setZoomed(false)}
      />
    </div>
  );
}
