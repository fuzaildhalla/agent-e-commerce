import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ShoppingBag, X, Menu } from "lucide-react";

const NAV_LINKS = [
  { label: "Featured", href: "#featured" },
  { label: "Products", href: "#products" },
  { label: "Categories", href: "#categories" },
];

export default function Navbar({
  searchQuery,
  onSearchChange,
  cartCount,
  onOpenCart,
}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSearchKeyDown = (e) => {
    if (e.key === "Enter") {
      const el = document.getElementById("products");
      el?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        scrolled
          ? "backdrop-blur-md bg-white/80 border-b border-[#D2D2D7]/70 shadow-[0_1px_12px_rgba(0,0,0,0.03)]"
          : "backdrop-blur-md bg-white/75 border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        {/* Brand */}
        <a
          href="#top"
          className="flex items-center gap-2 text-lg font-semibold tracking-[-0.04em] text-[#1D1D1F] transition-opacity hover:opacity-75"
        >
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#1D1D1F]" />
          AURA
        </a>

        {/* Desktop Nav Links */}
        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[13px] font-medium text-[#6E6E73] transition-colors hover:text-[#1D1D1F]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Search & Cart */}
        <div className="flex items-center gap-3">
          <div
            className={`hidden items-center gap-2 rounded-full border bg-[#F5F5F7]/90 px-3.5 py-1.5 transition-all sm:flex ${
              searchFocused
                ? "w-64 border-[#0071E3] bg-white ring-2 ring-[#0071E3]/15"
                : "w-48 border-[#D2D2D7]/70 hover:border-[#D2D2D7] lg:w-56"
            }`}
          >
            <Search className="h-3.5 w-3.5 shrink-0 text-[#6E6E73]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              placeholder="Search products..."
              aria-label="Search products"
              className="w-full bg-transparent text-[13px] text-[#1D1D1F] placeholder-[#6E6E73] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
                className="text-[#6E6E73] transition-colors hover:text-[#1D1D1F]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Shopping bag with ${cartCount} items`}
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#D2D2D7]/70 bg-white/80 text-[#1D1D1F] transition-all hover:border-[#1D1D1F]/30 hover:bg-[#F5F5F7]"
          >
            <ShoppingBag className="h-4 w-4" strokeWidth={1.8} />
            <AnimatePresence>
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#0071E3] px-1 text-[10px] font-semibold text-white shadow-sm"
                >
                  {cartCount}
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D2D2D7]/70 bg-white/80 text-[#1D1D1F] md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-[#D2D2D7]/70 bg-white/95 backdrop-blur-md md:hidden"
          >
            <div className="space-y-4 px-5 py-4">
              <div className="flex items-center gap-2 rounded-full border border-[#D2D2D7] bg-[#F5F5F7] px-3.5 py-2">
                <Search className="h-4 w-4 shrink-0 text-[#6E6E73]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      setMobileMenuOpen(false);
                      document
                        .getElementById("products")
                        ?.scrollIntoView({ behavior: "smooth" });
                    }
                  }}
                  placeholder="Search products..."
                  className="w-full bg-transparent text-sm text-[#1D1D1F] placeholder-[#6E6E73] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange("")}
                    className="text-[#6E6E73]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex flex-col gap-1">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-xl px-3 py-2 text-sm font-medium text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7]"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
