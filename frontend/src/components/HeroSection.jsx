import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, Sparkles } from "lucide-react";
import { formatINR } from "../services/api";

const HERO_FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200";

export default function HeroSection({ featuredProduct, onAskAI, onSelectProduct }) {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const showcaseScale = useTransform(scrollYProgress, [0, 0.85], [1, 0.88]);
  const showcaseOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.25]);
  const showcaseY = useTransform(scrollYProgress, [0, 1], [0, 56]);
  const headingY = useTransform(scrollYProgress, [0, 0.8], [0, -32]);

  const heroImage = featuredProduct?.image || HERO_FALLBACK_IMAGE;
  const heroName = featuredProduct?.name || "Wireless Noise-Canceling Headphones";
  const heroBrand = featuredProduct?.brand || "SoundWave";
  const heroPrice = featuredProduct?.price ?? 2999;

  return (
    <section
      id="top"
      ref={containerRef}
      className="relative flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-white via-white to-[#F5F5F7] px-5 pt-10 pb-16 sm:px-8"
    >
      {/* Subtle ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[-140px] h-[420px] w-[720px] rounded-full bg-[#0071E3]/[0.045] blur-3xl"
      />

      <motion.div
        style={{ y: headingY }}
        className="relative z-10 mx-auto max-w-4xl text-center"
      >
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#D2D2D7]/80 bg-white/80 px-4 py-1.5 text-xs font-medium text-[#6E6E73] shadow-[0_2px_10px_rgba(0,0,0,0.03)] backdrop-blur-md"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#0071E3]" />
          Guided by Gemini AI · Live Store &amp; Auto Parts Catalog
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="text-4xl font-semibold leading-[1.05] tracking-[-0.04em] text-[#1D1D1F] sm:text-6xl lg:text-[72px]"
        >
          Designed for clarity.
          <br />
          <span className="text-[#6E6E73]">Built for every drive.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#6E6E73] sm:text-lg"
        >
          Explore curated everyday essentials and precision-engineered auto parts.
          Ask our AI assistant anything — from instant price comparisons to stock
          availability.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="mt-9 flex flex-wrap items-center justify-center gap-4"
        >
          <a
            href="#products"
            className="inline-flex items-center gap-2 rounded-full bg-[#0071E3] px-7 py-3 text-sm font-medium text-white shadow-[0_8px_24px_rgba(0,113,227,0.22)] transition-all hover:bg-[#0077ED] hover:shadow-[0_10px_28px_rgba(0,113,227,0.3)] active:scale-[0.98]"
          >
            Explore Collection
            <ArrowDown className="h-4 w-4" />
          </a>

          <button
            type="button"
            onClick={() => onAskAI()}
            className="inline-flex items-center gap-2 rounded-full border border-[#D2D2D7] bg-white px-7 py-3 text-sm font-medium text-[#1D1D1F] transition-all hover:border-[#1D1D1F]/30 hover:bg-[#F5F5F7] active:scale-[0.98]"
          >
            <Sparkles className="h-4 w-4 text-[#0071E3]" />
            Ask AI Assistant
          </button>
        </motion.div>
      </motion.div>

      {/* Scroll-linked featured showcase */}
      <motion.div
        style={{ scale: showcaseScale, opacity: showcaseOpacity, y: showcaseY }}
        initial={{ opacity: 0, y: 36, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.85, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
        onClick={() => featuredProduct && onSelectProduct(featuredProduct)}
        className={`group relative z-10 mt-14 w-full max-w-5xl overflow-hidden rounded-[2rem] border border-[#D2D2D7]/70 bg-white shadow-[0_24px_80px_rgba(0,0,0,0.08)] ${
          featuredProduct ? "cursor-pointer" : ""
        }`}
      >
        <div className="relative aspect-[16/9] max-h-[500px] w-full overflow-hidden bg-[#F5F5F7]">
          <img
            src={heroImage}
            alt={heroName}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 flex flex-col justify-between gap-3 p-6 text-white sm:flex-row sm:items-end sm:p-10">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-white/75">
                Featured · {heroBrand}
              </p>
              <h2 className="mt-1.5 text-2xl font-semibold tracking-tight sm:text-3xl">
                {heroName}
              </h2>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-lg font-medium sm:text-xl">
                {formatINR(heroPrice)}
              </span>
              {featuredProduct && (
                <span className="rounded-full bg-white/90 px-4 py-1.5 text-xs font-medium text-[#1D1D1F] backdrop-blur-md transition-colors group-hover:bg-white">
                  View details
                </span>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
