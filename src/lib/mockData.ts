import { Product, StoreData, StoreSettings } from '@/types/product';

function svgPlaceholder(
  code: string,
  title: string,
  accent: string,
  bgStart: string,
  bgEnd: string
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bgStart}"/>
        <stop offset="100%" stop-color="${bgEnd}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="600" fill="url(#g)"/>
    <circle cx="680" cy="110" r="140" fill="${accent}" fill-opacity="0.12"/>
    <circle cx="120" cy="500" r="180" fill="${accent}" fill-opacity="0.08"/>
    <line x1="120" y1="450" x2="680" y2="150" stroke="${accent}" stroke-width="18" stroke-linecap="round"/>
    <line x1="120" y1="450" x2="260" y2="375" stroke="#0F172A" stroke-width="22" stroke-linecap="round"/>
    <circle cx="680" cy="150" r="10" fill="#EA580C"/>
    <rect x="48" y="44" width="128" height="44" rx="12" fill="#0F172A"/>
    <text x="112" y="73" font-family="system-ui,sans-serif" font-size="22" font-weight="700" fill="#FFFFFF" text-anchor="middle">${code}</text>
    <text x="400" y="535" font-family="system-ui,sans-serif" font-size="26" font-weight="700" fill="#0F172A" text-anchor="middle">${title}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const SAMPLE_CUES: Record<number, Partial<Product>> = {
  1: {
    name: 'Cơ Carbon Predator BK Rush Pro',
    price: 12500000,
    status: 'in_stock',
    short_desc: 'Ngọn Carbon siêu cứng, phá bi cực mạnh, độ bạt thấp.',
    description:
      '- Thương hiệu: Predator\n- Ngọn: Carbon Fiber 12.9mm\n- Ren: Uni-Loc Quick Release\n- Trọng lượng: 19oz (có thể điều chỉnh)\n- Tặng kèm: Bao cơ đơn + Lơ cao cấp',
    images: [
      svgPlaceholder('CO-01', 'Predator BK Rush Pro', '#0D9488', '#F0FDFA', '#CCFBF1'),
      svgPlaceholder('CO-01', 'Chi tiết ngọn Carbon', '#0F172A', '#F8FAFC', '#E2E8F0'),
    ],
    video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  },
  2: {
    name: 'Cơ Lỗ Mezz EC9-N Maple Cao Cấp',
    price: 9800000,
    status: 'in_stock',
    short_desc: 'Gỗ Maple Bắc Mỹ tuyển chọn, tay cầm chỉ lanh êm ái.',
    description:
      '- Xuất xứ: Nhật Bản\n- Ngọn: WX-Sigma 12.5mm\n- Đầu tẩy: Kamui Original (S)\n- Ren: United Joint\n- Cảm giác đánh đầm tay, kiểm soát bi chủ chuẩn xác.',
    images: [
      svgPlaceholder('CO-02', 'Mezz EC9-N Maple', '#2563EB', '#EFF6FF', '#DBEAFE'),
    ],
    video_url: '',
  },
  3: {
    name: 'Cơ Carom 3C Longoni Armonia',
    price: 16200000,
    status: 'in_stock',
    short_desc: 'Dòng cơ Carom 3 băng chuyên nghiệp chuẩn thi đấu Ý.',
    description:
      '- Thương hiệu: Longoni Italy\n- Ngọn: S20 K69 (2 ngọn đi kèm)\n- Ren: VP2 Titanium\n- Trọng lượng: 520g',
    images: [
      svgPlaceholder('CO-03', 'Longoni Armonia 3C', '#0D9488', '#ECFDF5', '#D1FAE5'),
    ],
    video_url: '',
  },
  4: {
    name: 'Cơ Fury Tempest AE-05',
    price: 3450000,
    status: 'in_stock',
    short_desc: 'Lựa chọn tối ưu cho người chơi tầm trung, họa tiết sắc nét.',
    description:
      '- Ngọn: HT Evolution 12.5mm\n- Tay cầm: Da tổng hợp chống trượt\n- Bảo hành thẳng ngọn 6 tháng tại shop.',
    images: [
      svgPlaceholder('CO-04', 'Fury Tempest AE-05', '#EA580C', '#FFF7ED', '#FFEDD5'),
    ],
    video_url: '',
  },
  5: {
    name: 'Cơ Cuetec Cynergy 15K SVB',
    price: 14900000,
    status: 'out_of_stock',
    short_desc: 'Phiên bản chữ ký Shane Van Boening, ngọn Carbon 15K.',
    description:
      '- Ngọn: Cynergy 15K Carbon 12.5mm\n- Đầu cơ: Tiger Sniper\n- Tình trạng: Đang về thêm hàng, liên hệ đặt trước qua Zalo.',
    images: [
      svgPlaceholder('CO-05', 'Cuetec Cynergy SVB', '#475569', '#F1F5F9', '#E2E8F0'),
    ],
    video_url: '',
  },
};

const SAMPLE_ACCESSORIES: Record<number, Partial<Product>> = {
  1: {
    name: 'Bao Tay Bida Molinari Chống Mồ Hôi',
    price: 380000,
    status: 'in_stock',
    short_desc: 'Vải co giãn thoáng khí, đường may chắc chắn, đủ size M/L.',
    description:
      '- Chất liệu: Lycra cao cấp thoát ẩm nhanh\n- Thiết kế hở 3 ngón tăng cảm giác bàn\n- Màu sắc: Đen / Xanh ngọc',
    images: [
      svgPlaceholder('PK-01', 'Bao tay Molinari', '#0D9488', '#F0FDFA', '#CCFBF1'),
    ],
    video_url: '',
  },
  2: {
    name: 'Lơ Bida Taom V10 Chính Hãng',
    price: 490000,
    status: 'in_stock',
    short_desc: 'Siêu bám đầu cơ, không bám bụi vải bàn, ít ra mạt.',
    description:
      '- Xuất xứ: Phần Lan\n- Độ bám cực cao cho cả Pool và Carom\n- 1 viên dùng bền gấp 3 lần lơ thường.',
    images: [
      svgPlaceholder('PK-02', 'Lơ Taom V10', '#16A34A', '#F0FDF4', '#DCFCE7'),
    ],
    video_url: '',
  },
  3: {
    name: 'Đầu Cơ Kamui Black Clear (S/M)',
    price: 550000,
    status: 'in_stock',
    short_desc: 'Da heo 10 lớp Nhật Bản, giữ độ đàn hồi và xoáy ổn định.',
    description:
      '- Đường kính: 14mm (cắt gọt vừa mọi ngọn)\n- Độ cứng: Soft / Medium\n- Có lớp đế trong suốt chống thấm keo.',
    images: [
      svgPlaceholder('PK-03', 'Đầu cơ Kamui Black', '#2563EB', '#EFF6FF', '#DBEAFE'),
    ],
    video_url: '',
  },
  4: {
    name: 'Hộp Đựng Cơ Cứng 2 Chuôi 4 Ngọn (2x4)',
    price: 1850000,
    status: 'in_stock',
    short_desc: 'Chống sốc, chống ẩm, có ngăn phụ đựng nối cơ và lơ.',
    description:
      '- Sức chứa: 2 chuôi + 4 ngọn\n- Chất liệu: Da PU chống nước, lót nhung dày\n- Có quai đeo chéo êm vai.',
    images: [
      svgPlaceholder('PK-04', 'Hộp cơ 2x4 Cao cấp', '#0F172A', '#F8FAFC', '#E2E8F0'),
    ],
    video_url: '',
  },
};

export const DEFAULT_SETTINGS: StoreSettings = {
  store_name: 'THE WALL CUE',
  zalo_phone: '0703142601',
  address: '35h1 Nguyễn Ảnh Thủ, P. Tân Thới Hiệp, Q.12, TP. Hồ Chí Minh',
  social_links: {
    facebook: 'https://facebook.com',
    tiktok: 'https://tiktok.com',
  },
};

export function createMockStoreData(): StoreData {
  const now = '2026-01-01T00:00:00.000Z';
  const products: Product[] = [];

  for (let i = 1; i <= 50; i++) {
    const id = `CO-${String(i).padStart(2, '0')}`;
    const sample = SAMPLE_CUES[i];
    products.push({
      id,
      category: 'co-bida',
      slot_number: i,
      name: sample?.name ?? '',
      price: sample?.price ?? 0,
      status: sample?.status ?? 'empty',
      short_desc: sample?.short_desc ?? '',
      description: sample?.description ?? '',
      images: sample?.images ?? [],
      video_url: sample?.video_url ?? '',
      updated_at: now,
    });
  }

  for (let i = 1; i <= 30; i++) {
    const id = `PK-${String(i).padStart(2, '0')}`;
    const sample = SAMPLE_ACCESSORIES[i];
    products.push({
      id,
      category: 'phu-kien',
      slot_number: i,
      name: sample?.name ?? '',
      price: sample?.price ?? 0,
      status: sample?.status ?? 'empty',
      short_desc: sample?.short_desc ?? '',
      description: sample?.description ?? '',
      images: sample?.images ?? [],
      video_url: sample?.video_url ?? '',
      updated_at: now,
    });
  }

  for (let i = 1; i <= 20; i++) {
    const id = `DV-${String(i).padStart(2, '0')}`;
    products.push({
      id,
      category: 'dich-vu',
      slot_number: i,
      name: '',
      price: 0,
      status: 'empty',
      short_desc: '',
      description: '',
      images: [],
      video_url: '',
      updated_at: now,
    });
  }

  return {
    products,
    settings: DEFAULT_SETTINGS,
    fetched_at: now,
    isDemo: true,
  };
}
