import axios from "axios";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "https://ecommerce-agent-api.onrender.com"
).replace(/\/+$/, "");

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 75000, // Generous timeout to handle Render free-tier cold starts
});

export const formatINR = (amount) => {
  const numeric = Number(amount);
  if (Number.isNaN(numeric)) return "₹0";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(numeric);
};

const normalizeItem = (item, source) => ({
  id: `${source}-${item.id}`,
  rawId: item.id,
  source,
  name: item.name ?? "Untitled Product",
  brand: item.brand ?? "AURA",
  category: item.category ?? (source === "auto_parts" ? "Auto Parts" : "General"),
  price: Number(item.price ?? 0),
  description: item.description ?? "No description available.",
  in_stock: Boolean(item.in_stock ?? true),
  stock_count: Number(item.stock_count ?? 0),
  rating: Number(item.rating ?? 4.5),
  image: item.image ?? "",
  vehicle_type: item.vehicle_type ?? null,
  compatible_models: item.compatible_models ?? null,
});

export async function fetchProducts() {
  const response = await apiClient.get("/products");
  const list = Array.isArray(response.data) ? response.data : [];
  return list.map((item) => normalizeItem(item, "products"));
}

export async function fetchAutoParts() {
  const response = await apiClient.get("/auto-parts");
  const list = Array.isArray(response.data) ? response.data : [];
  return list.map((item) => normalizeItem(item, "auto_parts"));
}

export async function fetchAllCatalog() {
  const [productsResult, autoPartsResult] = await Promise.allSettled([
    fetchProducts(),
    fetchAutoParts(),
  ]);

  const products =
    productsResult.status === "fulfilled" ? productsResult.value : [];
  const autoParts =
    autoPartsResult.status === "fulfilled" ? autoPartsResult.value : [];

  if (
    productsResult.status === "rejected" &&
    autoPartsResult.status === "rejected"
  ) {
    throw (
      productsResult.reason ||
      new Error("Unable to load catalog from backend.")
    );
  }

  return { products, autoParts, all: [...products, ...autoParts] };
}

export async function askAgent(question) {
  const trimmed = String(question ?? "").trim();
  if (!trimmed) {
    throw new Error("Please enter a question.");
  }

  const response = await apiClient.post("/ask", {
    question: trimmed,
  });

  const answer = response.data?.answer;
  if (typeof answer !== "string" || !answer.trim()) {
    throw new Error("The AI assistant returned an empty response.");
  }

  return {
    question: response.data?.question ?? trimmed,
    answer: answer.trim(),
  };
}

export function getReadableError(error) {
  if (error?.code === "ECONNABORTED") {
    return "The server took too long to respond (it may still be waking up on Render). Please try again in a moment.";
  }
  const detail = error?.response?.data?.detail;
  if (typeof detail === "string" && detail.trim()) {
    return detail;
  }
  if (error?.message === "Network Error") {
    return "Could not reach the backend server. Please verify the Render URL and CORS settings.";
  }
  return error?.message || "Something went wrong. Please try again.";
}

export default apiClient;
