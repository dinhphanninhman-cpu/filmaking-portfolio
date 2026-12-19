import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase"; // giữ nguyên import hiện tại của bạn nếu khác

export async function GET(req: NextRequest) {
  const folder = (req.nextUrl.searchParams.get("folder") || "all").trim();
  const section = (req.nextUrl.searchParams.get("section") || "").trim();

  let query = supabase
    .from("youtube_archive")
    .select("*")
    .eq("is_public", true)
    .order("is_featured", { ascending: false })
    .order("recorded_at", { ascending: false });

  if (folder && folder !== "all") {
    query = query.eq("folder", folder);
  }

  if (section && section !== "all") {
    query = query.eq("section", section);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ items: data ?? [] });
}