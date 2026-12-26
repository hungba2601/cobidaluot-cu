import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "THE WALL CUE — Cơ Bida Cũ, Cơ Lướt & Phụ Kiện Bida Chính Hãng",
    template: "%s | THE WALL CUE",
  },
  description:
    "Chuyên mua bán cơ bida cũ, cơ bi da cũ, cơ bida lướt chính hãng (Predator, Mezz, Longoni, Fury, Cuetec...) và phụ kiện bida (bao tay, lơ, đầu cơ, hộp cơ). Bảo hành chuẩn xác tại TP.HCM, giao hàng toàn quốc.",
  keywords: [
    "cơ bida cũ",
    "cơ bi da cũ",
    "cơ bida lướt",
    "gậy bida cũ",
    "mua bán cơ bida cũ",
    "cơ bida chính hãng",
    "phụ kiện bida",
    "THE WALL CUE",
  ],
  openGraph: {
    title: "THE WALL CUE — Cơ Bida Cũ, Cơ Lướt & Phụ Kiện Chính Hãng",
    description:
      "Tuyển chọn cơ bida cũ, cơ bi da cũ, cơ lướt chính hãng và phụ kiện bida chất lượng cao. Tư vấn trực tiếp qua Zalo, giao hàng toàn quốc.",
    type: "website",
    locale: "vi_VN",
    images: [
      {
        url: "/images/hinh1-clean.png",
        width: 1607,
        height: 320,
        alt: "THE WALL CUE — Cơ Bida Cũ & Phụ Kiện Chuyên Nghiệp",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: "V-SCwoJVGAO6nOXBH0PrE25lW1NkyFlx8IB87W5nsqU",
  },
  icons: {
    icon: "/images/logo-circle.jpg",
    apple: "/images/logo-circle.jpg",
  },
};

const STORE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "SportingGoodsStore",
  name: "THE WALL CUE",
  description:
    "Chuyên mua bán cơ bida cũ, cơ bi da cũ, cơ bida lướt và phụ kiện bida chính hãng.",
  address: {
    "@type": "PostalAddress",
    streetAddress: "35h1 Nguyễn Ảnh Thủ, P. Tân Thới Hiệp, Q.12",
    addressLocality: "TP. Hồ Chí Minh",
    addressCountry: "VN",
  },
  telephone: "0703142601",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#EBEEF3] text-[#0F172A]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(STORE_JSON_LD) }}
        />
        {children}
      </body>
    </html>
  );
}
