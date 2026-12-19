"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Camera,
  Disc3,
  Play,
  ExternalLink,
  Mail,
  ArrowUpRight,
  Radio,
  Sparkles,
  Calendar,
  SlidersHorizontal,
} from "lucide-react";
import { PROFILE_DATA, type LangMode } from "../data/portfolio";

interface YoutubeMusicRow {
  id: string;
  title: string;
  youtube_url: string;
  youtube_id: string;
  folder: string;
  category: string;
  section?: string | null;
  location: string | null;
  recorded_at: string | null;
  camera_specs: string | null;
  notes: string | null;
  is_featured: boolean;
  created_at: string;
}

interface MusicTrack {
  id: string;
  title: string;
  youtube_url: string;
  youtube_id: string;
  dateLabel: string;
  recordedTimestamp: number;
  location: string;
  setup: string;
  notes: string;
  folder: string;
  thumbnail_url: string;
  is_featured: boolean;
}

const MUSIC_COPY = {
  vi: {
    brand: "M.M Music",
    switchPhoto: "M.M Photography",
    badge: "Âm nhạc · Sáng tác · Phối khí & Vocal",
    headline: "Giai điệu, cảm xúc và những đêm muộn trong phòng thu.",
    subline:
      "Nơi lưu giữ các bản thu, demo, rap/vocal và những thước phim âm nhạc tự thực hiện trên YouTube.",
    nowPlaying: "Đang chọn phát",
    openYoutube: "Mở trên YouTube",
    archiveLabel: "01 / Kho lưu trữ nhạc",
    archiveHeading: "Danh sách bản thu",
    loading: "Đang tải danh sách nhạc...",
    emptyTitle: "Chưa có bài nhạc nào trong kho lưu trữ",
    emptyDesc:
      "Hãy thêm dòng mới vào bảng youtube_archive với cột section = 'music_making' để bài nhạc tự xuất hiện tại đây.",
    collabLabel: "02 / Hợp tác âm nhạc",
    collabHeading: "Muốn làm nhạc cùng nhau?",
    getInTouch: "Liên hệ ngay",
    rights: "Bảo lưu mọi quyền.",
    tracksCount: "bản thu",
    featured: "Nổi bật",
  },
  en: {
    brand: "M.M Music",
    switchPhoto: "M.M Photography",
    badge: "Music Making · Songwriting · Production & Vocal",
    headline: "Melodies, emotion, and late-night studio sessions.",
    subline:
      "A neon archive for my original tracks, demos, guitar/vocal covers, and rap music videos on YouTube.",
    nowPlaying: "Now Selected",
    openYoutube: "Open on YouTube",
    archiveLabel: "01 / Music Archive",
    archiveHeading: "Released & Demos",
    loading: "Loading tracks...",
    emptyTitle: "No music tracks found yet",
    emptyDesc:
      "Insert a row into youtube_archive with section = 'music_making' and it will automatically appear here.",
    collabLabel: "02 / Collaboration",
    collabHeading: "Let’s make some sound.",
    getInTouch: "Get in Touch",
    rights: "All rights reserved.",
    tracksCount: "tracks",
    featured: "Featured",
  },
};

function getYoutubeThumb(youtubeId: string) {
  return `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg`;
}

