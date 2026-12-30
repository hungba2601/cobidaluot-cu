'use client';

import React from 'react';
import { ImageOff, PlayCircle, PackagePlus } from 'lucide-react';
import { Product } from '@/types/product';
import { formatVND } from '@/lib/api';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
}

export function ProductCard({ product, onSelect }: ProductCardProps) {
  const isEmpty = product.status === 'empty' || !product.name.trim();

  if (isEmpty) {
    return (
      <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300/80 bg-white/60 p-4 text-center transition hover:border-slate-400">
        <span className="mb-2 inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-500">
          {product.id}
        </span>
        <PackagePlus className="mb-2 h-7 w-7 text-slate-300" />
        <p className="text-xs font-medium text-slate-400">
          Ô #{product.slot_number} — Đang cập nhật sản phẩm
        </p>
      </div>
    );
  }

  const coverImage = product.images[0] || '';
  const isOutOfStock = product.status === 'out_of_stock';

  return (
    <button
      type="button"
      onClick={() => onSelect(product)}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D9488]/50 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
    >
      {/* Thumbnail (Vertical 3:4 for phone story/Zalo/TikTok photos) */}
      <div className="p-2.5 pb-0">
        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-slate-100">
          {coverImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverImage}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-300">
              <ImageOff className="h-8 w-8" />
            </div>
          )}

          {/* Status Badge */}
          <span
            className={`absolute top-2 right-2 rounded-full px-2.5 py-0.5 text-[11px] font-semibold shadow-xs ${
              isOutOfStock
                ? 'bg-slate-800/85 text-slate-100'
                : 'bg-emerald-600 text-white'
            }`}
          >
            {isOutOfStock ? 'Hết hàng' : 'Còn hàng'}
          </span>

          {/* Video Indicator */}
          {product.video_url && (
            <span
              title="Có video thực tế"
              className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full bg-black/65 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs"
            >
              <PlayCircle className="h-3.5 w-3.5" />
              Video
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between p-3.5 pt-3">
        <div>
          <h3 className="line-clamp-2 text-sm font-bold leading-snug text-[#0F172A] group-hover:text-[#0D9488] sm:text-[15px]">
            {product.name}
          </h3>
          {product.short_desc && (
            <p className="mt-1 line-clamp-2 text-xs text-slate-500">
              {product.short_desc}
            </p>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
          <span className="text-base font-extrabold text-[#EA580C] sm:text-lg">
            {formatVND(product.price)}
          </span>
          <span className="text-[11px] font-semibold text-blue-800">
            Mã hàng: <span className="font-mono">{product.id}</span>
          </span>
        </div>
      </div>
    </button>
  );
}
