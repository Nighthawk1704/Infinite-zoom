// src/components/YouTubeCanvasView.tsx
import React, { useEffect, useRef, useState } from "react";

/**
 * Robust YouTube wrapper with multiple fallbacks:
 * - primary: YouTube IFrame API
 * - fallback A: youtube-nocookie iframe
 * - fallback B: local HTML5 <video> (if `localVideoSrc` prop provided)
 *
 * This file avoids `any` by declaring explicit, minimal YT-related types
 * and using `unknown` for global shapes, narrowing them with runtime checks.
 */

/* ---------------- Type helpers (minimal, explicit) ---------------- */

type PlayerEvents = {
  onReady?: (ev: YTReadyEvent) => void;
  onStateChange?: (ev: YTStateChangeEvent) => void;
};

type YTInitOptions = {
  videoId: string;
  playerVars: Record<string, string | number>;
  events?: PlayerEvents;
};

type YTPlayerInstance = {
  destroy?: () => void;
  mute?: () => void;
  play?: () => void;
  playVideo?: () => void;
  getCurrentTime?: () => number;
  getDuration?: () => number;
};

type YTPlayerConstructor = new (el: Element | null, opts: YTInitOptions) => YTPlayerInstance;

/* events shapes */
type YTReadyEvent = {
  target: {
    mute?: () => void;
    getCurrentTime?: () => number;
    getDuration?: () => number;
    play?: () => void;
    playVideo?: () => void;
  };
};

type YTStateChangeEvent = {
  data: number;
  target?: YTReadyEvent["target"];
};

/* narrow global YT safely */
declare global {
  interface Window {
    YT?: unknown;
    onYouTubeIframeAPIReady?: () => void;
  }
}

/* ---------------- Component ---------------- */

type Props = {
  videoId: string;
  className?: string;
  localVideoSrc?: string | null;
  apiTimeoutMs?: number;
  pollIntervalMs?: number;
};

