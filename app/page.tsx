"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Play,
  Camera,
  Film,
  ArrowDown,
  X,
  MapPin,
  Aperture,
  Mail,
  ArrowUpRight,
  FolderOpen,
  Sparkles,
} from "lucide-react";
import { PROFILE_DATA } from "./data/portfolio";

gsap.registerPlugin(ScrollTrigger);

type ArchiveCategory = "all" | "cinematography" | "photography";

interface SourceArchiveItem {
  id: string;
  title: string;
  category: "cinematography" | "photography";
  year: string;
  location: string;
  description: string;
  camera_specs: string;
  thumbnail_url: string;
  youtube_id?: string;
  start_seconds?: number;
  aspect_ratio?: "wide" | "landscape";
}

interface YoutubeArchiveRow {
  id: string;
  title: string;
  youtube_url: string;
  youtube_id: string;
  thumbnail_url: string | null;
  folder: string;
  category: string;
  location: string | null;
  year: string | null;
  camera_specs: string | null;
  notes: string | null;
  is_featured: boolean;
}

interface R2FolderImage {
  key: string;
  name: string;
  url: string;
}

const R2_FOLDERS = [
  { label: "Senery Vibe", value: "seneryvibe" },
  { label: "Root (Bucket)", value: "root" },
];

export default function PortfolioPage() {
  const [activeFilter, setActiveFilter] = useState<ArchiveCategory>("all");
  const [selectedItem, setSelectedItem] = useState<SourceArchiveItem | null>(
    null
  );

  // State cho video từ Supabase (youtube_archive)
  const [ytItems, setYtItems] = useState<SourceArchiveItem[]>([]);
  const [ytLoading, setYtLoading] = useState<boolean>(true);
  const [ytError, setYtError] = useState<string | null>(null);

  // State cho phần chọn folder ảnh trên Cloudflare R2
  const [selectedFolder, setSelectedFolder] = useState<string>("seneryvibe");
  const [folderImages, setFolderImages] = useState<R2FolderImage[]>([]);
  const [folderLoading, setFolderLoading] = useState<boolean>(false);
  const [folderError, setFolderError] = useState<string | null>(null);

  const pageRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const heroVisualRef = useRef<HTMLDivElement>(null);
  const heroTitleRef = useRef<HTMLDivElement>(null);
  const aboutSectionRef = useRef<HTMLElement>(null);
  const aboutCardRef = useRef<HTMLDivElement>(null);
  const aboutCopyRef = useRef<HTMLDivElement>(null);
  const worksGridRef = useRef<HTMLDivElement>(null);

  const filteredItems =
    activeFilter === "all"
      ? ytItems
      : ytItems.filter((item) => item.category === activeFilter);

  const featuredVisualUrl =
    folderImages[0]?.url || ytItems[0]?.thumbnail_url || "";

  // 1. Fetch danh sách video từ Supabase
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

        const mapped: SourceArchiveItem[] = (data.items || []).map(
          (row: YoutubeArchiveRow, idx: number) => ({
            id: row.id,
            title: row.title,
            category:
              row.category === "photography" ? "photography" : "cinematography",
            year: row.year || "2026",
            location: row.location || "Archive",
            description: row.notes || "",
            camera_specs: row.camera_specs || "YouTube Archive",
            thumbnail_url:
              row.thumbnail_url ||
              `https://img.youtube.com/vi/${row.youtube_id}/maxresdefault.jpg`,
            youtube_id: row.youtube_id,
            aspect_ratio: row.is_featured || idx === 0 ? "wide" : "landscape",
          })
        );

        if (active) {
          setYtItems(mapped);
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

  // 2. Fetch danh sách ảnh theo folder R2 mỗi khi đổi folder
  useEffect(() => {
    let active = true;

    async function fetchFolderImages() {
      setFolderLoading(true);
      setFolderError(null);

      try {
        const res = await fetch(
          `/api/r2-album?folder=${encodeURIComponent(selectedFolder)}`,
          { cache: "no-store" }
        );
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Không thể tải ảnh từ R2");
        }

        if (active) {
          setFolderImages(data.items || []);
        }
      } catch (err) {
        if (active) {
          setFolderError(err instanceof Error ? err.message : "Lỗi tải folder");
          setFolderImages([]);
        }
      } finally {
        if (active) {
          setFolderLoading(false);
        }
      }
    }

    fetchFolderImages();
    return () => {
      active = false;
    };
  }, [selectedFolder]);

  // 3. GSAP movement dứt khoát, có nhịp điệu kiểu editorial studio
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

      if (heroVisualRef.current) {
        gsap.to(heroVisualRef.current, {
          yPercent: -14,
          rotate: 1.5,
          ease: "none",
          scrollTrigger: {
            trigger: pageRef.current,
            start: "top top",
            end: "65% top",
            scrub: 0.8,
          },
        });
      }

      if (heroTitleRef.current) {
        gsap.to(heroTitleRef.current, {
          yPercent: -22,
          ease: "none",
          scrollTrigger: {
            trigger: pageRef.current,
            start: "top top",
            end: "55% top",
            scrub: 0.8,
          },
        });
      }

      if (aboutSectionRef.current && aboutCardRef.current && aboutCopyRef.current) {
        gsap.fromTo(
          aboutCardRef.current,
          { y: 60, rotate: -2.5 },
          {
            y: -25,
            rotate: 0.5,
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
          { y: 40 },
          {
            y: -18,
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
    }, pageRef);

    return () => ctx.revert();
  }, []);

  // 4. GSAP stagger bật nhịp khi đổi bộ lọc hoặc cập nhật clip
  useEffect(() => {
    if (filteredItems.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".gsap-work-card",
        { y: 36, scale: 0.985 },
        {
          y: 0,
          scale: 1,
          duration: 0.65,
          stagger: 0.09,
          ease: "power4.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: worksGridRef.current,
            start: "top 85%",
            once: true,
          },
        }
      );
    }, pageRef);

    return () => ctx.revert();
  }, [activeFilter, filteredItems.length]);

  const openFolderImageInLightbox = (img: R2FolderImage) => {
    setSelectedItem({
      id: img.key,
      title: img.name,
      category: "photography",
      year: new Date().getFullYear().toString(),
      location: `R2 / ${selectedFolder}`,
      description: `Stored in Cloudflare R2 folder "${selectedFolder}" (${img.key}).`,
      camera_specs: "Cloudflare R2 Archive",
      thumbnail_url: img.url,
      aspect_ratio: "landscape",
    });
  };

  const getYoutubeEmbedUrl = (item: SourceArchiveItem) => {
    if (!item.youtube_id) return null;
    const startParam = item.start_seconds ? `&start=${item.start_seconds}` : "";
    return `https://www.youtube.com/embed/${item.youtube_id}?autoplay=1${startParam}`;
  };

  return (
    <main
      ref={pageRef}
      className="relative min-h-screen overflow-x-clip bg-[#F6F4EF] text-[#111111] selection:bg-[#111111] selection:text-[#F6F4EF]"
    >
      {/* Lưới studio mờ sang trọng */}
      <div
        className="pointer-events-none fixed inset-0 z-0 opacity-45"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(17,17,17,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(17,17,17,0.045) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Thanh tiến trình cuộn trên cùng */}
      <div
        ref={progressBarRef}
        className="fixed top-0 left-0 right-0 h-[3px] bg-[#111111] z-50 origin-left scale-x-0 pointer-events-none"
      />

      {/* Header nổi kiểu editorial magazine */}
      <header className="fixed top-4 left-1/2 -translate-x-1/2 z-40 w-[92%] max-w-6xl rounded-full border border-[#111111]/15 bg-[#F6F4EF]/85 backdrop-blur-xl px-6 py-3 md:px-8 flex items-center justify-between shadow-[0_12px_35px_rgba(17,17,17,0.08)]">
        <a
          href="#"
          className="text-xs md:text-sm font-semibold tracking-[0.22em] uppercase text-[#111111]"
        >
          {PROFILE_DATA.name}
        </a>
        <nav className="flex items-center gap-5 md:gap-7 text-[11px] font-medium tracking-[0.2em] uppercase text-[#111111]/70">
          <a href="#about" className="hover:text-[#111111] transition-colors">
            About
          </a>
          <a href="#works" className="hover:text-[#111111] transition-colors">
            Works
          </a>
          <a href="#archive" className="hover:text-[#111111] transition-colors">
            Archive
          </a>
          <a href="#contact" className="hover:text-[#111111] transition-colors">
            Contact
          </a>
        </nav>
      </header>

      {/* 1. HERO SECTION — Sáng rõ, chữ lớn có cá tính + khung ảnh nổi có chiều sâu */}
      <section className="relative z-10 min-h-screen w-full max-w-6xl mx-auto px-6 md:px-12 pt-28 pb-16 flex flex-col justify-between">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center my-auto">
          <div ref={heroTitleRef} className="lg:col-span-7 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2 rounded-full border border-[#111111]/15 bg-white px-4 py-1.5 text-[11px] font-medium tracking-[0.24em] uppercase text-[#111111]/80 shadow-xs"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#111111]" />
              <span>{PROFILE_DATA.role}</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.7,
                delay: 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="text-5xl sm:text-7xl md:text-[5.5rem] font-semibold tracking-[-0.04em] leading-[0.96] text-[#111111]"
            >
              {PROFILE_DATA.name}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.65,
                delay: 0.16,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="max-w-lg text-base md:text-lg text-[#111111]/75 leading-relaxed"
            >
              {PROFILE_DATA.tagline}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.6,
                delay: 0.24,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex flex-wrap items-center gap-3 pt-1"
            >
              <a
                href="#works"
                className="inline-flex items-center gap-2 rounded-full bg-[#111111] px-6 py-3 text-xs font-medium tracking-[0.18em] uppercase text-[#F6F4EF] hover:bg-[#27272a] transition-colors shadow-[0_12px_28px_rgba(17,17,17,0.18)]"
              >
                <span>Explore Clips</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
              <a
                href="#archive"
                className="inline-flex items-center gap-2 rounded-full border border-[#111111]/20 bg-white/80 px-6 py-3 text-xs font-medium tracking-[0.18em] uppercase text-[#111111] hover:bg-white transition-colors"
              >
                <FolderOpen className="w-4 h-4" />
                <span>R2 Folders</span>
              </a>
            </motion.div>
          </div>

          {/* Khung visual nổi bật kiểu layered editorial card */}
          <div ref={heroVisualRef} className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md">
              {/* Lớp giấy nền lệch góc tạo cảm giác xếp lớp */}
              <div className="absolute inset-0 translate-x-3 translate-y-3 rounded-3xl border border-[#111111]/15 bg-[#EAE5DC]" />

              <motion.div
                initial={{ opacity: 0, y: 24, rotate: -1.5 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                transition={{
                  duration: 0.75,
                  delay: 0.14,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -6, rotate: 0.8 }}
                className="relative overflow-hidden rounded-3xl border border-[#111111]/15 bg-white p-3 shadow-[0_24px_60px_rgba(17,17,17,0.14)]"
              >
                <div className="aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#E7E2D8]">
                  {featuredVisualUrl ? (
                    <img
                      src={featuredVisualUrl}
                      alt="Featured Visual"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out hover:scale-105"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-xs tracking-[0.25em] uppercase text-[#111111]/50">
                      Archive Ready
                    </div>
                  )}
                </div>

                <div className="mt-3 px-2 py-1 flex items-center justify-between text-[11px] font-medium tracking-[0.18em] uppercase text-[#111111]/70">
                  <span>{PROFILE_DATA.location}</span>
                  <span className="font-mono text-[#111111]">01 / ARCHIVE</span>
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        <div className="pt-8 flex items-center justify-between text-[11px] font-medium tracking-[0.24em] uppercase text-[#111111]/55">
          <span>Supabase + Cloudflare R2</span>
          <a
            href="#about"
            className="inline-flex items-center gap-1.5 hover:text-[#111111] transition-colors"
          >
            <span>Scroll</span>
            <ArrowDown className="w-3.5 h-3.5" />
          </a>
        </div>
      </section>

      {/* 2. ABOUT SECTION */}
      <section
        ref={aboutSectionRef}
        id="about"
        className="relative z-10 max-w-6xl mx-auto px-6 md:px-12 py-24 md:py-32 border-t border-[#111111]/10"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-16 items-center">
          <div ref={aboutCardRef} className="md:col-span-5">
            <div className="relative aspect-[3/4] overflow-hidden rounded-3xl bg-white border border-[#111111]/15 p-3 shadow-[0_20px_50px_rgba(17,17,17,0.1)] flex items-center justify-center">
              <div className="relative h-full w-full overflow-hidden rounded-2xl bg-[#EAE5DC] flex items-center justify-center">
                {PROFILE_DATA.avatar_r2_url ? (
                  <img
                    src={PROFILE_DATA.avatar_r2_url}
                    alt={PROFILE_DATA.name}
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                ) : (
                  <span className="text-xs tracking-[0.24em] uppercase text-[#111111]/45">
                    Portrait Pending
                  </span>
                )}
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] font-medium tracking-[0.18em] uppercase text-[#111111] bg-[#F6F4EF]/90 backdrop-blur-md border border-[#111111]/10 px-3.5 py-2 rounded-xl">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" />
                    {PROFILE_DATA.location}
                  </span>
                  <span className="font-mono">24 FPS</span>
                </div>
              </div>
            </div>
          </div>

          <div ref={aboutCopyRef} className="md:col-span-7 space-y-6">
            <p className="text-xs font-semibold tracking-[0.28em] uppercase text-[#111111]/55">
              01 / The Perspective
            </p>
            <h2 className="text-3xl md:text-5xl font-semibold tracking-[-0.03em] text-[#111111] leading-[1.08]">
              Visuals driven by rhythm, color, and stillness.
            </h2>
            <p className="text-[#111111]/75 text-base md:text-lg leading-relaxed">
              {PROFILE_DATA.bio}
            </p>

            <div className="pt-5 border-t border-[#111111]/10">
              <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#111111]/55 mb-3.5">
                Workflow & Setup
              </p>
              <div className="flex flex-wrap gap-2">
                {PROFILE_DATA.gear.map((item) => (
                  <span
                    key={item}
                    className="text-xs font-medium text-[#111111] bg-white hover:bg-[#EAE5DC] border border-[#111111]/15 px-3.5 py-1.5 rounded-full transition-colors"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SOURCE CLIPS / SUPABASE YOUTUBE ARCHIVE */}
      <section
        id="works"
        className="relative z-10 max-w-6xl mx-auto px-6 md:px-12 py-20 md:py-28 border-t border-[#111111]/10"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs font-semibold tracking-[0.28em] uppercase text-[#111111]/55 mb-2.5">
              02 / Source Clips
            </p>
            <h2 className="text-3xl md:text-5xl font-semibold tracking-[-0.03em] text-[#111111]">
              Personal Footage
            </h2>
          </div>

          <div className="flex items-center gap-1 bg-white p-1.5 rounded-full border border-[#111111]/15 self-start shadow-2xs">
            {(
              [
                { key: "all", label: "All" },
                { key: "cinematography", label: "Cinematography" },
                { key: "photography", label: "Photography" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveFilter(tab.key)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium tracking-[0.16em] uppercase transition-all cursor-pointer ${
                  activeFilter === tab.key
                    ? "bg-[#111111] text-[#F6F4EF] shadow-xs"
                    : "text-[#111111]/65 hover:text-[#111111]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {ytLoading && (
          <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#111111]/60">
            Loading clips from Supabase...
          </p>
        )}

        {ytError && <p className="text-sm text-red-600">{ytError}</p>}

        {!ytLoading && !ytError && filteredItems.length === 0 && (
          <p className="text-sm text-[#111111]/65">
            No clips found in Supabase table yet.
          </p>
        )}

        {!ytLoading && !ytError && filteredItems.length > 0 && (
          <div
            ref={worksGridRef}
            className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10"
          >
            {filteredItems.map((item, index) => (
              <SourceClipCard
                key={item.id}
                item={item}
                index={index}
                onSelect={() => setSelectedItem(item)}
              />
            ))}
          </div>
        )}
      </section>

      {/* 3B. R2 FOLDER ARCHIVE */}
      <section
        id="archive"
        className="relative z-10 max-w-6xl mx-auto px-6 md:px-12 py-20 md:py-28 border-t border-[#111111]/10"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-semibold tracking-[0.28em] uppercase text-[#111111]/55 mb-2.5 flex items-center gap-2">
              <FolderOpen className="w-3.5 h-3.5" />
              <span>R2 Folder Archive</span>
            </p>
            <h2 className="text-3xl md:text-5xl font-semibold tracking-[-0.03em] text-[#111111]">
              Browse by Folder
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1 bg-white p-1.5 rounded-full border border-[#111111]/15 self-start shadow-2xs">
            {R2_FOLDERS.map((folder) => {
              const isSelected = selectedFolder === folder.value;
              return (
                <button
                  key={folder.value}
                  type="button"
                  onClick={() => setSelectedFolder(folder.value)}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium tracking-[0.16em] uppercase transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#111111] text-[#F6F4EF] shadow-xs"
                      : "text-[#111111]/65 hover:text-[#111111]"
                  }`}
                >
                  {folder.label}
                </button>
              );
            })}
          </div>
        </div>

        {folderLoading && (
          <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#111111]/60">
            Loading folder &ldquo;{selectedFolder}&rdquo;...
          </p>
        )}

        {folderError && <p className="text-sm text-red-600">{folderError}</p>}

        {!folderLoading && !folderError && folderImages.length === 0 && (
          <p className="text-sm text-[#111111]/65">
            No images found in folder &ldquo;{selectedFolder}&rdquo;.
          </p>
        )}

        {!folderLoading && !folderError && folderImages.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {folderImages.map((img, idx) => (
              <motion.article
                key={img.key}
                whileHover={{ y: -6, rotate: idx % 2 === 0 ? 0.6 : -0.6 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => openFolderImageInLightbox(img)}
                className="group cursor-pointer overflow-hidden rounded-2xl bg-white border border-[#111111]/15 p-2.5 shadow-[0_12px_32px_rgba(17,17,17,0.08)] hover:shadow-[0_20px_45px_rgba(17,17,17,0.14)] transition-shadow"
              >
                <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#EAE5DC]">
                  <img
                    src={img.url}
                    alt={img.name}
                    loading={idx < 3 ? "eager" : "lazy"}
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                </div>
                <div className="pt-3 pb-1 px-1.5 flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-medium text-[#111111]">
                    {img.name}
                  </span>
                  <span className="text-[11px] font-mono text-[#111111]/60 shrink-0">
                    {selectedFolder}
                  </span>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </section>

      {/* 4. FOOTER */}
      <footer
        id="contact"
        className="relative z-10 max-w-6xl mx-auto px-6 md:px-12 py-20 border-t border-[#111111]/10"
      >
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-8">
          <div>
            <p className="text-xs font-semibold tracking-[0.28em] uppercase text-[#111111]/55 mb-2.5">
              03 / Collaboration
            </p>
            <h2 className="text-3xl md:text-5xl font-semibold text-[#111111] tracking-[-0.03em]">
              Let’s create something visual.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${PROFILE_DATA.socials.email}`}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#111111] text-[#F6F4EF] text-xs font-medium tracking-[0.18em] uppercase hover:bg-[#27272a] transition-colors"
            >
              <Mail className="w-4 h-4" />
              Get in Touch
            </a>
            <a
              href={PROFILE_DATA.socials.instagram}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full border border-[#111111]/20 bg-white text-xs font-medium tracking-[0.18em] uppercase text-[#111111] hover:bg-[#EAE5DC] transition-colors"
            >
              Instagram
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-[#111111]/10 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-[#111111]/55">
          <span>
            © {new Date().getFullYear()} {PROFILE_DATA.name}. All rights reserved.
          </span>
          <span>GSAP + Framer Motion · Supabase & R2 Archive</span>
        </div>
      </footer>

      {/* LIGHTBOX MODAL */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedItem(null)}
            className="fixed inset-0 z-50 bg-[#111111]/75 backdrop-blur-md flex items-center justify-center p-4 md:p-10"
          >
            <motion.div
              initial={{ scale: 0.95, y: 14, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 14, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl bg-[#F6F4EF] text-[#111111] border border-[#111111]/15 rounded-3xl overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.45)]"
            >
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-[#111111] text-[#F6F4EF] hover:bg-[#27272a] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="aspect-video w-full bg-[#111111] flex items-center justify-center">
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

              <div className="p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#F6F4EF]">
                <div>
                  <div className="flex items-center gap-3 text-xs font-semibold tracking-[0.18em] uppercase text-[#111111]/55 mb-1.5">
                    <span>{selectedItem.category}</span>
                    <span>•</span>
                    <span>{selectedItem.location}</span>
                    <span>•</span>
                    <span>{selectedItem.year}</span>
                  </div>
                  <h3 className="text-xl md:text-2xl font-semibold text-[#111111]">
                    {selectedItem.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#111111]/75 max-w-2xl">
                    {selectedItem.description}
                  </p>
                </div>

                <div className="shrink-0 flex items-center gap-2 text-xs font-medium text-[#111111] bg-white border border-[#111111]/15 px-4 py-2.5 rounded-full">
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

function SourceClipCard({
  item,
  index,
  onSelect,
}: {
  item: SourceArchiveItem;
  index: number;
  onSelect: () => void;
}) {
  const isFeatured = item.aspect_ratio === "wide" && index === 0;

  return (
    <motion.article
      whileHover={{ y: -6 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      onClick={onSelect}
      className={`gsap-work-card group cursor-pointer ${
        isFeatured ? "md:col-span-2" : ""
      }`}
    >
      <div className="relative rounded-3xl border border-[#111111]/15 bg-white p-2.5 shadow-[0_16px_45px_rgba(17,17,17,0.09)] group-hover:shadow-[0_24px_60px_rgba(17,17,17,0.16)] transition-shadow">
        <div
          className={`relative overflow-hidden rounded-2xl bg-[#EAE5DC] ${
            isFeatured ? "aspect-[21/9]" : "aspect-[16/10]"
          }`}
        >
          <img
            src={item.thumbnail_url}
            alt={item.title}
            className="h-full w-full object-cover transition-transform duration-600 ease-out group-hover:scale-105"
          />

          <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F6F4EF]/90 backdrop-blur-md border border-[#111111]/15 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#111111]">
            {item.category === "cinematography" ? (
              <>
                <Film className="w-3 h-3" />
                <span>Film</span>
              </>
            ) : (
              <>
                <Camera className="w-3 h-3" />
                <span>Photo</span>
              </>
            )}
          </div>

          <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
            <div className="w-14 h-14 rounded-full bg-[#F6F4EF]/95 group-hover:bg-[#111111] border border-[#111111]/20 flex items-center justify-center text-[#111111] group-hover:text-[#F6F4EF] transition-all duration-300 group-hover:scale-110 shadow-lg">
              <Play className="w-5 h-5 fill-current ml-0.5" />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3.5 px-1 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold tracking-tight text-[#111111] group-hover:underline">
            {item.title}
          </h3>
          <p className="text-xs text-[#111111]/65 mt-1">
            {item.location} — {item.camera_specs}
          </p>
        </div>
        <span className="text-xs text-[#111111]/60 font-mono">{item.year}</span>
      </div>
    </motion.article>
  );
}