import { NextRequest, NextResponse } from "next/server";
import { S3Client, ListObjectsV2Command } from "@aws-sdk/client-s3";

const s3 = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

const IMAGE_EXT_REGEX = /\.(jpe?g|png|webp|gif|avif)$/i;

export async function GET(req: NextRequest) {
  const rawFolder = req.nextUrl.searchParams.get("folder") || "";
  // Làm sạch tên folder, ví dụ "seneryvibe/" -> "seneryvibe/"
  const prefix = rawFolder.replace(/^\/+|\/+$/g, "");
  const normalizedPrefix = prefix ? `${prefix}/` : "";

  try {
    const res = await s3.send(
      new ListObjectsV2Command({
        Bucket: process.env.R2_BUCKET_NAME!,
        Prefix: normalizedPrefix,
      })
    );

    const baseUrl = process.env.R2_PUBLIC_URL!.replace(/\/+$/, "");
    const files = (res.Contents || [])
      .map((obj) => obj.Key || "")
      // Bỏ qua chính object đại diện folder nếu có, chỉ lấy file ảnh
      .filter((key) => key && !key.endsWith("/") && IMAGE_EXT_REGEX.test(key))
      .map((key) => ({
        key,
        name: key.split("/").pop() || key,
        url: `${baseUrl}/${key}`,
      }));

    return NextResponse.json({ folder: prefix, items: files });
  } catch (err) {
    console.error("R2 list error:", err);
    return NextResponse.json({ error: "Failed to list R2 folder" }, { status: 500 });
  }
}