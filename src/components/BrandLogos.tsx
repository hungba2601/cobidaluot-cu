'use client';

import React from 'react';

interface BrandItem {
  id: string;
  name: string;
  render: () => React.ReactNode;
}

const BRANDS: BrandItem[] = [
  {
    id: 'predator',
    name: 'Predator Cues',
    render: () => (
      <svg viewBox="0 0 150 44" className="h-7 w-full" aria-label="Predator">
        <path
          d="M12 24 C22 10, 42 8, 54 17 C46 18, 39 21, 35 25 C28 24, 19 25, 12 24 Z"
          fill="#FACC15"
        />
        <text
          x="76"
          y="31"
          textAnchor="middle"
          fontFamily="system-ui, sans-serif"
          fontSize="13"
          fontWeight="900"
          fontStyle="italic"
          letterSpacing="1.5"
          fill="#FACC15"
        >
          PREDATOR
        </text>
      </svg>
    ),
  },
  {
    id: 'mezz',
    name: 'Mezz Cues',
    render: () => (
      <svg viewBox="0 0 150 44" className="h-7 w-full" aria-label="Mezz Cues">
        <path
          d="M52 14 L64 7 L70 15 L82 8 L88 16"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text
          x="75"
          y="32"
          textAnchor="middle"
          fontFamily="Georgia, serif"
          fontSize="16"
          fontWeight="700"
          fontStyle="italic"
          fill="#FFFFFF"
        >
          Mezz Cues<tspan fontSize="8" dy="-5">®</tspan>
        </text>
      </svg>
    ),
  },
  {
    id: 'fury',
    name: 'Fury Cues',
    render: () => (
      <svg viewBox="0 0 140 44" className="h-7 w-full" aria-label="Fury">
        <text
          x="70"
          y="29"
          textAnchor="middle"
          fontFamily="system-ui, sans-serif"
          fontSize="21"
          fontWeight="900"
          letterSpacing="3"
          fill="#EF4444"
        >
          FURY<tspan fontSize="8" dy="-8" fill="#F87171">®</tspan>
        </text>
      </svg>
    ),
  },
  {
    id: 'peri',
    name: 'Peri Cues',
    render: () => (
      <svg viewBox="0 0 140 44" className="h-7 w-full" aria-label="Peri">
        <text
          x="70"
          y="26"
          textAnchor="middle"
          fontFamily="system-ui, sans-serif"
          fontSize="20"
          fontWeight="900"
          fontStyle="italic"
          letterSpacing="2"
          fill="#FFFFFF"
        >
          PERI
        </text>
        <path
          d="M28 31 Q70 40 112 26"
          fill="none"
          stroke="#FACC15"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: 'how',
    name: 'HOW Cues',
    render: () => (
      <svg viewBox="0 0 140 44" className="h-7 w-full" aria-label="HOW">
        <polygon
          points="70,4 82,16 70,22 58,16"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.2"
        />
        <text
          x="70"
          y="37"
          textAnchor="middle"
          fontFamily="system-ui, sans-serif"
          fontSize="14"
          fontWeight="900"
          letterSpacing="2.5"
          fill="#FFFFFF"
        >
          HOW<tspan fontSize="7" dy="-5">®</tspan>
        </text>
      </svg>
    ),
  },
  {
    id: 'jflowers',
    name: 'JFlowers / JF',
    render: () => (
      <svg viewBox="0 0 150 44" className="h-7 w-full" aria-label="JFlowers JF">
        <circle cx="24" cy="22" r="12" fill="none" stroke="#FBBF24" strokeWidth="2" />
        <text
          x="24"
          y="26"
          textAnchor="middle"
          fontFamily="Georgia, serif"
          fontSize="11"
          fontWeight="700"
          fill="#FBBF24"
        >
          JF
        </text>
        <text
          x="90"
          y="27"
          textAnchor="middle"
          fontFamily="Georgia, serif"
          fontSize="15"
          fontWeight="700"
          letterSpacing="0.8"
          fill="#FFFFFF"
        >
          JFlowers
        </text>
      </svg>
    ),
  },
  {
    id: 'cuetec',
    name: 'Cuetec Cues',
    render: () => (
      <svg viewBox="0 0 140 44" className="h-7 w-full" aria-label="Cuetec">
        <text
          x="70"
          y="28"
          textAnchor="middle"
          fontFamily="system-ui, sans-serif"
          fontSize="17"
          fontWeight="900"
          fontStyle="italic"
          letterSpacing="1.8"
          fill="#38BDF8"
        >
          CUETEC
        </text>
      </svg>
    ),
  },
  {
    id: 'taom',
    name: 'Taom Billiards',
    render: () => (
      <svg viewBox="0 0 140 44" className="h-7 w-full" aria-label="Taom">
        <rect
          x="18"
          y="8"
          width="104"
          height="28"
          rx="6"
          fill="none"
          stroke="#4ADE80"
          strokeWidth="2"
        />
        <text
          x="70"
          y="28"
          textAnchor="middle"
          fontFamily="system-ui, sans-serif"
          fontSize="16"
          fontWeight="900"
          letterSpacing="3"
          fill="#4ADE80"
        >
          TAOM
        </text>
      </svg>
    ),
  },
  {
    id: 'poison',
    name: 'Poison Billiards',
    render: () => (
      <svg viewBox="0 0 140 44" className="h-7 w-full" aria-label="Poison">
        <text
          x="70"
          y="28"
          textAnchor="middle"
          fontFamily="system-ui, sans-serif"
          fontSize="17"
          fontWeight="900"
          letterSpacing="2"
          fill="#A3E635"
        >
          POISON
        </text>
      </svg>
    ),
  },
  {
    id: 'omin',
    name: 'Omin Cues',
    render: () => (
      <svg viewBox="0 0 140 44" className="h-7 w-full" aria-label="Omin">
        <text
          x="70"
          y="28"
          textAnchor="middle"
          fontFamily="Georgia, serif"
          fontSize="18"
          fontWeight="700"
          letterSpacing="3"
          fill="#FDE68A"
        >
          OMIN
        </text>
      </svg>
    ),
  },
  {
    id: 'jacoby',
    name: 'Jacoby Custom Cues',
    render: () => (
      <svg viewBox="0 0 150 44" className="h-7 w-full" aria-label="Jacoby">
        <text
          x="75"
          y="24"
          textAnchor="middle"
          fontFamily="Georgia, serif"
          fontSize="18"
          fontWeight="700"
          fontStyle="italic"
          fill="#FFFFFF"
        >
          Jacoby
        </text>
        <text
          x="75"
          y="36"
          textAnchor="middle"
          fontFamily="system-ui, sans-serif"
          fontSize="7"
          letterSpacing="2"
          fill="#CBD5E1"
        >
          CUSTOM CUES
        </text>
      </svg>
    ),
  },
  {
    id: 'universal',
    name: 'Universal Cues',
    render: () => (
      <svg viewBox="0 0 150 44" className="h-7 w-full" aria-label="Universal Cues">
        <text
          x="75"
          y="24"
          textAnchor="middle"
          fontFamily="system-ui, sans-serif"
          fontSize="14"
          fontWeight="800"
          letterSpacing="1.8"
          fill="#FFFFFF"
        >
          UNIVERSAL
        </text>
        <text
          x="75"
          y="35"
          textAnchor="middle"
          fontFamily="system-ui, sans-serif"
          fontSize="7"
          letterSpacing="2.5"
          fill="#94A3B8"
        >
          BILLIARD CUES
        </text>
      </svg>
    ),
  },
  {
    id: 'dragon',
    name: 'Dragon Cues',
    render: () => (
      <svg viewBox="0 0 140 44" className="h-7 w-full" aria-label="Dragon Cues">
        <text
          x="70"
          y="28"
          textAnchor="middle"
          fontFamily="system-ui, sans-serif"
          fontSize="16"
          fontWeight="900"
          letterSpacing="2"
          fill="#FB923C"
        >
          DRAGON
        </text>
      </svg>
    ),
  },
  {
    id: 'tp',
    name: 'TP Cues',
    render: () => (
      <svg viewBox="0 0 140 44" className="h-7 w-full" aria-label="TP Cues">
        <text
          x="70"
          y="29"
          textAnchor="middle"
          fontFamily="system-ui, sans-serif"
          fontSize="18"
          fontWeight="900"
          letterSpacing="2.5"
          fill="#E2E8F0"
        >
          TP <tspan fontSize="11" fontWeight="700" fill="#94A3B8">CUES</tspan>
        </text>
      </svg>
    ),
  },
];

export function BrandLogos() {
  return (
    <div className="rounded-2xl border border-white/20 bg-slate-900/75 p-3 shadow-lg backdrop-blur-md sm:p-4">
      <div className="mb-2 flex items-center justify-between px-1">
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-300">
          Thương hiệu phân phối chính hãng
        </span>
        <span className="text-[10px] font-semibold text-amber-300">
          14 Hãng Bi-a
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-4 xl:grid-cols-5">
        {BRANDS.map((brand) => (
          <div
            key={brand.id}
            title={brand.name}
            className="flex items-center justify-center rounded-xl border border-white/10 bg-white/5 px-2 py-1.5 transition hover:border-white/30 hover:bg-white/10"
          >
            {brand.render()}
          </div>
        ))}
      </div>
    </div>
  );
}
