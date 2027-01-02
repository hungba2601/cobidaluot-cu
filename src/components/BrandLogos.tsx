'use client';

import React from 'react';

export function BrandLogos() {
  return (
    <div className="mx-auto w-full max-w-[540px] overflow-hidden rounded-2xl border border-white/20 bg-slate-900/35 shadow-sm backdrop-blur-[2px] lg:ml-0 lg:mr-auto">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/brands-banner.jpg"
        alt="Các thương hiệu cơ bida chính hãng: Predator, Mezz Cues, Fury, Peri, HOW, J.Flowers, Cuetec, Taom, Poison, O'Min, Jacoby, Universal, Dragon, TP Cues, ALLin Cue"
        className="block h-auto w-full object-contain mix-blend-screen opacity-95"
      />
    </div>
  );
}
