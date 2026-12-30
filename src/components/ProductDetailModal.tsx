'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Phone,
  MessageCircle,
  Copy,
  Check,
  ZoomIn,
  ImageOff,
  ChevronLeft,
  ChevronRight,
  Video,
} from 'lucide-react';
import { Product, StoreSettings } from '@/types/product';
import { formatVND } from '@/lib/api';
import { VideoEmbed } from './VideoEmbed';
import { ZaloQrModal } from './ZaloQrModal';
import { ImageLightbox } from './ImageLightbox';

interface ProductDetailModalProps {
  product: Product | null;
  settings: StoreSettings;
  onClose: () => void;
}

export function ProductDetailModal({
  product,
  settings,
  onClose,
}: ProductDetailModalProps) {
  if (!product) return null;

  return (
    <ProductDetailModalContent
      key={product.id}
      product={product}
      settings={settings}
      onClose={onClose}
    />
  );
}

function ProductDetailModalContent({
  product,
  settings,
  onClose,
}: {
  product: Product;
  settings: StoreSettings;
  onClose: () => void;
}) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [zaloQrOpen, setZaloQrOpen] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (zoomed) setZoomed(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [zoomed, onClose]);

  const images = product.images.length > 0 ? product.images : [];
  const currentImage = images[activeImageIndex] || '';
  const isOutOfStock = product.status === 'out_of_stock';

  const handleCopyLink = async () => {
    try {
      const shareUrl = `${window.location.origin}/product/${product.id}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-xs sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="rounded-lg bg-[#0F172A] px-2.5 py-1 font-mono text-xs font-bold text-white">
              {product.id}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                isOutOfStock
                  ? 'bg-slate-100 text-slate-600'
                  : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              {isOutOfStock ? 'Hết hàng' : 'Còn hàng'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto p-5 sm:p-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Left: Gallery */}
            <div className="space-y-3">
              <div className="group relative aspect-[3/4] max-h-[460px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                {currentImage ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={currentImage}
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
                  <div className="flex h-full w-full flex-col items-center justify-center text-slate-300">
                    <ImageOff className="h-10 w-10" />
                    <span className="mt-2 text-xs">Chưa có hình ảnh</span>
                  </div>
                )}

                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveImageIndex((i) => (i - 1 + images.length) % images.length)
                      }
                      className="absolute top-1/2 left-2 -translate-y-1/2 rounded-full bg-white/90 p-1.5 text-slate-700 shadow-sm hover:bg-white"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveImageIndex((i) => (i + 1) % images.length)
                      }
                      className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full bg-white/90 p-1.5 text-slate-700 shadow-sm hover:bg-white"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </>
                )}
              </div>

              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {images.map((img, idx) => (
                    <button
                      key={`${img}-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      className={`h-16 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                        idx === activeImageIndex
                          ? 'border-[#0D9488]'
                          : 'border-slate-200 opacity-70 hover:opacity-100'
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img}
                        alt={`${product.name} ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Info & CTAs */}
            <div className="flex flex-col justify-between space-y-5">
              <div>
                <h2 className="text-xl font-bold leading-snug text-[#0F172A] sm:text-2xl">
                  {product.name}
                </h2>
                <div className="mt-2.5 text-2xl font-extrabold text-[#EA580C]">
                  {formatVND(product.price)}
                </div>

                {product.short_desc && (
                  <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm font-medium text-slate-700">
                    {product.short_desc}
                  </p>
                )}

                {product.description && (
                  <div className="mt-4">
                    <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                      Thông số & Mô tả chi tiết
                    </h4>
                    <div className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
                      {product.description}
                    </div>
                  </div>
                )}
              </div>

              {/* Action CTAs */}
              <div className="space-y-2.5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setZaloQrOpen(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700"
                >
                  <MessageCircle className="h-4 w-4" />
                  Đặt mua / Tư vấn qua Zalo
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={`tel:${(settings.zalo_phone || '').replace(/\D/g, '')}`}
                    className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-[#0F172A] transition hover:border-[#0D9488] hover:text-[#0D9488]"
                  >
                    <Phone className="h-4 w-4" />
                    Gọi {settings.zalo_phone}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-[#0F172A] transition hover:border-[#0D9488] hover:text-[#0D9488]"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-600" />
                        Đã copy link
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

          {/* Video Section */}
          {product.video_url && (
            <div className="mt-6 border-t border-slate-100 pt-5">
              <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <Video className="h-4 w-4 text-[#0D9488]" />
                Video thực tế sản phẩm
              </h4>
              <VideoEmbed url={product.video_url} title={product.name} />
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Zoom */}
      <ImageLightbox
        open={zoomed}
        images={images}
        initialIndex={activeImageIndex}
        alt={product.name}
        onClose={() => setZoomed(false)}
      />

      <ZaloQrModal
        open={zaloQrOpen}
        settings={settings}
        product={product}
        onClose={() => setZaloQrOpen(false)}
      />
    </div>
  );
}