export default function YouTubeCanvasView({
  videoId,
  className,
  localVideoSrc = null,
  apiTimeoutMs = 3000,
  pollIntervalMs = 140,
}: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const pollRef = useRef<number | null>(null);

  const [useFallbackIframe, setUseFallbackIframe] = useState(false);
  const [blockedDetected, setBlockedDetected] = useState(false);

  /* ---------- helper: ensure iframe visibility (workaround for painting issues) ---------- */
  useEffect(() => {
    const enforce = () => {
      const wrapper = document.querySelector(".youtube-iframe-wrapper") as HTMLElement | null;
      if (wrapper) {
        wrapper.style.zIndex = "0";
        wrapper.style.visibility = "visible";
      }
      const iframe = document.querySelector(".youtube-iframe-wrapper iframe") as HTMLIFrameElement | null;
      if (iframe) {
        iframe.style.visibility = "visible";
        iframe.style.opacity = "1";
        iframe.style.pointerEvents = "none";
      }
    };
    enforce();
    const id = window.setInterval(enforce, 1200);
    return () => window.clearInterval(id);
  }, []);

  /* ---------- try to inject YT API script; detect errors via onerror ---------- */
  useEffect(() => {
    if (typeof window === "undefined") return;
    // if already present, do nothing
    const globalYT = (window as unknown as { YT?: unknown }).YT;
    if (!globalYT) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.crossOrigin = "anonymous";
      script.onerror = () => {
        // script load failed (commonly blocked by adblock/privacy)
        console.warn("[YouTubeCanvasView] YT script load failed (blocked?). Falling back.");
        setBlockedDetected(true);
        setUseFallbackIframe(true);
      };
      document.head.appendChild(script);
    }
  }, []);

  /* ---------- create YT player when API available; fallback after timeout ---------- */
  useEffect(() => {
    let mounted = true;
    let apiReady = false;
    let timeoutId: number | null = null;

    const createPlayerIfReady = () => {
      if (!mounted) return;

      const maybeYT = (window as unknown as { YT?: unknown }).YT;
      if (!maybeYT) return;

      // check if Player exists and is a function/constructor
      const asRecord = maybeYT as Record<string, unknown>;
      if (!("Player" in asRecord)) return;
      const maybePlayer = asRecord.Player;
      if (typeof maybePlayer !== "function") return;

      apiReady = true;

      // cast the Player function to our typed constructor
      const PlayerCtor = (maybePlayer as unknown) as YTPlayerConstructor;

      try {
        // cleanup old player if any
        try {
          if (playerRef.current && typeof playerRef.current.destroy === "function") {
            playerRef.current.destroy();
          }
        } catch (destroyErr) {
          console.warn("[YouTubeCanvasView] error destroying previous player", destroyErr);
        } finally {
          playerRef.current = null;
        }

        // instantiate player
        playerRef.current = new PlayerCtor(containerRef.current, {
          videoId,
          playerVars: {
            autoplay: 1,
            controls: 0,
            modestbranding: 1,
            rel: 0,
            playsinline: 1,
            mute: 1,
            loop: 1,
            playlist: videoId,
            disablekb: 1,
            iv_load_policy: 3,
            fs: 0,
            origin: window.location.origin,
          },
          events: {
            onReady: (ev: YTReadyEvent) => {
              try {
                ev.target?.mute?.();
              } catch (muteErr) {
                console.warn("[YouTubeCanvasView] mute failed", muteErr);
              }

              // start polling progress
              if (pollRef.current) window.clearInterval(pollRef.current);
              pollRef.current = window.setInterval(() => {
                try {
                  const t = ev.target?.getCurrentTime?.() ?? 0;
                  const d = ev.target?.getDuration?.() ?? 1;
                  const progress = d > 0 ? Math.max(0, Math.min(1, t / d)) : 0;
                  window.dispatchEvent(new CustomEvent("zoom-progress", { detail: { progress } }));
                } catch (pollErr) {
                  // swallow polling errors
                  console.warn("[YouTubeCanvasView] polling error", pollErr);
                }
              }, pollIntervalMs);
            },
            onStateChange: (ev: YTStateChangeEvent) => {
              if (ev.data === 0) {
                // ended — emit loop event and attempt restart
                window.dispatchEvent(new CustomEvent("zoom-loop", { detail: { loopCount: Date.now() } }));
                try {
                  ev.target?.play?.();
                } catch (firstErr) {
                  try {
                    ev.target?.playVideo?.();
                  } catch (secondErr) {
                    console.warn("[YouTubeCanvasView] failed to restart video", secondErr);
                  }
                }
              }
            },
          },
        });

        console.log("[YouTubeCanvasView] YT Player created via API");
      } catch (creationErr) {
        console.warn("[YouTubeCanvasView] failed to create YT player, using fallback", creationErr);
        setBlockedDetected(true);
        setUseFallbackIframe(true);
      }
    };

    // if YT already available and Player present create immediately, else hook global callback
    const globalYT = (window as unknown as { YT?: unknown }).YT;
    if (globalYT && typeof (globalYT as Record<string, unknown>).Player === "function") {
      createPlayerIfReady();
    } else {
      window.onYouTubeIframeAPIReady = () => createPlayerIfReady();
    }

    // fallback if API doesn't initialize within timeout
    timeoutId = window.setTimeout(() => {
      if (!apiReady && mounted) {
        console.warn("[YouTubeCanvasView] YT API not ready within timeout; switching to fallback iframe.");
        setBlockedDetected(true);
        setUseFallbackIframe(true);
      }
    }, apiTimeoutMs);

    return () => {
      mounted = false;
      if (timeoutId) window.clearTimeout(timeoutId);
      if (pollRef.current) {
        window.clearInterval(pollRef.current);
        pollRef.current = null;
      }
      try {
        if (playerRef.current && typeof playerRef.current.destroy === "function") {
          playerRef.current.destroy();
        }
      } catch (cleanupErr) {
        console.warn("[YouTubeCanvasView] cleanup error", cleanupErr);
      } finally {
        playerRef.current = null;
      }
    };
  }, [videoId, apiTimeoutMs, pollIntervalMs]);

  /* ---------- helpers ---------- */
  const buildNocookieUrl = (id: string) => {
    const params = new URLSearchParams({
      autoplay: "1",
      mute: "1",
      controls: "0",
      loop: "1",
      playlist: id,
      modestbranding: "1",
      rel: "0",
      playsinline: "1",
      iv_load_policy: "3",
      enablejsapi: "0",
    });
    return `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`;
  };

  /* ---------- rendering & fallback UI ---------- */

  // If fallback requested and a local MP4 is available (recommended for reliable demos) — play that.
  if (useFallbackIframe && localVideoSrc) {
    return (
      <div
        aria-hidden
        className={className ?? "youtube-iframe-wrapper absolute inset-0"}
        style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}
      >
        <video
          src={localVideoSrc}
          autoPlay
          muted
          loop
          playsInline
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: "translate(-50%,-50%)",
            width: "100vw",
            height: "calc(100vw * 9 / 16)",
            minWidth: "calc(100vh * 16 / 9)",
            minHeight: "100vh",
            objectFit: "cover",
            border: "0",
            zIndex: 0,
            pointerEvents: "none",
            background: "#000",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 10,
            bottom: 10,
            zIndex: 99999,
            background: "rgba(0,0,0,0.45)",
            color: "#fff",
            padding: "8px 10px",
            borderRadius: 8,
            fontSize: 12,
            pointerEvents: "none",
          }}
        >
          Playing local fallback video (adblock detected).
        </div>
      </div>
    );
  }

  // If no local video, use nocookie iframe fallback
  if (useFallbackIframe && !localVideoSrc) {
    return (
      <div
        aria-hidden
        className={className ?? "youtube-iframe-wrapper absolute inset-0"}
        style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}
      >
        <iframe
          title="zoom-background"
          src={buildNocookieUrl(videoId)}
          frameBorder={0}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: "translate(-50%,-50%)",
            width: "100vw",
            height: "calc(100vw * 9 / 16)",
            minWidth: "calc(100vh * 16 / 9)",
            minHeight: "100vh",
            border: "0",
            pointerEvents: "none",
            zIndex: 0,
            visibility: "visible",
            opacity: 1,
            background: "#000",
            objectFit: "cover",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 12,
            bottom: 12,
            zIndex: 99999,
            background: "rgba(0,0,0,0.45)",
            color: "#fff",
            padding: "8px 10px",
            borderRadius: 8,
            fontSize: 12,
            pointerEvents: "none",
          }}
        >
          YouTube network calls blocked — using iframe fallback. If video does not play, try disabling ad-block for localhost or provide a local mp4.
        </div>
      </div>
    );
  }

  // Default: attach to container for YT API
  return (
    <div
      aria-hidden
      className={className ?? "youtube-iframe-wrapper absolute inset-0"}
      style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}
    >
      <div ref={containerRef} style={{ width: "100%", height: "100%" }} />
      {blockedDetected && !useFallbackIframe && (
        <div
          style={{
            position: "absolute",
            left: 12,
            bottom: 12,
            zIndex: 99999,
            background: "rgba(0,0,0,0.45)",
            color: "#fff",
            padding: "8px 10px",
            borderRadius: 8,
            fontSize: 12,
            pointerEvents: "none",
          }}
        >
          YouTube resources appear blocked — falling back soon.
        </div>
      )}
      {!blockedDetected && (
        <div style={{ position: "absolute", left: 12, bottom: 12, zIndex: 99999, color: "rgba(255,255,255,0.6)", fontSize: 11 }}>
          Initializing YT API...
        </div>
      )}
    </div>
  );
}
