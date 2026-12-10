"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Play,
  ArrowDown,
  X,
  MapPin,
  Aperture,
  Mail,
  ArrowUpRight,
  FolderOpen,
  Sparkles,
  Images,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { PROFILE_DATA, type LangMode } from "./data/portfolio";

gsap.registerPlugin(ScrollTrigger);

type ThemeMode = "light" | "dark";

interface SourceArchiveItem {
  id: string;
  title: string;
  category: "cinematography" | "photography";
  dateLabel: string;
  recordedTimestamp: number;
  location: string;
  description: string;
  camera_specs: string;
  thumbnail_url: string;
  youtube_id?: string;
  start_seconds?: number;
}

interface YoutubeArchiveRow {
  id: string;
  title: string;
  youtube_url: string;
  youtube_id: string;
  folder: string;
  category: string;
  location: string | null;
  recorded_at: string | null;
  camera_specs: string | null;
  notes: string | null;
  is_featured: boolean;
  created_at: string;
}

interface R2FolderImage {
  key: string;
  name: string;
  folder: string;
  url: string;
}

interface R2FolderGroup {
  name: string;
  coverUrl: string;
  items: R2FolderImage[];
}

interface FolderBurstSession {
  folder: R2FolderGroup;
  originX: number;
  originY: number;
  activeIndex: number;
  phase: "burst" | "falling" | "viewer";
}

interface PolaroidScatterItem {
  id: string;
  url: string;
  caption: string;
  leftPct: number;
  topPct: number;
  widthPx: number;
  baseRot: number;
  swayRot: number;
  swayX: number;
  duration: number;
  delay: number;
}

const UI_COPY = {
  vi: {
    nav: {
      about: "Giới thiệu",
      works: "Thước phim",
      archive: "Khung hình",
      contact: "Liên hệ",
    },
    scroll: "Cuộn xuống",
    perspectiveLabel: "01 / Góc nhìn",
    perspectiveHeading: "Hình ảnh dẫn dắt bởi nhịp điệu, màu sắc và sự tĩnh lặng.",
    workflowLabel: "Thiết bị & Quy trình",
    clipsLabel: "02 / Thước phim chọn lọc",
    clipsHeading: "Khung hình điện ảnh",
    clipsNote:
      "Tuyển tập những thước phim hành trình, chuyển động ánh sáng và lát cắt đời thường được ghi lại theo dòng thời gian.",
    clipsLoading: "Đang tải thước phim...",
    clipsEmpty: "Chưa có clip nào trong kho lưu trữ.",
    framesLabel: "03 / Khung ảnh",
    framesHeading: "Khoảnh khắc tĩnh",
    framesNote:
      "Những bộ ảnh tĩnh lưu giữ khoảnh khắc, bố cục và sắc độ tại từng điểm dừng chân — chọn một bộ ảnh để mở trọn không gian xem.",
    framesLoading: "Đang tải trước các bộ ảnh...",
    framesEmpty: "Chưa có bộ ảnh nào.",
    openFolder: "Mở bộ ảnh",
    collabLabel: "04 / Hợp tác",
    collabHeading: "Cùng tạo nên những khung hình ấn tượng.",
    getInTouch: "Liên hệ ngay",
    rights: "Bảo lưu mọi quyền.",
    close: "Đóng",
    portraitPending: "Đang cập nhật chân dung",
    categoryMap: {
      cinematography: "Quay phim",
      photography: "Nhiếp ảnh",
    },
  },
  en: {
    nav: {
      about: "About",
      works: "Works",
      archive: "Picture Frame",
      contact: "Contact",
    },
    scroll: "Scroll",
    perspectiveLabel: "01 / The Perspective",
    perspectiveHeading: "Visuals driven by rhythm, color, and stillness.",
    workflowLabel: "Workflow & Setup",
    clipsLabel: "02 / Source Clips",
    clipsHeading: "Cinematic Shots",
    clipsNote:
      "A curated reel of travel sequences, shifting light, and everyday motion arranged chronologically.",
    clipsLoading: "Loading cinematic shots...",
    clipsEmpty: "No clips found in the archive yet.",
    framesLabel: "03 / Picture Frame",
    framesHeading: "Still Shots",
    framesNote:
      "Curated photo series preserving quiet compositions, textures, and color tones — select a collection to step inside.",
    framesLoading: "Preloading picture frames...",
    framesEmpty: "No picture collections found yet.",
    openFolder: "Open Collection",
    collabLabel: "04 / Collaboration",
    collabHeading: "Let’s create something visual.",
    getInTouch: "Get in Touch",
    rights: "All rights reserved.",
    close: "Close",
    portraitPending: "Portrait Pending",
    categoryMap: {
      cinematography: "Cinematography",
      photography: "Photography",
    },
  },
};

function getYoutubeOriginalThumbnail(youtubeId: string) {
  return `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg`;
}

function parseDateValue(row: YoutubeArchiveRow): {
  label: string;
  timestamp: number;
} {
  const raw = row.recorded_at || row.created_at;
  const parsed = Date.parse(raw);
  if (!Number.isNaN(parsed)) {
    const d = new Date(parsed);
    const yyyy = d.getUTCFullYear();
    const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(d.getUTCDate()).padStart(2, "0");
    return {
      label: row.recorded_at ? `${dd}/${mm}/${yyyy}` : String(yyyy),
      timestamp: parsed,
    };
  }
  return { label: "2026", timestamp: 0 };
}

