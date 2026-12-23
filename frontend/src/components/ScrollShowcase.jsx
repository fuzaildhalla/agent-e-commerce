import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Star } from "lucide-react";
import { formatINR } from "../services/api";

const FALLBACK_STORIES = [
  {
    id: "story-1",
    eyebrow: "Audio · Signature Series",
    name: "Sound that disappears into pure focus.",
    description:
      "Studio-tuned acoustics, long-haul battery life, and effortless wireless switching crafted for quiet moments and deep work.",
    price: 2999,
    rating: 4.6,
    brand: "SoundWave",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1000",
    source: "products",
  },
  {
    id: "story-2",
    eyebrow: "Auto Parts · Precision Engineering",
    name: "Engineered for miles that matter.",
    description:
      "Ceramic brake pads, high-efficiency filters, and EV fast chargers matched directly to your vehicle model.",
    price: 2499,
    rating: 4.7,
    brand: "Bosch",
    image:
      "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=1000",
    source: "auto_parts",
  },
  {
    id: "story-3",
    eyebrow: "EV Ready · Future Mobility",
    name: "Fast, safe charging wherever you park.",
    description:
      "Weatherproof portable EV chargers and reinforced tires engineered for instant electric torque and daily reliability.",
    price: 18499,
    rating: 4.8,
    brand: "Delta",
    image:
      "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=1000",
    source: "auto_parts",
  },
];

export default function ScrollShowcase({
  products,
  autoParts,
  onSelectProduct,
  onAskAI,
}) {
  const pickStoryItems = () => {
    const first = products[2] || products[0];
    const second = autoParts[0];
    const third = autoParts[11] || autoParts[1];

    const live = [
      first && {
        ...first,
        eyebrow: `${first.category} · ${first.brand}`,
        product: first,
      },
      second && {
        ...second,
        eyebrow: `Auto Parts · ${second.vehicle_type || second.category}`,
        product: second,
      },
      third && {
        ...third,
        eyebrow: `Flagship · ${third.brand}`,
        product: third,
      },
    ].filter(Boolean);

    return live.length === 3 ? live : FALLBACK_STORIES;
  };

  const stories = pickStoryItems();

  return (
    <section
      id="featured"
      className="bg-white py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mb-16 max-w-2xl sm:mb-24"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0071E3]">
            Flagship Stories
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#1D1D1F] sm:text-5xl">
            Crafted to stand out.
            <br />
            <span className="text-[#6E6E73]">Chosen to last.</span>
          </h2>
        </motion.div>

        <div className="space-y-24 sm:space-y-32">
          {stories.map((story, idx) => {
            const isReversed = idx % 2 === 1;
            const liveProduct = story.product || null;

            return (
              <div
                key={story.id}
                className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16"
              >
                {/* Text Column */}
                <motion.div
                  initial={{ opacity: 0, y: 32 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className={`lg:col-span-5 ${
                    isReversed ? "lg:order-2" : "lg:order-1"
                  }`}
                >
                  <span className="inline-block rounded-full bg-[#F5F5F7] px-3.5 py-1 text-xs font-medium text-[#6E6E73]">
                    {story.eyebrow}
                  </span>

                  <h3 className="mt-5 text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-[#1D1D1F] sm:text-4xl">
                    {story.name}
                  </h3>

                  <p className="mt-4 text-base leading-relaxed text-[#6E6E73]">
                    {story.description}
                  </p>

                  <div className="mt-6 flex items-center gap-5 text-sm">
                    <span className="text-xl font-semibold tracking-tight text-[#1D1D1F]">
                      {formatINR(story.price)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#6E6E73]">
                      <Star className="h-4 w-4 fill-[#1D1D1F] text-[#1D1D1F]" />
                      {Number(story.rating).toFixed(1)}
                    </span>
                    {story.brand && (
                      <span className="text-[#6E6E73]">{story.brand}</span>
                    )}
                  </div>

                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    {liveProduct && (
                      <button
                        type="button"
                        onClick={() => onSelectProduct(liveProduct)}
                        className="inline-flex items-center gap-2 rounded-full bg-[#1D1D1F] px-6 py-2.5 text-sm font-medium text-white transition-all hover:bg-[#333336] active:scale-[0.98]"
                      >
                        Explore specs
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        onAskAI(`Tell me more about ${story.name}`)
                      }
                      className="inline-flex items-center gap-2 rounded-full border border-[#D2D2D7] bg-white px-5 py-2.5 text-sm font-medium text-[#1D1D1F] transition-all hover:border-[#0071E3] hover:text-[#0071E3]"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Ask AI
                    </button>
                  </div>
                </motion.div>

                {/* Image Column */}
                <motion.div
                  initial={{ opacity: 0, y: 40, scale: 0.96 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{
                    duration: 0.75,
                    delay: 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  onClick={() => liveProduct && onSelectProduct(liveProduct)}
                  className={`group lg:col-span-7 ${
                    isReversed ? "lg:order-1" : "lg:order-2"
                  } ${liveProduct ? "cursor-pointer" : ""}`}
                >
                  <div className="relative overflow-hidden rounded-[2rem] border border-[#D2D2D7]/60 bg-[#F5F5F7] shadow-[0_18px_60px_rgba(0,0,0,0.06)]">
                    <div className="aspect-[4/3] w-full overflow-hidden">
                      <img
                        src={story.image}
                        alt={story.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    </div>
                  </div>
                </motion.div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
