export type MediaCategory = "all" | "cinematography" | "photography";
export type LangMode = "vi" | "en";

export interface PortfolioItem {
  id: string;
  title: string;
  category: Exclude<MediaCategory, "all">;
  year: string;
  location: Record<LangMode, string>;
  description: Record<LangMode, string>;
  camera_specs: string;
  r2_thumbnail_url: string;
  r2_video_url?: string;
  aspect_ratio: "landscape" | "portrait" | "wide";
}

export const PROFILE_DATA = {
  name: "MINH MẪN",
  role: {
    vi: "Kể chuyện bằng hình ảnh · Quay phim & Nhiếp ảnh",
    en: "Visual Storyteller · Cinematographer & Photographer",
  },
  location: {
    vi: "TP. Hồ Chí Minh, Việt Nam",
    en: "Ho Chi Minh City, Vietnam",
  },
  tagline: {
    vi: "Ghi lại những khoảnh khắc tĩnh lặng, chuyển động điện ảnh và ánh sáng tự nhiên.",
    en: "Framing quiet moments, kinetic movement, and natural light.",
  },
  bio: {
    vi: "Tập trung vào những khung hình mang nhịp điệu điện ảnh, ánh sáng tự nhiên và cảm xúc chân thực. Từ những thước phim hành trình 24fps đến nhiếp ảnh đường phố và chân dung.",
    en: "Focused on frames shaped by cinematic pacing, natural light, and honest emotion — spanning 24fps travel reels, street stories, and portraits.",
  },
  gear: {
    vi: [
      "iPhone 14 Pro Max · Blackmagic Cam",
      "24fps · Tốc độ màn trập 1/48s",
      "Chỉnh màu DaVinci / CapCut",
    ],
    en: [
      "iPhone 14 Pro Max · Blackmagic Cam",
      "24fps · 1/48s Shutter",
      "DaVinci / CapCut Color Grading",
    ],
  },
  avatar_r2_url:
    "https://pub-7692d02f16434de3969ffd7989c8375f.r2.dev/IMG_7316.JPG",
  socials: {
    instagram: "https://instagram.com",
    youtube: "https://youtube.com",
    email: "contact@yourdomain.com",
  },
};

export const PORTFOLIO_ITEMS: PortfolioItem[] = [
  {
    id: "proj-01",
    title: "SAIGON AFTER RAIN",
    category: "cinematography",
    year: "2026",
    location: {
      vi: "Quận 1, TP. Hồ Chí Minh",
      en: "District 1, HCMC",
    },
    description: {
      vi: "Thước phim ngắn ghi lại ánh đèn phản chiếu trên mặt đường ướt và nhịp sống đêm Sài Gòn sau cơn mưa rào.",
      en: "Short visual piece capturing reflections, neon spill, and late-night city rhythm after a tropical downpour.",
    },
    camera_specs: "4K 24fps · 1/48s · Apple Log",
    r2_thumbnail_url:
      "https://images.unsplash.com/photo-1514565131-fce0801e5785?q=80&w=1600&auto=format&fit=crop",
    r2_video_url:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    aspect_ratio: "wide",
  },
  {
    id: "proj-02",
    title: "HIGHLAND MIST — MĂNG ĐEN",
    category: "cinematography",
    year: "2026",
    location: {
      vi: "Kon Tum, Việt Nam",
      en: "Kon Tum, Vietnam",
    },
    description: {
      vi: "Phim hành trình khám phá rừng thông, sương sớm và những cung đường đèo tĩnh lặng.",
      en: "Atmospheric travel film exploring pine forests, morning fog, and slow-paced mountain roads.",
    },
    camera_specs: "4K 24fps · ND8 Filter · Natural Light",
    r2_thumbnail_url:
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=1400&auto=format&fit=crop",
    r2_video_url:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    aspect_ratio: "landscape",
  },
  {
    id: "proj-03",
    title: "NOCTURNE PORTRAIT SERIES",
    category: "photography",
    year: "2026",
    location: {
      vi: "TP. Hồ Chí Minh",
      en: "Ho Chi Minh City",
    },
    description: {
      vi: "Bộ ảnh chân dung tối giản khai thác độ tương phản cao và ánh sáng tungsten trong đêm.",
      en: "Minimalist low-key portrait study playing with harsh tungsten shadows and monochrome contrast.",
    },
    camera_specs: "77mm · f/2.8 · ISO 800",
    r2_thumbnail_url:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1200&auto=format&fit=crop",
    aspect_ratio: "portrait",
  },
  {
    id: "proj-04",
    title: "MOTION & STEEL",
    category: "photography",
    year: "2026",
    location: {
      vi: "Thủ Đức, TP. Hồ Chí Minh",
      en: "Thu Duc, HCMC",
    },
    description: {
      vi: "Khung hình đường phố và chuyển động vào giờ vàng với trường ảnh mỏng.",
      en: "Editorial automotive and street framing at golden hour with shallow depth of field.",
    },
    camera_specs: "48mm · 1/500s · RAW",
    r2_thumbnail_url:
      "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?q=80&w=1400&auto=format&fit=crop",
    aspect_ratio: "landscape",
  },
  {
    id: "proj-05",
    title: "QUIET FRAMES",
    category: "photography",
    year: "2026",
    location: {
      vi: "Đà Lạt, Việt Nam",
      en: "Da Lat, Vietnam",
    },
    description: {
      vi: "Sự tĩnh lặng của kiến trúc và bóng dáng buổi sớm trước bình minh.",
      en: "Stillness in architecture and morning silhouettes before sunrise.",
    },
    camera_specs: "24mm · f/1.78 · ISO 100",
    r2_thumbnail_url:
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=1400&auto=format&fit=crop",
    aspect_ratio: "landscape",
  },
];