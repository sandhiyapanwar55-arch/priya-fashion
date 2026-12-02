"use client";

import { Bot, Loader2, MessageCircle, Send, Sparkles, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

const STORAGE_KEY = "furniture-jarvis-chat-session";

const WEBSITE_CONTEXT = {
  name: "Priya Fashion | Indian Saree Boutique",
  summary:
    "Priya Fashion is an Indian saree boutique featuring Banarasi, silk, designer, bridal and occasion collections.",
  mainSections: [
    "Home",
    "Ready To Ship",
    "Product categories",
    "Product details",
    "Cart",
    "Wishlist",
    "Checkout",
    "Login / Register",
    "My Dashboard",
    "Orders",
    "Contact Us",
    "About Us",
    "Frequently Questions",
  ],
  categories: ["Banarasi", "Silk", "Designer", "Wedding", "Party wear", "Festive"],
  services: ["Ready to ship", "Cart, wishlist, checkout, account and order tracking"],
  buyingGuide: ["Check the product details for weave, blouse piece and care information."],
};

function getJarvisApiUrl() {
  if (process.env.NEXT_PUBLIC_JARVIS_API_URL) {
    return process.env.NEXT_PUBLIC_JARVIS_API_URL;
  }

  const apiBase = process.env.NEXT_PUBLIC_API_URL;

  if (apiBase) {
    return `${apiBase.replace(/\/web\/?$/, "").replace(/\/$/, "")}/api/jarvis`;
  }

  return "http://127.0.0.1:8000/api/jarvis";
}

function createMessage(role, content, metadata = {}) {
  return {
    id:
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    role,
    content,
    createdAt: new Date().toISOString(),
    metadata,
  };
}

function buildWebsiteDetailsReply() {
  return [
    "Ye saree ecommerce website hai: Priya Fashion | Indian Saree Boutique.",
    "",
    "Main kaam:",
    "- Banarasi, silk aur occasion sarees online browse aur buy karna.",
    "- Ready To Ship collection se fast dispatch products dekhna.",
    "- Product details, wishlist, cart, checkout, login/register, dashboard aur orders manage karna.",
    "- Contact Us, About Us aur FAQ pages se support/info lena.",
    "",
    "Main categories:",
    WEBSITE_CONTEXT.categories.map((item) => `- ${item}`).join("\n"),
    "",
    "",
    "Services/features:",
    WEBSITE_CONTEXT.services.map((item) => `- ${item}`).join("\n"),
    "",
    "Buying guide:",
    WEBSITE_CONTEXT.buyingGuide.map((item) => `- ${item}`).join("\n"),
    "",
    "Aap mujhse saree collections, ready-to-ship products, delivery, checkout, wishlist ya order support ke baare me pooch sakte ho.",
  ].join("\n");
}

function isWebsiteDetailsQuestion(text) {
  const value = text.toLowerCase();
  const asksAboutWebsite =
    value.includes("website") ||
    value.includes("web site") ||
    value.includes("site") ||
    value.includes("is app") ||
    value.includes("is saree website");
  const asksForInfo =
    value.includes("details") ||
    value.includes("detail") ||
    value.includes("information") ||
    value.includes("info") ||
    value.includes("about") ||
    value.includes("puri") ||
    value.includes("poori") ||
    value.includes("kya hai") ||
    value.includes("bata");

  return (
    (asksAboutWebsite && asksForInfo) ||
    value.includes("website categories") ||
    value.includes("site categories") ||
    value.includes("website pages") ||
    value.includes("site pages") ||
    value.includes("website features") ||
    value.includes("site features")
  );
}

function buildJarvisRequestText(userText) {
  return [
    "You are JARVIS embedded inside this saree ecommerce website.",
    "Answer only using the website context below unless the user asks a normal buying guidance question related to sarees.",
    "Do not give random or unrelated information. Do not say you do not know the website. If asked about this website, explain its pages, categories, products, features and shopping flow clearly.",
    "Reply in the same language as the user. If the user writes Hinglish/Hindi, reply in natural Hinglish.",
    "",
    "WEBSITE CONTEXT:",
    `Name: ${WEBSITE_CONTEXT.name}`,
    `Summary: ${WEBSITE_CONTEXT.summary}`,
    `Main sections/pages: ${WEBSITE_CONTEXT.mainSections.join(", ")}`,
    `Categories: ${WEBSITE_CONTEXT.categories.join(" | ")}`,
    `Services/features: ${WEBSITE_CONTEXT.services.join(" | ")}`,
    `Buying guide: ${WEBSITE_CONTEXT.buyingGuide.join(" | ")}`,
    "",
    `USER MESSAGE: ${userText}`,
  ].join("\n");
}

const initialMessages = [
  {
    id: "jarvis-greeting",
    role: "assistant",
    content:
      "Hello, I am JARVIS. Main is saree website ki details, products, categories, cart, checkout, delivery aur buying help ke liye hoon.",
    createdAt: "",
    metadata: { source: "local-greeting", intent: "saree-assistant" },
  },
];

export default function JarvisChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mounted, setMounted] = useState(false);
  const messagesEndRef = useRef(null);
  const apiUrl = useMemo(() => getJarvisApiUrl(), []);

  useEffect(() => {
    setMounted(true);

    try {
      const savedMessages = window.sessionStorage.getItem(STORAGE_KEY);

      if (savedMessages) {
        const parsedMessages = JSON.parse(savedMessages);

        if (Array.isArray(parsedMessages) && parsedMessages.length > 0) {
          setMessages(parsedMessages);
        }
      }
    } catch {
      setMessages(initialMessages);
    }
  }, []);

  useEffect(() => {
    if (!mounted) {
      return;
    }

    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Session storage is only a convenience; chat still works without it.
    }
  }, [messages, mounted]);

  useEffect(() => {
    if (!open) {
      return;
    }

    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, open]);

  const sendMessage = async () => {
    const text = input.trim();

    if (!text || loading) {
      return;
    }

    const userMessage = createMessage("user", text, {
      source: "user-input",
      intent: "saree-query",
    });

    setMessages((current) => [...current, userMessage]);
    setInput("");
    setError("");
    setLoading(true);

    try {
      if (isWebsiteDetailsQuestion(text)) {
        setMessages((current) => [
          ...current,
          createMessage("assistant", buildWebsiteDetailsReply(), {
            source: "website-context",
            intent: "website-details",
          }),
        ]);
        return;
      }

      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 90000);

      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text: buildJarvisRequestText(text) }),
        signal: controller.signal,
      });

      window.clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error("JARVIS request failed");
      }

      const data = await response.json();
      const reply =
        typeof data?.reply === "string" && data.reply.trim()
          ? data.reply.trim()
          : "JARVIS replied, but the response was empty.";

      setMessages((current) => [
        ...current,
        createMessage("assistant", reply, {
          source: "jarvis-api",
          apiUrl,
          compatibleWith: "future-product-recommendations",
        }),
      ]);
    } catch (requestError) {
      const message =
        requestError?.name === "AbortError"
          ? "JARVIS is taking longer than expected. Please try again."
          : "JARVIS is not reachable right now. Please check the backend and try again.";

      setError(message);
      setMessages((current) => [
        ...current,
        createMessage("assistant", message, {
          source: "frontend-error",
          error: requestError?.message || "request-failed",
        }),
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="fixed bottom-5 right-4 z-[230] sm:bottom-7 sm:right-7">
      {open && (
        <section className="mb-4 flex h-[min(620px,72vh)] w-[min(390px,calc(100vw-2rem))] flex-col overflow-hidden rounded-[8px] border border-[#d9c7b8] bg-white shadow-[0_24px_70px_rgba(34,25,21,0.24)]">
          <div className="flex items-center justify-between bg-[#221915] px-4 py-4 text-white">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#8b572f]">
                <Bot className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold uppercase tracking-[0.16em]">
                  JARVIS
                </p>
                <p className="truncate text-xs text-[#e9d8ca]">
                  Furniture assistant
                </p>
              </div>
            </div>

            <button
              type="button"
              aria-label="Close JARVIS chat"
              onClick={() => setOpen(false)}
              className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-white transition hover:border-[#c09578] hover:bg-[#c09578]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {error && (
            <div className="border-b border-[#eadfd4] bg-[#fff4ec] px-4 py-3 text-sm font-semibold text-[#8b572f]">
              {error}
            </div>
          )}

          <div className="flex-1 space-y-4 overflow-y-auto bg-[#fffaf4] px-4 py-4">
            {messages.map((message) => {
              const isUser = message.role === "user";

              return (
                <div
                  key={message.id}
                  className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[84%] whitespace-pre-line rounded-[8px] px-4 py-3 text-sm leading-6 shadow-[0_8px_20px_rgba(73,44,24,0.08)] ${
                      isUser
                        ? "bg-[#8b572f] text-white"
                        : "border border-[#eadfd4] bg-white text-[#221915]"
                    }`}
                  >
                    {message.content}
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-[8px] border border-[#eadfd4] bg-white px-4 py-3 text-sm font-semibold text-[#6f625b]">
                  <Loader2 className="h-4 w-4 animate-spin text-[#8b572f]" />
                  JARVIS is thinking...
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div className="border-t border-[#eadfd4] bg-white p-3">
            <div className="flex items-end gap-2">
              <textarea
                rows={1}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about this website or sarees..."
                className="max-h-28 min-h-11 flex-1 resize-none rounded-[4px] border border-[#dccfc2] bg-[#fffaf4] px-3 py-3 text-sm text-[#221915] outline-none transition placeholder:text-[#9a8d84] focus:border-[#8b572f] focus:bg-white"
              />
              <button
                type="button"
                aria-label="Send message to JARVIS"
                onClick={sendMessage}
                disabled={loading || !input.trim()}
                className="grid h-11 w-11 shrink-0 place-items-center rounded-[4px] bg-[#8b572f] text-white transition hover:bg-[#221915] disabled:cursor-not-allowed disabled:opacity-55"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </section>
      )}

      <button
        type="button"
        aria-label={open ? "Minimize JARVIS chat" : "Open JARVIS chat"}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="ml-auto flex h-14 items-center gap-3 rounded-full bg-[#221915] px-5 font-bold text-white shadow-[0_18px_45px_rgba(34,25,21,0.28)] transition hover:bg-[#8b572f] sm:h-[60px]"
      >
        <span className="relative grid h-9 w-9 place-items-center rounded-full bg-[#8b572f]">
          {open ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
          {!open && (
            <Sparkles className="absolute -right-1 -top-1 h-4 w-4 text-[#f3dfcf]" />
          )}
        </span>
        <span className="hidden text-sm uppercase tracking-[0.14em] sm:inline">
          Ask JARVIS
        </span>
      </button>
    </div>
  );
}

