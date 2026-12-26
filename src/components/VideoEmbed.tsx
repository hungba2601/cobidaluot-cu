'use client';

import React from 'react';
import { ExternalLink, PlayCircle } from 'lucide-react';
import { parseVideoUrl } from '@/lib/video';

interface VideoEmbedProps {
  url: string;
  title?: string;
}

export function VideoEmbed({ url, title = 'Video sản phẩm' }: VideoEmbedProps) {
  const parsed = parseVideoUrl(url);
  if (!parsed) return null;

  if (parsed.type === 'mp4') {
    return (
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-black">
        <video
          src={parsed.src}
          controls
          playsInline
          preload="metadata"
          className="aspect-video w-full"
        />
      </div>
    );
  }

  if (parsed.type === 'youtube' || parsed.type === 'drive' || parsed.type === 'facebook') {
    return (
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
        <iframe
          src={parsed.embedUrl}
          title={title}
          className="aspect-video w-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  if (parsed.type === 'tiktok') {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <iframe
          src={parsed.embedUrl}
          title={title}
          className="h-[480px] w-full max-w-[325px] rounded-lg border-0 bg-black"
          allow="encrypted-media;"
          allowFullScreen
        />
        <a
          href={parsed.originalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0D9488] hover:underline"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Mở video trên TikTok
        </a>
      </div>
    );
  }

  return (
    <a
      href={parsed.originalUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-medium text-[#0F172A] transition hover:border-[#0D9488] hover:bg-teal-50/40"
    >
      <span className="flex items-center gap-2.5">
        <PlayCircle className="h-5 w-5 text-[#0D9488]" />
        Xem video thực tế sản phẩm
      </span>
      <ExternalLink className="h-4 w-4 text-slate-400" />
    </a>
  );
}
