'use client';

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { X, Copy, Check, ExternalLink, MessageCircle, QrCode } from 'lucide-react';
import { Product, StoreSettings } from '@/types/product';
import { buildZaloLink } from '@/lib/api';

interface ZaloQrModalProps {
  open: boolean;
  settings: StoreSettings;
  product?: Product | null;
  onClose: () => void;
}

export function ZaloQrModal({
  open,
  settings,
  product,
  onClose,
}: ZaloQrModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState(false);

  const cleanPhone = (settings.zalo_phone || '0901234567').replace(/\D/g, '');
  const zaloQrTarget = `https://zalo.me/${cleanPhone}`;
  const zaloDirectUrl = buildZaloLink(settings.zalo_phone, product || undefined);
  const sampleMsg = product?.name
    ? `Chào shop, mình quan tâm sản phẩm ${product.name} - Mã ${product.id}`
    : '';

  useEffect(() => {
    if (!open) return;
    let active = true;
    QRCode.toDataURL(zaloQrTarget, {
      width: 280,
      margin: 2,
      color: {
        dark: '#0F172A',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [open, zaloQrTarget]);

  if (!open) return null;

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(settings.zalo_phone || cleanPhone);
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleCopyMsg = async () => {
    if (!sampleMsg) return;
    try {
      await navigator.clipboard.writeText(sampleMsg);
      setCopiedMsg(true);
      setTimeout(() => setCopiedMsg(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm overflow-hidden rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between bg-[#2563EB] px-5 py-4 text-white">
          <div className="flex items-center gap-2">
            <QrCode className="h-5 w-5" />
            <h3 className="text-base font-bold">Quét mã QR Zalo</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="rounded-full p-1 text-white/80 hover:bg-white/20 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 text-center">
          <p className="text-xs font-medium text-slate-500">
            Mở ứng dụng <strong className="text-[#2563EB]">Zalo</strong> hoặc Camera điện
            thoại để quét mã liên hệ nhanh với{' '}
            <strong className="text-[#0F172A]">{settings.store_name}</strong>
          </p>

          {/* QR Frame */}
          <div className="mx-auto mt-4 flex h-56 w-56 items-center justify-center rounded-2xl border-2 border-blue-100 bg-white p-3 shadow-inner">
            {qrDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={qrDataUrl}
                alt={`QR Zalo ${settings.zalo_phone}`}
                className="h-full w-full object-contain"
              />
            ) : (
              <div className="text-xs text-slate-400">Đang tạo mã QR...</div>
            )}
          </div>

          {/* Phone Number + Copy */}
          <div className="mt-4 flex items-center justify-center gap-2">
            <span className="rounded-xl bg-slate-100 px-3.5 py-2 font-mono text-base font-extrabold text-[#0F172A]">
              {settings.zalo_phone}
            </span>
            <button
              type="button"
              onClick={handleCopyPhone}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-[#2563EB] hover:text-[#2563EB]"
            >
              {copiedPhone ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  Đã copy
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy SĐT
                </>
              )}
            </button>
          </div>

          {/* Product context */}
          {product && product.name && (
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 text-left">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md bg-[#0F172A] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                  {product.id}
                </span>
                <button
                  type="button"
                  onClick={handleCopyMsg}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0D9488] hover:underline"
                >
                  {copiedMsg ? (
                    <>
                      <Check className="h-3 w-3" />
                      Đã copy lời nhắn
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      Copy tin nhắn mẫu
                    </>
                  )}
                </button>
              </div>
              <p className="mt-1.5 line-clamp-2 text-xs font-semibold text-[#0F172A]">
                {product.name}
              </p>
            </div>
          )}

          {/* Direct Zalo Link */}
          <a
            href={zaloDirectUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-blue-700"
          >
            <MessageCircle className="h-4 w-4" />
            Mở Zalo trực tiếp
            <ExternalLink className="h-3.5 w-3.5 opacity-80" />
          </a>
        </div>
      </div>
    </div>
  );
}
