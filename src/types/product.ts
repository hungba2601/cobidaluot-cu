export type ProductCategory = 'co-bida' | 'phu-kien' | 'dich-vu';

export type ProductStatus = 'in_stock' | 'out_of_stock' | 'empty';

export interface Product {
  id: string;
  category: ProductCategory;
  slot_number: number;
  name: string;
  price: number | string;
  status: ProductStatus;
  short_desc: string;
  description: string;
  images: string[];
  video_url: string;
  updated_at: string;
  cue_type?: string;
}

export interface SocialLinks {
  facebook?: string;
  tiktok?: string;
}

export interface StoreSettings {
  store_name: string;
  zalo_phone: string;
  address: string;
  social_links: SocialLinks;
}

export interface StoreData {
  products: Product[];
  settings: StoreSettings;
  fetched_at?: string;
  isDemo?: boolean;
}
