// YouTubeBackgroundWithFallback.tsx
import React, { useEffect, useRef, useState } from "react";

type Props = {
  videoId: string;
  fallbackLocalPath?: string; // e.g. "/zoom-fallback.mp4"
  iframeTimeoutMs?: number; // how long to wait for iframe to report ready before using fallback
  className?: string;
};

export default function YouTubeBackgroundWithFallback({
  videoId,
  fallbackLocalPath = "/zoom-fallback.mp4",
  iframeTimeoutMs = 4000,
  className,
}: Props) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [useFallback, setUseFallback] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const timedOutRef = useRef(false);

  // Build embed URL with origin param (important)
  const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:5173";
  const iframeSrc = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(
    videoId
  )}?autoplay=1&mute=1&controls=0&loop=1&playlist=${encodeURIComponent(
    videoId
  )}&modestbranding=1&rel=0&playsinline=1&iv_load_policy=3&origin=${encodeURIComponent(origin)}`;

  useEffect(() => {
    // If iframe doesn't fire load quickly, fallback to local file.
    const t = window.setTimeout(() => {
      if (!iframeLoaded) {
        timedOutRef.current = true;
        console.warn("[YouTubeBackground] iframe did not load in time — falling back to local video.");
        setUseFallback(true);
      }
    }, iframeTimeoutMs);

    return () => clearTimeout(t);
  }, [iframeLoaded, iframeTimeoutMs]);

  // onLoad handler for iframe
  const onIframeLoad = () => {
    // Some browsers may call onload even if embed shows error; we mark it loaded and keep it.
    setIframeLoaded(true);
    // If previously timed out and fallback chosen, we still avoid switching back automatically.
  };

  // If embed is blocked by extensions (ERR_BLOCKED_BY_CLIENT), or the video disallows embedding,
  // the iframe can still load but show an error UI — that's why we have a fallback timeout.
  // You can also add a manual fallback trigger in UI if needed.

  // If useFallback true, we show <video> element (local file).
  if (useFallback) {
    return (
      <div
        className={className}
        style={{ position: "absolute", inset: 0, overflow: "hidden", background: "black" }}
        aria-hidden="true"
      >
        <video
          autoPlay
          muted
          loop
          playsInline
          src={fallbackLocalPath}
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            objectFit: "cover",
            top: 0,
            left: 0,
            pointerEvents: "none",
          }}
        />
      </div>
    );
  }

  return (
    <div
      className={className}
      style={{ position: "absolute", inset: 0, overflow: "hidden", background: "black" }}
      aria-hidden="true"
    >
      <iframe
        ref={iframeRef}
        title="background-video"
        src={iframeSrc}
        onLoad={onIframeLoad}
        frameBorder={0}
        // keep pointer-events none so UI overlays can be clickable
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          border: 0,
          objectFit: "cover",
          pointerEvents: "none",
          background: "black",
        }}
        allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
      />
    </div>
  );
}
