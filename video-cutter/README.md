# Video Cutter – Smart Video Cutter & Social Media Clip Generator

A fast, responsive, and completely client-side web application built with **React**, **TypeScript**, **Tailwind CSS**, **FFmpeg.wasm**, and **JSZip**. It enables users to upload single or multiple videos, configure custom clip durations or social media presets, preview generated clips in a gallery player, and export individual clips or bundle selected clips into an organized ZIP archive with subfolders.

---

## ⚡ Highlights & Key Features

- **100% Client-Side Video Processing**:
  - All video splitting, thumbnail extraction, and compression happen directly inside your browser using **WebAssembly (FFmpeg.wasm)** and **HTML5 Video API**.
  - **Zero Server Uploads**: Your media never leaves your device, guaranteeing total privacy and zero data transfer costs.
- **Multi-Video Upload**:
  - Drag-and-drop or browse single/multiple video files (MP4, MOV, WebM, MKV, AVI, etc.).
  - Automatic thumbnail generation, metadata extraction (duration, resolution, file size, codec format).
  - One-click demo loader to test the workflow immediately without finding video files.
- **Smart Duration & Social Media Presets**:
  - Quick duration presets: **15s**, **30s**, **45s**, **60s**, **90s**, or custom duration in seconds.
  - Social media presets for **Instagram Reels**, **YouTube Shorts**, **TikTok**, and **Facebook Reels**.
  - **Partial Clip Preservation**: Preserves final remainder clips without dropping them (e.g., 70s video split into 30s clips yields 0:00-0:30, 0:30-1:00, 1:00-1:10).
  - Optional **9:16 vertical video fitting** (scaled and padded for mobile reels) or lossless source aspect-ratio preservation.
- **Fast Stream Copy vs Exact Re-encode**:
  - Fast Stream Copy (`-c copy`) cuts clips in under 1 second without re-encoding quality degradation.
  - Automatic fallback to ultrafast H.264 re-encoding for frame accuracy when needed.
- **Interactive Clips Gallery & Video Player Modal**:
  - Responsive grid layout displaying all generated clips with timestamps, duration badges, and file sizes.
  - Built-in video player modal with scrubber timeline, volume control, fullscreen, and Next/Previous clip shortcuts.
  - Select all / Deselect all / Individual checkboxes.
- **Structured ZIP Export**:
  - Bundles selected clips into organized subfolders grouped by source video using **JSZip**:
    ```text
    Video-Cutter-Export.zip
      ├── Video-1/
      │     ├── Video-1_Part-01.mp4
      │     └── Video-1_Part-02.mp4
      └── Video-2/
            ├── Video-2_Part-01.mp4
            └── Video-2_Part-02.mp4
    ```
  - Real-time compression progress indicator.
  - Direct single-clip downloads also supported on every card and in the preview modal.
- **Desktop-Class Aesthetics & Theme Engine**:
  - Three theme options: **Light**, **Dark**, and **System** (persisted in `localStorage`).
  - Professional spacing, neutral slate/zinc palette, subtle borders, and smooth transitions.

---

## 🛠️ Technology Stack

- **Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS
- **Local Processing**: `@ffmpeg/ffmpeg` & `@ffmpeg/core` (v0.12)
- **ZIP Packaging**: `JSZip`
- **Icons**: `lucide-react`
- **Build Tool**: Vite 6

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the Development Server
```bash
npm run dev
```

### 3. Build for Production
```bash
npm run build
```

### 4. Preview the Production Build
```bash
npm run preview
```

> **Note on Browser Headers**:
> FFmpeg.wasm requires `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` headers for multi-threading and SharedArrayBuffer. These headers are pre-configured in `vite.config.ts`.
