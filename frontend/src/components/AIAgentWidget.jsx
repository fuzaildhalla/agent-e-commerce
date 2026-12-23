import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  X,
  Send,
  RotateCcw,
  Minimize2,
  AlertCircle,
} from "lucide-react";
import { askAgent, getReadableError } from "../services/api";

const STARTER_QUESTIONS = [
  "What are your best products?",
  "Cheapest item in auto parts",
  "Recommend something under ₹2000",
];

const INITIAL_MESSAGE = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi! I'm your **AURA AI** assistant. Ask me about our live store products, auto parts, prices, ratings, or stock availability.",
};

function renderFormattedInline(text) {
  const segments = String(text).split(/(\*\*[^*]+\*\*)/g);
  return segments.map((seg, i) => {
    if (seg.startsWith("**") && seg.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-[#1D1D1F]">
          {seg.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{seg}</span>;
  });
}

function FormattedMessage({ content }) {
  const lines = String(content).split("\n");
  return (
    <div className="space-y-1.5 leading-relaxed">
      {lines.map((line, index) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={index} className="h-1" />;
        if (/^[-*•]\s+/.test(trimmed)) {
          return (
            <div key={index} className="flex gap-2">
              <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-[#0071E3]" />
              <span>{renderFormattedInline(trimmed.replace(/^[-*•]\s+/, ""))}</span>
            </div>
          );
        }
        return <p key={index}>{renderFormattedInline(trimmed)}</p>;
      })}
    </div>
  );
}

export default function AIAgentWidget({
  isOpen,
  onToggle,
  onClose,
  prefillPrompt,
  onPrefillConsumed,
}) {
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showColdStartHint, setShowColdStartHint] = useState(false);
  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (prefillPrompt) {
      setInput(prefillPrompt);
      onPrefillConsumed?.();
      setTimeout(() => inputRef.current?.focus(), 180);
    }
  }, [prefillPrompt, onPrefillConsumed]);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => inputRef.current?.focus(), 200);
    }
  }, [isOpen, messages, isLoading]);

  useEffect(() => {
    if (!isLoading) {
      setShowColdStartHint(false);
      return;
    }
    const timer = setTimeout(() => setShowColdStartHint(true), 3500);
    return () => clearTimeout(timer);
  }, [isLoading]);

  const sendMessage = async (textToSend) => {
    const question = String(textToSend ?? input).trim();
    if (!question || isLoading) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      role: "user",
      content: question,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const result = await askAgent(question);
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: result.answer,
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          role: "error",
          content: getReadableError(error),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  const handleReset = () => {
    setMessages([INITIAL_MESSAGE]);
    setInput("");
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end sm:bottom-6 sm:right-6">
      {/* Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.section
            key="ai-chat-panel"
            role="dialog"
            aria-label="AURA AI Assistant"
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            className="fixed inset-x-3 bottom-20 flex h-[70vh] max-h-[600px] flex-col overflow-hidden rounded-3xl border border-[#D2D2D7]/80 bg-white/85 shadow-[0_24px_80px_rgba(0,0,0,0.16)] backdrop-blur-xl sm:static sm:inset-auto sm:mb-4 sm:h-[560px] sm:w-[390px]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#D2D2D7]/60 bg-white/70 px-5 py-4 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#0071E3] text-white shadow-[0_4px_14px_rgba(0,113,227,0.3)]">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold tracking-tight text-[#1D1D1F]">
                    AURA AI Assistant
                  </h3>
                  <p className="flex items-center gap-1.5 text-[11px] text-[#6E6E73]">
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Gemini · Live Catalog Q&amp;A
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleReset}
                  title="Clear chat"
                  aria-label="Clear chat"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[#6E6E73] transition-colors hover:bg-[#F5F5F7] hover:text-[#1D1D1F]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  title="Minimize"
                  aria-label="Minimize AI chat"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[#6E6E73] transition-colors hover:bg-[#F5F5F7] hover:text-[#1D1D1F]"
                >
                  <Minimize2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="chat-scroll flex-1 space-y-4 overflow-y-auto px-4 py-4">
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {msg.role === "user" ? (
                    <div className="max-w-[82%] rounded-2xl rounded-br-md bg-[#0071E3] px-4 py-2.5 text-[13.5px] leading-relaxed text-white shadow-sm">
                      {msg.content}
                    </div>
                  ) : msg.role === "error" ? (
                    <div className="flex max-w-[88%] items-start gap-2 rounded-2xl rounded-bl-md border border-red-200 bg-red-50/90 px-3.5 py-2.5 text-[13px] text-red-700">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{msg.content}</span>
                    </div>
                  ) : (
                    <div className="max-w-[88%] rounded-2xl rounded-bl-md border border-[#D2D2D7]/50 bg-[#F5F5F7]/95 px-4 py-2.5 text-[13.5px] text-[#1D1D1F]">
                      <FormattedMessage content={msg.content} />
                    </div>
                  )}
                </motion.div>
              ))}

              {/* Starter Question Chips */}
              {messages.length === 1 && !isLoading && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {STARTER_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      className="rounded-full border border-[#D2D2D7] bg-white px-3.5 py-1.5 text-left text-xs font-medium text-[#1D1D1F] transition-all hover:border-[#0071E3] hover:bg-[#0071E3]/[0.05] hover:text-[#0071E3]"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}

              {/* Typing Indicator */}
              {isLoading && (
                <div className="flex flex-col items-start gap-2">
                  <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-[#D2D2D7]/50 bg-[#F5F5F7] px-4 py-3">
                    {[0, 1, 2].map((dot) => (
                      <motion.span
                        key={dot}
                        animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
                        transition={{
                          duration: 0.9,
                          repeat: Infinity,
                          delay: dot * 0.16,
                          ease: "easeInOut",
                        }}
                        className="h-1.5 w-1.5 rounded-full bg-[#6E6E73]"
                      />
                    ))}
                  </div>
                  {showColdStartHint && (
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="px-1 text-[11px] text-[#6E6E73]"
                    >
                      Waking up the AI assistant, this may take a few seconds...
                    </motion.p>
                  )}
                </div>
              )}

              <div ref={endRef} />
            </div>

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="border-t border-[#D2D2D7]/60 bg-white/80 p-3 backdrop-blur-md"
            >
              <div className="flex items-center gap-2 rounded-full border border-[#D2D2D7] bg-white py-1.5 pl-4 pr-1.5 transition-all focus-within:border-[#0071E3] focus-within:ring-2 focus-within:ring-[#0071E3]/15">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about products or auto parts..."
                  disabled={isLoading}
                  className="w-full bg-transparent text-[13.5px] text-[#1D1D1F] placeholder-[#6E6E73] focus:outline-none disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  aria-label="Send message"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0071E3] text-white transition-all hover:bg-[#0077ED] disabled:cursor-not-allowed disabled:bg-[#D2D2D7]"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-1.5 text-center text-[10px] text-[#6E6E73]">
                Single-turn Q&amp;A grounded in live catalog data
              </p>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Always-Visible Floating Action Button */}
      <motion.button
        type="button"
        onClick={onToggle}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        aria-label={isOpen ? "Close AI Assistant" : "Open AI Assistant"}
        className="group relative flex items-center gap-2.5 rounded-full bg-[#1D1D1F] px-5 py-3.5 text-sm font-medium text-white shadow-[0_12px_32px_rgba(0,0,0,0.22)] transition-colors hover:bg-[#0071E3]"
      >
        {!isOpen && (
          <span
            aria-hidden="true"
            className="absolute inset-0 -z-10 animate-ping rounded-full bg-[#0071E3]/30 [animation-duration:2.6s]"
          />
        )}
        {isOpen ? (
          <>
            <X className="h-4 w-4" />
            <span>Close</span>
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4 text-[#5AC8FA] transition-colors group-hover:text-white" />
            <span>Ask AI</span>
          </>
        )}
      </motion.button>
    </div>
  );
}
