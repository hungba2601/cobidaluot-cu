'use client';

import React from 'react';

interface BrandItem {
  id: string;
  name: string;
  url: string;
  render: () => React.ReactNode;
}

const BRANDS: BrandItem[] = [
  {
    id: 'predator',
    name: 'Predator Cues',
    url: 'https://www.predatorcues.com/',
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
    url: 'https://mezzcue.com/en/',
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
    url: 'https://www.furycues.com/',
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
    url: 'https://www.pericues-int.com/',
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
    url: 'https://howcue.com/',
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
    url: 'https://jflowerscues.com/',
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
    url: 'https://www.cuetec.com/',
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
    url: 'https://taombilliards.com/',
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
    url: 'https://www.poisoncues.com/',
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
    url: 'https://en.omincues.com/',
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
    url: 'https://jacobycustomcues.com/',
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
    url: 'https://www.universal-billiard.com/',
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
    url: 'https://www.dragonbilliards.tw/',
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
    url: 'https://www.tpbilliards.com/',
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
  {
    id: 'allin',
    name: 'ALLin Cue',
    url: '',
    render: () => (
      <svg viewBox="0 0 140 44" className="h-7 w-full" aria-label="ALLin Cue">
        <text
          x="70"
          y="29"
          textAnchor="middle"
          fontFamily="system-ui, sans-serif"
          fontSize="17"
          fontWeight="900"
          letterSpacing="1.5"
          fill="#F8FAFC"
        >
          ALL<tspan fill="#38BDF8">in</tspan>{' '}
          <tspan fontSize="12" fontWeight="800" fill="#CBD5E1">CUE</tspan>
        </text>
      </svg>
    ),
  },
];

export function BrandLogos() {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/10 p-3 backdrop-blur-[2px] sm:p-4">
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-4 xl:grid-cols-5">
        {BRANDS.map((brand) => (
          <div
            key={brand.id}
            title={brand.name}
            className="flex items-center justify-center rounded-xl border border-white/25 bg-slate-900/40 px-2.5 py-2 shadow-sm drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]"
          >
            {brand.render()}
          </div>
        ))}
      </div>
    </div>
  );
}
