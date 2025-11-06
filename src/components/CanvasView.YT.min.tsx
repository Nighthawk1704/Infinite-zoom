// src/components/CanvasView.YT.min.tsx
import React, { useEffect, useRef, useState } from "react";
import LeftMenu from "./LeftMenu";

/**
 * CanvasView.YT.min.tsx
 * - Fullscreen YouTube background
 * - Click anywhere to open left menu
 * - "Read about the history" now opens a proper modal (AboutModal)
 *
 * NOTE: keep only one "import React..." at the top of this file.
 */

/* ------------------ AboutModal (inline) ------------------ */
function AboutModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  // Prevent background scroll while modal is open
  useEffect(() => {
    const prev = document.body.style.overflow;
    if (open) document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  // focus close button when opened
  useEffect(() => {
    if (open) {
      window.setTimeout(() => closeBtnRef.current?.focus(), 60);
    }
  }, [open]);

  // esc to close
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal
      aria-label="About the project"
      ref={dialogRef}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 130,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(0,0,0,0.62)",
          backdropFilter: "blur(4px)",
        }}
      />

      {/* Modal panel */}
      <div
        style={{
          position: "relative",
          width: "min(1100px, 96vw)",
          maxHeight: "88vh",
          overflow: "auto",
          background: "linear-gradient(180deg, rgba(12,12,12,0.98), rgba(10,10,10,0.96))",
          borderRadius: 12,
          padding: 28,
          boxShadow: "0 10px 40px rgba(0,0,0,0.6)",
          color: "rgba(255,255,255,0.95)",
          zIndex: 132,
        }}
      >
        {/* close button */}
        <button
          ref={closeBtnRef}
          onClick={onClose}
          aria-label="Close about panel"
          style={{
            position: "absolute",
            right: 14,
            top: 12,
            border: "none",
            background: "transparent",
            color: "#ff9266",
            fontSize: 26,
            cursor: "pointer",
            padding: 6,
            lineHeight: 1,
          }}
        >
          ✕
        </button>

        <h2 style={{ color: "#ffaf3b", marginTop: 6, marginBottom: 12, fontSize: 28 }}>
          About the Zoomquilt
        </h2>

        <div style={{ color: "rgba(255,255,255,0.92)", fontSize: 15, lineHeight: 1.7 }}>
          <p style={{ marginTop: 0 }}>
            The Zoomquilt was created in 2004. The project was started by Nikolaus Baumgarten and
            emerged from a scene of people creating collaborative patchwork paintings together on
            the Internet in the early 2000's on websites like <em>tiles.ice.org</em>. It worked
            similar to the surrealist drawing game <em>Cadavre Exquis</em>. An artist would contribute
            a single tile of a patchwork painting called a "Quilt". They would reserve a spot and
            get a frame with a border of the neighboring tiles they had to blend their artwork into.
          </p>

          <p>
            Another inspiration for the Zoomquilt was the Gridcosm project, a similar infinite
            collaborative picture started in 1997 and still ongoing. The Zoomquilt was one of the
            early animated infinite zoom illusions on the web; it went viral when first released in
            October 2004.
          </p>

          <p>
            In 2007 the successor Zoomquilt 2 was released. Later, projects like Arkadia and
            Infinite Flowers continued the idea of expansive collaborative art.
          </p>

          <hr style={{ borderColor: "rgba(255,255,255,0.06)", margin: "18px 0" }} />

          <p style={{ marginBottom: 6 }}>
            Replace or expand this content with your project's credits, links, images or extra text.
          </p>

          <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
            <a
              href="https://zzz.zoomquilt.org/"
              target="_blank"
              rel="noreferrer"
              style={{
                padding: "8px 12px",
                borderRadius: 8,
                background: "rgba(255,255,255,0.03)",
                color: "#fff",
                textDecoration: "none",
              }}
            >
              Zoomquilt home
            </a>

            <a
              href="https://youtu.be/RpHnKaxt_OQ"
              target="_blank"
              rel="noreferrer"
              style={{
                padding: "8px 12px",
                borderRadius: 8,
                background: "rgba(255,255,255,0.03)",
                color: "#fff",
                textDecoration: "none",
              }}
            >
              View video on YouTube
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------ YouTube embed helper ------------------ */
function YouTubeEmbed({ videoId }: { videoId: string }) {
  const origin = typeof window !== "undefined" ? encodeURIComponent(window.location.origin) : "";
  const src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&mute=1&controls=0&modestbranding=1&rel=0&loop=1&playlist=${encodeURIComponent(
    videoId
  )}&playsinline=1&iv_load_policy=3&origin=${origin}`;

  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        zIndex: 0,
        pointerEvents: "none",
      }}
    >
      <iframe
        title="Background video"
        src={src}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: "177.77vh",
          height: "100vh",
          transform: "translate(-50%, -50%)",
          border: "none",
          objectFit: "cover",
        }}
        sandbox="allow-same-origin allow-scripts allow-presentation allow-popups allow-forms"
      />
    </div>
  );
}

/* ------------------ main component ------------------ */
export default function CanvasViewYTMin(): JSX.Element {
  const [menuOpen, setMenuOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const lastToggleRef = useRef<number>(0);

  // container click opens menu (debounced guard)
  const onContainerClick = (ev: React.MouseEvent) => {
    const now = Date.now();
    if (now - lastToggleRef.current < 250) return;
    lastToggleRef.current = now;

    if (!menuOpen) setMenuOpen(true);
  };

  // close menus on escape if you want (LeftMenu also handles Esc via onClose if wired)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (aboutOpen) setAboutOpen(false);
        else setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [aboutOpen]);

  // lock page scroll when left menu or modal is open
  useEffect(() => {
    const prev = document.documentElement.style.overflow;
    if (menuOpen || aboutOpen) document.documentElement.style.overflow = "hidden";
    else document.documentElement.style.overflow = prev;
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, [menuOpen, aboutOpen]);

  return (
    <div
      ref={containerRef}
      onClick={onContainerClick}
      style={{ position: "fixed", inset: 0, width: "100vw", height: "100vh", background: "#000" }}
    >
      <YouTubeEmbed videoId="RpHnKaxt_OQ" />

      <LeftMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        title="Vedang — Infinite Zoom"
        subtitle="Space Voyage · Cinematic demo"
      >
        {/* Menu body (no screensaver apps section included) */}
        <div style={{ marginBottom: 12 }}>
          <p style={{ marginTop: 0 }}>
            Click the "Read about the history" link below to see the about panel.
          </p>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                // open the modal instead of alert
                setAboutOpen(true);
              }}
              style={{
                display: "inline-block",
                padding: "8px 12px",
                borderRadius: 8,
                background: "rgba(255,255,255,0.04)",
                color: "#fff",
                textDecoration: "none",
              }}
            >
              Read about the history of this project
            </a>

            <a
              href="https://youtu.be/RpHnKaxt_OQ"
              target="_blank"
              rel="noreferrer"
              style={{
                display: "inline-block",
                padding: "8px 12px",
                borderRadius: 8,
                background: "rgba(255,255,255,0.04)",
                color: "#fff",
                textDecoration: "none",
              }}
            >
              View source on YouTube
            </a>
          </div>
        </div>
      </LeftMenu>

      {/* About modal */}
      <AboutModal open={aboutOpen} onClose={() => setAboutOpen(false)} />
      {/* small visual hint (not interactive) */}
      <div
        aria-hidden
        style={{
          position: "fixed",
          left: 12,
          top: 12,
          zIndex: 80,
          color: "#fff",
          fontSize: 13,
          background: "rgba(0,0,0,0.45)",
          padding: "6px 10px",
          borderRadius: 10,
          pointerEvents: "none",
        }}
      >
        Click anywhere to open menu
      </div>
    </div>
  );
}
