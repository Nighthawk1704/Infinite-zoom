// src/components/CanvasView.YT.min.tsx
import React, { useEffect, useRef, useState } from "react";
import YouTubeCanvasView from "./YouTubeCanvasView";
import LeftMenu from "./LeftMenu";

/**
 * Minimal CanvasView replacement that renders JUST the YouTube video.
 * Click anywhere to toggle left-side menu. Double-click toggles fullscreen.
 * This file includes a TEMP debug button to validate menu toggling.
 * Remove the debug button when verified.
 */

export default function CanvasViewYTMin(): JSX.Element {
  const [loaded, setLoaded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const lastClickRef = useRef<number>(0);

  useEffect(() => {
    const onProgress = (ev: Event) => {
      const detail = (ev as CustomEvent).detail;
      const p = Number(detail?.progress ?? 0);
      if (p > 0.01) setLoaded(true);
    };
    window.addEventListener("zoom-progress", onProgress as EventListener);
    const t = setTimeout(() => setLoaded(true), 3000);
    return () => {
      window.removeEventListener("zoom-progress", onProgress as EventListener);
      clearTimeout(t);
    };
  }, []);

  // Primary container click handler
  const onClick = (e: React.MouseEvent) => {
    console.log("[CanvasView] container click", { target: (e.target as Element).tagName });
    const now = Date.now();
    if (now - lastClickRef.current < 350) {
      lastClickRef.current = now;
      console.log("[CanvasView] double click ignored");
      return;
    }
    lastClickRef.current = now;
    setMenuOpen((s) => {
      console.log("[CanvasView] toggling menu ->", !s);
      return !s;
    });
  };

  // Fallback: document click toggler (useful if iframe swallows events)
  useEffect(() => {
    const docHandler = (ev: MouseEvent) => {
      const target = ev.target as HTMLElement | null;
      if (!target) return;
      if ((target.closest && target.closest(".left-menu-panel")) || (target.classList && target.classList.contains("left-menu-close"))) {
        return;
      }
      // only left-click
      if (ev.button !== 0) return;
      const now = Date.now();
      if (now - lastClickRef.current < 300) {
        lastClickRef.current = now;
        console.log("[CanvasView] document click ignored as double");
        return;
      }
      lastClickRef.current = now;
      console.log("[CanvasView] document click fallback", { tag: target.tagName });
      setMenuOpen((s) => {
        console.log("[CanvasView] document toggling menu ->", !s);
        return !s;
      });
    };
    document.addEventListener("click", docHandler);
    return () => document.removeEventListener("click", docHandler);
  }, []);

  const onDoubleClick = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen().catch(() => void 0);
    } else {
      await document.exitFullscreen().catch(() => void 0);
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative w-screen h-screen overflow-hidden bg-black"
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      style={{ touchAction: "manipulation" }}
    >
      {/* YouTube background */}
      <YouTubeCanvasView videoId="RpHnKaxt_OQ" className="youtube-iframe-wrapper absolute inset-0 z-0" />

      {/* loader */}
      {!loaded && (
        <div className="video-loader" aria-hidden>
          <div className="spinner" />
          <div>Loading...</div>
        </div>
      )}

      {/* TEMP debug button - remove after verifying clicks work */}
      <button
        onClick={(e) => { e.stopPropagation(); setMenuOpen((s) => !s); }}
        style={{
          position: "fixed",
          left: 16,
          top: 16,
          zIndex: 100000,
          padding: "8px 10px",
          borderRadius: 8,
          border: "none",
          background: "#ff6b35",
          color: "#fff",
          cursor: "pointer"
        }}
      >
        Toggle menu (debug)
      </button>

      {/* Left menu */}
      <LeftMenu
        open={menuOpen}
        onClose={() => {
          console.log("[CanvasView] LeftMenu requested close");
          setMenuOpen(false);
        }}
        title="The Zoomquilt"
        subtitle="A collaborative infinitely zooming painting"
      />
    </div>
  );
}
