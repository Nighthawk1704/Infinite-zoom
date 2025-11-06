// LeftMenu.tsx
import React, { useState, useEffect } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
};

export default function LeftMenu({ open, onClose }: Props) {
  const [showHistory, setShowHistory] = useState(false);

  // Close modal with Escape key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (showHistory) setShowHistory(false);
        else onClose();
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [showHistory, onClose]);

  return (
    <>
      <aside
        className="left-menu-root"
        role="dialog"
        aria-label="Project menu"
        aria-hidden={!open}
        style={{
          position: "fixed",
          left: 0,
          top: 0,
          bottom: 0,
          width: Math.min(520, typeof window !== "undefined" ? window.innerWidth * 0.86 : 520),
          maxWidth: 520,
          transform: `translateX(${open ? "0" : "-100%"})`,
          transition: "transform 360ms cubic-bezier(.22,.9,.3,1)",
          zIndex: 120,
          background: "linear-gradient(180deg, rgba(8,9,10,0.95), rgba(12,13,14,0.94))",
          color: "#f8fafb",
          boxShadow: "8px 0 36px rgba(0,0,0,0.6)",
          overflowY: "auto",
          padding: open ? "34px 26px" : "0 26px",
          pointerEvents: open ? "auto" : "none",
          WebkitOverflowScrolling: "touch",
        }}
      >
        <div style={{ position: "relative" }}>
          {/* CLOSE BUTTON */}
          <button
            aria-label="Close menu"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            style={{
              position: "absolute",
              right: 12,
              top: 12,
              width: 44,
              height: 44,
              borderRadius: 8,
              border: "none",
              background: "rgba(255,255,255,0.04)",
              color: "#fff",
              cursor: "pointer",
              fontSize: 20,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            ✕
          </button>

          {/* MENU CONTENT */}
          <h1
            style={{
              margin: 0,
              marginBottom: 6,
              fontSize: 40,
              lineHeight: 1,
              color: "#ff6f2f",
              fontWeight: 800,
            }}
          >
            The Zoomquilt
          </h1>

          <p style={{ marginTop: 6, marginBottom: 14, color: "rgba(255,255,255,0.7)", fontSize: 14 }}>
            A collaborative infinitely zooming painting — created in 2004
          </p>

          <div style={{ color: "#ff8c42", fontWeight: 600, fontSize: 13, marginBottom: 10 }}>
            Up and down keys to navigate
          </div>

          <div style={{ marginTop: 8, marginBottom: 12, fontSize: 13, color: "rgba(255,255,255,0.9)" }}>
            <span style={{ color: "#8ee3ff", fontWeight: 700 }}>A project by</span>{" "}
            <a
              href="https://www.linkedin.com/in/vedang-sai-rath/"
              target="_blank"
              rel="noreferrer"
              style={{ color: "#8ee3ff", textDecoration: "underline" }}
            >
              Vedang Sai Rath
            </a>
          </div>

          <hr style={{ border: "none", borderTop: "1px solid rgba(255,255,255,0.08)", margin: "12px 0 18px 0" }} />

          <div style={{ fontSize: 14, lineHeight: 1.6, color: "rgba(255,255,255,0.9)" }}>
            <strong style={{ color: "#ffd58b", display: "block", marginBottom: 8 }}>
              Participating Illustrators
            </strong>
            <p style={{ margin: 0, color: "rgba(255,255,255,0.82)" }}>
              Andreas Schumann, Eero Pitkänen, Florian Biege, Jann Kerntke, Lars Götze, Luis Felipe, Markus Neidel,
              Paul Painter, Oliver Schlemmer, Sonja Schneider, Thorsten Wolber, Tony Stanley, Ville Vanninen and more.
            </p>
          </div>

          <div style={{ marginTop: 18 }}>
            <a
              href="https://www.youtube.com/watch?v=RpHnKaxt_OQ"
              target="_blank"
              rel="noreferrer"
              style={{
                display: "inline-block",
                padding: "8px 12px",
                background: "rgba(255,255,255,0.04)",
                borderRadius: 8,
                color: "#9ff7ff",
                textDecoration: "none",
                fontWeight: 600,
                marginBottom: 10,
              }}
            >
              The Zoomquilt on YouTube
            </a>

            <div
              style={{
                marginTop: 10,
                color: "#ffc642",
                fontSize: 14,
                fontWeight: 600,
                cursor: "pointer",
                textDecoration: "underline",
              }}
              onClick={(e) => {
                e.stopPropagation();
                setShowHistory(true);
              }}
            >
              Read about the history of this project
            </div>
          </div>

          <div style={{ height: 36 }} />

          <small style={{ color: "rgba(255,255,255,0.6)" }}>
            Tip: Click outside this menu to close. Press Escape to close. If the video does not show, try disabling ad
            blockers.
          </small>
        </div>
      </aside>

      {/* HISTORY MODAL */}
      {showHistory && (
        <div
          onClick={() => setShowHistory(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.8)",
            backdropFilter: "blur(8px)",
            zIndex: 999,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "40px 20px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "relative",
              maxWidth: 820,
              maxHeight: "80vh",
              overflowY: "auto",
              background: "rgba(10,10,10,0.9)",
              borderRadius: 12,
              padding: "30px 36px",
              color: "#eee",
              boxShadow: "0 0 60px rgba(0,0,0,0.7)",
              lineHeight: 1.6,
            }}
          >
            <button
              onClick={() => setShowHistory(false)}
              style={{
                position: "absolute",
                right: 18,
                top: 14,
                background: "none",
                border: "none",
                color: "#ff5522",
                fontSize: 28,
                cursor: "pointer",
              }}
            >
              ✕
            </button>
            <h2 style={{ color: "#ffb441", marginTop: 0 }}>About the Zoomquilt</h2>
            <p>
              The Zoomquilt was created in 2004. The project was started by{" "}
              <a href="#" style={{ color: "#8ee3ff" }}>
                Nikolaus Baumgarten
              </a>{" "}
              and emerged from a scene of artists creating collaborative patchwork paintings on early web platforms like{" "}
              <a href="https://tiles.ice.org" target="_blank" rel="noreferrer" style={{ color: "#8ee3ff" }}>
                tiles.ice.org
              </a>
              . It was inspired by the surrealist “Cadavre Exquis” drawing game, where artists sequentially add to a
              composition without seeing what came before.
            </p>
            <p>
              Each artist contributed a “tile” that seamlessly connected to the previous one, forming a continuous
              infinite zoom. The project became an early internet phenomenon for its hypnotic, dreamlike transition
              effect.
            </p>
            <p>
              Its precursor was the{" "}
              <a href="#" style={{ color: "#8ee3ff" }}>
                Gridcosm project
              </a>
              , an open collaborative art experiment started in 1997, still running today. When the first Zoomquilt was
              released in October 2004, it was a viral hit, originally published in Flash and later updated to modern
              web formats in 2013.
            </p>
            <p>
              A sequel,{" "}
              <a href="#" style={{ color: "#8ee3ff" }}>
                Zoomquilt 2
              </a>{" "}
              was released in 2007, and later{" "}
              <a href="#" style={{ color: "#8ee3ff" }}>
                Arkadia
              </a>{" "}
              (2015) and{" "}
              <a href="#" style={{ color: "#8ee3ff" }}>
                Infinite Flowers
              </a>{" "}
              (2022) continued exploring endless-zoom visual art.
            </p>
            <p>
              The first infinite zoom animations date back to educational films like{" "}
              <a href="#" style={{ color: "#8ee3ff" }}>
                Cosmic Zoom
              </a>{" "}
              (1968) and{" "}
              <a href="#" style={{ color: "#8ee3ff" }}>
                Powers of Ten
              </a>{" "}
              (1977), based on the book{" "}
              <a href="#" style={{ color: "#8ee3ff" }}>
                Cosmic View
              </a>{" "}
              by Kees Boeke — all exploring humanity’s place in scale and perspective.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
