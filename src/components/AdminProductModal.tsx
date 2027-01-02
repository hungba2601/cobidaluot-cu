'use client';

import React, { useRef, useState } from 'react';
import {
  X,
  Upload,
  Trash2,
  Star,
  Plus,
  Loader2,
  Save,
  RotateCcw,
  Video,
} from 'lucide-react';
import { Product, ProductStatus } from '@/types/product';
import { compressImageToJpeg } from '@/lib/imageCompress';
import { clearProduct, saveProduct, uploadImage } from '@/lib/api';
import { VideoEmbed } from './VideoEmbed';

interface AdminProductModalProps {
  product: Product | null;
  token: string;
  onClose: () => void;
  onSaved: (updated: Product) => void;
  onToast: (type: 'success' | 'error', message: string) => void;
}

export function AdminProductModal({
  product,
  token,
  onClose,
  onSaved,
  onToast,
}: AdminProductModalProps) {
  if (!product) return null;

  return (
    <AdminProductModalContent
      key={product.id}
      product={product}
      token={token}
      onClose={onClose}
      onSaved={onSaved}
      onToast={onToast}
    />
  );
}

function AdminProductModalContent({
  product,
  token,
  onClose,
  onSaved,
  onToast,
}: {
  product: Product;
  token: string;
  onClose: () => void;
  onSaved: (updated: Product) => void;
  onToast: (type: 'success' | 'error', message: string) => void;
}) {
  const [name, setName] = useState(product.name || '');
  const [priceText, setPriceText] = useState(() => {
    if (typeof product.price === 'number') {
      return product.price > 0
        ? new Intl.NumberFormat('en-US').format(product.price)
        : '';
    }
    return String(product.price || '');
  });
  const [status, setStatus] = useState<ProductStatus>(
    product.status === 'empty' ? 'in_stock' : product.status
  );
  const [shortDesc, setShortDesc] = useState(product.short_desc || '');
  const [description, setDescription] = useState(product.description || '');
  const [images, setImages] = useState<string[]>(
    Array.isArray(product.images) ? product.images : []
  );
  const [videoUrl, setVideoUrl] = useState(product.video_url || '');
  const [manualImageUrl, setManualImageUrl] = useState('');

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const parsePriceForSave = (raw: string): number | string => {
    const trimmed = raw.trim();
    if (!trimmed) return 0;
    // Nếu chỉ gồm số và dấu phẩy/chấm ngăn cách nghìn chuẩn (VD: 12,500,000 hoặc 12500000) -> lưu dạng số
    if (/^\d{1,3}(,\d{3})+$/.test(trimmed) || /^\d+$/.test(trimmed)) {
      return Number(trimmed.replace(/,/g, '')) || 0;
    }
    // Ngược lại (VD: "1.xxx", "1.000.000-3.000.000", "Liên hệ") -> lưu nguyên văn bản
    return trimmed;
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) continue;
        const compressed = await compressImageToJpeg(file, 1200, 0.8);
        const url = await uploadImage(
          token,
          compressed.base64Data,
          compressed.mimeType,
          compressed.fileName
        );
        uploadedUrls.push(url);
      }
      if (uploadedUrls.length > 0) {
        setImages((prev) => [...prev, ...uploadedUrls]);
        onToast('success', `Đã tải lên ${uploadedUrls.length} ảnh thành công`);
      }
    } catch (err) {
      onToast(
        'error',
        err instanceof Error ? err.message : 'Lỗi khi tải ảnh lên'
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddManualUrl = () => {
    const url = manualImageUrl.trim();
    if (!url) return;
    setImages((prev) => [...prev, url]);
    setManualImageUrl('');
  };

  const handleSetCover = (idx: number) => {
    if (idx === 0) return;
    setImages((prev) => {
      const next = [...prev];
      const [picked] = next.splice(idx, 1);
      return [picked, ...next];
    });
  };

  const handleRemoveImage = (idx: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status !== 'empty' && !name.trim()) {
      onToast('error', 'Vui lòng nhập tên sản phẩm (hoặc chọn trạng thái Ô trống)');
      return;
    }

    setSaving(true);
    try {
      const finalStatus: ProductStatus = !name.trim() ? 'empty' : status;
      const updatedPayload: Partial<Product> = {
        name: name.trim(),
        price: parsePriceForSave(priceText),
        status: finalStatus,
        short_desc: shortDesc.trim(),
        description: description.trim(),
        images,
        video_url: videoUrl.trim(),
      };

      const updatedAt = await saveProduct(token, product.id, updatedPayload);
      onSaved({
        ...product,
        ...updatedPayload,
        updated_at: updatedAt,
      } as Product);
      onToast('success', `Đã lưu sản phẩm ${product.id}`);
      onClose();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Lưu thất bại');
    } finally {
      setSaving(false);
    }
  };

  const handleClear = async () => {
    if (!window.confirm(`Xóa sạch dữ liệu ô ${product.id} về trạng thái trống?`)) {
      return;
    }
    setClearing(true);
    try {
      const updatedAt = await clearProduct(token, product.id);
      onSaved({
        ...product,
        name: '',
        price: 0,
        status: 'empty',
        short_desc: '',
        description: '',
        images: [],
        video_url: '',
        updated_at: updatedAt,
      });
      onToast('success', `Đã đưa ô ${product.id} về trạng thái trống`);
      onClose();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Xóa ô thất bại');
    } finally {
      setClearing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-2 backdrop-blur-xs sm:p-5"
      onClick={onClose}
    >
      <div
        className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="rounded-lg bg-[#0F172A] px-2.5 py-1 font-mono text-xs font-bold text-white">
              {product.id}
            </span>
            <h3 className="text-base font-bold text-[#0F172A]">
              Chỉnh sửa ô #{product.slot_number} (
              {product.category === 'co-bida'
                ? 'Cơ bida'
                : product.category === 'phu-kien'
                ? 'Phụ kiện'
                : 'Dịch vụ và sửa chữa'}
              )
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="overflow-y-auto p-5 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Tên sản phẩm
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="VD: Cơ Carbon Predator BK Rush Pro"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0D9488] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Giá bán (nhập số hoặc chữ đều được)
              </label>
              <input
                type="text"
                value={priceText}
                onChange={(e) => setPriceText(e.target.value)}
                placeholder="VD: 12500000 hoặc 1.xxx hoặc 1.000.000-3.000.000"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-[#EA580C] focus:border-[#0D9488] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Trạng thái
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ProductStatus)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium focus:border-[#0D9488] focus:outline-none"
              >
                <option value="in_stock">Còn hàng</option>
                <option value="out_of_stock">Hết hàng</option>
                <option value="empty">Ẩn / Ô trống</option>
              </select>
            </div>
          </div>

          {product.category === 'co-bida' && (
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Phân loại nhanh (để khách tick lọc ngoài trang chủ)
              </label>
              <div className="flex flex-wrap gap-2">
                {['Gậy Mộc', 'Carbon', 'Phá nhảy', 'Lẻ ngọn hoặc chuôi'].map((tag) => {
                  const active = shortDesc.toLowerCase().includes(tag.toLowerCase());
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        if (active) {
                          setShortDesc((prev) =>
                            prev
                              .replace(new RegExp(`\\s*•?\\s*${tag}`, 'gi'), '')
                              .replace(/^\s*•\s*/, '')
                              .trim()
                          );
                        } else {
                          setShortDesc((prev) =>
                            prev.trim() ? `${prev.trim()} • ${tag}` : tag
                          );
                        }
                      }}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                        active
                          ? 'border-[#0D9488] bg-teal-50 text-[#0D9488]'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Mô tả ngắn (hiển thị ngoài thẻ sản phẩm)
            </label>
            <input
              type="text"
              value={shortDesc}
              onChange={(e) => setShortDesc(e.target.value)}
              placeholder="VD: Ngọn Carbon 12.9mm, độ bạt thấp, tặng kèm bao cơ"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Mô tả chi tiết & Thông số kỹ thuật
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="- Thương hiệu: ...&#10;- Ngọn: ...&#10;- Trọng lượng: ..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>

          {/* Images Upload Section */}
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700">
                Hình ảnh sản phẩm ({images.length})
              </label>
              <span className="text-[11px] text-slate-500">
                Tự động nén ảnh trước khi upload Drive
              </span>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                handleFiles(e.dataTransfer.files);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center transition ${
                dragOver
                  ? 'border-[#0D9488] bg-teal-50/60'
                  : 'border-slate-300 bg-white hover:border-[#0D9488]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => handleFiles(e.target.files)}
              />
              {uploading ? (
                <div className="flex items-center gap-2 text-sm font-semibold text-[#0D9488]">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Đang nén & tải ảnh lên...
                </div>
              ) : (
                <>
                  <Upload className="mb-1.5 h-6 w-6 text-[#0D9488]" />
                  <p className="text-xs font-semibold text-slate-700">
                    Bấm để chọn ảnh từ điện thoại / máy tính hoặc kéo thả vào đây
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Hỗ trợ chọn nhiều ảnh cùng lúc
                  </p>
                </>
              )}
            </div>

            {/* Manual URL paste */}
            <div className="flex gap-2">
              <input
                type="url"
                value={manualImageUrl}
                onChange={(e) => setManualImageUrl(e.target.value)}
                placeholder="Hoặc dán link ảnh trực tiếp (https://...)"
                className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-[#0D9488] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddManualUrl}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-[#0D9488] hover:text-[#0D9488]"
              >
                <Plus className="h-3.5 w-3.5" />
                Thêm link
              </button>
            </div>

            {/* Image Preview Grid */}
            {images.length > 0 && (
              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                {images.map((img, idx) => (
                  <div
                    key={`${img.slice(0, 32)}-${idx}`}
                    className="group relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-white"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img}
                      alt={`Ảnh ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    {idx === 0 && (
                      <span className="absolute top-1.5 left-1.5 rounded-md bg-[#0D9488] px-1.5 py-0.5 text-[10px] font-bold text-white">
                        Ảnh bìa
                      </span>
                    )}
                    <div className="absolute right-1.5 bottom-1.5 flex gap-1">
                      {idx !== 0 && (
                        <button
                          type="button"
                          onClick={() => handleSetCover(idx)}
                          title="Đặt làm ảnh đại diện"
                          className="rounded-lg bg-white/90 p-1 text-amber-500 shadow-xs hover:bg-white"
                        >
                          <Star className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(idx)}
                        title="Xóa ảnh"
                        className="rounded-lg bg-white/90 p-1 text-red-600 shadow-xs hover:bg-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Video Section */}
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <Video className="h-4 w-4 text-[#0D9488]" />
              Link Video thực tế (YouTube / TikTok / Facebook / Google Drive / MP4)
            </label>
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs focus:border-[#0D9488] focus:outline-none"
            />
            {videoUrl.trim() && (
              <div className="pt-1">
                <VideoEmbed url={videoUrl} title={name || product.id} />
              </div>
            )}
          </div>

          {/* Footer Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={handleClear}
              disabled={clearing || saving}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-bold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
            >
              {clearing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RotateCcw className="h-4 w-4" />
              )}
              Xóa sạch ô này
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={saving || uploading}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-teal-700 disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Lưu thay đổi
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
