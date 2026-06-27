"use client";

import { useRef, useState } from "react";
import { motion, useInView, AnimatePresence, useScroll, useMotionValueEvent } from "framer-motion";
import ScrollCanvas from "@/components/ScrollCanvas";

// ── Reveal helper ─────────────────────────────────────────────────
const Reveal = ({
  children, delay = 0, from = "bottom", className = "",
}: {
  children: React.ReactNode; delay?: number;
  from?: "bottom" | "left" | "right" | "scale"; className?: string;
}) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const map = {
    bottom: { hidden: { opacity: 0, y: 52 },       visible: { opacity: 1, y: 0 } },
    left:   { hidden: { opacity: 0, x: -52 },       visible: { opacity: 1, x: 0 } },
    right:  { hidden: { opacity: 0, x: 52 },        visible: { opacity: 1, x: 0 } },
    scale:  { hidden: { opacity: 0, scale: 0.86 },  visible: { opacity: 1, scale: 1 } },
  };
  return (
    <motion.div ref={ref} variants={map[from]} initial="hidden"
      animate={inView ? "visible" : "hidden"}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay }}
      className={className}>
      {children}
    </motion.div>
  );
};

// ── Data ──────────────────────────────────────────────────────────
const STATS = [
  { val: "100%", label: "Ceremonial Grade", color: "#7db648", sub: "Uji, Kyoto" },
  { val: "2×",   label: "Espresso Shots",   color: "#c4793a", sub: "Ethiopia Yirgacheffe" },
  { val: "30°",  label: "Optimal Steep",    color: "#5ab0c4", sub: "Celsius" },
  { val: "168",  label: "Frames of Craft",  color: "#a87cdd", sub: "Hand captured" },
];

const INGREDIENTS = [
  {
    num: "01", title: "Ceremonial Matcha", origin: "Uji, Kyoto", color: "#7db648", ghost: "MATCHA",
    desc: "Shade-grown for 30 days, stone-ground to a fine emerald powder. Rich in L-Theanine for calm, focused energy without the crash.",
    tags: ["L-Theanine Rich", "Stone Ground", "Shade Grown"],
  },
  {
    num: "02", title: "Single-Origin Espresso", origin: "Ethiopia Yirgacheffe", color: "#c4793a", ghost: "ESPRESSO",
    desc: "Bright, floral notes with a hint of citrus. The caffeine precision that cuts through creaminess to deliver a clean punch.",
    tags: ["Floral Notes", "Single Origin", "Double Shot"],
  },
  {
    num: "03", title: "Artisan Oat Milk", origin: "House-Pressed Daily", color: "#5ab0c4", ghost: "OAT",
    desc: "Barista-grade silkiness with neutral sweetness. Elevates both the matcha and espresso without overwhelming either.",
    tags: ["Barista Grade", "House Blend", "Vegan"],
  },
];

const FLAVORS = [
  { name: "Umami",  desc: "Deep savory notes from shade-grown ceremonial leaves.", color: "#7db648", icon: "◈", bg: "rgba(125,182,72,0.07)" },
  { name: "Sweet",  desc: "Subtle natural sweetness from house-pressed oat milk.", color: "#c4793a", icon: "◇", bg: "rgba(196,121,58,0.07)" },
  { name: "Bold",   desc: "A robust espresso kick that anchors every sip.",        color: "#5ab0c4", icon: "◉", bg: "rgba(90,176,196,0.07)" },
  { name: "Creamy", desc: "Velvety texture that lingers on every sip.",            color: "#a87cdd", icon: "◎", bg: "rgba(168,124,221,0.07)" },
];

const MARQUEE = ["ARTISAN CRAFTED","CEREMONIAL GRADE","KINETIC CHILL","DIRTY POUR","UJI MATCHA","SINGLE-ORIGIN","HAND POURED","ICE COLD"];

