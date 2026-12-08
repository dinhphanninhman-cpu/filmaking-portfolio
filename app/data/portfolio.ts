export type MediaCategory = "all" | "cinematography" | "photography";

export interface PortfolioItem {
  id: string;
  title: string;
  category: Exclude<MediaCategory, "all">;
  year: string;
  location: string;
  description: string;
  camera_specs: string;
  /** Sau này thay bằng Public URL từ Cloudflare R2 */
  r2_thumbnail_url: string;
  /** Link video MP4/HLS từ Cloudflare R2 (dành cho mục quay phim) */
  r2_video_url?: string;
  aspect_ratio: "landscape" | "portrait" | "wide";
}

export const PROFILE_DATA = {
  name: "MINH MẪN",
  role: "Visual Storyteller · Cinematographer & Photographer",
  location: "Ho Chi Minh City, Vietnam",
  tagline: "Framing quiet moments, kinetic movement, and natural light.",
  bio: "Tập trung vào những khung hình mang nhịp điệu điện ảnh, ánh sáng tự nhiên và cảm xúc chân thực. Từ những thước phim hành trình 24fps đến nhiếp ảnh đường phố và chân dung.",
  gear: ["iPhone 14 Pro Max · Blackmagic Cam", "24fps · 1/48s Shutter", "DaVinci / CapCut Color Grading"],
  /** Sau này thay bằng ảnh chân dung của bạn trên Cloudflare R2 */
  avatar_r2_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=1200&auto=format&fit=crop",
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
    location: "District 1, HCMC",
    description: "Short visual piece capturing reflections, neon spill, and late-night city rhythm after a tropical downpour.",
    camera_specs: "4K 24fps · 1/48s · Apple Log",
    r2_thumbnail_url: "https://images.unsplash.com/photo-1514565131-fce0801e5785?q=80&w=1600&auto=format&fit=crop",
    r2_video_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    aspect_ratio: "wide",
  },
  {
    id: "proj-02",
    title: "HIGHLAND MIST — MĂNG ĐEN",
    category: "cinematography",
    year: "2026",
    location: "Kon Tum, Vietnam",
    description: "Atmospheric travel film exploring pine forests, morning fog, and slow-paced mountain roads.",
    camera_specs: "4K 24fps · ND8 Filter · Natural Light",
    r2_thumbnail_url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=1400&auto=format&fit=crop",
    r2_video_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    aspect_ratio: "landscape",
  },
  {
    id: "proj-03",
    title: "NOCTURNE PORTRAIT SERIES",
    category: "photography",
    year: "2026",
    location: "Ho Chi Minh City",
    description: "Minimalist low-key portrait study playing with harsh tungsten shadows and monochrome contrast.",
    camera_specs: "77mm · f/2.8 · ISO 800",
    r2_thumbnail_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1200&auto=format&fit=crop",
    aspect_ratio: "portrait",
  },
  {
    id: "proj-04",
    title: "MOTION & STEEL",
    category: "photography",
    year: "2026",
    location: "Thu Duc, HCMC",
    description: "Editorial automotive and street framing at golden hour with shallow depth of field.",
    camera_specs: "48mm · 1/500s · RAW",
    r2_thumbnail_url: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?q=80&w=1400&auto=format&fit=crop",
    aspect_ratio: "landscape",
  },
  {
    id: "proj-05",
    title: "QUIET FRAMES",
    category: "photography",
    year: "2026",
    location: "Da Lat, Vietnam",
    description: "Stillness in architecture and morning silhouettes before sunrise.",
    camera_specs: "24mm · f/1.78 · ISO 100",
    r2_thumbnail_url: "https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=1400&auto=format&fit=crop",
    aspect_ratio: "landscape",
  },
];