function parseDateValue(row: YoutubeMusicRow): {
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

export default function MusicMakingView({
  lang,
  setLang,
  onSwitchToPhotography,
}: {
  lang: LangMode;
  setLang: React.Dispatch<React.SetStateAction<LangMode>>;
  onSwitchToPhotography: () => void;
}) {
  const t = MUSIC_COPY[lang];
  const [tracks, setTracks] = useState<MusicTrack[]>([]);
  const [activeTrackId, setActiveTrackId] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentYear, setCurrentYear] = useState<string>("2026");

  useEffect(() => {
    setCurrentYear(String(new Date().getFullYear()));
  }, []);

  useEffect(() => {
    let active = true;

    async function fetchMusicArchive() {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(
          "/api/youtube-archive?folder=all&section=music_making",
          { cache: "no-store" }
        );
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Không thể tải danh sách nhạc");
        }

        const mapped: MusicTrack[] = (data.items || [])
          .filter(
            (row: YoutubeMusicRow) => row.section === "music_making"
          )
          .map((row: YoutubeMusicRow) => {
            const dt = parseDateValue(row);
            return {
              id: row.id,
              title: row.title,
              youtube_url: row.youtube_url,
              youtube_id: row.youtube_id,
              dateLabel: dt.label,
              recordedTimestamp: dt.timestamp,
              location: row.location || "Home Studio",
              setup: row.camera_specs || "Vocal / Guitar",
              notes: row.notes || "",
              folder: row.folder || "music",
              thumbnail_url: getYoutubeThumb(row.youtube_id),
              is_featured: Boolean(row.is_featured),
            };
          })
          .sort((a: MusicTrack, b: MusicTrack) => {
            if (b.is_featured !== a.is_featured) {
              return Number(b.is_featured) - Number(a.is_featured);
            }
            if (b.recordedTimestamp !== a.recordedTimestamp) {
              return b.recordedTimestamp - a.recordedTimestamp;
            }
            return b.id.localeCompare(a.id);
          });

        if (active) {
          setTracks(mapped);
          if (mapped.length > 0) {
            setActiveTrackId(mapped[0].id);
          }
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Lỗi kết nối Supabase"
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchMusicArchive();
    return () => {
      active = false;
    };
  }, []);

  const activeTrack = useMemo(() => {
    if (tracks.length === 0) return null;
    return tracks.find((item) => item.id === activeTrackId) || tracks[0];
  }, [tracks, activeTrackId]);

  return (
    <main className="relative min-h-screen overflow-x-clip bg-[#05050A] text-[#F5F3FF] selection:bg-fuchsia-500 selection:text-white">
      {/* Nền ánh sáng Neon tĩnh (không có con rắn / Polaroid) */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-40 -left-32 h-[420px] w-[420px] rounded-full bg-fuchsia-600/20 blur-[120px]" />
        <div className="absolute top-1/3 -right-32 h-[460px] w-[460px] rounded-full bg-cyan-500/20 blur-[130px]" />
        <div className="absolute -bottom-40 left-1/3 h-[380px] w-[380px] rounded-full bg-indigo-600/20 blur-[120px]" />
        <div
          className="absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(34,211,238,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(232,121,249,0.1) 1px, transparent 1px)",
            backgroundSize: "52px 52px",
          }}
        />
      </div>

      {/* Header Neon */}
      <header className="fixed top-4 left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-6xl rounded-full border border-fuchsia-400/25 bg-[#0B0B14]/80 backdrop-blur-xl px-4 py-2.5 md:px-7 md:py-3 flex items-center justify-between gap-3 shadow-[0_0_32px_rgba(217,70,239,0.18)]">
        <div className="flex items-center gap-2.5 min-w-0">
          <Disc3 className="w-4 h-4 text-cyan-300 shrink-0 animate-spin" style={{ animationDuration: "8s" }} />
          <span className="text-xs md:text-sm font-semibold tracking-[0.2em] uppercase bg-gradient-to-r from-cyan-300 via-fuchsia-300 to-indigo-300 bg-clip-text text-transparent truncate">
            {t.brand}
          </span>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0 text-[10px] sm:text-[11px] font-semibold tracking-[0.18em] uppercase">
          <button
            type="button"
            onClick={onSwitchToPhotography}
            className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-cyan-500/10 px-3 py-1 text-cyan-200 hover:bg-cyan-400/20 hover:border-cyan-300 transition-all cursor-pointer"
          >
            <Camera className="w-3 h-3" />
            <span>{t.switchPhoto}</span>
          </button>

          <div className="flex items-center gap-1.5 text-white/80">
            {(["vi", "en"] as const).map((code, idx) => {
              const active = lang === code;
              return (
                <React.Fragment key={code}>
                  {idx > 0 && <span className="opacity-30">/</span>}
                  <button
                    type="button"
                    onClick={() => setLang(code)}
                    className={`relative py-0.5 transition-opacity cursor-pointer ${
                      active
                        ? "opacity-100 text-fuchsia-300"
                        : "opacity-45 hover:opacity-80"
                    }`}
                  >
                    {code.toUpperCase()}
                    {active && (
                      <motion.span
                        layoutId="music-lang-underline"
                        className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-gradient-to-r from-cyan-400 to-fuchsia-400"
                      />
                    )}
                  </button>
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 md:px-12 pt-32 md:pt-40 pb-12">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-4 py-1.5 text-[10px] sm:text-[11px] font-semibold tracking-[0.22em] uppercase text-cyan-200 shadow-[0_0_20px_rgba(34,211,238,0.2)] mb-5">
            <Radio className="w-3.5 h-3.5" />
            <span>{t.badge}</span>
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-semibold tracking-[-0.04em] leading-[1.03] bg-gradient-to-r from-white via-fuchsia-200 to-cyan-200 bg-clip-text text-transparent">
            {t.brand}
          </h1>

          <p className="mt-4 text-lg sm:text-2xl font-medium text-white/90 leading-snug">
            {t.headline}
          </p>

          <p className="mt-3 text-sm sm:text-base text-white/65 max-w-2xl leading-relaxed">
            {t.subline}
          </p>
        </div>
      </section>

      {/* Trình phát nhạc chính (YouTube Player) */}
      {activeTrack && (
        <section className="relative z-10 max-w-6xl mx-auto px-6 md:px-12 pb-16">
          <div className="rounded-3xl border border-fuchsia-400/30 bg-[#0B0B14]/85 backdrop-blur-xl p-4 sm:p-6 shadow-[0_0_50px_rgba(217,70,239,0.16)]">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.24em] uppercase text-cyan-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t.nowPlaying}</span>
              </div>

              <a
                href={activeTrack.youtube_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-fuchsia-300 hover:text-fuchsia-200 transition-colors"
              >
                <span>{t.openYoutube}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-black">
              <iframe
                key={activeTrack.youtube_id}
                src={`https://www.youtube.com/embed/${activeTrack.youtube_id}?rel=0`}
                title={activeTrack.title}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>

            <div className="mt-5 flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h2 className="text-xl sm:text-3xl font-semibold tracking-tight text-white">
                  {activeTrack.title}
                </h2>
                {activeTrack.notes && (
                  <p className="mt-2 text-sm text-white/70 max-w-2xl leading-relaxed">
                    {activeTrack.notes}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-white/75 shrink-0">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1">
                  <Calendar className="w-3 h-3 text-cyan-300" />
                  {activeTrack.dateLabel}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-fuchsia-400/30 bg-fuchsia-500/10 px-3 py-1">
                  <SlidersHorizontal className="w-3 h-3 text-fuchsia-300" />
                  {activeTrack.setup}
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Danh sách toàn bộ các bài nhạc */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 md:px-12 pb-24 border-t border-white/10 pt-14">
        <div className="flex items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold tracking-[0.28em] uppercase text-fuchsia-300/80 mb-2">
              {t.archiveLabel}
            </p>
            <h2 className="text-3xl md:text-4xl font-semibold tracking-[-0.03em] text-white">
              {t.archiveHeading}
            </h2>
          </div>

          {!loading && !error && (
            <span className="text-xs font-mono text-cyan-300/85">
              {tracks.length} {t.tracksCount}
            </span>
          )}
        </div>

        {loading && (
          <p className="text-xs font-medium tracking-[0.2em] uppercase text-cyan-200/70">
            {t.loading}
          </p>
        )}

        {error && <p className="text-sm text-rose-400">{error}</p>}

        {!loading && !error && tracks.length === 0 && (
          <div className="rounded-3xl border border-dashed border-cyan-400/35 bg-white/[0.03] p-8 sm:p-12 text-center">
            <Disc3 className="w-10 h-10 text-fuchsia-400 mx-auto mb-3 opacity-80" />
            <h3 className="text-lg font-semibold text-white">{t.emptyTitle}</h3>
            <p className="mt-2 text-sm text-white/60 max-w-xl mx-auto">
              {t.emptyDesc}
            </p>
          </div>
        )}

        {!loading && !error && tracks.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {tracks.map((track) => {
              const isSelected = activeTrack?.id === track.id;
              return (
                <motion.article
                  key={track.id}
                  whileHover={{ y: -5 }}
                  transition={{ duration: 0.22 }}
                  onClick={() => {
                    setActiveTrackId(track.id);
                    window.scrollTo({ top: 180, behavior: "smooth" });
                  }}
                  className={`group cursor-pointer rounded-3xl border p-3 transition-all backdrop-blur-md ${
                    isSelected
                      ? "border-cyan-400/75 bg-cyan-500/[0.08] shadow-[0_0_32px_rgba(34,211,238,0.22)]"
                      : "border-white/12 bg-[#0D0D18]/80 hover:border-fuchsia-400/50 hover:shadow-[0_0_28px_rgba(232,121,249,0.18)]"
                  }`}
                >
                  <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
                    <img
                      src={track.thumbnail_url}
                      alt={track.title}
                      onError={(e) => {
                        const fallback = `https://img.youtube.com/vi/${track.youtube_id}/hqdefault.jpg`;
                        if (e.currentTarget.src !== fallback) {
                          e.currentTarget.src = fallback;
                        }
                      }}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

                    <div className="absolute inset-0 flex items-center justify-center">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-full border backdrop-blur-md transition-all ${
                          isSelected
                            ? "border-cyan-300 bg-cyan-400 text-black scale-110"
                            : "border-white/40 bg-black/60 text-white group-hover:border-fuchsia-300 group-hover:bg-fuchsia-500"
                        }`}
                      >
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </div>
                    </div>

                    {track.is_featured && (
                      <span className="absolute top-2.5 left-2.5 rounded-full border border-fuchsia-300/60 bg-fuchsia-600/80 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-sm">
                        {t.featured}
                      </span>
                    )}
                  </div>

                  <div className="pt-3.5 px-1 pb-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-semibold text-white group-hover:text-cyan-200 transition-colors line-clamp-2">
                        {track.title}
                      </h3>
                      <span className="text-[11px] font-mono text-white/55 shrink-0 pt-0.5">
                        {track.dateLabel}
                      </span>
                    </div>

                    <p className="mt-1.5 text-xs text-white/60 truncate">
                      {track.location} · {track.setup}
                    </p>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="relative z-10 max-w-6xl mx-auto px-6 md:px-12 pt-16 pb-20 border-t border-white/10">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-8">
          <div>
            <p className="text-xs font-semibold tracking-[0.28em] uppercase text-cyan-300/80 mb-2">
              {t.collabLabel}
            </p>
            <h2 className="text-3xl md:text-5xl font-semibold tracking-[-0.03em] text-white">
              {t.collabHeading}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${PROFILE_DATA.socials.email}`}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 to-fuchsia-500 px-5 py-3 text-xs font-semibold tracking-[0.18em] uppercase text-black hover:opacity-90 transition-opacity shadow-[0_0_25px_rgba(34,211,238,0.28)]"
            >
              <Mail className="w-4 h-4" />
              {t.getInTouch}
            </a>
            <a
              href={PROFILE_DATA.socials.youtube}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.05] px-5 py-3 text-xs font-semibold tracking-[0.18em] uppercase text-white hover:border-fuchsia-400/60 hover:bg-fuchsia-500/15 transition-colors"
            >
              YouTube
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex items-center justify-between text-xs text-white/45">
          <span>
            © {currentYear} {t.brand}. {t.rights}
          </span>
        </div>
      </footer>
    </main>
  );
}