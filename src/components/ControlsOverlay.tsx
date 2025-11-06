// src/components/ControlsOverlay.tsx
import React, { useEffect, useRef, useState } from "react";
import { useZoomControls } from "../store/controlsStore";

/**
 * ControlsOverlay — polished, accessible controls
 * - listens to 'zoom-progress' and 'zoom-loop' global events
 * - keyboard shortcuts: ArrowUp/ArrowDown adjust speed, R reset, F fullscreen
 * - exposes reverse and reset actions from Zustand store
 */

export default function ControlsOverlay(): JSX.Element {
  const { speed, setSpeed, reverse, reset, direction } = useZoomControls();

  const [progress, setProgress] = useState<number>(0);
  const [loopCount, setLoopCount] = useState<number>(0);
  const [pulsing, setPulsing] = useState(false);
  const pulseRef = useRef<number | null>(null);

  // Listen to events emitted by CanvasView
  useEffect(() => {
    const onProgress = (ev: Event) => {
      const detail = (ev as CustomEvent).detail;
      if (!detail) return;
      const p = Number(detail.progress ?? null);
      if (!Number.isNaN(p)) setProgress(Math.max(0, Math.min(1, p)));
    };
    const onLoop = (ev: Event) => {
      const detail = (ev as CustomEvent).detail;
      if (!detail) return;
      const lc = Number(detail.loopCount ?? null);
      if (!Number.isNaN(lc)) {
        setLoopCount(lc);
        setPulsing(true);
        if (pulseRef.current) {
          window.clearTimeout(pulseRef.current);
          pulseRef.current = null;
        }
        pulseRef.current = window.setTimeout(() => {
          setPulsing(false);
          pulseRef.current = null;
        }, 420);
      }
    };

    window.addEventListener("zoom-progress", onProgress as EventListener);
    window.addEventListener("zoom-loop", onLoop as EventListener);
    return () => {
      window.removeEventListener("zoom-progress", onProgress as EventListener);
      window.removeEventListener("zoom-loop", onLoop as EventListener);
      if (pulseRef.current) {
        window.clearTimeout(pulseRef.current);
        pulseRef.current = null;
      }
    };
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp") {
        setSpeed(Math.min(4, +(Number(speed) + 0.05).toFixed(2)));
      } else if (e.key === "ArrowDown") {
        setSpeed(Math.max(0.05, +(Number(speed) - 0.05).toFixed(2)));
      } else if (e.key.toLowerCase() === "r") {
        reset();
      } else if (e.key.toLowerCase() === "f") {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => void 0);
        } else {
          document.exitFullscreen().catch(() => void 0);
        }
      } else if (e.key === " ") {
        // space: toggle direction as a simple play/pause-ish control (optional behavior)
        e.preventDefault();
        reverse();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [speed, setSpeed, reset, reverse]);

  // Small handlers
  const onSpeedChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = Number(e.target.value);
    setSpeed(Math.max(0.05, Math.min(4, v)));
  };

  const onReverse = () => reverse();
  const onReset = () => reset();

  return (
    <div className="controls-glass" role="region" aria-label="Infinite zoom controls">
      <div className="controls-left" aria-hidden>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "6px 10px",
            borderRadius: 10,
            background: pulsing ? "linear-gradient(90deg,#4fe0ff,#72f0ff)" : "rgba(255,255,255,0.03)",
            color: pulsing ? "#012" : "#e6f7ff",
            boxShadow: pulsing ? "0 6px 18px rgba(40,200,255,0.14)" : "none",
            transition: "all 260ms ease",
            fontWeight: 600,
            fontSize: 13,
          }}
          title={pulsing ? `Loop ${loopCount}` : `Loop ${loopCount}`}
        >
          <span style={{ fontSize: 14, lineHeight: 1 }}>⟲</span>
          <span style={{ minWidth: 36, textAlign: "left" }}>Loop {loopCount}</span>
        </div>
      </div>

      <div className="controls-center" style={{ flex: 1 }}>
        <div className="speed-row" style={{ alignItems: "center" }}>
          <label htmlFor="speed" className="speed-label" aria-hidden>
            Speed
          </label>

          <input
            id="speed"
            className="speed-slider"
            type="range"
            min={0.05}
            max={4}
            step={0.05}
            value={speed}
            onChange={onSpeedChange}
            aria-label="Zoom speed"
          />

          <div className="speed-value" aria-hidden style={{ marginLeft: 12 }}>
            {speed.toFixed(2)}×
          </div>
        </div>

        <div className="controls-actions" style={{ marginTop: 8 }}>
          <button
            type="button"
            className="btn secondary"
            onClick={onReverse}
            aria-label="Reverse zoom"
            title={direction === 1 ? "Switch to reverse" : "Switch to forward"}
          >
            {direction === 1 ? "Reverse" : "Forward"}
          </button>

          <button
            type="button"
            className="btn secondary"
            onClick={onReset}
            aria-label="Reset zoom"
            title="Reset zoom"
            style={{ marginLeft: 8 }}
          >
            Reset
          </button>
        </div>

        <div className="progress-wrap" style={{ marginTop: 8 }}>
          <div className="progress-bar" aria-hidden>
            <div
              className="progress-fill"
              style={{
                transform: `scaleX(${progress})`,
                transition: "transform 120ms linear",
              }}
            />
          </div>
        </div>
      </div>

      <div className="controls-right" aria-hidden>
        <button
          type="button"
          className="icon-btn help"
          aria-label="Keyboard help"
          title="Keyboard: ArrowUp/ArrowDown Speed • R Reset • F Fullscreen • Space Reverse"
          onClick={() =>
            window.alert("Keyboard: ArrowUp/ArrowDown Speed • R Reset • F Fullscreen • Space Reverse")
          }
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path
              d="M12 2a10 10 0 1 0 .001 20.001A10 10 0 0 0 12 2zm1 15h-2v-2h2v2zm0-4h-2V6h2v7z"
              fill="currentColor"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