const REVIEWS = [
  { quote: "Pure aesthetic perfection. Tastes even better than it looks.", name: "Sarah J.", role: "Verified Buyer", color: "#7db648" },
  { quote: "The dirty pour is a morning ritual I can\u2019t live without.", name: "David K.", role: "Coffee Enthusiast", color: "#c4793a" },
  { quote: "Finally, a matcha latte that truly respects the espresso.", name: "Elena R.", role: "Barista & Judge", color: "#5ab0c4" },
];

// ── Types ─────────────────────────────────────────────────────────
type FormData = { name: string; email: string; phone: string; qty: number; notes: string };
type FormStatus = "idle" | "submitting" | "success" | "error";

// ── Main page ─────────────────────────────────────────────────────
export default function Home() {
  const [form, setForm] = useState<FormData>({ name: "", email: "", phone: "", qty: 1, notes: "" });
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [status, setStatus] = useState<FormStatus>("idle");
  const [isScrolled, setIsScrolled] = useState(false);

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (latest) => {
    setIsScrolled(latest > 60);
  });

  const validate = (): boolean => {
    const e: Partial<FormData> = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = "Valid email required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setStatus("submitting");
    await new Promise(r => setTimeout(r, 2200)); // Simulate API
    setStatus("success");
  };

  const field = (key: keyof FormData, label: string, type = "text", placeholder = "") => (
    <div className="relative">
      <input
        id={key}
        type={type}
        placeholder={placeholder || label}
        value={String(form[key])}
        onChange={e => { setForm(f => ({ ...f, [key]: e.target.value })); setErrors(er => ({ ...er, [key]: undefined })); }}
        className={`w-full bg-white/[0.04] border rounded-xl px-5 py-4 text-white text-sm placeholder:text-white/30
                    outline-none transition-all duration-300 peer font-light
                    focus:bg-white/[0.07] focus:border-[#7db648]/70
                    ${errors[key] ? "border-red-500/50" : "border-white/10"}`}
      />
      {errors[key] && (
        <p className="mt-1.5 text-[10px] text-red-400/80 tracking-wide pl-1">{errors[key]}</p>
      )}
    </div>
  );

  return (
    <main className="min-h-screen bg-[#050505]" style={{ fontFamily: "Inter, system-ui, sans-serif" }}>

      {/* ── 1. FULL WIDTH HEADER (Static Top) ─────────────────────── */}
      <nav
        className="fixed top-0 left-0 w-full z-50 flex items-center justify-between px-6 md:px-12 py-5
                   border-b border-white/[0.06] transition-all duration-300 pointer-events-auto"
        style={{
          background: "rgba(5,5,5,0.8)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          opacity: isScrolled ? 0 : 1,
          transform: isScrolled ? "translateY(-10px)" : "translateY(0px)",
          pointerEvents: isScrolled ? "none" : "auto"
        }}
      >
        <a href="#" className="text-sm md:text-base font-black tracking-[0.2em] text-white select-none">
          MATCHA<span className="text-[#7db648]">.</span>
        </a>

        <div className="hidden md:flex items-center gap-8">
          {[["THE CRAFT","#craft"],["ORIGINS","#origins"],["VOICES","#voices"],["ORDER","#checkout"]].map(([label, href]) => (
            <a key={label} href={href}
              className="relative text-[9px] tracking-[0.25em] text-white/50 uppercase font-medium
                         hover:text-white transition-colors duration-300 group">
              {label}
              <span className="absolute -bottom-0.5 left-0 w-0 h-[1px] bg-[#7db648] group-hover:w-full transition-all duration-300" />
            </a>
          ))}
        </div>

        <a href="#checkout"
          className="text-[10px] px-5 py-2.5 uppercase font-bold tracking-[0.2em] rounded-full border border-[#7db648]/60 text-[#7db648] hover:bg-[#7db648] hover:text-black transition-all duration-300"
        >
          Order Now
        </a>
      </nav>

      {/* ── 2. FLOATING CAPSULE NAVBAR (Slides Down on Scroll) ─────── */}
      <AnimatePresence>
        {isScrolled && (
          <motion.nav
            initial={{ y: -80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -80, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-4 left-0 right-0 mx-auto w-[92%] max-w-4xl z-50 flex items-center justify-between
                       rounded-full border border-white/[0.08] px-8 py-3 shadow-[0_16px_40px_rgba(0,0,0,0.6),inset 0 1px 1px rgba(255,255,255,0.05)]"
            style={{
              background: "rgba(10,10,10,0.72)",
              backdropFilter: "blur(24px)",
              WebkitBackdropFilter: "blur(24px)"
            }}
          >
            <a href="#" className="text-sm md:text-base font-black tracking-[0.2em] text-white select-none hover:opacity-85 transition-opacity">
              MATCHA<span className="text-[#7db648]">.</span>
            </a>

            <div className="hidden md:flex items-center gap-8">
              {[["THE CRAFT","#craft"],["ORIGINS","#origins"],["VOICES","#voices"],["ORDER","#checkout"]].map(([label, href]) => (
                <a key={label} href={href}
                  className="relative text-[9px] tracking-[0.25em] text-white/50 uppercase font-medium
                             hover:text-white transition-colors duration-300 group">
                  {label}
                  <span className="absolute -bottom-0.5 left-0 w-0 h-[1px] bg-[#7db648] group-hover:w-full transition-all duration-300" />
                </a>
              ))}
            </div>

            <motion.a href="#checkout"
              whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
              className="text-[9px] px-4 py-2 uppercase font-bold tracking-[0.2em] rounded-full border border-[#7db648]/80 bg-[#7db648]/10 text-[#7db648] hover:bg-[#7db648] hover:text-black transition-all duration-300"
            >
              Order Now
            </motion.a>
          </motion.nav>
        )}
      </AnimatePresence>

      {/* ── CANVAS HERO ──────────────────────────────────────────── */}
      <ScrollCanvas />

      {/* ── STATS BAR ───────────────────────────────────────────── */}
      <section id="craft" className="border-y border-white/[0.06] overflow-hidden scroll-mt-20">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4
                        divide-x divide-y md:divide-y-0 divide-white/[0.06]">
          {STATS.map((s, i) => (
            <Reveal key={s.val} delay={i * 0.08}>
              <div className="px-8 py-12 md:py-14 group cursor-default relative overflow-hidden">
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ background: `radial-gradient(ellipse at 30% 50%, ${s.color}12 0%, transparent 70%)` }} />
                <p className="text-[3.5rem] md:text-[4rem] font-black tracking-tight mb-1 leading-none"
                   style={{ color: s.color }}>{s.val}</p>
                <p className="text-xs tracking-[0.3em] text-white/50 uppercase font-semibold mb-0.5">{s.label}</p>
                <p className="text-[10px] text-white/20 tracking-wider">{s.sub}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── MARQUEE ─────────────────────────────────────────────── */}
      <div className="py-3.5 border-b border-white/[0.06] overflow-hidden select-none">
        <div className="marquee-track">
          {[0,1].map(k => (
            <div key={k} className="marquee-inner">
              {MARQUEE.map(t => (
                <span key={t} className="flex items-center">
                  <span className="px-10 text-[10px] tracking-[0.4em] font-semibold uppercase text-white/20">{t}</span>
                  <span className="text-[#7db648]/30 text-xs">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ── ORIGINS ─────────────────────────────────────────────── */}
      <section id="origins" className="py-32 md:py-40 px-6 md:px-12 scroll-mt-20 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end gap-4 mb-20 md:mb-28">
              <h2 className="text-5xl md:text-7xl font-black tracking-tighter leading-none flex-1">
                THE<br className="md:hidden" /> ORIGINS
              </h2>
              <p className="text-sm text-white/30 tracking-[0.25em] uppercase md:pb-2 max-w-xs">
                Three hand-selected ingredients. One unforgettable cup.
              </p>
            </div>
          </Reveal>

          {INGREDIENTS.map((ing, i) => (
            <Reveal key={ing.num} from={i % 2 === 0 ? "left" : "right"} delay={0.05}>
              <div className={`relative flex flex-col md:flex-row ${i % 2 !== 0 ? "md:flex-row-reverse" : ""}
                               items-start border-t border-white/[0.06] py-14 md:py-16 gap-10 overflow-hidden`}>
                {/* Ghost background text */}
                <span className="absolute top-1/2 -translate-y-1/2
                                 text-[7rem] md:text-[10rem] font-black text-white/[0.025] select-none pointer-events-none
                                 leading-none tracking-tighter"
                  style={{ [i % 2 !== 0 ? "right" : "left"]: "-1rem" }}>
                  {ing.ghost}
                </span>

                {/* Number */}
                <div className="relative md:w-1/5 flex-shrink-0">
                  <span className="text-[6rem] font-black leading-none text-white/[0.05] font-mono select-none">
                    {ing.num}
                  </span>
                </div>

                {/* Content */}
                <div className="relative md:w-4/5 flex flex-col justify-center md:px-8">
                  <p className="text-[10px] tracking-[0.5em] uppercase mb-3 font-bold"
                     style={{ color: ing.color }}>{ing.origin}</p>
                  <h3 className="text-3xl md:text-5xl font-black tracking-tight mb-4">{ing.title}</h3>
                  <p className="text-base md:text-lg text-white/45 font-light leading-relaxed max-w-xl mb-6">
                    {ing.desc}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {ing.tags.map(tag => (
                      <span key={tag} className="px-3 py-1.5 rounded-full text-[10px] tracking-[0.25em] uppercase font-semibold
                                                  border transition-colors duration-300"
                        style={{ borderColor: `${ing.color}30`, color: ing.color, background: `${ing.color}10` }}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
          <div className="border-t border-white/[0.06]" />
        </div>
      </section>

      {/* ── SENSORY PROFILE ─────────────────────────────────────── */}
      <section id="flavors" className="py-24 md:py-32 px-6 md:px-12"
        style={{ background: "linear-gradient(to bottom, #050505, #080808, #050505)" }}>
        <div className="max-w-7xl mx-auto">
          <Reveal className="mb-16 text-center">
            <p className="text-[10px] tracking-[0.5em] text-white/30 uppercase mb-4 font-semibold">What you taste</p>
            <h2 className="text-4xl md:text-6xl font-black tracking-tighter">SENSORY<br className="md:hidden" /> PROFILE</h2>
          </Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FLAVORS.map((f, i) => (
              <Reveal key={f.name} from="scale" delay={i * 0.08}>
                <motion.div whileHover={{ y: -8 }} transition={{ duration: 0.3 }}
                  className="relative p-8 pt-10 border border-white/[0.07] rounded-2xl overflow-hidden
                             cursor-default group"
                  style={{ background: f.bg }}>
                  <div className="absolute top-0 left-0 right-0 h-[2px] rounded-t-2xl"
                       style={{ background: `linear-gradient(to right, transparent, ${f.color}, transparent)` }} />
                  <div className="absolute bottom-0 right-0 text-[5rem] font-black leading-none select-none pointer-events-none
                                  opacity-[0.04] translate-x-2 translate-y-2"
                       style={{ color: f.color }}>{f.icon}</div>
                  <p className="text-3xl mb-5" style={{ color: f.color }}>{f.icon}</p>
                  <h3 className="text-xl font-black tracking-tight mb-2">{f.name}</h3>
                  <p className="text-sm text-white/40 leading-relaxed font-light">{f.desc}</p>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── CRAFTED WITH INTENTION ──────────────────────────────── */}
      <div className="py-24 px-6 text-center border-y border-white/[0.06] relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(125,182,72,0.04) 0%, transparent 70%)" }} />
        <Reveal>
          <p className="text-[10px] tracking-[0.5em] text-[#7db648] uppercase mb-6 font-semibold">The process</p>
          <h2 className="text-4xl md:text-7xl font-black tracking-tighter text-white/90 leading-[0.88]">
            CRAFTED WITH<br />
            <span className="bg-gradient-to-r from-[#7db648] via-[#5ab0c4] to-[#c4793a] bg-clip-text text-transparent">
              INTENTION
            </span>
          </h2>
        </Reveal>
      </div>

      {/* ── TESTIMONIALS ─────────────────────────────────────────── */}
      <section id="voices" className="py-32 md:py-40 px-6 md:px-12 scroll-mt-20">
        <div className="max-w-7xl mx-auto">
          <Reveal className="mb-20">
            <h2 className="text-4xl md:text-6xl font-black tracking-tighter">VOICES</h2>
            <p className="mt-2 text-xs text-white/25 tracking-[0.4em] uppercase">What they say</p>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-16">
            {REVIEWS.map((r, i) => (
              <Reveal key={r.name} delay={i * 0.1}>
                <div className="flex flex-col h-full relative">
                  <span className="text-7xl font-black leading-none mb-4 select-none"
                        style={{ color: r.color, opacity: 0.3 }}>&ldquo;</span>
                  <p className="text-lg md:text-xl font-light text-white/75 leading-relaxed flex-1 italic mb-8">
                    {r.quote}
                  </p>
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-[2px] rounded-full" style={{ background: r.color }} />
                    <div>
                      <p className="font-bold text-sm text-white">{r.name}</p>
                      <p className="text-[10px] tracking-[0.3em] text-white/25 uppercase">{r.role}</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── ORDER SECTION ───────────────────────────────────────── */}
      <section id="checkout" className="py-32 md:py-40 px-6 md:px-12 scroll-mt-20 relative overflow-hidden">
        {/* Ambient background */}
        <div className="absolute inset-0 pointer-events-none" style={{
          background: `radial-gradient(ellipse 70% 60% at 20% 60%, rgba(125,182,72,0.07) 0%, transparent 65%),
                       radial-gradient(ellipse 50% 50% at 80% 40%, rgba(196,121,58,0.05) 0%, transparent 65%)`
        }} />
        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />

        <div className="max-w-7xl mx-auto relative z-10">
          <Reveal className="mb-16">
            <p className="text-[10px] tracking-[0.5em] text-[#7db648] uppercase mb-3 font-semibold">Limited Daily Batches</p>
            <h2 className="text-4xl md:text-6xl font-black tracking-tighter">SECURE<br />YOUR CUP</h2>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 md:gap-20 items-start">

            {/* Left — product card */}
            <Reveal from="left">
              <div className="rounded-3xl border border-white/[0.08] p-10 md:p-12 relative overflow-hidden"
                style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)" }}>
                <div className="absolute top-0 left-0 right-0 h-[1px]"
                  style={{ background: "linear-gradient(to right, transparent, rgba(125,182,72,0.4), transparent)" }} />

                {/* Price */}
                <div className="relative mb-8">
                  <span className="text-[5rem] md:text-[7rem] font-black leading-none tracking-tighter text-white">$8.50</span>
                  <div className="absolute -inset-4 rounded-full blur-3xl opacity-10 pointer-events-none"
                    style={{ background: "radial-gradient(ellipse, #7db648, transparent 70%)" }} />
                  <p className="text-sm text-white/30 tracking-[0.3em] uppercase mt-1">Per cup</p>
                </div>

                <div className="space-y-4 mb-8 border-t border-white/[0.06] pt-8">
                  {[
                    { label: "Ceremonial Matcha", sub: "Uji, Kyoto", color: "#7db648" },
                    { label: "Single-Origin Espresso", sub: "Ethiopia Yirgacheffe", color: "#c4793a" },
                    { label: "Artisan Oat Milk", sub: "House-Pressed", color: "#5ab0c4" },
                    { label: "Same-Day Shipping", sub: "Order before 12pm", color: "#a87cdd" },
                  ].map(item => (
                    <div key={item.label} className="flex items-center gap-4">
                      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: item.color }} />
                      <span className="text-sm text-white/70 font-light flex-1">{item.label}</span>
                      <span className="text-[11px] text-white/25 tracking-wider">{item.sub}</span>
                    </div>
                  ))}
                </div>

                <div className="flex gap-3">
                  <div className="px-3 py-1.5 rounded-full text-[9px] tracking-[0.3em] uppercase font-semibold border"
                    style={{ borderColor: "rgba(125,182,72,0.3)", color: "#7db648", background: "rgba(125,182,72,0.08)" }}>
                    Free shipping $50+
                  </div>
                  <div className="px-3 py-1.5 rounded-full text-[9px] tracking-[0.3em] uppercase font-semibold border"
                    style={{ borderColor: "rgba(90,176,196,0.3)", color: "#5ab0c4", background: "rgba(90,176,196,0.08)" }}>
                    Freshness guaranteed
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Right — order form */}
            <Reveal from="right" delay={0.1}>
              <div className="relative">
                <AnimatePresence mode="wait">
                  {status === "success" ? (
                    /* ── SUCCESS STATE ──────────────────────────────── */
                    <motion.div key="success"
                      initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                      className="rounded-3xl border border-[#7db648]/25 p-10 md:p-12 text-center"
                      style={{ background: "linear-gradient(135deg, rgba(125,182,72,0.07) 0%, rgba(5,5,5,0.5) 100%)" }}>
                      {/* Animated check */}
                      <div className="relative w-20 h-20 mx-auto mb-8">
                        <div className="absolute inset-0 rounded-full border-2 border-[#7db648]/20" />
                        <motion.div className="absolute inset-0 rounded-full border-2 border-[#7db648]"
                          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <motion.svg width="32" height="32" viewBox="0 0 32 32"
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
                            <motion.path d="M6 16 L13 23 L26 9" stroke="#7db648" strokeWidth="2.5"
                              fill="none" strokeLinecap="round" strokeLinejoin="round"
                              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
                              transition={{ delay: 0.2, duration: 0.5 }} />
                          </motion.svg>
                        </div>
                      </div>

                      <h3 className="text-2xl md:text-3xl font-black tracking-tight mb-3">Order Secured!</h3>
                      <p className="text-base text-white/50 font-light mb-2">
                        A confirmation is on its way to
                      </p>
                      <p className="text-[#7db648] font-semibold mb-8 text-sm tracking-wide">{form.email}</p>

                      <div className="border-t border-white/[0.06] pt-8 space-y-3 text-left mb-8">
                        <div className="flex justify-between text-sm">
                          <span className="text-white/40">Name</span>
                          <span className="text-white font-medium">{form.name}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-white/40">Quantity</span>
                          <span className="text-white font-medium">{form.qty} cup{form.qty > 1 ? "s" : ""}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-white/40">Total</span>
                          <span className="font-black text-[#7db648]">${(8.50 * form.qty).toFixed(2)}</span>
                        </div>
                      </div>

                      <motion.button onClick={() => { setStatus("idle"); setForm({ name:"", email:"", phone:"", qty:1, notes:"" }); }}
                        whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                        className="w-full py-3.5 rounded-xl border border-white/10 text-white/50 text-sm
                                   tracking-[0.2em] uppercase font-semibold hover:border-white/20 hover:text-white/70
                                   transition-all duration-300">
                        Place Another Order
                      </motion.button>
                    </motion.div>

                  ) : (
                    /* ── ORDER FORM ─────────────────────────────────── */
                    <motion.form key="form" onSubmit={handleSubmit}
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                      className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {field("name",  "Full Name")}
                        {field("email", "Email Address", "email")}
                      </div>
                      {field("phone", "Phone (optional)", "tel")}

                      {/* Quantity selector */}
                      <div>
                        <p className="text-[10px] tracking-[0.35em] text-white/30 uppercase mb-3 font-medium">Quantity</p>
                        <div className="flex items-center gap-4">
                          {[1,2,3,4,5].map(n => (
                            <motion.button type="button" key={n}
                              whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.94 }}
                              onClick={() => setForm(f => ({ ...f, qty: n }))}
                              className={`w-11 h-11 rounded-xl text-sm font-bold border transition-all duration-250
                                          ${form.qty === n
                                            ? "bg-[#7db648] border-[#7db648] text-black"
                                            : "border-white/10 text-white/40 hover:border-white/25 hover:text-white/60"}`}>
                              {n}
                            </motion.button>
                          ))}
                        </div>
                      </div>

                      {/* Notes */}
                      <textarea
                        placeholder="Any special notes? (optional)"
                        rows={3}
                        value={form.notes}
                        onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-5 py-4
                                   text-white text-sm placeholder:text-white/25 outline-none resize-none
                                   focus:border-[#7db648]/60 focus:bg-white/[0.06] transition-all duration-300 font-light"
                      />

                      {/* Order total preview */}
                      <div className="flex items-center justify-between px-5 py-4 rounded-xl border border-white/[0.07]"
                        style={{ background: "rgba(255,255,255,0.02)" }}>
                        <span className="text-sm text-white/40 font-light">{form.qty} cup{form.qty > 1 ? "s" : ""} × $8.50</span>
                        <span className="text-xl font-black text-[#7db648]">${(8.50 * form.qty).toFixed(2)}</span>
                      </div>

                      {/* Submit */}
                      <motion.button type="submit" disabled={status === "submitting"}
                        whileHover={status === "idle" ? { scale: 1.02 } : {}}
                        whileTap={status === "idle" ? { scale: 0.98 } : {}}
                        className="relative w-full py-5 rounded-xl font-black text-sm tracking-[0.2em] uppercase
                                   overflow-hidden transition-all duration-300 disabled:cursor-not-allowed"
                        style={{ background: "#7db648", color: "#000" }}>
                        <AnimatePresence mode="wait">
                          {status === "submitting" ? (
                            <motion.span key="loading"
                              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                              className="flex items-center justify-center gap-3">
                              <motion.span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full"
                                animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }} />
                              Processing…
                            </motion.span>
                          ) : (
                            <motion.span key="idle"
                              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                              className="flex items-center justify-center gap-3">
                              Secure Your Cup
                              <motion.span animate={{ x: [0, 4, 0] }}
                                transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}>→</motion.span>
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </motion.button>

                      <p className="text-center text-[10px] text-white/20 tracking-widest">
                        🔒 &nbsp;Secure checkout · Free shipping over $50
                      </p>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── FOOTER ───────────────────────────────────────────────── */}
      <footer className="border-t border-white/[0.06] px-6 md:px-12 py-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <span className="text-sm font-black tracking-[0.22em] text-white/35">
            MATCHA<span className="text-[#7db648]/50">.</span>
          </span>
          <p className="text-[10px] tracking-[0.3em] text-white/15 uppercase text-center">
            © 2026 The Artisan Latte · All rights reserved
          </p>
          <div className="flex gap-8">
            {["Instagram","TikTok","Twitter"].map(s => (
              <a key={s} href="#"
                className="text-[10px] tracking-[0.3em] text-white/20 uppercase hover:text-white/60
                           transition-colors duration-300">{s}</a>
            ))}
          </div>
        </div>
      </footer>

    </main>
  );
}
