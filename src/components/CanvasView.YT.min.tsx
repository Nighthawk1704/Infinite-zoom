// CanvasView.YT.min.tsx
import React, { useEffect, useRef, useState } from "react";
import YouTubeBackgroundWithFallback from "./YouTubeBackgroundWithFallback";
import LeftMenu from "./LeftMenu";

/**
 * CanvasView.YT.min:
 * - click on empty background opens the menu (if closed)
 * - click outside the menu (backdrop) closes it (if open)
 * - clicking inside the menu won't toggle it
 * - top-left explicit open button stops propagation to avoid toggles
 */

export default function CanvasViewYTMin(): JSX.Element {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // single-purpose click handler on container:
  const onContainerClick = (ev: React.MouseEvent) => {
    const target = ev.target as Node | null;

    // if menu is open and click is inside menu, do nothing
    if (menuOpen) {
      // check if click happened inside the menu element (we attach ref by reading DOM)
      const menuEl = document.querySelector(".left-menu-root");
      if (menuEl && target && menuEl.contains(target)) {
        return; // click inside menu — ignore
      }
      // otherwise clicking anywhere outside closes the menu
      setMenuOpen(false);
      return;
    }

    // if menu is closed, and user clicks anywhere on container (not interactive controls),
    // open the menu.
    setMenuOpen(true);
  };

  // Escape to close
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div
  ref={containerRef}
  onClick={onContainerClick}
  style={{
    position: "fixed",
    top: 0,
    left: 0,
    width: "100vw",
    height: "100vh",
    overflow: "hidden",
    background: "#000",
    touchAction: "none",
  }}
>

      {/* YouTube background (keeps pointerEvents none so overlays clickable) */}
      <YouTubeBackgroundWithFallback videoId="RpHnKaxt_OQ" fallbackLocalPath="/zoom-fallback.mp4" />

      {/* explicit small button — stopPropagation to avoid toggling twice */}
      <div style={{ position: "fixed", left: 18, top: 18, zIndex: 130 }}>
        <button
          onClick={(e) => {
            e.stopPropagation(); // prevent container click
            setMenuOpen(true);
          }}
          style={{
            padding: "10px 12px",
            borderRadius: 10,
            border: "none",
            background: "rgba(0,0,0,0.5)",
            color: "#cfefff",
            fontWeight: 600,
            cursor: "pointer",
            backdropFilter: "blur(6px)",
          }}
        >
          ☰ About
        </button>
      </div>

      {/* Left menu overlay (the menu itself handles its close button) */}
      <div
        // wrapper so we can capture a ref if needed; left-menu-root itself is the aside inside LeftMenu
        style={{ position: "fixed", left: 0, top: 0, bottom: 0, zIndex: 125, pointerEvents: "none" }}
      >
        {/* We keep pointerEvents none on wrapper and let LeftMenu set pointerEvents when open */}
        <div style={{ pointerEvents: "auto" }}>
          <LeftMenu
            open={menuOpen}
            onClose={() => {
              setMenuOpen(false);
            }}
          />
        </div>
      </div>
    </div>
  );
}
