import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";

export const runtime = "nodejs";
const COOKIE = "sl_ad_gate";
const PASS_COOKIE = "sl_video_pass";
const AD_COUNT = 3;
const AD_SECONDS = 13;

function secret() {
  const value = process.env.APP_SECRET;
  if (!value || value.length < 32) throw new Error("APP_SECRET must be configured with at least 32 characters");
  return value;
}
function seal(value: string) {
  const sig = createHmac("sha256", secret()).update(value).digest("hex");
  return value + "." + sig;
}
function open(value: string | undefined) {
  if (!value) return null;
  const dot = value.lastIndexOf(".");
  if (dot < 1) return null;
  const payload = value.slice(0, dot);
  const actual = Buffer.from(value.slice(dot + 1));
  const expected = Buffer.from(createHmac("sha256", secret()).update(payload).digest("hex"));
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
  return payload;
}
function cookieOptions(maxAge: number) {
  return { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/", maxAge };
}
function readSession(req: NextRequest, id: string) {
  const raw = open(req.cookies.get(COOKIE)?.value);
  if (!raw) return null;
  const [videoId, next, active, started] = raw.split("|");
  if (videoId !== id) return null;
  const nextIndex = Number(next), activeIndex = Number(active), startedAt = Number(started);
  if (![nextIndex, activeIndex, startedAt].every(Number.isFinite)) return null;
  return { nextIndex, activeIndex, startedAt };
}
function hasPass(req: NextRequest, id: string) {
  const raw = open(req.cookies.get(PASS_COOKIE)?.value);
  if (!raw) return false;
  const [videoId, expires] = raw.split("|");
  return videoId === id && Number(expires) > Date.now();
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (hasPass(req, id)) return NextResponse.json({ unlocked: true, adCount: AD_COUNT });
    const session = readSession(req, id);
    const remaining = session && session.activeIndex >= 0
      ? Math.max(0, AD_SECONDS - Math.floor((Date.now() - session.startedAt) / 1000))
      : AD_SECONDS;
    return NextResponse.json({
      unlocked: false,
      nextIndex: session?.nextIndex ?? 0,
      activeIndex: session?.activeIndex ?? -1,
      remaining
    });
  } catch {
    return NextResponse.json({ error: "Ad gate is not configured" }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const { action, index } = await req.json();
    const n = Number(index);
    if (!Number.isInteger(n) || n < 0 || n >= AD_COUNT) return NextResponse.json({ error: "Invalid ad step" }, { status: 400 });

    if (action === "start") {
      const session = readSession(req, id);
      const nextIndex = session?.nextIndex ?? 0;
      if (n !== nextIndex || (session && session.activeIndex >= 0)) {
        return NextResponse.json({ error: "Complete the current ad first" }, { status: 409 });
      }
      const res = NextResponse.json({ ok: true, startedAt: Date.now() });
      res.cookies.set(COOKIE, seal(`${id}|${n}|${n}|${Date.now()}`), cookieOptions(30 * 60));
      return res;
    }

    if (action === "complete") {
      const session = readSession(req, id);
      if (!session || session.activeIndex !== n) return NextResponse.json({ error: "Ad session not started" }, { status: 403 });
      const elapsed = Date.now() - session.startedAt;
      if (elapsed < AD_SECONDS * 1000) {
        return NextResponse.json({ error: "Please finish watching the advertisement", remaining: Math.ceil((AD_SECONDS * 1000 - elapsed) / 1000) }, { status: 425 });
      }
      const res = NextResponse.json(n === AD_COUNT - 1 ? { ok: true, unlocked: true } : { ok: true, nextIndex: n + 1 });
      if (n === AD_COUNT - 1) {
        res.cookies.set(PASS_COOKIE, seal(`${id}|${Date.now() + 60 * 60 * 1000}`), cookieOptions(60 * 60));
        res.cookies.set(COOKIE, "", cookieOptions(0));
      } else {
        res.cookies.set(COOKIE, seal(`${id}|${n + 1}|-1|0`), cookieOptions(30 * 60));
      }
      return res;
    }
    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Ad gate is not configured" }, { status: 500 });
  }
}
