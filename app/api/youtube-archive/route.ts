import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  const folder = (req.nextUrl.searchParams.get("folder") || "all").trim();

  let query = supabase
    .from("youtube_archive")
    .select(
      "id, title, youtube_url, youtube_id, folder, category, location, recorded_at, camera_specs, notes, is_featured, created_at"
    )
    .eq("is_public", true)
    .order("recorded_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  if (folder && folder !== "all") {
    query = query.eq("folder", folder);
  }

  const { data, error } = await query;

  if (error) {
    console.error("Supabase youtube_archive error:", error);
    return NextResponse.json(
      { error: "Không thể tải danh sách video từ Supabase" },
      { status: 500 }
    );
  }

  return NextResponse.json({ items: data || [] });
}