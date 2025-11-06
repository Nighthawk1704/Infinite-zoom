// src/components/LeftMenu.tsx
import React from "react";

export type LeftMenuProps = {
  /** Is the menu visible (controls CSS & aria-hidden) */
  open: boolean;
  /** Called when user requests close (click close button or backdrop) */
  onClose: () => void;
  /** Big title shown at top */
  title?: string;
  /** Smaller subtitle or description line */
  subtitle?: string;
  /** Optional children for the body content (links, paragraphs, images...) */
  children?: React.ReactNode;
};

/**
 * LeftMenu
 * - Accessible slide-over panel that appears from the left.
 * - Accepts `open`, `onClose`, `title`, `subtitle`, and `children`.
 * - Lightweight, purely presentational — no global state dependency.
 */
export default function LeftMenu({
  open,
  onClose,
  title = "Menu",
  subtitle,
  children,
}: LeftMenuProps): JSX.Element {
  // keep presence for accessibility but remove from tab order when closed
  return (
    <>
      {/* backdrop */}
      <div
        onClick={onClose}
        aria-hidden={!open}
        className="left-menu-backdrop"
        style={{
          position: "fixed",
          inset: 0,
          background: open ? "rgba(0,0,0,0.5)" : "transparent",
          pointerEvents: open ? "auto" : "none",
          transition: "background 200ms ease",
          zIndex: 60,
        }}
      />

      {/* panel */}
      <aside
        role="dialog"
        aria-label={title}
        aria-hidden={!open}
        style={{
          position: "fixed",
          left: 0,
          top: 0,
          height: "100vh",
          width: 420,
          maxWidth: "85vw",
          transform: open ? "translateX(0)" : "translateX(-104%)",
          transition: "transform 360ms cubic-bezier(.2,.9,.2,1)",
          background: "linear-gradient(180deg, rgba(10,10,10,0.92), rgba(10,10,10,0.86))",
          color: "#eee",
          padding: "28px 24px",
          boxShadow: "2px 6px 30px rgba(0,0,0,0.6)",
          zIndex: 70,
          overflowY: "auto",
          backdropFilter: "blur(6px)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <div>
            <h2 style={{ margin: 0, color: "#ffaf3b", fontSize: 28 }}>{title}</h2>
            {subtitle && <div style={{ marginTop: 6, color: "rgba(255,255,255,0.82)" }}>{subtitle}</div>}
          </div>

          <button
            onClick={onClose}
            aria-label="Close menu"
            style={{
              border: "none",
              background: "transparent",
              color: "#ff9266",
              fontSize: 22,
              cursor: "pointer",
              padding: 8,
              borderRadius: 8,
            }}
          >
            ✕
          </button>
        </div>

        <hr style={{ margin: "18px 0", borderColor: "rgba(255,255,255,0.06)" }} />

        <div style={{ color: "rgba(255,255,255,0.9)", lineHeight: 1.6, fontSize: 15 }}>
          {children}
        </div>
      </aside>
    </>
  );
}
