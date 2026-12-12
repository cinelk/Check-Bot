import { NextRequest, NextResponse } from "next/server";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { createHmac, timingSafeEqual } from "node:crypto";
import { bucket, r2 } from "@/lib/r2";

export const runtime = "nodejs";

function validPass(value: string | undefined, id: string) {
  if (!value) return false;
  const dot = value.lastIndexOf(".");
  if (dot < 1) return false;
  const payload = value.slice(0, dot);
  const actual = Buffer.from(value.slice(dot + 1));
  const secret = process.env.APP_SECRET;
  if (!secret || secret.length < 32) return false;
  const expected = Buffer.from(createHmac("sha256", secret).update(payload).digest("hex"));
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return false;
  const [videoId, expires] = payload.split("|");
  return videoId === id && Number(expires) > Date.now();
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (!validPass(req.cookies.get("sl_video_pass")?.value, id)) {
      return NextResponse.json({ error: "Watch the advertisements before viewing this video." }, { status: 403 });
    }
    const client = r2();
    const result = await client.send(new GetObjectCommand({ Bucket: bucket(), Key: `records/${id}.json` }));
    const record = JSON.parse(await result.Body!.transformToString());
    return NextResponse.json({
      id: record.id,
      title: record.title,
      description: record.description,
      thumbnailUrl: await getSignedUrl(client, new GetObjectCommand({ Bucket: bucket(), Key: record.thumbnailKey }), { expiresIn: 900 }),
      videoUrl: await getSignedUrl(client, new GetObjectCommand({ Bucket: bucket(), Key: record.videoKey }), { expiresIn: 900 })
    });
  } catch {
    return NextResponse.json({ error: "Video not found or storage is not configured" }, { status: 404 });
  }
}
