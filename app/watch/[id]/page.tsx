"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Video = { title: string; description: string; thumbnailUrl: string; videoUrl: string };
const ADS = [
  "https://asiafilm.org/4/7e10deb9dc5f80371ce2f3026cf1d5da",
  "https://asiafilm.org/4/9238acf22b14050162a3c1a4ffe1e56f",
  "https://auctionr.org/4/dfa132d1cff3991eaf1e050fb24bdd8a"
];
const AD_SECONDS = 13;

export default function Watch({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState("");
  const [video, setVideo] = useState<Video | null>(null);
  const [nextIndex, setNextIndex] = useState(0);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [remaining, setRemaining] = useState(AD_SECONDS);
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const completing = useRef(false);

  const loadVideo = useCallback(async (videoId: string) => {
    const response = await fetch("/api/watch/" + videoId, { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Video could not be loaded");
    setVideo(data);
    setUnlocked(true);
  }, []);

  useEffect(() => {
    let cancelled = false;
    params.then(async (p) => {
      if (cancelled) return;
      setId(p.id);
      try {
        const statusResponse = await fetch("/api/watch/" + p.id + "/ad", { cache: "no-store" });
        const status = await statusResponse.json();
        if (!statusResponse.ok) throw new Error(status.error || "Ad gate unavailable");
        if (status.unlocked) {
          await loadVideo(p.id);
          return;
        }
        setNextIndex(status.nextIndex ?? 0);
        setActiveIndex(status.activeIndex ?? -1);
        setRemaining(status.remaining ?? AD_SECONDS);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Could not load video");
      }
    });
    return () => { cancelled = true; };
  }, [params, loadVideo]);

  useEffect(() => {
    if (activeIndex < 0 || unlocked) return;
    if (remaining <= 0) {
      if (completing.current) return;
      completing.current = true;
      fetch("/api/watch/" + id + "/ad", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "complete", index: activeIndex })
      }).then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error || "Advertisement was not completed");
        if (data.unlocked) {
          await loadVideo(id);
        } else {
          setNextIndex(data.nextIndex);
          setActiveIndex(-1);
          setRemaining(AD_SECONDS);
        }
      }).catch((e) => setError(e instanceof Error ? e.message : "Ad verification failed"))
        .finally(() => { completing.current = false; });
      return;
    }
    const timer = window.setTimeout(() => setRemaining((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [activeIndex, remaining, unlocked, id, loadVideo]);

  async function startAd() {
    if (!id || busy || nextIndex >= ADS.length) return;
    setBusy(true);
    setError("");
    const popup = window.open(ADS[nextIndex], "_blank");
    if (!popup) {
      setError("Browser popup blocked the advertisement. Allow pop-ups for this site and try again.");
      setBusy(false);
      return;
    }
    popup.opener = null;
    try {
      const response = await fetch("/api/watch/" + id + "/ad", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "start", index: nextIndex })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not start advertisement");
      setActiveIndex(nextIndex);
      setRemaining(AD_SECONDS);
    } catch (e) {
      if (popup) popup.close();
      setError(e instanceof Error ? e.message : "Could not start advertisement");
    } finally {
      setBusy(false);
    }
  }

  async function copyLink(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Copy failed. Please copy the link from the address bar.");
    }
  }

  return (
    <main className="wrap" style={{ maxWidth: 900, paddingTop: 28, paddingBottom: 50 }}>
      <a href="/" style={{ color: "#fb7185", letterSpacing: 3, fontWeight: 800 }}>SL LEAK</a>
      {unlocked && video ? (
        <section className="panel" style={{ padding: 20, marginTop: 24 }}>
          <h1>{video.title}</h1>
          <p className="muted">{video.description}</p>
          <video controls playsInline poster={video.thumbnailUrl} src={video.videoUrl}
            style={{ width: "100%", maxHeight: "70vh", background: "#000", borderRadius: 14 }} />
          <div style={{ marginTop: 20, padding: 16, borderRadius: 12, background: "#171c28" }}>
            <b>Video link</b>
            <p className="muted" style={{ overflowWrap: "anywhere", fontSize: 13 }}>{typeof window !== "undefined" ? window.location.href : ""}</p>
            <button className="btn" onClick={() => copyLink(window.location.href)}> {copied ? "Copied!" : "Copy video page link"} </button>
            <p style={{ marginTop: 14 }}><a href={video.videoUrl} target="_blank" rel="noopener noreferrer" style={{ color: "#fda4af", overflowWrap: "anywhere" }}>Open direct video link in this browser</a></p>
            <p className="muted" style={{ fontSize: 12 }}>The direct file link expires automatically. Share the video page link for continued access.</p>
          </div>
        </section>
      ) : (
        <section className="panel" style={{ padding: 26, marginTop: 24, textAlign: "center" }}>
          <span className="badge">ADVERTISEMENT REQUIRED</span>
          <h1 style={{ marginTop: 14 }}>Watch the full advertisement</h1>
          <p className="muted">Please open and view each advertisement until its 13-second timer finishes. Your video stays locked until all 3 ads are completed.</p>
          <div style={{ display: "flex", justifyContent: "center", gap: 8, margin: "24px 0" }}>
            {ADS.map((_, i) => <span key={i} style={{ width: 34, height: 7, borderRadius: 9, background: i < nextIndex ? "#22c55e" : i === activeIndex ? "#fb7185" : "#3b4252" }} />)}
          </div>
          <h2>Advertisement {Math.min(nextIndex + 1, ADS.length)} of {ADS.length}</h2>
          {activeIndex >= 0 ? (
            <>
              <div style={{ fontSize: 54, fontWeight: 800, margin: "18px 0", fontVariantNumeric: "tabular-nums" }}>{remaining}s</div>
              <p className="muted">Please watch the full advertisement. Do not leave this page before the timer ends.</p>
              <p className="muted" style={{ fontSize: 12 }}>The ad opened in a new browser tab. Return here when you have viewed it.</p>
            </>
          ) : (
            <>
              <p className="muted">Tap below to open the advertisement in a new tab and start the timer.</p>
              <button className="btn" disabled={busy || nextIndex >= ADS.length} onClick={startAd} style={{ marginTop: 12 }}>
                {busy ? "Starting..." : "Open advertisement"}
              </button>
            </>
          )}
          {error && <p style={{ color: "#fb7185", marginTop: 16 }}>{error}</p>}
          <p className="muted" style={{ fontSize: 12, marginTop: 24 }}>After all advertisements are completed, this page will unlock your video automatically.</p>
        </section>
      )}
      <p className="muted" style={{ fontSize: 12, marginTop: 20 }}>Only content you own or are authorized to distribute should be hosted here.</p>
    </main>
  );
}
