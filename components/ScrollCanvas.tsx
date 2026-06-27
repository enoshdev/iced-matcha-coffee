"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion, useScroll, useTransform, useSpring, useMotionValueEvent,
} from "framer-motion";

const INTRO_FRAMES = 30;
const BURST_FRAMES = 168;
const TOTAL_FRAMES = INTRO_FRAMES + BURST_FRAMES; // 198

const getFramePath = (index: number): string => {
  if (index <= INTRO_FRAMES) {
    return `/ezgif-2e06da93565d88cf-jpg/ezgif-frame-${String(index).padStart(3, "0")}.jpg`;
  }
  return `/ezgif-2b554918ed46f4d3-jpg/ezgif-frame-${String(index - INTRO_FRAMES).padStart(3, "0")}.jpg`;
};

const getGlow = (frame: number): [number, number, number] => {
  const p = frame / TOTAL_FRAMES;
  if (p < 0.15) return [80, 145, 40];
  if (p < 0.45) { const t = (p - 0.15) / 0.30; return [80 + t * 80, 145 - t * 55, 40 - t * 20]; }
  if (p < 0.70) { const t = (p - 0.45) / 0.25; return [160 - t * 90, 90 + t * 60, 20 + t * 30]; }
  const t = (p - 0.70) / 0.30; return [70 - t * 20, 150 + t * 30, 50 + t * 20];
};

