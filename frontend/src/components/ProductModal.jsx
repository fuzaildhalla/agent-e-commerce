import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Star,
  Sparkles,
  ShoppingBag,
  CheckCircle2,
  XCircle,
  Car,
  Layers,
} from "lucide-react";
import { formatINR } from "../services/api";

export default function ProductModal({
  product,
  onClose,
  onAddToCart,
  onAskAI,
}) {
  useEffect(() => {
    if (!product) return;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [product, onClose]);

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          key="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            key="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 14 }}
            transition={{ type: "spring", stiffness: 360, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="relative grid max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-[2rem] border border-white/60 bg-white/95 shadow-[0_32px_90px_rgba(0,0,0,0.18)] backdrop-blur-xl md:grid-cols-2"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product details"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[#D2D2D7]/70 bg-white/85 text-[#1D1D1F] backdrop-blur-md transition-all hover:bg-[#F5F5F7]"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Image Side */}
            <div className="relative bg-[#F5F5F7] md:h-full">
              <img
                src={product.image}
                alt={product.name}
                className="aspect-[4/3] h-full w-full object-cover md:aspect-auto"
              />
            </div>

            {/* Details Side */}
            <div className="chat-scroll flex flex-col overflow-y-auto p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2 pr-10">
                <span className="rounded-full bg-[#F5F5F7] px-3 py-1 text-xs font-medium text-[#6E6E73]">
                  {product.category}
                </span>
                <span className="rounded-full bg-[#F5F5F7] px-3 py-1 text-xs font-medium text-[#1D1D1F]">
                  {product.brand}
                </span>
              </div>

              <h2
                id="product-modal-title"
                className="mt-4 text-2xl font-semibold leading-tight tracking-[-0.025em] text-[#1D1D1F] sm:text-3xl"
              >
                {product.name}
              </h2>

              <div className="mt-4 flex flex-wrap items-center gap-4">
                <span className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                  {formatINR(product.price)}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F5F5F7] px-2.5 py-1 text-xs font-medium text-[#1D1D1F]">
                  <Star className="h-3.5 w-3.5 fill-[#1D1D1F] text-[#1D1D1F]" />
                  {product.rating.toFixed(1)}
                </span>
                {product.in_stock ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    In stock ({product.stock_count})
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-red-600">
                    <XCircle className="h-3.5 w-3.5" />
                    Out of stock
                  </span>
                )}
              </div>

              <p className="mt-5 text-sm leading-relaxed text-[#6E6E73] sm:text-[15px]">
                {product.description}
              </p>

              {/* Specs */}
              <div className="mt-6 space-y-2.5 rounded-2xl border border-[#D2D2D7]/60 bg-[#F5F5F7]/70 p-4 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <span className="flex items-center gap-2 text-[#6E6E73]">
                    <Layers className="h-4 w-4" />
                    Collection
                  </span>
                  <span className="font-medium text-[#1D1D1F]">
                    {product.source === "auto_parts" ? "Auto Parts" : "Store"}
                  </span>
                </div>

                {product.vehicle_type && (
                  <div className="flex items-center justify-between gap-4 border-t border-[#D2D2D7]/50 pt-2.5">
                    <span className="flex items-center gap-2 text-[#6E6E73]">
                      <Car className="h-4 w-4" />
                      Vehicle Type
                    </span>
                    <span className="font-medium text-[#1D1D1F]">
                      {product.vehicle_type}
                    </span>
                  </div>
                )}

                {product.compatible_models && (
                  <div className="border-t border-[#D2D2D7]/50 pt-2.5">
                    <p className="text-xs font-medium text-[#6E6E73]">
                      Compatible Models
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#1D1D1F]">
                      {product.compatible_models}
                    </p>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="mt-auto flex flex-col gap-3 pt-7">
                <button
                  type="button"
                  disabled={!product.in_stock}
                  onClick={() => onAddToCart(product)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0071E3] px-6 py-3 text-sm font-medium text-white shadow-[0_8px_22px_rgba(0,113,227,0.24)] transition-all hover:bg-[#0077ED] disabled:cursor-not-allowed disabled:bg-[#D2D2D7] disabled:text-[#6E6E73] disabled:shadow-none"
                >
                  <ShoppingBag className="h-4 w-4" />
                  {product.in_stock ? "Add to Bag" : "Currently Unavailable"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onAskAI(
                      `Tell me about "${product.name}" — is it in stock, what is its price, and how does it compare with similar options?`
                    );
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#D2D2D7] bg-white px-6 py-3 text-sm font-medium text-[#1D1D1F] transition-all hover:border-[#0071E3] hover:text-[#0071E3]"
                >
                  <Sparkles className="h-4 w-4 text-[#0071E3]" />
                  Ask AI about this product
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
