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
} from "lucide-react";
import {
  PROFILE_DATA,
  PORTFOLIO_ITEMS,
  PortfolioItem,
  MediaCategory,
} from "./data/portfolio";

gsap.registerPlugin(ScrollTrigger);

export default function PortfolioPage() {
  const [activeFilter, setActiveFilter] = useState<MediaCategory>("all");
  const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);

  const pageRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const heroBgRef = useRef<HTMLDivElement>(null);
  const heroTextRef = useRef<HTMLDivElement>(null);
  const aboutSectionRef = useRef<HTMLElement>(null);
  const aboutPortraitRef = useRef<HTMLDivElement>(null);
  const aboutTextRef = useRef<HTMLDivElement>(null);
  const worksGridRef = useRef<HTMLDivElement>(null);

  const filteredItems =
    activeFilter === "all"
      ? PORTFOLIO_ITEMS
      : PORTFOLIO_ITEMS.filter((item) => item.category === activeFilter);

  // GSAP animations cho Hero, About (scrub theo thanh cuộn) & Progress bar
  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Thanh tiến trình cuộn kiểu timeline phim
      if (progressBarRef.current) {
        gsap.to(progressBarRef.current, {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: pageRef.current,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.2,
          },
        });
      }

      // 2. Hero parallax + zoom nhẹ gắn chặt với thanh cuộn
      if (heroBgRef.current) {
        gsap.to(heroBgRef.current, {
          yPercent: 25,
          scale: 1.1,
          ease: "none",
          scrollTrigger: {
            trigger: heroBgRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      if (heroTextRef.current) {
        gsap.to(heroTextRef.current, {
          yPercent: -18,
          opacity: 0,
          ease: "none",
          scrollTrigger: {
            trigger: heroTextRef.current,
            start: "top 25%",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      // 3. About section: chuyển động mượt bám theo nhịp cuộn (scrub: 1)
      if (aboutSectionRef.current && aboutPortraitRef.current && aboutTextRef.current) {
        gsap.fromTo(
          aboutPortraitRef.current,
          { y: 50, rotate: -1.5 },
          {
            y: -30,
            rotate: 0,
            ease: "none",
            scrollTrigger: {
              trigger: aboutSectionRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          }
        );

        gsap.fromTo(
          aboutTextRef.current,
          { y: 35, opacity: 0.75 },
          {
            y: -15,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: aboutSectionRef.current,
              start: "top 85%",
              end: "center center",
              scrub: 1,
            },
          }
        );
      }
    }, pageRef);

    return () => ctx.revert();
  }, []);

  // GSAP stagger mỗi khi đổi tab filter hoặc render danh sách tác phẩm
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".gsap-work-card",
        { y: 45, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.12,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: worksGridRef.current,
            start: "top 82%",
            once: true,
          },
        }
      );
    }, pageRef);

    return () => ctx.revert();
  }, [activeFilter]);

  return (
    <main
      ref={pageRef}
      className="min-h-screen bg-[#080808] text-zinc-100 selection:bg-white selection:text-black"
    >
      {/* Thanh tiến trình cuộn trên cùng */}
      <div
        ref={progressBarRef}
        className="fixed top-0 left-0 right-0 h-[2px] bg-white z-50 origin-left scale-x-0 pointer-events-none"
      />

      {/* Thanh điều hướng tối giản */}
      <header className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-6 py-5 md:px-12 mix-blend-difference">
        <a
          href="#"
          className="text-sm font-medium tracking-[0.25em] uppercase text-white"
        >
          {PROFILE_DATA.name}
        </a>
        <nav className="flex items-center gap-6 text-xs tracking-[0.2em] uppercase text-zinc-300">
          <a href="#about" className="hover:text-white transition-colors">
            About
          </a>
          <a href="#works" className="hover:text-white transition-colors">
            Works
          </a>
          <a href="#contact" className="hover:text-white transition-colors">
            Contact
          </a>
        </nav>
      </header>

      {/* 1. HERO SECTION */}
      <section className="relative h-screen w-full overflow-hidden flex items-center justify-center">
        <div ref={heroBgRef} className="absolute inset-0 z-0 will-change-transform">
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-[#080808] z-10" />
          <img
            src={PORTFOLIO_ITEMS[0].r2_thumbnail_url}
            alt="Hero Visual"
            className="h-full w-full object-cover opacity-70"
          />
        </div>

        <div
          ref={heroTextRef}
          className="relative z-20 max-w-4xl px-6 text-center will-change-transform"
        >
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="mb-4 text-xs md:text-sm tracking-[0.35em] uppercase text-zinc-400"
          >
            {PROFILE_DATA.role}
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="text-5xl sm:text-7xl md:text-8xl font-light tracking-tight text-white"
          >
            {PROFILE_DATA.name}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 max-w-xl mx-auto text-sm md:text-base text-zinc-300 font-light leading-relaxed"
          >
            {PROFILE_DATA.tagline}
          </motion.p>
        </div>

        <motion.a
          href="#about"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 1 }}
          className="absolute bottom-10 z-20 flex flex-col items-center gap-2 text-[11px] tracking-[0.3em] uppercase text-zinc-400 hover:text-white transition-colors"
        >
          <span>Scroll</span>
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
          >
            <ArrowDown className="w-4 h-4" />
          </motion.div>
        </motion.a>
      </section>

      {/* 2. ABOUT SECTION (GSAP SCRUB) */}
      <section
        ref={aboutSectionRef}
        id="about"
        className="relative max-w-6xl mx-auto px-6 md:px-12 py-28 md:py-36"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-16 items-center">
          <div ref={aboutPortraitRef} className="md:col-span-5 will-change-transform">
            <div className="relative aspect-[3/4] overflow-hidden rounded-sm bg-zinc-900 border border-zinc-800/80">
              <img
                src={PROFILE_DATA.avatar_r2_url}
                alt={PROFILE_DATA.name}
                className="h-full w-full object-cover grayscale hover:grayscale-0 transition-all duration-700"
              />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-[11px] tracking-widest uppercase text-zinc-300 bg-black/60 backdrop-blur-md px-3 py-2 rounded-sm">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                  {PROFILE_DATA.location}
                </span>
                <span>24 FPS</span>
              </div>
            </div>
          </div>

          <div ref={aboutTextRef} className="md:col-span-7 space-y-6 will-change-transform">
            <p className="text-xs tracking-[0.3em] uppercase text-zinc-500">
              01 / The Perspective
            </p>
            <h2 className="text-3xl md:text-5xl font-light tracking-tight text-white leading-tight">
              Visuals driven by rhythm, shadow, and stillness.
            </h2>
            <p className="text-zinc-400 text-base md:text-lg font-light leading-relaxed">
              {PROFILE_DATA.bio}
            </p>

            <div className="pt-4 border-t border-zinc-800/80">
              <p className="text-xs tracking-[0.2em] uppercase text-zinc-500 mb-3">
                Workflow & Setup
              </p>
              <div className="flex flex-wrap gap-2">
                {PROFILE_DATA.gear.map((item) => (
                  <span
                    key={item}
                    className="text-xs text-zinc-300 bg-zinc-900/90 border border-zinc-800 px-3 py-1.5 rounded-full"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SELECTED WORKS */}
      <section
        id="works"
        className="max-w-6xl mx-auto px-6 md:px-12 py-20 md:py-28 border-t border-zinc-900"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <p className="text-xs tracking-[0.3em] uppercase text-zinc-500 mb-3">
              02 / Selected Works
            </p>
            <h2 className="text-3xl md:text-5xl font-light tracking-tight text-white">
              Films & Frames
            </h2>
          </div>

          <div className="flex items-center gap-2 bg-zinc-900/70 p-1 rounded-full border border-zinc-800/80 self-start">
            {(
              [
                { key: "all", label: "All Works" },
                { key: "cinematography", label: "Cinematography" },
                { key: "photography", label: "Photography" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveFilter(tab.key)}
                className={`px-4 py-1.5 rounded-full text-xs tracking-wider uppercase transition-all cursor-pointer ${
                  activeFilter === tab.key
                    ? "bg-white text-black font-medium"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div
          ref={worksGridRef}
          className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10"
        >
          {filteredItems.map((item, index) => (
            <WorkCard
              key={item.id}
              item={item}
              index={index}
              onSelect={() => setSelectedItem(item)}
            />
          ))}
        </div>
      </section>

      {/* 4. FOOTER */}
      <footer
        id="contact"
        className="max-w-6xl mx-auto px-6 md:px-12 py-24 border-t border-zinc-900"
      >
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-8">
          <div>
            <p className="text-xs tracking-[0.3em] uppercase text-zinc-500 mb-3">
              03 / Collaboration
            </p>
            <h2 className="text-3xl md:text-5xl font-light text-white tracking-tight">
              Let’s create something visual.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href={`mailto:${PROFILE_DATA.socials.email}`}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white text-black text-xs font-medium tracking-widest uppercase hover:bg-zinc-200 transition-colors"
            >
              <Mail className="w-4 h-4" />
              Get in Touch
            </a>
            <a
              href={PROFILE_DATA.socials.instagram}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full border border-zinc-800 text-xs tracking-widest uppercase text-zinc-300 hover:border-zinc-600 hover:text-white transition-colors"
            >
              Instagram
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-zinc-900/80 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-zinc-600">
          <span>
            © {new Date().getFullYear()} {PROFILE_DATA.name}. All rights reserved.
          </span>
          <span>GSAP + Framer Motion · Ready for Supabase & R2</span>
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
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-lg flex items-center justify-center p-4 md:p-10"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl bg-zinc-950 border border-zinc-800 rounded-md overflow-hidden"
            >
              <button
                onClick={() => setSelectedItem(null)}
                className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/70 text-zinc-300 hover:text-white border border-zinc-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="aspect-video w-full bg-black flex items-center justify-center">
                {selectedItem.category === "cinematography" &&
                selectedItem.r2_video_url ? (
                  <video
                    src={selectedItem.r2_video_url}
                    poster={selectedItem.r2_thumbnail_url}
                    controls
                    autoPlay
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <img
                    src={selectedItem.r2_thumbnail_url}
                    alt={selectedItem.title}
                    className="h-full w-full object-contain"
                  />
                )}
              </div>

              <div className="p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 text-xs tracking-widest uppercase text-zinc-500 mb-1">
                    <span>{selectedItem.category}</span>
                    <span>•</span>
                    <span>{selectedItem.location}</span>
                    <span>•</span>
                    <span>{selectedItem.year}</span>
                  </div>
                  <h3 className="text-xl md:text-2xl font-normal text-white">
                    {selectedItem.title}
                  </h3>
                  <p className="mt-2 text-sm text-zinc-400 max-w-2xl">
                    {selectedItem.description}
                  </p>
                </div>

                <div className="shrink-0 flex items-center gap-2 text-xs text-zinc-300 bg-zinc-900 border border-zinc-800 px-3.5 py-2 rounded-sm">
                  <Aperture className="w-4 h-4 text-zinc-400" />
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

function WorkCard({
  item,
  index,
  onSelect,
}: {
  item: PortfolioItem;
  index: number;
  onSelect: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  const isFeatured = item.aspect_ratio === "wide" && index === 0;

  return (
    <article
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={onSelect}
      className={`gsap-work-card group cursor-pointer ${
        isFeatured ? "md:col-span-2" : ""
      }`}
    >
      <div
        className={`relative overflow-hidden rounded-sm bg-zinc-900 border border-zinc-800/70 ${
          isFeatured ? "aspect-[21/9]" : "aspect-[16/10]"
        }`}
      >
        <img
          src={item.r2_thumbnail_url}
          alt={item.title}
          className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${
            isHovered && item.r2_video_url ? "opacity-0" : "opacity-100"
          }`}
        />

        {item.r2_video_url && (
          <video
            ref={videoRef}
            src={item.r2_video_url}
            muted
            loop
            playsInline
            preload="none"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
              isHovered ? "opacity-100" : "opacity-0"
            }`}
          />
        )}

        <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/10 text-[11px] tracking-widest uppercase text-zinc-200">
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

        {item.category === "cinematography" && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-12 h-12 rounded-full bg-white/15 backdrop-blur-md border border-white/30 flex items-center justify-center text-white transition-transform duration-300 group-hover:scale-110">
              <Play className="w-5 h-5 fill-white ml-0.5" />
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-normal tracking-wide text-zinc-100 group-hover:text-white transition-colors">
            {item.title}
          </h3>
          <p className="text-xs text-zinc-500 mt-1">
            {item.location} — {item.camera_specs}
          </p>
        </div>
        <span className="text-xs text-zinc-600 font-mono">{item.year}</span>
      </div>
    </article>
  );
}