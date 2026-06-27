# 🍵 The Artisan Latte — Iced Dirty Matcha

An ultra-premium, interactive scrollytelling landing page built for an artisan Iced Matcha Coffee brand. Designed with Next.js 14, Framer Motion, and high-performance HTML5 Canvas frame-interpolation. 

This project is a showcase of world-class creative web development techniques, featuring smooth, scroll-linked liquid explosions, dynamic shifting glows, and a responsive glassmorphism capsule navigation bar.

---

## ✨ Features & Architecture

### 1. High-Performance Canvas Scrollytelling
- **198-Frame Explosion Sequence:** Seamlessly loads 30 frames of the intact matcha cup, blending directly into 168 frames of a detailed fluid and ice burst.
- **Eager Frame Preloading:** Preloads and caches all 198 images into memory on load. Features a custom loading screen with a circular progress gauge and status updates.
- **Dynamic Crop Contain Scaling:** Responsive resize math that centers and scales the cup to fit the canvas boundary using canvas aspect-ratio mapping.
- **Multi-Layer Vignettes:** In-canvas top, bottom, and side vignette gradient masks drawn at 60fps to blend the images into the background.

### 2. Dynamic Ambient Glow System
- Glow color dynamically maps to scroll progress:
  - **Matcha Green (`#7db648`)** during the calm intro.
  - **Espresso Amber (`#c4793a`)** as coffee layers mix.
  - **Teal Ice (`#5ab0c4`)** at the peak of the splash.
  - **Emerald Green** during checkout convergence.

### 3. Apple-Style Capsule Navbar
- Smooth transition: morphs from a standard full-bleed glass header into a compact floating capsule navbar when scroll exceeds 60px.
- Highlights active page segments and resizes CTA components automatically with custom Framer Motion layout animations.

### 4. Fully Functional Order Workflow
- Client-side checkout form with verification validation, a interactive cup quantity selector, and animated success screens including custom SVG validation checkmarks.

---

## 🛠️ Tech Stack
- **Framework:** Next.js 14 (App Router)
- **Styling:** Tailwind CSS (Fluid clamp sizing)
- **Animation:** Framer Motion (useScroll, useSpring, useTransform, useMotionValueEvent)
- **Canvas Rendering:** HTML5 Canvas API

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
Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### 3. Build Production Target
```bash
npm run build
```

---

## 🌎 Deploying to Vercel
This project is configured out-of-the-box for [Vercel](https://vercel.com).
1. Push your repository to GitHub.
2. Import the project on the Vercel Dashboard.
3. Vercel will automatically detect the Next.js setup, install dependencies, build, and deploy.
