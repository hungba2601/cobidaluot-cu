'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface ImageLightboxProps {
  open: boolean;
  images: string[];
  initialIndex?: number;
  alt?: string;
  onClose: () => void;
}

const MIN_SCALE = 1;
const MAX_SCALE = 4;

export function ImageLightbox({
  open,
  images,
  initialIndex = 0,
  alt = 'Ảnh sản phẩm',
  onClose,
}: ImageLightboxProps) {
  if (!open || images.length === 0) return null;

  return (
    <ImageLightboxContent
      key={`${initialIndex}-${images[initialIndex]}`}
      images={images}
      initialIndex={initialIndex}
      alt={alt}
      onClose={onClose}
    />
  );
}

function ImageLightboxContent({
  images,
  initialIndex,
  alt,
  onClose,
}: {
  images: string[];
  initialIndex: number;
  alt: string;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(initialIndex);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const pinchStartRef = useRef<{ dist: number; scale: number } | null>(null);
  const lastTapRef = useRef<number>(0);

  const clampScale = (s: number) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, s));

  const resetZoom = () => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  };

  const zoomBy = useCallback((delta: number) => {
    setScale((prev) => {
      const next = clampScale(Number((prev + delta).toFixed(2)));
      if (next <= 1) setOffset({ x: 0, y: 0 });
      return next;
    });
  }, []);

  const goPrev = () => {
    resetZoom();
    setIndex((i) => (i - 1 + images.length) % images.length);
  };

  const goNext = () => {
    resetZoom();
    setIndex((i) => (i + 1) % images.length);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === '+' || e.key === '=') zoomBy(0.5);
      if (e.key === '-') zoomBy(-0.5);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, zoomBy]);

  // Mouse drag pan
  const handleMouseDown = (e: React.MouseEvent) => {
    if (scale <= 1) return;
    e.preventDefault();
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX - offset.x,
      y: e.clientY - offset.y,
    };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !dragStartRef.current) return;
    setOffset({
      x: e.clientX - dragStartRef.current.x,
      y: e.clientY - dragStartRef.current.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  // Mouse wheel zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.35 : -0.35;
    zoomBy(delta);
  };

  // Touch pinch-to-zoom & 1-finger pan
  const getTouchDistance = (touches: React.TouchList) => {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.hypot(dx, dy);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      pinchStartRef.current = {
        dist: getTouchDistance(e.touches),
        scale,
      };
      dragStartRef.current = null;
    } else if (e.touches.length === 1) {
      const now = Date.now();
      if (now - lastTapRef.current < 280) {
        // Double-tap toggle zoom
        if (scale > 1) {
          resetZoom();
        } else {
          setScale(2.5);
        }
        lastTapRef.current = 0;
        return;
      }
      lastTapRef.current = now;

      if (scale > 1) {
        dragStartRef.current = {
          x: e.touches[0].clientX - offset.x,
          y: e.touches[0].clientY - offset.y,
        };
      }
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchStartRef.current) {
      const currentDist = getTouchDistance(e.touches);
      const ratio = currentDist / pinchStartRef.current.dist;
      const nextScale = clampScale(
        Number((pinchStartRef.current.scale * ratio).toFixed(2))
      );
      setScale(nextScale);
      if (nextScale <= 1) setOffset({ x: 0, y: 0 });
    } else if (e.touches.length === 1 && dragStartRef.current && scale > 1) {
      setOffset({
        x: e.touches[0].clientX - dragStartRef.current.x,
        y: e.touches[0].clientY - dragStartRef.current.y,
      });
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (e.touches.length < 2) {
      pinchStartRef.current = null;
    }
    if (e.touches.length === 0) {
      dragStartRef.current = null;
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex flex-col bg-black/95 select-none"
      onClick={onClose}
    >
      {/* Top Control Bar */}
      <div
        className="flex items-center justify-between px-4 py-3 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 backdrop-blur-xs">
          <button
            type="button"
            onClick={() => zoomBy(-0.5)}
            disabled={scale <= MIN_SCALE}
            title="Thu nhỏ (-)"
            className="rounded-full p-1 text-white transition hover:bg-white/20 disabled:opacity-35"
          >
            <ZoomOut className="h-5 w-5" />
          </button>

          <span className="min-w-[46px] text-center font-mono text-xs font-bold">
            {Math.round(scale * 100)}%
          </span>

          <button
            type="button"
            onClick={() => zoomBy(0.5)}
            disabled={scale >= MAX_SCALE}
            title="Phóng to (+)"
            className="rounded-full p-1 text-white transition hover:bg-white/20 disabled:opacity-35"
          >
            <ZoomIn className="h-5 w-5" />
          </button>

          {scale > 1 && (
            <button
              type="button"
              onClick={resetZoom}
              title="Khôi phục 100%"
              className="ml-1 rounded-full border-l border-white/20 pl-2 text-xs font-semibold text-teal-300 hover:text-white"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="hidden text-xs text-white/60 sm:block">
          Lăn chuột hoặc bấm + / - để phóng to • Kéo để di chuyển
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          className="rounded-full bg-white/15 p-2 text-white transition hover:bg-white/25"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Image Viewport */}
      <div
        className="relative flex flex-1 touch-none items-center justify-center overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={images[index]}
          alt={alt}
          draggable={false}
          style={{
            transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
            cursor: scale > 1 ? (isDragging ? 'grabbing' : 'grab') : 'zoom-in',
          }}
          onClick={() => {
            if (scale === 1) zoomBy(1);
          }}
          className="max-h-[82vh] max-w-[92vw] rounded-lg object-contain transition-transform duration-75 ease-out"
        />

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              className="absolute top-1/2 left-3 -translate-y-1/2 rounded-full bg-white/15 p-2.5 text-white backdrop-blur-xs hover:bg-white/30"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full bg-white/15 p-2.5 text-white backdrop-blur-xs hover:bg-white/30"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {/* Mobile Hint */}
      <div className="py-2 text-center text-[11px] text-white/55 sm:hidden">
        Chụm 2 ngón tay để phóng to / thu nhỏ • Kéo để xem mọi góc
      </div>
    </div>
  );
}
