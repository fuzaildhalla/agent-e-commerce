import { useCallback, useEffect, useState } from "react";
import { MotionConfig, motion, AnimatePresence } from "framer-motion";
import { X, Trash2, ShoppingBag, Plus, Minus } from "lucide-react";
import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import ScrollShowcase from "./components/ScrollShowcase";
import ProductGrid from "./components/ProductGrid";
import ProductModal from "./components/ProductModal";
import AIAgentWidget from "./components/AIAgentWidget";
import {
  fetchAllCatalog,
  formatINR,
  getReadableError,
} from "./services/api";

export default function App() {
  const [products, setProducts] = useState([]);
  const [autoParts, setAutoParts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [slowLoading, setSlowLoading] = useState(false);
  const [error, setError] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState([]);

  const [chatOpen, setChatOpen] = useState(false);
  const [prefillPrompt, setPrefillPrompt] = useState("");

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setSlowLoading(false);
    setError(null);

    const slowTimer = setTimeout(() => setSlowLoading(true), 3500);
    try {
      const data = await fetchAllCatalog();
      setProducts(data.products);
      setAutoParts(data.autoParts);
    } catch (err) {
      setError(getReadableError(err));
    } finally {
      clearTimeout(slowTimer);
      setLoading(false);
      setSlowLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const handleOpenAI = useCallback((prompt = "") => {
    if (prompt) setPrefillPrompt(prompt);
    setChatOpen(true);
  }, []);

  const handleAddToCart = useCallback((product) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
    setSelectedProduct(null);
    setCartOpen(true);
  }, []);

  const handleUpdateQty = useCallback((id, delta) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  }, []);

  const handleRemoveFromCart = useCallback((id) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const cartCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const cartSubtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white text-[#1D1D1F]">
        <Navbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          cartCount={cartCount}
          onOpenCart={() => setCartOpen(true)}
        />

        <main>
          <HeroSection
            featuredProduct={products[0] || autoParts[0] || null}
            onAskAI={handleOpenAI}
            onSelectProduct={setSelectedProduct}
          />

          <ScrollShowcase
            products={products}
            autoParts={autoParts}
            onSelectProduct={setSelectedProduct}
            onAskAI={handleOpenAI}
          />

          <ProductGrid
            products={products}
            autoParts={autoParts}
            loading={loading}
            slowLoading={slowLoading}
            error={error}
            searchQuery={searchQuery}
            onClearSearch={() => setSearchQuery("")}
            onRetry={loadCatalog}
            onSelectProduct={setSelectedProduct}
            onAskAI={handleOpenAI}
          />
        </main>

        {/* Minimal Footer */}
        <footer className="border-t border-[#D2D2D7]/60 bg-white py-12">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 text-center sm:flex-row sm:px-8 sm:text-left">
            <div>
              <p className="text-sm font-semibold tracking-[-0.03em] text-[#1D1D1F]">
                AURA
              </p>
              <p className="mt-1 text-xs text-[#6E6E73]">
                Curated essentials &amp; precision auto parts powered by Gemini AI.
              </p>
            </div>
            <div className="flex items-center gap-6 text-xs text-[#6E6E73]">
              <a href="#featured" className="hover:text-[#1D1D1F]">
                Featured
              </a>
              <a href="#products" className="hover:text-[#1D1D1F]">
                Products
              </a>
              <button
                type="button"
                onClick={() => handleOpenAI()}
                className="text-[#0071E3] hover:underline"
              >
                Ask AI Assistant
              </button>
            </div>
          </div>
        </footer>

        {/* Product Detail Modal */}
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
          onAskAI={handleOpenAI}
        />

        {/* Slide-Over Shopping Bag Drawer */}
        <AnimatePresence>
          {cartOpen && (
            <motion.div
              key="cart-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCartOpen(false)}
              className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-sm"
            >
              <motion.aside
                key="cart-drawer"
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", stiffness: 360, damping: 36 }}
                onClick={(e) => e.stopPropagation()}
                className="flex h-full w-full max-w-md flex-col bg-white/95 shadow-2xl backdrop-blur-xl"
              >
                <div className="flex items-center justify-between border-b border-[#D2D2D7]/60 px-6 py-5">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="h-4 w-4 text-[#1D1D1F]" />
                    <h2 className="text-base font-semibold text-[#1D1D1F]">
                      Your Bag ({cartCount})
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCartOpen(false)}
                    aria-label="Close bag"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-[#6E6E73] hover:bg-[#F5F5F7] hover:text-[#1D1D1F]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="chat-scroll flex-1 overflow-y-auto px-6 py-4">
                  {cartItems.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center text-center">
                      <ShoppingBag className="h-10 w-10 text-[#D2D2D7]" />
                      <p className="mt-4 text-sm font-medium text-[#1D1D1F]">
                        Your bag is empty
                      </p>
                      <p className="mt-1 text-xs text-[#6E6E73]">
                        Explore the catalog or ask AI for recommendations.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {cartItems.map((item) => (
                        <div
                          key={item.id}
                          className="flex gap-4 rounded-2xl border border-[#D2D2D7]/60 bg-white p-3"
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-20 w-20 shrink-0 rounded-xl bg-[#F5F5F7] object-cover"
                          />
                          <div className="flex flex-1 flex-col">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="line-clamp-2 text-sm font-semibold text-[#1D1D1F]">
                                {item.name}
                              </h3>
                              <button
                                type="button"
                                onClick={() => handleRemoveFromCart(item.id)}
                                aria-label={`Remove ${item.name}`}
                                className="text-[#6E6E73] hover:text-red-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <p className="mt-0.5 text-xs text-[#6E6E73]">
                              {item.brand}
                            </p>
                            <div className="mt-auto flex items-center justify-between pt-2">
                              <div className="inline-flex items-center gap-2 rounded-full border border-[#D2D2D7] px-2 py-0.5">
                                <button
                                  type="button"
                                  onClick={() => handleUpdateQty(item.id, -1)}
                                  className="text-[#6E6E73] hover:text-[#1D1D1F]"
                                >
                                  <Minus className="h-3 w-3" />
                                </button>
                                <span className="min-w-[16px] text-center text-xs font-medium">
                                  {item.qty}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateQty(item.id, 1)}
                                  className="text-[#6E6E73] hover:text-[#1D1D1F]"
                                >
                                  <Plus className="h-3 w-3" />
                                </button>
                              </div>
                              <span className="text-sm font-semibold text-[#1D1D1F]">
                                {formatINR(item.price * item.qty)}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {cartItems.length > 0 && (
                  <div className="border-t border-[#D2D2D7]/60 bg-white px-6 py-5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-[#6E6E73]">Subtotal</span>
                      <span className="text-lg font-semibold text-[#1D1D1F]">
                        {formatINR(cartSubtotal)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setCartOpen(false);
                        handleOpenAI(
                          `Summarize these items in my bag and check if there are cheaper alternatives: ${cartItems
                            .map((i) => i.name)
                            .join(", ")}`
                        );
                      }}
                      className="mt-4 w-full rounded-full bg-[#0071E3] py-3 text-sm font-medium text-white transition-colors hover:bg-[#0077ED]"
                    >
                      Review Bag with AI
                    </button>
                  </div>
                )}
              </motion.aside>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Always-Visible AI Agent Widget */}
        <AIAgentWidget
          isOpen={chatOpen}
          onToggle={() => setChatOpen((v) => !v)}
          onClose={() => setChatOpen(false)}
          prefillPrompt={prefillPrompt}
          onPrefillConsumed={() => setPrefillPrompt("")}
        />
      </div>
    </MotionConfig>
  );
}
