'use client';

import React, { useState } from 'react';
import { X, Save, Loader2 } from 'lucide-react';
import { StoreSettings } from '@/types/product';
import { saveSettings } from '@/lib/api';

interface AdminSettingsModalProps {
  open: boolean;
  settings: StoreSettings;
  token: string;
  onClose: () => void;
  onSaved: (settings: StoreSettings) => void;
  onToast: (type: 'success' | 'error', message: string) => void;
}

export function AdminSettingsModal({
  open,
  settings,
  token,
  onClose,
  onSaved,
  onToast,
}: AdminSettingsModalProps) {
  if (!open) return null;

  return (
    <AdminSettingsModalContent
      settings={settings}
      token={token}
      onClose={onClose}
      onSaved={onSaved}
      onToast={onToast}
    />
  );
}

function AdminSettingsModalContent({
  settings,
  token,
  onClose,
  onSaved,
  onToast,
}: Omit<AdminSettingsModalProps, 'open'>) {
  const [storeName, setStoreName] = useState(settings.store_name || '');
  const [zaloPhone, setZaloPhone] = useState(settings.zalo_phone || '');
  const [address, setAddress] = useState(settings.address || '');
  const [facebook, setFacebook] = useState(settings.social_links?.facebook || '');
  const [tiktok, setTiktok] = useState(settings.social_links?.tiktok || '');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const nextSettings: StoreSettings = {
        store_name: storeName.trim() || 'Bida Pro Store',
        zalo_phone: zaloPhone.trim(),
        address: address.trim(),
        social_links: {
          facebook: facebook.trim(),
          tiktok: tiktok.trim(),
        },
      };
      await saveSettings(token, nextSettings);
      onSaved(nextSettings);
      onToast('success', 'Đã cập nhật cài đặt cửa hàng');
      onClose();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Lưu cài đặt thất bại');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h3 className="text-base font-bold text-[#0F172A]">
            Cài đặt thông tin cửa hàng
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Tên cửa hàng
            </label>
            <input
              type="text"
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Số điện thoại / Zalo tư vấn
            </label>
            <input
              type="text"
              value={zaloPhone}
              onChange={(e) => setZaloPhone(e.target.value)}
              placeholder="0901234567"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Địa chỉ cửa hàng
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Link Facebook
              </label>
              <input
                type="url"
                value={facebook}
                onChange={(e) => setFacebook(e.target.value)}
                placeholder="https://facebook.com/..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-[#0D9488] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Link TikTok
              </label>
              <input
                type="url"
                value={tiktok}
                onChange={(e) => setTiktok(e.target.value)}
                placeholder="https://tiktok.com/@..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-[#0D9488] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-5 py-2 text-xs font-bold text-white hover:bg-teal-700 disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Lưu cài đặt
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