export default function ScrollCanvas() {
  const containerRef   = useRef<HTMLDivElement>(null);
  const canvasRef      = useRef<HTMLCanvasElement>(null);
  const imagesRef      = useRef<HTMLImageElement[]>([]);
  const frameDisplayRef = useRef<HTMLSpanElement>(null);
  const drawParamsRef  = useRef({ dx: 0, dy: 0, dw: 0, dh: 0 });

  const [imagesLoaded, setImagesLoaded] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);

  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start start", "end end"] });
  const rawFrame  = useTransform(scrollYProgress, [0, 1], [1, TOTAL_FRAMES]);
  const frameSpring = useSpring(rawFrame, { stiffness: 160, damping: 34, restDelta: 0.001 });

  useEffect(() => {
    let done = 0;
    const arr: HTMLImageElement[] = new Array(TOTAL_FRAMES);
    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      const img = new Image();
      img.src = getFramePath(i);
      arr[i - 1] = img;
      const settle = () => {
        done++;
        setLoadProgress(Math.round((done / TOTAL_FRAMES) * 100));
        if (done === TOTAL_FRAMES) { imagesRef.current = arr; setImagesLoaded(true); }
      };
      img.onload = settle; img.onerror = settle;
    }
  }, []);

  const drawFrame = (index: number) => {
    const canvas = canvasRef.current;
    if (!canvas || !imagesLoaded) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const img = imagesRef.current[index - 1];
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const dpr = window.devicePixelRatio || 1;
    const W = canvas.offsetWidth, H = canvas.offsetHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    const iw = img.naturalWidth, ih = img.naturalHeight;

    // L1 background
    ctx.fillStyle = "#050505";
    ctx.fillRect(0, 0, W, H);

    // L2 dynamic glow
    const [r, g, b] = getGlow(index);
    const cx = W / 2, cy = H * 0.52, gr = Math.min(W, H) * 0.62;
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, gr);
    glow.addColorStop(0,   `rgba(${r},${g},${b},0.24)`);
    glow.addColorStop(0.5, `rgba(${r},${g},${b},0.09)`);
    glow.addColorStop(1,   "rgba(5,5,5,0)");
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);

    // L3 contain image — customized for mobile layout to maintain premium visual size
    const isMobile = W < 768;
    const scale = Math.min(W / iw, H / ih) * (isMobile ? 1.22 : 0.88);
    const dw = iw * scale, dh = ih * scale;
    const dx = (W - dw) / 2, dy = (H - dh) / 2;
    drawParamsRef.current = { dx, dy, dw, dh };
    ctx.drawImage(img, 0, 0, iw, ih, dx, dy, dw, dh);

    // L4 top vignette (clears navbar area fully)
    const topV = ctx.createLinearGradient(0, 0, 0, H * 0.30);
    topV.addColorStop(0, "rgba(5,5,5,1)");
    topV.addColorStop(0.6, "rgba(5,5,5,0.35)");
    topV.addColorStop(1,   "rgba(5,5,5,0)");
    ctx.fillStyle = topV; ctx.fillRect(0, 0, W, H * 0.30);

    // L5 bottom vignette
    const botV = ctx.createLinearGradient(0, H * 0.60, 0, H);
    botV.addColorStop(0, "rgba(5,5,5,0)");
    botV.addColorStop(0.8, "rgba(5,5,5,0.85)");
    botV.addColorStop(1,   "rgba(5,5,5,1)");
    ctx.fillStyle = botV; ctx.fillRect(0, H * 0.60, W, H * 0.40);

    // L6 side vignettes
    const lv = ctx.createLinearGradient(0, 0, W * 0.14, 0);
    lv.addColorStop(0, "rgba(5,5,5,0.8)"); lv.addColorStop(1, "rgba(5,5,5,0)");
    ctx.fillStyle = lv; ctx.fillRect(0, 0, W * 0.14, H);
    const rv = ctx.createLinearGradient(W * 0.86, 0, W, 0);
    rv.addColorStop(0, "rgba(5,5,5,0)"); rv.addColorStop(1, "rgba(5,5,5,0.8)");
    ctx.fillStyle = rv; ctx.fillRect(W * 0.86, 0, W * 0.14, H);

    // No watermark black mask blocks used here to keep visuals clean and natural
  };

  useMotionValueEvent(frameSpring, "change", (v) => {
    const idx = Math.min(TOTAL_FRAMES, Math.max(1, Math.round(v)));
    drawFrame(idx);
    if (frameDisplayRef.current) {
      frameDisplayRef.current.textContent = String(idx).padStart(3, "0");
    }
  });

  useEffect(() => {
    if (!imagesLoaded) return;
    drawFrame(1);
    const onResize = () => {
      const idx = Math.min(TOTAL_FRAMES, Math.max(1, Math.round(frameSpring.get())));
      drawFrame(idx);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imagesLoaded]);

  // ── Beat transforms ────────────────────────────────────────────
  // Beat 0 — initial hero state
  const b0o = useTransform(scrollYProgress, [0, 0.09], [1, 0]);
  const b0y = useTransform(scrollYProgress, [0, 0.09], [0, -28]);

  // Beat 1 — centre  [10%–33%]
  const b1o = useTransform(scrollYProgress, [0.10, 0.15, 0.28, 0.33], [0, 1, 1, 0]);
  const b1y = useTransform(scrollYProgress, [0.10, 0.15, 0.28, 0.33], [60, 0, 0, -60]);

  // Beat 2 — left  [35%–58%]
  const b2o = useTransform(scrollYProgress, [0.35, 0.40, 0.53, 0.58], [0, 1, 1, 0]);
  const b2y = useTransform(scrollYProgress, [0.35, 0.40, 0.53, 0.58], [60, 0, 0, -60]);

  // Beat 3 — right  [60%–83%]
  const b3o = useTransform(scrollYProgress, [0.60, 0.65, 0.78, 0.83], [0, 1, 1, 0]);
  const b3y = useTransform(scrollYProgress, [0.60, 0.65, 0.78, 0.83], [60, 0, 0, -60]);

  // Beat 4 — centre [85%–100%]
  const b4o   = useTransform(scrollYProgress, [0.85, 0.90, 0.97, 1], [0, 1, 1, 0.1]);
  const b4y   = useTransform(scrollYProgress, [0.85, 0.90, 0.97, 1], [60, 0, 0, -30]);
  const b4cta = useTransform(scrollYProgress, [0.88, 0.93, 0.97, 1], [0, 1, 1, 0.1]);

  return (
    <div ref={containerRef} className="relative h-[400vh]">

      {/* ── Premium Loader ─────────────────────────────────────── */}
      {!imagesLoaded && (
        <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[#050505]">
          <div className="absolute inset-0"
            style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(125,182,72,0.10) 0%, transparent 60%)" }} />
          <div className="relative z-10 flex flex-col items-center gap-8">
            <span className="text-2xl font-black tracking-[0.2em] text-white">
              MATCHA<span className="text-[#7db648]">.</span>
            </span>
            <div className="relative w-16 h-16">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="28" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1.5"/>
                <motion.circle cx="32" cy="32" r="28" fill="none"
                  stroke="#7db648" strokeWidth="1.5" strokeLinecap="round"
                  strokeDasharray="175.9"
                  animate={{ strokeDashoffset: 175.9 - (175.9 * loadProgress) / 100 }}
                  transition={{ duration: 0.3 }} />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-[11px] font-mono text-[#7db648]">
                {loadProgress}
              </span>
            </div>
            <div className="w-40 h-[1px] bg-white/5 overflow-hidden rounded-full">
              <motion.div className="h-full rounded-full bg-[#7db648]"
                animate={{ width: `${loadProgress}%` }} transition={{ duration: 0.3 }} />
            </div>
            <p className="text-[9px] tracking-[0.5em] text-white/20 uppercase">Loading 198 frames</p>
          </div>
        </div>
      )}

      {/* ── Canvas ─────────────────────────────────────────────── */}
      <canvas ref={canvasRef}
        className="sticky top-0 left-0 w-full h-screen z-10 block pointer-events-none"
        style={{ opacity: imagesLoaded ? 1 : 0, transition: "opacity 1s ease" }} />

      {/* ── All overlays — single sticky layer ─────────────────── */}
      <div className="sticky top-0 h-screen w-full z-20 pointer-events-none overflow-hidden"
        style={{ marginTop: "-100vh" }}>

        {/* ── Permanent chrome decorations ─────────────────────── */}
        {imagesLoaded && (
          <>
            {/* Corner brackets */}
            <div className="absolute top-[76px] left-7 w-7 h-7 border-l border-t border-white/[0.12]" />
            <div className="absolute top-[76px] right-7 w-7 h-7 border-r border-t border-white/[0.12]" />
            <div className="absolute bottom-7 left-7 w-7 h-7 border-l border-b border-white/[0.12]" />
            <div className="absolute bottom-7 right-7 w-7 h-7 border-r border-b border-white/[0.12]" />

            {/* Frame counter — top right */}
            <div className="absolute top-[82px] right-14 text-right font-mono text-[9px] text-white/[0.18] tracking-widest">
              <span ref={frameDisplayRef}>001</span>
              <span className="text-white/[0.08]"> / {TOTAL_FRAMES}</span>
            </div>

            {/* Vertical scroll progress — right edge */}
            <div className="absolute right-2.5 top-1/4 bottom-1/4 w-[1px] bg-white/[0.05]">
              <motion.div className="w-full bg-[#7db648]/50 origin-top"
                style={{ scaleY: scrollYProgress }} />
            </div>
          </>
        )}

        {/* ── Beat 0 — Initial hero state (fades as you scroll) ── */}
        <motion.div
          style={{
            opacity: b0o,
            y: b0y,
            visibility: useTransform(scrollYProgress, (latest) => latest > 0.09 ? "hidden" : "visible") as unknown as "visible" | "hidden"
          }}
          className="absolute inset-0"
        >
          {/* Top centre: quiet label */}
          <div className="absolute top-24 left-1/2 -translate-x-1/2">
            <p className="text-[9px] tracking-[0.6em] text-white/[0.15] uppercase text-center">
              Uji · Kyoto · 2024
            </p>
          </div>

          {/* Left floating tag */}
          <div className="absolute left-10 md:left-16 top-[44%] -translate-y-1/2 flex items-center gap-3">
            <div className="h-[1px] w-8 bg-[#7db648]/25" />
            <span className="text-[9px] tracking-[0.4em] text-white/[0.22] uppercase">L-Theanine</span>
          </div>

          {/* Right floating tag */}
          <div className="absolute right-10 md:right-16 top-[38%] flex items-center gap-3">
            <span className="text-[9px] tracking-[0.4em] text-white/[0.22] uppercase">Ceremonial</span>
            <div className="h-[1px] w-8 bg-[#c4793a]/25" />
          </div>

          {/* Bottom-left: main hero copy */}
          <div className="absolute bottom-16 left-10 md:left-16 max-w-md">
            <p className="text-[9px] tracking-[0.5em] text-[#7db648] uppercase mb-3 font-semibold">
              The Artisan Collection · 2024
            </p>
            <h1 className="text-[clamp(2.2rem,5.5vw,5rem)] font-black leading-[0.85] tracking-tighter text-white">
              ICED DIRTY<br />MATCHA LATTE
            </h1>
            <p className="mt-3 text-sm text-white/35 font-light tracking-wide">
              198 frames of pure craftsmanship.
            </p>
          </div>

          {/* Centre bottom: scroll indicator */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2.5">
            <span className="text-[8px] tracking-[0.65em] text-white/25 uppercase font-medium">Scroll</span>
            <div className="relative w-[1px] h-10 bg-white/[0.06] overflow-hidden">
              <motion.div
                className="absolute top-0 left-0 w-full h-6 bg-gradient-to-b from-transparent via-white/45 to-transparent"
                animate={{ y: ["-24px", "40px"] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }} />
            </div>
          </div>
        </motion.div>

        {/* ── Beat 1 — Centre / Matcha green ───────────────────── */}
        <motion.div
          style={{
            opacity: b1o,
            y: b1y,
            visibility: useTransform(scrollYProgress, (latest) => (latest >= 0.09 && latest < 0.35) ? "visible" : "hidden") as unknown as "visible" | "hidden"
          }}
          className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
        >
          <div className="mb-3 flex items-center gap-3">
            <span className="h-[1px] w-10 bg-[#7db648]" />
            <span className="text-[10px] tracking-[0.45em] text-[#7db648] uppercase font-semibold">Est. 2024</span>
            <span className="h-[1px] w-10 bg-[#7db648]" />
          </div>
          <h2 className="text-[clamp(3rem,10vw,8.5rem)] font-black uppercase leading-[0.88] tracking-tighter
                         text-white drop-shadow-[0_4px_40px_rgba(0,0,0,0.9)]">
            ARTISAN<br />CRAFTED
          </h2>
          <p className="mt-5 text-base md:text-xl text-white/50 font-light max-w-sm tracking-wide">
            The perfect balance of earth and energy.
          </p>
        </motion.div>

        {/* ── Beat 2 — Left / Ice blue ──────────────────────────── */}
        <motion.div
          style={{
            opacity: b2o,
            y: b2y,
            visibility: useTransform(scrollYProgress, (latest) => (latest >= 0.35 && latest < 0.60) ? "visible" : "hidden") as unknown as "visible" | "hidden"
          }}
          className="absolute inset-0 flex flex-col items-start justify-center pl-10 md:pl-24"
        >
          <div className="mb-3 flex items-center gap-3">
            <span className="h-[1px] w-8 bg-[#5ab0c4]" />
            <span className="text-[10px] tracking-[0.45em] text-[#5ab0c4] uppercase font-semibold">Crystalline</span>
          </div>
          <h2 className="text-[clamp(2.5rem,9vw,7.5rem)] font-black uppercase leading-[0.88] tracking-tighter
                         text-white drop-shadow-[0_4px_40px_rgba(0,0,0,0.9)] max-w-2xl">
            KINETIC<br />CHILL
          </h2>
          <p className="mt-5 text-base md:text-xl text-white/50 font-light max-w-sm tracking-wide">
            Crystalline ice suspended<br />in a moment of freshness.
          </p>
        </motion.div>

        {/* ── Beat 3 — Right / Amber ────────────────────────────── */}
        <motion.div
          style={{
            opacity: b3o,
            y: b3y,
            visibility: useTransform(scrollYProgress, (latest) => (latest >= 0.60 && latest < 0.85) ? "visible" : "hidden") as unknown as "visible" | "hidden"
          }}
          className="absolute inset-0 flex flex-col items-end justify-center pr-10 md:pr-24 text-right"
        >
          <div className="mb-3 flex items-center gap-3 justify-end">
            <span className="text-[10px] tracking-[0.45em] text-[#c4793a] uppercase font-semibold">Espresso</span>
            <span className="h-[1px] w-8 bg-[#c4793a]" />
          </div>
          <h2 className="text-[clamp(2.5rem,9vw,7.5rem)] font-black uppercase leading-[0.88] tracking-tighter
                         text-white drop-shadow-[0_4px_40px_rgba(0,0,0,0.9)] max-w-2xl">
            THE DIRTY<br />POUR
          </h2>
          <p className="mt-5 text-base md:text-xl text-white/50 font-light max-w-sm tracking-wide">
            Rich espresso meets<br />ceremonial grade matcha.
          </p>
        </motion.div>

        {/* ── Beat 4 — Centre / Gradient + CTA ─────────────────── */}
        <motion.div
          style={{
            opacity: b4o,
            y: b4y,
            visibility: useTransform(scrollYProgress, (latest) => (latest >= 0.85) ? "visible" : "hidden") as unknown as "visible" | "hidden"
          }}
          className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
        >
          <h2 className="text-[clamp(2.5rem,9vw,7.5rem)] font-black uppercase leading-[0.88] tracking-tighter
                         bg-gradient-to-b from-white via-white to-white/40 bg-clip-text text-transparent
                         drop-shadow-[0_4px_40px_rgba(125,182,72,0.3)] max-w-4xl">
            TASTE THE<br />MOMENT
          </h2>
          <p className="mt-5 text-base md:text-xl text-white/50 font-light tracking-wide">Experience the fusion.</p>
          <motion.div style={{ opacity: b4cta }} className="mt-8 pointer-events-auto">
            <motion.a href="#checkout" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
              className="inline-flex items-center gap-3 px-8 py-4 border border-white/15
                         bg-white/[0.07] backdrop-blur-sm rounded-full text-white text-sm
                         tracking-[0.2em] uppercase font-semibold
                         hover:border-[#7db648] hover:bg-[#7db648]/15
                         transition-all duration-300">
              <span>Secure Your Cup</span>
              <span className="text-[#7db648]">→</span>
            </motion.a>
          </motion.div>
        </motion.div>

      </div>{/* end sticky overlay */}
    </div>
  );
}