function formatFolderTitle(rawName: string) {
  return rawName
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

/**
 * Quỹ đạo con rắn liên tục, không gãy khúc:
 * - Bắt đầu chính giữa Hero (startX = vw * 0.5, startY = vh * 0.48)
 * - Nhịp 1 (t: 0 -> 0.28): lượn hết sang biên trái
 * - Nhịp 2 (t: 0.28 -> 0.56): lượn hết sang biên phải
 * - Nhịp 3 (t: 0.56 -> 0.82): lượn hết sang biên trái lần 2
 * - Nhịp 4 (t: 0.82 -> 1.0): lượn tới góc dưới bên phải rồi bẻ ngang thành 1 hàng thẳng ở đáy
 */
function sampleSnakePath(u: number, vw: number, vh: number) {
  const startX = vw * 0.5;
  const startY = vh * 0.48;
  const leftEdgeX = Math.max(76, vw * 0.11);
  const rightEdgeX = Math.min(vw - 76, vw * 0.89);
  const cornerX = rightEdgeX;
  const bottomY = vh - 78;
  const turnPoint = 0.88;

  if (u <= turnPoint) {
    const t = u / turnPoint;
    const y = startY + (bottomY - startY) * Math.pow(t, 1.06);

    let x = startX;
    let rotate = 0;

    if (t < 0.28) {
      const localT = t / 0.28;
      const ease = 0.5 - 0.5 * Math.cos(localT * Math.PI);
      x = startX + (leftEdgeX - startX) * ease;
      rotate = -14 * Math.sin(localT * Math.PI);
    } else if (t < 0.56) {
      const localT = (t - 0.28) / 0.28;
      const ease = 0.5 - 0.5 * Math.cos(localT * Math.PI);
      x = leftEdgeX + (rightEdgeX - leftEdgeX) * ease;
      rotate = 14 * Math.sin(localT * Math.PI);
    } else if (t < 0.82) {
      const localT = (t - 0.56) / 0.26;
      const ease = 0.5 - 0.5 * Math.cos(localT * Math.PI);
      x = rightEdgeX + (leftEdgeX - rightEdgeX) * ease;
      rotate = -14 * Math.sin(localT * Math.PI);
    } else {
      const localT = (t - 0.82) / 0.18;
      const ease = 0.5 - 0.5 * Math.cos(localT * Math.PI);
      x = leftEdgeX + (cornerX - leftEdgeX) * ease;
      rotate = 12 * Math.sin(localT * Math.PI);
    }

    return { x, y, rotate };
  }

  const rowT = (u - turnPoint) / (1 - turnPoint);
  const horizontalTravel = Math.min(vw * 0.42, 380);
  const x = cornerX - rowT * horizontalTravel;
  const y = bottomY;
  return { x, y, rotate: 0 };
}

export default function PortfolioPage() {
  const [lang, setLang] = useState<LangMode>("vi");
  const [theme, setTheme] = useState<ThemeMode>("light");
  const t = UI_COPY[lang];
  const isDark = theme === "dark";

  const [selectedItem, setSelectedItem] = useState<SourceArchiveItem | null>(
    null
  );
  const [currentYear, setCurrentYear] = useState<string>("2026");
  const [isMobile, setIsMobile] = useState<boolean>(false);

  // State cho Cinematic Shots (YouTube archive từ Supabase)
  const [ytItems, setYtItems] = useState<SourceArchiveItem[]>([]);
  const [ytLoading, setYtLoading] = useState<boolean>(true);
  const [ytError, setYtError] = useState<string | null>(null);

  // State cho carousel tự chuyển & nhân đôi clip đầu xuống cuối khi hết vòng
  const [activeClipIndex, setActiveClipIndex] = useState<number>(0);
  const [instantReset, setInstantReset] = useState<boolean>(false);
  const [isCarouselPaused, setIsCarouselPaused] = useState<boolean>(false);
  const [slideStepVw, setSlideStepVw] = useState<number>(58);

  // State cho Picture Frame / Still Shots (lọc bỏ root)
  const [r2Folders, setR2Folders] = useState<R2FolderGroup[]>([]);
  const [allAvailableImages, setAllAvailableImages] = useState<R2FolderImage[]>(
    []
  );
  const [folderBurst, setFolderBurst] = useState<FolderBurstSession | null>(
    null
  );
  const [r2Loading, setR2Loading] = useState<boolean>(true);
  const [r2Error, setR2Error] = useState<string | null>(null);

  const pageRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const snakeNodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const snakeVeilRefs = useRef<(HTMLDivElement | null)[]>([]);
  const aboutSectionRef = useRef<HTMLElement>(null);
  const aboutCardRef = useRef<HTMLDivElement>(null);
  const aboutCopyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCurrentYear(String(new Date().getFullYear()));
  }, []);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      setSlideStepVw(mobile ? 74 : 58);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Lọc bỏ mọi ảnh thuộc thư mục root khỏi các bộ ảnh / course ảnh
  const nonRootImages = useMemo(
    () =>
      allAvailableImages.filter(
        (img) => img.folder.trim().toLowerCase() !== "root"
      ),
    [allAvailableImages]
  );

  // Các ảnh Polaroid ngẫu nhiên nằm ở tầng sau (z-[2]), thu nhỏ & dạt ra biên khi trên điện thoại
  const polaroidBackdropItems = useMemo<PolaroidScatterItem[]>(() => {
    const sourcePool =
      nonRootImages.length > 0 ? nonRootImages : allAvailableImages;
    if (sourcePool.length === 0) return [];

    const shuffled = [...sourcePool].sort(() => Math.random() - 0.5);
    const count = isMobile
      ? Math.min(6, Math.max(4, shuffled.length))
      : Math.min(8, Math.max(5, shuffled.length));

    const slots = isMobile
      ? [
          { leftPct: 3, topPct: 13, widthPx: 82, baseRot: -8 },
          { leftPct: 73, topPct: 14, widthPx: 84, baseRot: 8 },
          { leftPct: 4, topPct: 72, widthPx: 80, baseRot: 7 },
          { leftPct: 72, topPct: 73, widthPx: 82, baseRot: -9 },
          { leftPct: 24, topPct: 16, widthPx: 74, baseRot: 5 },
          { leftPct: 54, topPct: 76, widthPx: 76, baseRot: -6 },
        ]
      : [
          { leftPct: 6, topPct: 16, widthPx: 142, baseRot: -9 },
          { leftPct: 78, topPct: 18, widthPx: 148, baseRot: 8 },
          { leftPct: 9, topPct: 64, widthPx: 136, baseRot: 7 },
          { leftPct: 80, topPct: 66, widthPx: 140, baseRot: -10 },
          { leftPct: 22, topPct: 24, widthPx: 126, baseRot: 6 },
          { leftPct: 65, topPct: 26, widthPx: 128, baseRot: -7 },
          { leftPct: 24, topPct: 72, widthPx: 130, baseRot: -6 },
          { leftPct: 64, topPct: 74, widthPx: 132, baseRot: 9 },
        ];

    return Array.from({ length: count }, (_, idx) => {
      const img = shuffled[idx % shuffled.length];
      const slot = slots[idx % slots.length];
      const dir = idx % 2 === 0 ? 1 : -1;

      return {
        id: `${img.key}-polaroid-${idx}`,
        url: img.url,
        caption: formatFolderTitle(img.folder),
        leftPct: slot.leftPct + (isMobile ? 0 : Math.random() * 4 - 2),
        topPct: slot.topPct + (isMobile ? 0 : Math.random() * 4 - 2),
        widthPx: slot.widthPx,
        baseRot: slot.baseRot,
        swayRot: dir * (isMobile ? 4 : 5.5 + Math.random() * 4.5),
        swayX: dir * (isMobile ? 5 : 12 + Math.random() * 12),
        duration: 3.6 + Math.random() * 2.2,
        delay: idx * 0.22,
      };
    });
  }, [nonRootImages, allAvailableImages, isMobile]);

  // Luôn nhân bản vòng lặp để lúc nào cũng có ĐỦ ĐÚNG 7 HÌNH cho con rắn
  const snakeChainImages = useMemo(() => {
    const lead =
      allAvailableImages.find(
        (img) => /3939/i.test(img.name) || /3939/i.test(img.key)
      ) ||
      (PROFILE_DATA.avatar_r2_url
        ? {
            key: "lead-3939",
            name: "3939",
            folder: "lead",
            url: PROFILE_DATA.avatar_r2_url,
          }
        : nonRootImages[0] || null);

    if (!lead) return [];

    const followers = nonRootImages.filter(
      (img) => img.key !== lead.key && img.url !== lead.url
    );
    const pool = [lead, ...followers];

    return Array.from({ length: 7 }, (_, idx) => {
      const picked = pool[idx % pool.length];
      return {
        ...picked,
        renderKey: `${picked.key}-snake-${idx}`,
      };
    });
  }, [allAvailableImages, nonRootImages]);

  // Nhân đôi clip đầu tiên xuống cuối để khi chạy hết danh sách thì nối vòng mượt
  const loopedClips = useMemo(() => {
    if (ytItems.length <= 1) return ytItems;
    return [
      ...ytItems,
      {
        ...ytItems[0],
        id: `${ytItems[0].id}__clone_end`,
      },
    ];
  }, [ytItems]);

  // Video đang nằm ở tâm để làm phông nền full rõ nét phía sau section #works
  const activeBackdropClip = useMemo(() => {
    if (loopedClips.length === 0) return null;
    const safeIdx = Math.min(activeClipIndex, loopedClips.length - 1);
    return loopedClips[safeIdx] || loopedClips[0];
  }, [loopedClips, activeClipIndex]);

  // 1. Fetch danh sách video từ Supabase và sắp xếp theo ngày tháng
  useEffect(() => {
    let active = true;

    async function fetchYoutubeArchive() {
      setYtLoading(true);
      setYtError(null);

      try {
        const res = await fetch("/api/youtube-archive?folder=all", {
          cache: "no-store",
        });
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Không thể tải video từ Supabase");
        }

        const mapped: SourceArchiveItem[] = (data.items || [])
          .map((row: YoutubeArchiveRow) => {
            const dt = parseDateValue(row);
            return {
              id: row.id,
              title: row.title,
              category:
                row.category === "photography"
                  ? "photography"
                  : "cinematography",
              dateLabel: dt.label,
              recordedTimestamp: dt.timestamp,
              location: row.location || "Archive",
              description: row.notes || "",
              camera_specs: row.camera_specs || "YouTube Archive",
              thumbnail_url: getYoutubeOriginalThumbnail(row.youtube_id),
              youtube_id: row.youtube_id,
            };
          })
          .sort((a: SourceArchiveItem, b: SourceArchiveItem) => {
            if (b.recordedTimestamp !== a.recordedTimestamp) {
              return b.recordedTimestamp - a.recordedTimestamp;
            }
            return b.id.localeCompare(a.id);
          });

        if (active) {
          setYtItems(mapped);
          setActiveClipIndex(0);
        }
      } catch (err) {
        if (active) {
          setYtError(
            err instanceof Error ? err.message : "Lỗi kết nối Supabase"
          );
        }
      } finally {
        if (active) {
          setYtLoading(false);
        }
      }
    }

    fetchYoutubeArchive();
    return () => {
      active = false;
    };
  }, []);

  // 2. Fetch danh sách folder R2 (loại bỏ root khỏi các bộ ảnh) và PRELOAD trước toàn bộ hình ảnh
  useEffect(() => {
    let active = true;

    async function fetchAndPreloadR2() {
      setR2Loading(true);
      setR2Error(null);

      try {
        const res = await fetch("/api/r2-album", { cache: "no-store" });
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Không thể tải danh sách folder từ R2");
        }

        const rawFolders: R2FolderGroup[] = data.folders || [];
        const items: R2FolderImage[] = data.items || [];

        const filteredFolders = rawFolders.filter(
          (f) => f.name.trim().toLowerCase() !== "root"
        );

        if (active) {
          setR2Folders(filteredFolders);
          setAllAvailableImages(items);
        }

        if (typeof window !== "undefined") {
          items.forEach((img) => {
            const preloader = new window.Image();
            preloader.decoding = "async";
            preloader.src = img.url;
          });
        }
      } catch (err) {
        if (active) {
          setR2Error(
            err instanceof Error ? err.message : "Lỗi tải Picture Frame"
          );
        }
      } finally {
        if (active) {
          setR2Loading(false);
        }
      }
    }

    fetchAndPreloadR2();
    return () => {
      active = false;
    };
  }, []);

  // 3. Tự động chuyển clip sau mỗi 4.5 giây; khi đi tới bản nhân đôi cuối cùng thì reset mượt về clip 0
  useEffect(() => {
    if (
      ytItems.length <= 1 ||
      isCarouselPaused ||
      selectedItem ||
      folderBurst
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setInstantReset(false);
      setActiveClipIndex((prev) => prev + 1);
    }, 4500);

    return () => window.clearInterval(timer);
  }, [ytItems.length, isCarouselPaused, selectedItem, folderBurst]);

  useEffect(() => {
    if (ytItems.length <= 1) return;
    if (activeClipIndex === ytItems.length) {
      const resetTimeout = window.setTimeout(() => {
        setInstantReset(true);
        setActiveClipIndex(0);
      }, 650);
      return () => window.clearTimeout(resetTimeout);
    }
  }, [activeClipIndex, ytItems.length]);

  const handleStepClip = (targetIndex: number) => {
    if (ytItems.length <= 1) return;
    setInstantReset(false);
    const maxIndex = loopedClips.length - 1;
    const clamped = Math.max(0, Math.min(maxIndex, targetIndex));
    setActiveClipIndex(clamped);
  };

  // 4. Điều phối chuỗi animation khi mở folder
  useEffect(() => {
    if (!folderBurst) return;

    if (folderBurst.phase === "burst") {
      const fallTimer = window.setTimeout(() => {
        setFolderBurst((prev) =>
          prev ? { ...prev, phase: "falling" } : null
        );
      }, 720);
      return () => window.clearTimeout(fallTimer);
    }

    if (folderBurst.phase === "falling") {
      const settleTimer = window.setTimeout(() => {
        setFolderBurst((prev) => (prev ? { ...prev, phase: "viewer" } : null));
      }, 780);
      return () => window.clearTimeout(settleTimer);
    }
  }, [folderBurst?.phase]);

  useEffect(() => {
    if (!folderBurst) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setFolderBurst(null);
      } else if (e.key === "ArrowRight") {
        setFolderBurst((prev) => {
          if (!prev) return null;
          const next = (prev.activeIndex + 1) % prev.folder.items.length;
          return { ...prev, activeIndex: next };
        });
      } else if (e.key === "ArrowLeft") {
        setFolderBurst((prev) => {
          if (!prev) return null;
          const next =
            (prev.activeIndex - 1 + prev.folder.items.length) %
            prev.folder.items.length;
          return { ...prev, activeIndex: next };
        });
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [folderBurst]);

  const handleOpenFolderWithBurst = (
    folder: R2FolderGroup,
    e: React.MouseEvent<HTMLElement>
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setFolderBurst({
      folder,
      originX: rect.left + rect.width / 2,
      originY: rect.top + rect.height / 2,
      activeIndex: 0,
      phase: "burst",
    });
  };

  // 5. GSAP: Con rắn 7 hình mượt mà với lerp progress
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (progressBarRef.current) {
        gsap.to(progressBarRef.current, {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: pageRef.current,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.15,
          },
        });
      }

      gsap.fromTo(
        ".gsap-pop-out",
        {
          opacity: 0,
          y: 42,
          scale: 0.92,
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.95,
          stagger: 0.12,
          ease: "power4.out",
          clearProps: "transform",
        }
      );

      if (
        aboutSectionRef.current &&
        aboutCardRef.current &&
        aboutCopyRef.current
      ) {
        gsap.fromTo(
          aboutCardRef.current,
          { y: 40, rotate: -1.2 },
          {
            y: -18,
            rotate: 0.3,
            ease: "none",
            scrollTrigger: {
              trigger: aboutSectionRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.9,
            },
          }
        );

        gsap.fromTo(
          aboutCopyRef.current,
          { y: 28 },
          {
            y: -14,
            ease: "none",
            scrollTrigger: {
              trigger: aboutSectionRef.current,
              start: "top 85%",
              end: "center center",
              scrub: 0.9,
            },
          }
        );
      }

      if (!pageRef.current || snakeChainImages.length === 0) return;

      let targetScrollProgress = 0;
      let smoothedProgress = 0;
      let driftLeftOffset = 0;

      const st = ScrollTrigger.create({
        trigger: pageRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          targetScrollProgress = self.progress;
        },
      });

      const updateFrame = () => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;

        smoothedProgress += (targetScrollProgress - smoothedProgress) * 0.14;
        if (Math.abs(targetScrollProgress - smoothedProgress) < 0.0001) {
          smoothedProgress = targetScrollProgress;
        }
        const p = smoothedProgress;
        const total = snakeChainImages.length;

        const midW = Math.max(170, Math.min(vw / 3, 370));
        const midH = midW * 1.28;

        const bottomSmallW = vw < 640 ? 74 : 96;
        const bottomSmallH = vw < 640 ? 104 : 132;
        const gap = 14;
        const stepX = bottomSmallW + gap;
        const totalRowWidth = total * bottomSmallW + (total - 1) * gap;

        const wrapSpan = Math.max(vw + stepX, total * stepX);
        const leftExitBound = -bottomSmallW / 2;

        const bottomStripBlend = Math.max(0, Math.min(1, (p - 0.92) / 0.08));

        if (bottomStripBlend > 0.15) {
          driftLeftOffset = (driftLeftOffset + 0.55) % wrapSpan;
        } else {
          driftLeftOffset = 0;
        }

        const segmentLag = 0.036;
        const headU = Math.min(1, p * (1 + (total - 1) * segmentLag));

        snakeChainImages.forEach((_, idx) => {
          const el = snakeNodeRefs.current[idx];
          const veil = snakeVeilRefs.current[idx];
          if (!el) return;

          const nodeU = Math.max(0, Math.min(1, headU - idx * segmentLag));

          const cornerTurnT = Math.max(
            0,
            Math.min(1, (nodeU - 0.84) / 0.14)
          );

          const travelW = midW + (bottomSmallW - midW) * cornerTurnT;
          const travelH = midH + (bottomSmallH - midH) * cornerTurnT;

          const initialWidth = Math.min(vw * 0.84, 840);
          const initialHeight = initialWidth * 0.6;
          const rawMorph =
            idx === 0 ? Math.max(0, Math.min(1, p / 0.18)) : 1;
          const morphT = 0.5 - 0.5 * Math.cos(rawMorph * Math.PI);

          const curW =
            (initialWidth + (travelW - initialWidth) * morphT) *
              (1 - bottomStripBlend) +
            bottomSmallW * bottomStripBlend;
          const curH =
            (initialHeight + (travelH - initialHeight) * morphT) *
              (1 - bottomStripBlend) +
            bottomSmallH * bottomStripBlend;

          const pos = sampleSnakePath(nodeU, vw, vh);

          const lineStartX = (vw - totalRowWidth) / 2 + bottomSmallW / 2;
          const rawX = lineStartX + idx * stepX - driftLeftOffset;
          const wrappedOffset =
            (((rawX - leftExitBound) % wrapSpan) + wrapSpan) % wrapSpan;
          const lineCenterX = leftExitBound + wrappedOffset;
          const lineCenterY = vh - 78;

          const finalCenterX =
            pos.x * (1 - bottomStripBlend) + lineCenterX * bottomStripBlend;
          const finalCenterY =
            pos.y * (1 - bottomStripBlend) + lineCenterY * bottomStripBlend;
          const finalRotate =
            (idx === 0 ? pos.rotate * morphT : pos.rotate) *
            (1 - bottomStripBlend);

          let opacity = 1;
          let scale = 1;
          if (idx === 0) {
            opacity = 1;
            scale = 1;
          } else {
            const appearT = Math.max(
              0,
              Math.min(1, (headU - idx * segmentLag * 0.82) / 0.05)
            );
            opacity = Math.max(appearT, bottomStripBlend);
            scale = 0.45 + Math.max(appearT, bottomStripBlend) * 0.55;
          }

          if (veil) {
            const veilOpacity =
              p < 0.04
                ? 0.44
                : Math.max(0.28, 0.52 * (1 - bottomStripBlend * 0.35));
            veil.style.opacity = `${veilOpacity.toFixed(2)}`;
          }

          el.style.width = `${curW}px`;
          el.style.height = `${curH}px`;
          el.style.opacity = `${opacity}`;
          el.style.transform = `translate3d(${finalCenterX - curW / 2}px, ${
            finalCenterY - curH / 2
          }px, 0) rotate(${finalRotate}deg) scale(${scale})`;
        });
      };

      gsap.ticker.add(updateFrame);

      return () => {
        gsap.ticker.remove(updateFrame);
        st.kill();
      };
    }, pageRef);

    return () => ctx.revert();
  }, [snakeChainImages]);

  const getYoutubeEmbedUrl = (item: SourceArchiveItem) => {
    if (!item.youtube_id) return null;
    const startParam = item.start_seconds ? `&start=${item.start_seconds}` : "";
    return `https://www.youtube.com/embed/${item.youtube_id}?autoplay=1${startParam}`;
  };

  const burstCoverSlots = [
    { x: "-34vw", y: "-26vh", rot: -11, scale: 1.15 },
    { x: "0vw", y: "-28vh", rot: 4, scale: 1.18 },
    { x: "34vw", y: "-24vh", rot: 12, scale: 1.15 },
    { x: "-36vw", y: "4vh", rot: 8, scale: 1.18 },
    { x: "0vw", y: "2vh", rot: -3, scale: 1.25 },
    { x: "36vw", y: "6vh", rot: -9, scale: 1.18 },
    { x: "-30vw", y: "30vh", rot: -7, scale: 1.15 },
    { x: "4vw", y: "32vh", rot: 6, scale: 1.18 },
    { x: "33vw", y: "28vh", rot: 10, scale: 1.15 },
  ];

  const activeViewerImage =
    folderBurst?.folder.items[folderBurst.activeIndex] || null;

  return (
    <main
      ref={pageRef}
      className={`relative min-h-screen overflow-x-clip transition-colors duration-500 ${
        isDark
          ? "bg-[#161619] text-[#F2F1ED] selection:bg-[#F2F1ED] selection:text-[#161619]"
          : "bg-[#F6F4EF] text-[#111111] selection:bg-[#111111] selection:text-[#F6F4EF]"
      }`}
    >
      {/* LAYER 0: Lưới studio rõ nét trên cả Light lẫn Dark */}
      <div
        className="pointer-events-none fixed inset-0 z-0 opacity-65"
        style={{
          backgroundImage: isDark
            ? "linear-gradient(to right, rgba(255,255,255,0.065) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.065) 1px, transparent 1px)"
            : "linear-gradient(to right, rgba(17,17,17,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(17,17,17,0.05) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* LAYER 2: Các ảnh Polaroid đung đưa nằm ở đầu trang — PHÍA SAU con rắn (z-[5]) & PHÍA SAU chữ Hero (z-20) */}
      <div className="pointer-events-none absolute top-0 left-0 right-0 h-screen z-[2] overflow-hidden">
        {polaroidBackdropItems.map((pol) => (
          <motion.div
            key={pol.id}
            style={{
              left: `${pol.leftPct}%`,
              top: `${pol.topPct}%`,
              width: `${pol.widthPx}px`,
            }}
            initial={{ rotate: pol.baseRot, x: 0 }}
            animate={{
              rotate: [
                pol.baseRot - pol.swayRot,
                pol.baseRot + pol.swayRot,
                pol.baseRot - pol.swayRot,
              ],
              x: [-pol.swayX, pol.swayX, -pol.swayX],
            }}
            transition={{
              repeat: Infinity,
              duration: pol.duration,
              delay: pol.delay,
              ease: "easeInOut",
            }}
            className={`absolute p-1.5 sm:p-2 pb-3 sm:pb-5 rounded-sm border shadow-[0_14px_34px_rgba(0,0,0,0.14)] ${
              isMobile ? "opacity-45" : "opacity-60"
            } ${
              isDark
                ? "bg-[#222228]/95 border-white/15 text-[#F2F1ED]/80"
                : "bg-white/95 border-[#111111]/12 text-[#111111]/80"
            }`}
          >
            <div
              className={`aspect-square w-full overflow-hidden ${
                isDark ? "bg-[#2B2B33]" : "bg-[#EAE5DC]"
              }`}
            >
              <img
                src={pol.url}
                alt={pol.caption}
                className="h-full w-full object-cover"
              />
            </div>
            <p className="mt-1 sm:mt-1.5 text-[7px] sm:text-[9px] font-mono tracking-[0.12em] uppercase truncate text-center opacity-75">
              {pol.caption}
            </p>
          </motion.div>
        ))}
      </div>

      {/* LAYER 5: Con rắn nối đuôi đủ 7 hình (nằm TRÊN Polaroid z-[2] và DƯỚI chữ Hero z-20) */}
      <div className="pointer-events-none fixed inset-0 z-[5] overflow-hidden">
        {snakeChainImages.map((img, idx) => (
          <div
            key={img.renderKey}
            ref={(el) => {
              snakeNodeRefs.current[idx] = el;
            }}
            style={{
              opacity: idx === 0 ? 1 : 0,
              zIndex: snakeChainImages.length - idx,
            }}
            className={`absolute top-0 left-0 overflow-hidden rounded-2xl border p-1.5 shadow-[0_14px_38px_rgba(0,0,0,0.16)] will-change-transform ${
              isDark
                ? "border-white/15 bg-[#202025]"
                : "border-[#111111]/12 bg-white"
            }`}
          >
            <div className="relative h-full w-full overflow-hidden rounded-xl">
              <img
                src={img.url}
                alt={img.name}
                className="h-full w-full object-cover"
              />
              {/* Lớp phủ mỏng trùng màu nền */}
              <div
                ref={(el) => {
                  snakeVeilRefs.current[idx] = el;
                }}
                style={{ opacity: 0.44 }}
                className={`absolute inset-0 pointer-events-none transition-colors duration-500 ${
                  isDark ? "bg-[#161619]" : "bg-[#F6F4EF]"
                }`}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Thanh tiến trình cuộn trên cùng */}
      <div
        ref={progressBarRef}
        className={`fixed top-0 left-0 right-0 h-[3px] z-50 origin-left scale-x-0 pointer-events-none ${
          isDark ? "bg-[#F2F1ED]" : "bg-[#111111]"
        }`}
      />

      {/* Header editorial */}
      <header
        className={`fixed top-4 left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-6xl rounded-full border backdrop-blur-xl px-5 py-3 md:px-8 flex items-center justify-between gap-4 transition-colors duration-500 ${
          isDark
            ? "border-white/14 bg-[#1C1C21]/85 shadow-[0_12px_35px_rgba(0,0,0,0.35)]"
            : "border-[#111111]/15 bg-[#F6F4EF]/85 shadow-[0_12px_35px_rgba(17,17,17,0.08)]"
        }`}
      >
        <a
          href="#"
          className="text-xs md:text-sm font-semibold tracking-[0.18em] uppercase truncate"
        >
          M.M Photography
        </a>

        <nav
          className={`hidden md:flex items-center gap-6 text-[11px] font-medium tracking-[0.2em] uppercase ${
            isDark ? "text-[#F2F1ED]/70" : "text-[#111111]/70"
          }`}
        >
          <a
            href="#about"
            className={
              isDark
                ? "hover:text-white transition-colors"
                : "hover:text-[#111111] transition-colors"
            }
          >
            {t.nav.about}
          </a>
          <a
            href="#works"
            className={
              isDark
                ? "hover:text-white transition-colors"
                : "hover:text-[#111111] transition-colors"
            }
          >
            {t.nav.works}
          </a>
          <a
            href="#archive"
            className={
              isDark
                ? "hover:text-white transition-colors"
                : "hover:text-[#111111] transition-colors"
            }
          >
            {t.nav.archive}
          </a>
          <a
            href="#contact"
            className={
              isDark
                ? "hover:text-white transition-colors"
                : "hover:text-[#111111] transition-colors"
            }
          >
            {t.nav.contact}
          </a>
        </nav>

        <div className="flex items-center gap-4 shrink-0 text-[11px] font-semibold tracking-[0.2em] uppercase">
          <div className="flex items-center gap-1.5">
            {(["vi", "en"] as const).map((code, idx) => {
              const active = lang === code;
              return (
                <React.Fragment key={code}>
                  {idx > 0 && <span className="opacity-30">/</span>}
                  <button
                    type="button"
                    onClick={() => setLang(code)}
                    className={`relative py-0.5 transition-opacity cursor-pointer ${
                      active ? "opacity-100" : "opacity-40 hover:opacity-75"
                    }`}
                  >
                    {code.toUpperCase()}
                    {active && (
                      <motion.span
                        layoutId="lang-underline"
                        className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] ${
                          isDark ? "bg-[#F2F1ED]" : "bg-[#111111]"
                        }`}
                      />
                    )}
                  </button>
                </React.Fragment>
              );
            })}
          </div>

          <span className="h-3.5 w-[1px] bg-current opacity-20" />

          <button
            type="button"
            onClick={() =>
              setTheme((prev) => (prev === "light" ? "dark" : "light"))
            }
            className="inline-flex items-center gap-2 py-0.5 opacity-80 hover:opacity-100 transition-opacity cursor-pointer"
          >
            <span
              className={`h-2 w-2 rounded-full transition-colors ${
                isDark ? "bg-amber-300" : "bg-[#111111]"
              }`}
            />
            <span>{isDark ? "Dark" : "Light"}</span>
          </button>
        </div>
      </header>

      {/* LAYER 20: HERO SECTION — NẰM TRÊN CẢ POLAROID & CON RẮN, KHÔNG BỊ ĐÈ CHỮ */}
      <section className="relative z-20 min-h-screen w-full flex flex-col items-center justify-center px-6 pt-20 pb-24 text-center overflow-hidden">
        <div className="max-w-4xl flex flex-col items-center justify-center">
          <div
            className={`gsap-pop-out inline-flex items-center gap-2 rounded-full border backdrop-blur-md px-3.5 sm:px-4 py-1.5 mb-4 sm:mb-5 text-[10px] sm:text-[11px] font-semibold tracking-[0.2em] sm:tracking-[0.26em] uppercase shadow-xs max-w-[90vw] ${
              isDark
                ? "border-white/15 bg-[#202026]/90 text-[#F2F1ED]"
                : "border-[#111111]/15 bg-[#F6F4EF]/95 text-[#111111]"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span className="leading-snug">{PROFILE_DATA.role[lang]}</span>
          </div>

          <h1
            className={`gsap-pop-out text-5xl sm:text-7xl md:text-8xl font-semibold tracking-[-0.04em] leading-[0.98] ${
              isDark
                ? "text-[#F2F1ED] drop-shadow-[0_4px_24px_rgba(22,22,25,0.95)]"
                : "text-[#111111] drop-shadow-[0_4px_24px_rgba(246,244,239,0.98)]"
            }`}
          >
            {PROFILE_DATA.name}
          </h1>

          <p
            className={`gsap-pop-out mt-4 sm:mt-5 max-w-xl mx-auto px-2 text-sm sm:text-base md:text-lg font-normal leading-relaxed ${
              isDark
                ? "text-[#F2F1ED]/90 drop-shadow-[0_2px_12px_rgba(22,22,25,0.9)]"
                : "text-[#111111]/90 drop-shadow-[0_2px_12px_rgba(246,244,239,0.95)]"
            }`}
          >
            {PROFILE_DATA.tagline[lang]}
          </p>
        </div>

        <a
          href="#works"
          className={`gsap-pop-out absolute bottom-7 sm:bottom-10 left-1/2 -translate-x-1/2 z-20 inline-flex flex-col items-center gap-1.5 text-[10px] sm:text-[11px] font-semibold tracking-[0.28em] uppercase transition-colors ${
            isDark
              ? "text-[#F2F1ED]/75 hover:text-white"
              : "text-[#111111]/75 hover:text-[#111111]"
          }`}
        >
          <span>{t.scroll}</span>
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
          >
            <ArrowDown className="w-4 h-4" />
          </motion.div>
        </a>
      </section>

      {/* 2. 01 / THE PERSPECTIVE */}
      <section
        ref={aboutSectionRef}
        id="about"
        className={`relative z-10 max-w-6xl mx-auto px-6 md:px-12 py-24 md:py-32 border-t ${
          isDark ? "border-white/12" : "border-[#111111]/10"
        }`}
      >
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-12 items-center">
          <div ref={aboutCardRef} className="md:col-span-6">
            <div
              className={`relative aspect-[4/3] overflow-hidden rounded-3xl backdrop-blur-xs border p-3 shadow-[0_20px_50px_rgba(0,0,0,0.14)] flex items-center justify-center ${
                isDark
                  ? "bg-[#1D1D22]/95 border-white/14"
                  : "bg-white/95 border-[#111111]/15"
              }`}
            >
              <div
                className={`relative h-full w-full overflow-hidden rounded-2xl flex items-center justify-center ${
                  isDark ? "bg-[#26262D]" : "bg-[#EAE5DC]"
                }`}
              >
                {PROFILE_DATA.avatar_r2_url ? (
                  <img
                    src={PROFILE_DATA.avatar_r2_url}
                    alt={PROFILE_DATA.name}
                    className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-105"
                  />
                ) : (
                  <span className="text-xs tracking-[0.24em] uppercase opacity-50">
                    {t.portraitPending}
                  </span>
                )}
                <div
                  className={`absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] font-medium tracking-[0.18em] uppercase backdrop-blur-md border px-3.5 py-2 rounded-xl ${
                    isDark
                      ? "text-[#F2F1ED] bg-[#161619]/85 border-white/14"
                      : "text-[#111111] bg-[#F6F4EF]/90 border-[#111111]/10"
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" />
                    {PROFILE_DATA.location[lang]}
                  </span>
                  <span className="font-mono">24 FPS</span>
                </div>
              </div>
            </div>
          </div>

          <div ref={aboutCopyRef} className="md:col-span-6 space-y-6">
            <p
              className={`text-xs font-semibold tracking-[0.28em] uppercase ${
                isDark ? "text-[#F2F1ED]/55" : "text-[#111111]/55"
              }`}
            >
              {t.perspectiveLabel}
            </p>
            <h2 className="text-3xl md:text-5xl font-semibold tracking-[-0.03em] leading-[1.08]">
              {t.perspectiveHeading}
            </h2>
            <p
              className={`text-base md:text-lg leading-relaxed ${
                isDark ? "text-[#F2F1ED]/80" : "text-[#111111]/80"
              }`}
            >
              {PROFILE_DATA.bio[lang]}
            </p>

            <div
              className={`pt-5 border-t ${
                isDark ? "border-white/12" : "border-[#111111]/10"
              }`}
            >
              <p
                className={`text-xs font-semibold tracking-[0.22em] uppercase mb-3.5 ${
                  isDark ? "text-[#F2F1ED]/55" : "text-[#111111]/55"
                }`}
              >
                {t.workflowLabel}
              </p>
              <div className="flex flex-wrap gap-2">
                {PROFILE_DATA.gear[lang].map((item) => (
                  <span
                    key={item}
                    className={`text-xs font-medium border px-3.5 py-1.5 rounded-full transition-colors ${
                      isDark
                        ? "text-[#F2F1ED] bg-white/[0.06] hover:bg-white/[0.12] border-white/14"
                        : "text-[#111111] bg-white/90 hover:bg-[#EAE5DC] border-[#111111]/15"
                    }`}
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. 02 / SOURCE CLIPS — THUMBNAIL NỀN FULL RÕ NÉT, KHÔNG BLUR, PHỦ KÍN CẢ KHUNG VIDEO */}
      <section
        id="works"
        onMouseEnter={() => setIsCarouselPaused(true)}
        onMouseLeave={() => setIsCarouselPaused(false)}
        className={`relative z-10 w-full py-20 md:py-28 border-t overflow-hidden ${
          isDark ? "border-white/12" : "border-[#111111]/10"
        }`}
      >
        <AnimatePresence mode="wait">
          {activeBackdropClip && (
            <motion.div
              key={activeBackdropClip.id}
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
            >
              <img
                src={activeBackdropClip.thumbnail_url}
                alt={activeBackdropClip.title}
                onError={(e) => {
                  if (activeBackdropClip.youtube_id) {
                    const fallback = `https://img.youtube.com/vi/${activeBackdropClip.youtube_id}/hqdefault.jpg`;
                    if (e.currentTarget.src !== fallback) {
                      e.currentTarget.src = fallback;
                    }
                  }
                }}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-black/40" />
            </motion.div>
          )}
        </AnimatePresence>

        <div
          className={`max-w-6xl mx-auto px-6 md:px-12 mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-6 ${
            activeBackdropClip ? "text-[#F6F4EF]" : ""
          }`}
        >
          <div className="max-w-2xl">
            <p
              className={`text-xs font-semibold tracking-[0.28em] uppercase mb-2.5 ${
                activeBackdropClip
                  ? "text-white/75"
                  : isDark
                  ? "text-[#F2F1ED]/65"
                  : "text-[#111111]/65"
              }`}
            >
              {t.clipsLabel}
            </p>
            <h2 className="text-3xl md:text-5xl font-semibold tracking-[-0.03em] drop-shadow-xs">
              {t.clipsHeading}
            </h2>
            <p
              className={`mt-3 text-sm md:text-base leading-relaxed ${
                activeBackdropClip
                  ? "text-white/85"
                  : isDark
                  ? "text-[#F2F1ED]/80"
                  : "text-[#111111]/80"
              }`}
            >
              {t.clipsNote}
            </p>
          </div>

          {ytItems.length > 1 && (
            <div className="flex items-center gap-2 shrink-0">
              {ytItems.map((clip, idx) => {
                const isActive = activeClipIndex % ytItems.length === idx;
                return (
                  <button
                    key={clip.id}
                    type="button"
                    aria-label={`Go to ${clip.title}`}
                    onClick={() => handleStepClip(idx)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      isActive
                        ? activeBackdropClip || isDark
                          ? "w-8 bg-white"
                          : "w-8 bg-[#111111]"
                        : activeBackdropClip || isDark
                        ? "w-2 bg-white/40 hover:bg-white/75"
                        : "w-2 bg-[#111111]/30 hover:bg-[#111111]/60"
                    }`}
                  />
                );
              })}
            </div>
          )}
        </div>

        {ytLoading && (
          <p className="max-w-6xl mx-auto px-6 md:px-12 text-xs font-medium tracking-[0.2em] uppercase opacity-65">
            {t.clipsLoading}
          </p>
        )}

        {ytError && (
          <p className="max-w-6xl mx-auto px-6 md:px-12 text-sm text-red-500">
            {ytError}
          </p>
        )}

        {!ytLoading && !ytError && loopedClips.length === 0 && (
          <p className="max-w-6xl mx-auto px-6 md:px-12 text-sm opacity-65">
            {t.clipsEmpty}
          </p>
        )}

        {!ytLoading && !ytError && loopedClips.length > 0 && (
          <div className="relative w-full py-10 md:py-14">
            <div
              className="flex items-center"
              style={{
                transform: `translateX(calc(50vw - ${
                  activeClipIndex * slideStepVw
                }vw - ${slideStepVw / 2}vw))`,
                transition: instantReset
                  ? "none"
                  : "transform 650ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              {loopedClips.map((item, idx) => {
                const isCenter = idx === activeClipIndex;
                return (
                  <div
                    key={item.id}
                    style={{ width: `${slideStepVw}vw` }}
                    className="shrink-0 px-3 sm:px-6"
                  >
                    <CinematicShotCard
                      item={item}
                      isCenter={isCenter}
                      isDark={isDark}
                      hasPhotoBackdrop={Boolean(activeBackdropClip)}
                      onClick={() => {
                        if (isCenter) {
                          setSelectedItem(item);
                        } else {
                          handleStepClip(idx);
                        }
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* 3B. 03 / PICTURE FRAME — STILL SHOTS */}
      <section
        id="archive"
        className={`relative z-10 max-w-6xl mx-auto px-6 md:px-12 py-20 md:py-28 border-t ${
          isDark ? "border-white/12" : "border-[#111111]/10"
        }`}
      >
        <div className="max-w-2xl mb-10">
          <p
            className={`text-xs font-semibold tracking-[0.28em] uppercase mb-2.5 flex items-center gap-2 ${
              isDark ? "text-[#F2F1ED]/55" : "text-[#111111]/55"
            }`}
          >
            <FolderOpen className="w-3.5 h-3.5" />
            <span>{t.framesLabel}</span>
          </p>
          <h2 className="text-3xl md:text-5xl font-semibold tracking-[-0.03em]">
            {t.framesHeading}
          </h2>
          <p
            className={`mt-3 text-sm md:text-base leading-relaxed ${
              isDark ? "text-[#F2F1ED]/70" : "text-[#111111]/70"
            }`}
          >
            {t.framesNote}
          </p>
        </div>

        {r2Loading && (
          <p className="text-xs font-medium tracking-[0.2em] uppercase opacity-65">
            {t.framesLoading}
          </p>
        )}

        {r2Error && <p className="text-sm text-red-500">{r2Error}</p>}

        {!r2Loading && !r2Error && (
          <>
            {r2Folders.length === 0 ? (
              <p className="text-sm opacity-65">{t.framesEmpty}</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {r2Folders.map((folder, idx) => (
                  <motion.article
                    key={folder.name}
                    whileHover={{ y: -6, rotate: idx % 2 === 0 ? 0.6 : -0.6 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    onClick={(e) => handleOpenFolderWithBurst(folder, e)}
                    className="group cursor-pointer relative"
                  >
                    <div
                      className={`mx-4 h-3 rounded-t-2xl border-x border-t ${
                        isDark
                          ? "border-white/14 bg-[#24242A]"
                          : "border-[#111111]/15 bg-[#EAE5DC]"
                      }`}
                    />
                    <div
                      className={`overflow-hidden rounded-3xl border p-3 shadow-[0_14px_38px_rgba(0,0,0,0.12)] group-hover:shadow-[0_22px_50px_rgba(0,0,0,0.2)] transition-shadow ${
                        isDark
                          ? "bg-[#1D1D22] border-white/14"
                          : "bg-white border-[#111111]/15"
                      }`}
                    >
                      <div
                        className={`relative aspect-[16/10] w-full overflow-hidden rounded-2xl ${
                          isDark ? "bg-[#26262D]" : "bg-[#EAE5DC]"
                        }`}
                      >
                        <img
                          src={folder.coverUrl}
                          alt={folder.name}
                          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[#F6F4EF]">
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.14em] uppercase">
                            <FolderOpen className="w-3.5 h-3.5" />
                            <span>{t.openFolder}</span>
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-black/75 backdrop-blur-md px-2.5 py-1 text-[11px] font-mono">
                            <Images className="w-3 h-3" />
                            <span>{folder.items.length}</span>
                          </span>
                        </div>
                      </div>

                      <div className="pt-3.5 pb-1 px-1.5 flex items-center justify-between">
                        <h3 className="text-base font-semibold tracking-tight">
                          {formatFolderTitle(folder.name)}
                        </h3>
                        <ArrowUpRight className="w-4 h-4 opacity-60 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}
          </>
        )}
      </section>

      {/* 4. FOOTER */}
      <footer
        id="contact"
        className={`relative z-10 max-w-6xl mx-auto px-6 md:px-12 pt-20 pb-48 border-t ${
          isDark ? "border-white/12" : "border-[#111111]/10"
        }`}
      >
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-8">
          <div>
            <p
              className={`text-xs font-semibold tracking-[0.28em] uppercase mb-2.5 ${
                isDark ? "text-[#F2F1ED]/55" : "text-[#111111]/55"
              }`}
            >
              {t.collabLabel}
            </p>
            <h2 className="text-3xl md:text-5xl font-semibold tracking-[-0.03em]">
              {t.collabHeading}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${PROFILE_DATA.socials.email}`}
              className={`inline-flex items-center gap-2 px-5 py-3 rounded-full text-xs font-medium tracking-[0.18em] uppercase transition-colors ${
                isDark
                  ? "bg-[#F2F1ED] text-[#161619] hover:bg-white"
                  : "bg-[#111111] text-[#F6F4EF] hover:bg-[#27272a]"
              }`}
            >
              <Mail className="w-4 h-4" />
              {t.getInTouch}
            </a>
            <a
              href={PROFILE_DATA.socials.instagram}
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center gap-1.5 px-5 py-3 rounded-full border text-xs font-medium tracking-[0.18em] uppercase transition-colors ${
                isDark
                  ? "border-white/20 bg-white/[0.06] text-[#F2F1ED] hover:bg-white/[0.12]"
                  : "border-[#111111]/20 bg-white text-[#111111] hover:bg-[#EAE5DC]"
              }`}
            >
              Instagram
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div
          className={`mt-14 pt-8 border-t flex items-center justify-between text-xs ${
            isDark
              ? "border-white/12 text-[#F2F1ED]/55"
              : "border-[#111111]/10 text-[#111111]/55"
          }`}
        >
          <span>
            © {currentYear} M.M Photography. {t.rights}
          </span>
        </div>
      </footer>

      {/* FULL-SCREEN STILL SHOT VIEWER + HIỆU ỨNG PHÓNG RA TỪ FOLDER */}
      <AnimatePresence>
        {folderBurst && activeViewerImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 bg-[#121215]/95 backdrop-blur-2xl text-[#F2F1ED] flex flex-col justify-between overflow-hidden"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{
                opacity: folderBurst.phase === "burst" ? 0 : 1,
                scale: folderBurst.phase === "burst" ? 0.96 : 1,
              }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 h-full w-full flex flex-col justify-between p-4 sm:p-8"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.26em] uppercase text-[#F2F1ED]/55">
                    {formatFolderTitle(folderBurst.folder.name)} ·{" "}
                    {folderBurst.activeIndex + 1} /{" "}
                    {folderBurst.folder.items.length}
                  </p>
                  <h3 className="text-base sm:text-xl font-medium text-[#F2F1ED] mt-0.5 truncate max-w-[70vw]">
                    {activeViewerImage.name}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setFolderBurst(null)}
                  className="inline-flex items-center gap-2 rounded-full bg-white/10 hover:bg-white hover:text-[#161619] border border-white/15 px-4 py-2 text-xs font-medium tracking-[0.16em] uppercase transition-colors cursor-pointer"
                >
                  <span>{t.close}</span>
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="relative flex-1 my-4 flex items-center justify-center overflow-hidden">
                {folderBurst.folder.items.length > 1 && (
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() =>
                      setFolderBurst((prev) =>
                        prev
                          ? {
                              ...prev,
                              activeIndex:
                                (prev.activeIndex -
                                  1 +
                                  prev.folder.items.length) %
                                prev.folder.items.length,
                            }
                          : null
                      )
                    }
                    className="absolute left-2 sm:left-4 z-20 p-3 rounded-full bg-black/55 hover:bg-white hover:text-[#161619] border border-white/15 backdrop-blur-md transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                )}

                <img
                  key={activeViewerImage.key}
                  src={activeViewerImage.url}
                  alt={activeViewerImage.name}
                  className="max-h-[72vh] max-w-[90vw] w-auto h-auto object-contain rounded-2xl shadow-[0_30px_90px_rgba(0,0,0,0.75)]"
                />

                {folderBurst.folder.items.length > 1 && (
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() =>
                      setFolderBurst((prev) =>
                        prev
                          ? {
                              ...prev,
                              activeIndex:
                                (prev.activeIndex + 1) %
                                prev.folder.items.length,
                            }
                          : null
                      )
                    }
                    className="absolute right-2 sm:right-4 z-20 p-3 rounded-full bg-black/55 hover:bg-white hover:text-[#161619] border border-white/15 backdrop-blur-md transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                )}
              </div>

              <div className="flex items-center justify-center gap-2.5 overflow-x-auto py-1">
                {folderBurst.folder.items.map((thumb, idx) => {
                  const selected = idx === folderBurst.activeIndex;
                  return (
                    <button
                      key={thumb.key}
                      type="button"
                      onClick={() =>
                        setFolderBurst((prev) =>
                          prev ? { ...prev, activeIndex: idx } : null
                        )
                      }
                      className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border transition-all cursor-pointer ${
                        selected
                          ? "border-white scale-105 opacity-100"
                          : "border-white/15 opacity-45 hover:opacity-80"
                      }`}
                    >
                      <img
                        src={thumb.url}
                        alt={thumb.name}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            </motion.div>

            {folderBurst.phase !== "viewer" && (
              <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
                {Array.from({ length: 9 }).map((_, idx) => {
                  const img =
                    folderBurst.folder.items[
                      idx % folderBurst.folder.items.length
                    ];
                  const slot = burstCoverSlots[idx % burstCoverSlots.length];
                  const isFalling = folderBurst.phase === "falling";

                  return (
                    <motion.div
                      key={`${img.key}-burst-${idx}`}
                      initial={{
                        left: folderBurst.originX,
                        top: folderBurst.originY,
                        x: "-50%",
                        y: "-50%",
                        scale: 0.15,
                        rotate: (idx % 2 === 0 ? -1 : 1) * 18,
                        opacity: 0.2,
                      }}
                      animate={
                        isFalling
                          ? {
                              left: "50%",
                              top: "50%",
                              x: `calc(-50% + ${slot.x})`,
                              y: "118vh",
                              scale: slot.scale * 0.92,
                              rotate: slot.rot + (idx % 2 === 0 ? -24 : 26),
                              opacity: 0,
                            }
                          : {
                              left: "50%",
                              top: "50%",
                              x: `calc(-50% + ${slot.x})`,
                              y: `calc(-50% + ${slot.y})`,
                              scale: slot.scale,
                              rotate: slot.rot,
                              opacity: 1,
                            }
                      }
                      transition={
                        isFalling
                          ? {
                              duration: 0.72,
                              delay: idx * 0.035,
                              ease: [0.55, 0.06, 0.68, 0.19],
                            }
                          : {
                              duration: 0.52,
                              delay: idx * 0.025,
                              ease: [0.16, 1, 0.3, 1],
                            }
                      }
                      className="fixed w-[42vw] sm:w-[36vw] aspect-[16/10] overflow-hidden rounded-2xl border-2 border-white/80 bg-white p-1.5 shadow-[0_28px_80px_rgba(0,0,0,0.65)]"
                    >
                      <img
                        src={img.url}
                        alt={img.name}
                        className="h-full w-full object-cover rounded-xl"
                      />
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* LIGHTBOX MODAL CHO CINEMATIC SHOTS (YOUTUBE) */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedItem(null)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 md:p-10"
          >
            <motion.div
              initial={{ scale: 0.95, y: 14, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 14, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className={`relative w-full max-w-5xl border rounded-3xl overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.55)] ${
                isDark
                  ? "bg-[#1C1C21] text-[#F2F1ED] border-white/14"
                  : "bg-[#F6F4EF] text-[#111111] border-[#111111]/15"
              }`}
            >
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className={`absolute top-4 right-4 z-20 p-2.5 rounded-full cursor-pointer ${
                  isDark
                    ? "bg-[#F2F1ED] text-[#161619] hover:bg-white"
                    : "bg-[#111111] text-[#F6F4EF] hover:bg-[#27272a]"
                }`}
              >
                <X className="w-5 h-5" />
              </button>

              <div className="aspect-video w-full bg-black flex items-center justify-center">
                {selectedItem.youtube_id ? (
                  <iframe
                    src={getYoutubeEmbedUrl(selectedItem) || undefined}
                    title={selectedItem.title}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <img
                    src={selectedItem.thumbnail_url}
                    alt={selectedItem.title}
                    className="h-full w-full object-contain"
                  />
                )}
              </div>

              <div className="p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 text-xs font-semibold tracking-[0.18em] uppercase opacity-55 mb-1.5">
                    <span>{t.categoryMap[selectedItem.category]}</span>
                    <span>•</span>
                    <span>{selectedItem.location}</span>
                    <span>•</span>
                    <span>{selectedItem.dateLabel}</span>
                  </div>
                  <h3 className="text-xl md:text-2xl font-semibold">
                    {selectedItem.title}
                  </h3>
                  <p className="mt-2 text-sm opacity-75 max-w-2xl">
                    {selectedItem.description}
                  </p>
                </div>

                <div
                  className={`shrink-0 flex items-center gap-2 text-xs font-medium border px-4 py-2.5 rounded-full ${
                    isDark
                      ? "bg-white/[0.06] border-white/14 text-[#F2F1ED]"
                      : "bg-white border-[#111111]/15 text-[#111111]"
                  }`}
                >
                  <Aperture className="w-4 h-4" />
                  <span>{selectedItem.camera_specs}</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

function CinematicShotCard({
  item,
  isCenter,
  isDark,
  hasPhotoBackdrop,
  onClick,
}: {
  item: SourceArchiveItem;
  isCenter: boolean;
  isDark: boolean;
  hasPhotoBackdrop: boolean;
  onClick: () => void;
}) {
  return (
    <article
      onClick={onClick}
      className={`group cursor-pointer transition-all duration-500 ease-out will-change-transform ${
        isCenter
          ? "scale-[1.14] md:scale-[1.2] opacity-100 z-20"
          : "scale-[0.74] md:scale-[0.78] opacity-55 hover:opacity-85 z-10"
      }`}
    >
      <div
        className={`relative rounded-3xl border p-3 md:p-3.5 transition-shadow duration-500 ${
          isCenter
            ? isDark
              ? "border-white/30 bg-[#1D1D22] shadow-[0_28px_80px_rgba(0,0,0,0.65)]"
              : "border-white/60 bg-white shadow-[0_28px_80px_rgba(0,0,0,0.45)]"
            : isDark
            ? "border-white/15 bg-[#1D1D22] shadow-[0_14px_34px_rgba(0,0,0,0.28)]"
            : "border-white/40 bg-white shadow-[0_14px_34px_rgba(0,0,0,0.22)]"
        }`}
      >
        <div
          className={`relative aspect-[16/10] overflow-hidden rounded-2xl ${
            isDark ? "bg-[#26262D]" : "bg-[#EAE5DC]"
          }`}
        >
          <img
            src={item.thumbnail_url}
            alt={item.title}
            onError={(e) => {
              if (item.youtube_id) {
                const fallback = `https://img.youtube.com/vi/${item.youtube_id}/hqdefault.jpg`;
                if (e.currentTarget.src !== fallback) {
                  e.currentTarget.src = fallback;
                }
              }
            }}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />

          <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
            <div
              className={`rounded-full border flex items-center justify-center transition-all duration-300 shadow-xl ${
                isCenter
                  ? isDark
                    ? "w-16 h-16 border-white/30 bg-[#161619]/90 text-[#F2F1ED] group-hover:bg-[#F2F1ED] group-hover:text-[#161619] group-hover:scale-110"
                    : "w-16 h-16 border-[#111111]/25 bg-[#F6F4EF]/95 text-[#111111] group-hover:bg-[#111111] group-hover:text-[#F6F4EF] group-hover:scale-110"
                  : isDark
                  ? "w-11 h-11 border-white/20 bg-[#161619]/75 text-[#F2F1ED]/80"
                  : "w-11 h-11 border-[#111111]/20 bg-[#F6F4EF]/80 text-[#111111]/80"
              }`}
            >
              <Play className="w-6 h-6 fill-current ml-0.5" />
            </div>
          </div>
        </div>
      </div>

      <div
        className={`mt-4 px-1 flex items-start justify-between gap-4 transition-opacity duration-300 ${
          hasPhotoBackdrop ? "text-[#F6F4EF] drop-shadow-xs" : ""
        } ${isCenter ? "opacity-100" : "opacity-75"}`}
      >
        <div>
          <h3 className="text-base md:text-xl font-semibold tracking-tight group-hover:underline">
            {item.title}
          </h3>
          <p className="text-xs md:text-sm opacity-80 mt-1">
            {item.location} — {item.camera_specs}
          </p>
        </div>
        <span className="text-xs opacity-80 font-mono shrink-0">
          {item.dateLabel}
        </span>
      </div>
    </article>
  );
}