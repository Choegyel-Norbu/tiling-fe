import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Clock, ShieldCheck, CheckCircle2, ArrowRight } from "lucide-react";
import { motion as Motion, AnimatePresence } from "motion/react";
import { cn } from "../../lib/utils";

/** Hook: respects user's motion preferences */
function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === "undefined" || !("matchMedia" in window)) return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined" || !("matchMedia" in window)) return undefined;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  return reduced;
}

const PILLARS = [
  {
    id: 1,
    number: "01",
    title: "On Time, Every Time",
    description:
      "We respect your home and your schedule. Our team arrives when promised, protects surrounding surfaces, and finishes on time.",
    highlight: "98% on-time completion · 24h inspection response",
    image: "/kitchen&splashing2.jpeg",
    imageAlt: "Clean kitchen splashback installation with protected benchtops",
    captionTag: "Punctuality & Care",
    captionText: "Drop sheets down, tidy site every afternoon, and clear daily updates.",
    icon: Clock,
  },
  {
    id: 2,
    number: "02",
    title: "Quality Guaranteed",
    description:
      "Every membrane, screed, and tile installation complies with Australian Standards (AS-3740) for lasting structural peace of mind.",
    highlight: "100% licensed trades · AS-3740 wet-area compliant",
    image: "/waterproofing1.jpeg",
    imageAlt: "Certified waterproof membrane applied in a walk-in shower",
    captionTag: "Australian Standards",
    captionText: "Certified waterproofing membranes and precision tile-leveling systems.",
    icon: ShieldCheck,
  },
  {
    id: 3,
    number: "03",
    title: "Transparent Pricing",
    description:
      "Detailed fixed-price quotes provided upfront before any work begins. No surprise variations—what we quote is what you pay.",
    highlight: "500+ Perth homes · $0 hidden fees",
    image: "/tiling2.jpeg",
    imageAlt: "Mirror-finish large-format porcelain floor tiling in a Perth home",
    captionTag: "Fixed-Price Clarity",
    captionText: "Itemised scope, clear timelines, and honest advice from inspection to handover.",
    icon: CheckCircle2,
  },
];

export default function CaseStudies() {
  const [activeIndex, setActiveIndex] = useState(0);
  const reduceMotion = usePrefersReducedMotion();

  const activePillar = PILLARS[activeIndex] || PILLARS[0];

  return (
    <section
      className="py-20 lg:py-24 bg-[#F7F6F3] border-y border-stone-200/80"
      aria-labelledby="case-studies-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Split Header */}
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end pb-12 border-b border-stone-200/90">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent mb-3">
              The Foskong Standard
            </p>
            <h2
              id="case-studies-heading"
              className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-[1.15]"
            >
              Why Perth homeowners trust{" "}
              <span className="text-brand">Foskong Tiling</span>
            </h2>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-start justify-between gap-4">
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
              We don&apos;t just lay tiles; we craft spaces built to last. Every project receives the same level of preparation, compliance, and care.
            </p>
            <Link
              to="/booking"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-accent transition-colors group"
            >
              <span>Book a free inspection</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        {/* Main 12-Column Interactive Craft Showcase */}
        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left: The Three Commitments */}
          <div
            className="lg:col-span-6 space-y-3"
            role="tablist"
            aria-label="Our core homeowner commitments"
          >
            {PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              const isActive = idx === activeIndex;

              return (
                <button
                  key={pillar.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveIndex(idx)}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={cn(
                    "w-full text-left rounded-2xl p-5 sm:p-6 border transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                    isActive
                      ? "bg-white border-stone-300 shadow-[0_10px_28px_-12px_rgba(15,23,42,0.12)]"
                      : "bg-white/55 border-stone-200/80 hover:bg-white hover:border-stone-300/80"
                  )}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors",
                        isActive
                          ? "bg-primary border-primary text-white"
                          : "bg-stone-100 border-stone-200 text-slate-600"
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <h3 className="text-base sm:text-lg font-bold text-slate-900">
                          {pillar.title}
                        </h3>
                        <span
                          className={cn(
                            "text-xs font-mono font-semibold tabular-nums",
                            isActive ? "text-accent" : "text-slate-400"
                          )}
                        >
                          {pillar.number}
                        </span>
                      </div>

                      <p className="text-sm text-slate-600 leading-relaxed">
                        {pillar.description}
                      </p>

                      <p
                        className={cn(
                          "mt-3 inline-flex items-center text-xs font-semibold transition-colors",
                          isActive ? "text-slate-900" : "text-slate-500"
                        )}
                      >
                        <span
                          className={cn(
                            "h-1.5 w-1.5 rounded-full mr-2",
                            isActive ? "bg-accent" : "bg-stone-300"
                          )}
                        />
                        {pillar.highlight}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Framed Workmanship Preview + Thumbnail Strip */}
          <div className="lg:col-span-6 space-y-3">
            <div className="relative rounded-2xl overflow-hidden bg-slate-900 border border-stone-200 shadow-[0_18px_40px_-18px_rgba(15,23,42,0.22)]">
              <div className="aspect-[4/3] relative overflow-hidden">
                <AnimatePresence mode="wait">
                  <Motion.img
                    key={activePillar.image}
                    src={activePillar.image}
                    alt={activePillar.imageAlt}
                    initial={reduceMotion ? false : { opacity: 0.4, scale: 1.02 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={reduceMotion ? undefined : { opacity: 0.4 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className="w-full h-full object-cover"
                  />
                </AnimatePresence>

                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent"
                />

                {/* Top corner pill */}
                <div className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full bg-white/95 backdrop-blur-sm px-3 py-1 text-xs font-semibold text-slate-900 shadow-sm">
                  <span className="text-accent font-mono">{activePillar.number}</span>
                  <span>{activePillar.captionTag}</span>
                </div>

                {/* Bottom caption */}
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 text-white">
                  <p className="text-xs uppercase tracking-[0.14em] text-amber-300 font-semibold mb-1">
                    {activePillar.title}
                  </p>
                  <p className="text-sm sm:text-base font-medium text-white/95 leading-snug max-w-md">
                    {activePillar.captionText}
                  </p>
                </div>
              </div>
            </div>

            {/* Thumbnail Strip so all 3 real photos are visible & clickable */}
            <div className="grid grid-cols-3 gap-3">
              {PILLARS.map((pillar, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={cn(
                      "group relative rounded-xl overflow-hidden border text-left transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                      isSelected
                        ? "border-accent ring-2 ring-accent/25 shadow-sm"
                        : "border-stone-200 opacity-75 hover:opacity-100"
                    )}
                  >
                    <div className="aspect-[16/10] bg-stone-200 overflow-hidden">
                      <img
                        src={pillar.image}
                        alt={pillar.imageAlt}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="px-2.5 py-1.5 bg-white flex items-center justify-between gap-1">
                      <span className="text-[11px] font-semibold text-slate-800 truncate">
                        {pillar.captionTag}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {pillar.number}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
