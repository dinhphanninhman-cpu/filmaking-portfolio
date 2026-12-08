import { NextRequest, NextResponse } from "next/server";
import { S3Client, ListObjectsV2Command } from "@aws-sdk/client-s3";

const IMAGE_EXT_REGEX = /\.(jpe?g|png|webp|gif|avif)$/i;

export async function GET(req: NextRequest) {
  const s3 = new S3Client({
    region: "auto",
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID!,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    },
  });

  const requestedFolder = (req.nextUrl.searchParams.get("folder") || "").trim();
  const baseUrl = process.env.R2_PUBLIC_URL!.replace(/\/+$/, "");

  try {
    const res = await s3.send(
      new ListObjectsV2Command({
        Bucket: process.env.R2_BUCKET_NAME!,
      })
    );

    const allImages = (res.Contents || [])
      .map((obj) => obj.Key || "")
      .filter((key) => key && !key.endsWith("/") && IMAGE_EXT_REGEX.test(key))
      .map((key) => {
        const parts = key.split("/");
        const folderName = parts.length > 1 ? parts[0] : "root";
        const encodedKey = parts.map((p) => encodeURIComponent(p)).join("/");

        return {
          key,
          name: parts[parts.length - 1] || key,
          folder: folderName,
          url: `${baseUrl}/${encodedKey}`,
        };
      });

    // Nếu truyền ?folder=... cụ thể thì trả về đúng folder đó
    if (requestedFolder) {
      const items = allImages.filter(
        (item) => item.folder.toLowerCase() === requestedFolder.toLowerCase()
      );
      return NextResponse.json({ folder: requestedFolder, items });
    }

    // Mặc định trả về danh sách folder đã gom nhóm kèm toàn bộ ảnh để frontend preload
    const folderMap = new Map<
      string,
      { name: string; coverUrl: string; items: typeof allImages }
    >();

    for (const img of allImages) {
      const existing = folderMap.get(img.folder);
      if (existing) {
        existing.items.push(img);
      } else {
        folderMap.set(img.folder, {
          name: img.folder,
          coverUrl: img.url,
          items: [img],
        });
      }
    }

    return NextResponse.json({
      folders: Array.from(folderMap.values()),
      items: allImages,
    });
  } catch (err) {
    console.error("R2 list error:", err);
    return NextResponse.json(
      { error: "Failed to list R2 folders" },
      { status: 500 }
    );
  }
}