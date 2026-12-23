import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { RefreshCw, Star, AlertCircle, Sparkles, Clock } from "lucide-react";
import { formatINR } from "../services/api";

const SOURCE_TABS = [
  { key: "all", label: "All Items" },
  { key: "products", label: "Store" },
  { key: "auto_parts", label: "Auto Parts" },
];

function ProductSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl border border-[#D2D2D7]/60 bg-white">
      <div className="aspect-[4/3] w-full animate-pulse bg-[#F5F5F7]" />
      <div className="space-y-3 p-6">
        <div className="h-3 w-20 animate-pulse rounded-full bg-[#F5F5F7]" />
        <div className="h-5 w-3/4 animate-pulse rounded-full bg-[#F5F5F7]" />
        <div className="h-4 w-full animate-pulse rounded-full bg-[#F5F5F7]" />
        <div className="flex items-center justify-between pt-2">
          <div className="h-5 w-20 animate-pulse rounded-full bg-[#F5F5F7]" />
          <div className="h-4 w-12 animate-pulse rounded-full bg-[#F5F5F7]" />
        </div>
      </div>
    </div>
  );
}

export default function ProductGrid({
  products,
  autoParts,
  loading,
  slowLoading,
  error,
  searchQuery,
  onClearSearch,
  onRetry,
  onSelectProduct,
  onAskAI,
}) {
  const [activeSource, setActiveSource] = useState("all");
  const [activeCategory, setActiveCategory] = useState("All");

  const sourceItems = useMemo(() => {
    if (activeSource === "products") return products;
    if (activeSource === "auto_parts") return autoParts;
    return [...products, ...autoParts];
  }, [activeSource, products, autoParts]);

  const categories = useMemo(() => {
    const unique = new Set(sourceItems.map((item) => item.category).filter(Boolean));
    return ["All", ...Array.from(unique)];
  }, [sourceItems]);

  const currentCategory = categories.includes(activeCategory)
    ? activeCategory
    : "All";

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return sourceItems.filter((item) => {
      const matchesCategory =
        currentCategory === "All" || item.category === currentCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        item.name.toLowerCase().includes(query) ||
        item.brand.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        (item.vehicle_type || "").toLowerCase().includes(query) ||
        (item.compatible_models || "").toLowerCase().includes(query)
      );
    });
  }, [sourceItems, currentCategory, searchQuery]);

  const handleSourceChange = (key) => {
    setActiveSource(key);
    setActiveCategory("All");
  };

  return (
    <section
      id="products"
      className="border-t border-[#D2D2D7]/50 bg-[#F5F5F7] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Heading & Source Switcher */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0071E3]">
              Live Catalog
            </p>
            <h2 className="mt-2.5 text-3xl font-semibold tracking-[-0.03em] text-[#1D1D1F] sm:text-5xl">
              Explore every detail.
            </h2>
            <p className="mt-3 max-w-xl text-sm text-[#6E6E73] sm:text-base">
              Real-time inventory fetched directly from your Render backend.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Catalog source"
            className="inline-flex w-fit rounded-full border border-[#D2D2D7]/80 bg-white p-1 shadow-[0_2px_10px_rgba(0,0,0,0.03)]"
          >
            {SOURCE_TABS.map((tab) => {
              const isActive = activeSource === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSourceChange(tab.key)}
                  className={`relative rounded-full px-5 py-2 text-xs font-medium transition-colors sm:text-sm ${
                    isActive
                      ? "text-white"
                      : "text-[#6E6E73] hover:text-[#1D1D1F]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeSourcePill"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-[#1D1D1F]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Category Filter Pills */}
        <div
          id="categories"
          className="no-scrollbar mt-9 flex items-center gap-2 overflow-x-auto pb-2"
        >
          {categories.map((category) => {
            const isActive = currentCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`relative shrink-0 rounded-full border px-4 py-1.5 text-xs font-medium transition-all sm:text-[13px] ${
                  isActive
                    ? "border-[#0071E3] bg-[#0071E3] text-white shadow-[0_4px_12px_rgba(0,113,227,0.22)]"
                    : "border-[#D2D2D7]/80 bg-white text-[#6E6E73] hover:border-[#1D1D1F]/30 hover:text-[#1D1D1F]"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Cold-start notice */}
        {loading && slowLoading && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 flex items-center gap-3 rounded-2xl border border-[#D2D2D7]/80 bg-white/90 px-4 py-3 text-sm text-[#6E6E73] backdrop-blur-md"
          >
            <Clock className="h-4 w-4 shrink-0 text-[#0071E3]" />
            <span>
              Waking up the Render backend — this can take 30–60 seconds on the
              first visit after idle.
            </span>
          </motion.div>
        )}

        {/* Active search chip */}
        {searchQuery.trim() && (
          <div className="mt-5 flex items-center gap-3 text-sm text-[#6E6E73]">
            <span>
              Showing <strong className="text-[#1D1D1F]">{filteredItems.length}</strong>{" "}
              results for &ldquo;{searchQuery.trim()}&rdquo;
            </span>
            <button
              type="button"
              onClick={onClearSearch}
              className="text-xs font-medium text-[#0071E3] hover:underline"
            >
              Clear search
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <ProductSkeleton key={index} />
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="mt-10 flex flex-col items-center justify-center rounded-3xl border border-[#D2D2D7]/80 bg-white px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-[#1D1D1F]">
              Unable to load products
            </h3>
            <p className="mt-2 max-w-md text-sm text-[#6E6E73]">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#0071E3] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0077ED]"
            >
              <RefreshCw className="h-4 w-4" />
              Try again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredItems.length === 0 && (
          <div className="mt-10 flex flex-col items-center justify-center rounded-3xl border border-[#D2D2D7]/80 bg-white px-6 py-16 text-center">
            <h3 className="text-lg font-semibold text-[#1D1D1F]">
              No matching products found
            </h3>
            <p className="mt-2 max-w-sm text-sm text-[#6E6E73]">
              Try switching categories, clearing your search, or ask our AI
              assistant to help you find something similar.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setActiveCategory("All");
                  onClearSearch();
                }}
                className="rounded-full border border-[#D2D2D7] bg-white px-5 py-2 text-sm font-medium text-[#1D1D1F] hover:bg-[#F5F5F7]"
              >
                Reset filters
              </button>
              <button
                type="button"
                onClick={() =>
                  onAskAI(
                    searchQuery.trim()
                      ? `Do you have anything related to ${searchQuery.trim()}?`
                      : "What are your best products?"
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0071E3] px-5 py-2 text-sm font-medium text-white hover:bg-[#0077ED]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Ask AI instead
              </button>
            </div>
          </div>
        )}

        {/* Product Grid */}
        {!loading && !error && filteredItems.length > 0 && (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item, idx) => (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.45,
                  delay: Math.min(idx % 3, 2) * 0.05,
                  ease: [0.22, 1, 0.36, 1],
                }}
                onClick={() => onSelectProduct(item)}
                className="group flex cursor-pointer flex-col overflow-hidden rounded-3xl border border-[#D2D2D7]/60 bg-white shadow-[0_4px_24px_rgba(0,0,0,0.03)] transition-all duration-300 hover:-translate-y-1 hover:border-[#D2D2D7] hover:shadow-[0_14px_40px_rgba(0,0,0,0.07)]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5F5F7]">
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
                    <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-medium text-[#1D1D1F] backdrop-blur-md">
                      {item.category}
                    </span>
                    {!item.in_stock && (
                      <span className="rounded-full bg-[#1D1D1F]/85 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                        Out of stock
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#6E6E73]">
                    <span className="font-medium">{item.brand}</span>
                    {item.vehicle_type && (
                      <span className="rounded-full bg-[#F5F5F7] px-2.5 py-0.5 text-[11px] font-medium">
                        {item.vehicle_type}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 line-clamp-2 text-lg font-semibold leading-snug tracking-tight text-[#1D1D1F]">
                    {item.name}
                  </h3>

                  <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-[#6E6E73]">
                    {item.description}
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-[#F5F5F7] pt-4">
                    <span className="text-lg font-semibold tracking-tight text-[#1D1D1F]">
                      {formatINR(item.price)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#6E6E73]">
                      <Star className="h-3.5 w-3.5 fill-[#1D1D1F] text-[#1D1D1F]" />
                      {item.rating.toFixed(1)}
                    </span>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
