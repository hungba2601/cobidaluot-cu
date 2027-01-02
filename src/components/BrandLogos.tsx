'use client';

import React from 'react';

export function BrandLogos() {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/20 bg-slate-950 shadow-lg">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/brands-banner.jpg"
        alt="Các thương hiệu cơ bida chính hãng: Predator, Mezz Cues, Fury, Peri, HOW, J.Flowers, Cuetec, Taom, Poison, O'Min, Jacoby, Universal, Dragon, TP Cues, ALLin Cue"
        className="block h-auto w-full object-contain"
      />
    </div>
  );
}
