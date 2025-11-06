# Infinite Zoom — Interactive Space Experience

A modern reimagining of the **Zoomquilt** infinite zoom experience — built using **React**, **TypeScript**, and **Vite**. This version focuses on performance, responsiveness, and seamless integration of a YouTube-based infinite zoom animation. The project demonstrates interactive design, component-based architecture, and smooth transitions.

---

## 🚀 Overview

**Infinite Zoom — Space Experience** recreates the immersive feel of the original Zoomquilt, but with a modern web stack. Instead of pre-rendered image sequences, this implementation uses a **YouTube video** as the infinite zoom layer — providing a smooth, cinematic effect without large assets.

The experience includes:

* Fullscreen looping YouTube video background
* Click-anywhere slide-out menu with smooth transitions
* About modal overlay
* Responsive layout for desktop and mobile
* Lightweight, optimized build for deployment on **Vercel**

---

## 🧠 Key Concepts

### 1. YouTube-based infinite zoom

The core of the project is a **YouTube embed** configured for autoplay, mute, loop, and no controls. This allows high-quality streaming of zoom visuals without manually rendering frames.

Key parameters:

```text
?autoplay=1&mute=1&controls=0&modestbranding=1&loop=1&playlist=<VIDEO_ID>
```

The video is embedded using an iframe and styled to fill the viewport entirely, giving the illusion of an endless zoom.

### 2. Interactive UI overlay

All interactivity — such as menus and modals — are built on top of the video layer using React components. Clicking anywhere opens the **LeftMenu**, and selecting “About” triggers a dedicated **AboutModal** overlay.

### 3. Performance and responsiveness

Using **Vite** ensures instant hot reloads and small build sizes. Components are built with inline CSS for precision and reduced render overhead.

---

## 🧩 Tech Stack

| Layer    | Technology                 | Purpose                                      |
| -------- | -------------------------- | -------------------------------------------- |
| Frontend | React + TypeScript         | Component-based architecture and type safety |
| Bundler  | Vite                       | Lightning-fast builds and dev environment    |
| Hosting  | Vercel                     | Zero-config deployment from GitHub           |
| Media    | YouTube Embed / IFrame API | Background infinite zoom layer               |
| Styling  | Pure CSS + Inline Styles   | Fine control over layout and transitions     |

### Why this stack?

* **React**: Simplifies managing interactive layers and UI states.
* **TypeScript**: Prevents type errors and improves maintainability.
* **Vite**: Extremely fast development environment.
* **Vercel**: Provides one-click deployment from GitHub with auto builds.
* **YouTube**: Eliminates need for heavy image sequences and manual animation.

---

## 📁 Project Structure

```bash
src/
  components/
    ├── YouTubeCanvasView.tsx     # Main YouTube video renderer
    ├── CanvasView.YT.tsx         # Primary interactive canvas with menu
    ├── LeftMenu.tsx              # Slide-out left menu component
    ├── AboutModal.tsx            # About popup overlay component
  styles/
    └── globals.css               # Base styles
  main.tsx                        # Entry point
  index.html                      # Root HTML file
vite.config.ts                    # Vite configuration
package.json                      # Dependencies and scripts
README.md                         # Documentation
```

---

## ⚙️ Setup and Development

### 1️⃣ Clone and Install

```bash
git clone <your-repo-url>
cd infinite-zoom
npm install
```

### 2️⃣ Run Locally

```bash
npm run dev
```

Your app will be available at: **[http://localhost:5173](http://localhost:5173)**

### 3️⃣ Build for Production

```bash
npm run build
npm run preview
```

---

## 🌐 Deployment (Vercel)

1. Push your project to a GitHub repository.
2. Go to [Vercel](https://vercel.com/) → **New Project** → **Import Git Repository**.
3. Build command: `npm run build`
4. Output directory: `dist`
5. Deploy!

Vercel will automatically rebuild on every push to your `main` branch.

---

## 🧰 Environment & Dependencies

### `package.json` essentials:

```json
{
  "name": "infinite-zoom",
  "version": "1.0.0",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "@types/react": "^18.0.28",
    "@types/react-dom": "^18.0.11",
    "@vitejs/plugin-react": "^4.0.0",
    "typescript": "^5.0.4",
    "vite": "^5.0.0"
  }
}
```

---

## 🧭 Interactions

| Action              | Result               |
| ------------------- | -------------------- |
| Click anywhere      | Opens left menu      |
| Click backdrop or ✕ | Closes menu or modal |
| Click “About”       | Opens about overlay  |
| Esc key             | Closes menu/modal    |

---

## 🧩 Known Issues / Fixes

### 1. Video not loading (black screen)

* Disable AdBlock or Privacy extensions that block YouTube embeds.
* The app includes a fallback iframe if the YouTube API is blocked.

### 2. Menu opens and closes repeatedly

* This can happen if multiple click listeners are active. Debounce or ensure only one listener is attached in `CanvasView.YT.tsx`.

### 3. YouTube watermark or links visible

* YouTube overlays cannot be fully disabled. A dark overlay mask hides these for a cleaner look.

---

## 🪐 Future Improvements

* Option to switch themes (Space, Nature, Abstract)
* Custom video controls overlay
* Audio ambience layer with toggle
* WebGL version using **Three.js** for procedural infinite zoom

---

## ✨ Credits

Inspired by the original [Zoomquilt Project](https://zzz.zoomquilt.org/).
Developed by **Vedang Sai Rath** as part of a creative-technical challenge — blending motion, responsiveness, and imagination.

---

## 🖇️ License

This project is open-source and available for educational and non-commercial use.

---

**Deployed on Vercel → [Live Demo](https://your-vercel-app-url.vercel.app)**
