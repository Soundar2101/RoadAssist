import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, Send, Mic, MicOff, X } from "lucide-react";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import api from "../api/client.js";

export default function AIChatbot({ open, onClose }) {
  const { i18n, t } = useTranslation();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Describe your issue — I’ll estimate costs and share quick safety tips.",
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const recRef = useRef(null);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    if (!input.trim()) return;
    const userMsg = input.trim();
    setInput("");
    setMessages((m) => [...m, { role: "user", text: userMsg }]);
    setLoading(true);
    try {
      const { data } = await api.post("/ai/assist", {
        message: userMsg,
        language: i18n.language,
      });
      setMessages((m) => [...m, { role: "assistant", text: data.reply }]);
    } catch (e) {
      toast.error("AI unavailable");
      setMessages((m) => [
        ...m,
        { role: "assistant", text: "Please try again in a moment." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const toggleVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      toast.error("Voice input not supported in this browser");
      return;
    }
    if (recRef.current) {
      recRef.current.stop();
      recRef.current = null;
      setListening(false);
      return;
    }
    const rec = new SR();
    rec.lang = i18n.language === "es" ? "es-ES" : "en-US";
    rec.continuous = false;
    rec.onresult = (ev) => {
      const text = ev.results[0][0].transcript;
      setInput((prev) => (prev ? `${prev} ${text}` : text));
    };
    rec.onerror = () => {
      recRef.current = null;
      setListening(false);
    };
    rec.onend = () => {
      recRef.current = null;
      setListening(false);
    };
    rec.start();
    recRef.current = rec;
    setListening(true);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="fixed bottom-4 right-4 z-50 flex w-full max-w-md flex-col overflow-hidden rounded-2xl border border-white/10 bg-night-900/95 shadow-2xl backdrop-blur-xl md:bottom-8 md:right-8"
        >
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-indigo-500">
                <Bot className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="font-display text-sm font-semibold text-white">
                  {t("ai")}
                </p>
                <p className="text-xs text-slate-400">GPT-powered estimates</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="h-72 space-y-3 overflow-y-auto px-4 py-3 text-sm">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`max-w-[95%] rounded-2xl px-3 py-2 ${
                  msg.role === "user"
                    ? "ml-auto bg-brand-600/30 text-slate-100"
                    : "bg-white/5 text-slate-200"
                }`}
              >
                <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed">
                  {msg.text}
                </pre>
              </div>
            ))}
            {loading && (
              <p className="text-xs text-slate-500">Thinking…</p>
            )}
            <div ref={endRef} />
          </div>
          <div className="flex gap-2 border-t border-white/10 p-3">
            <button
              type="button"
              onClick={toggleVoice}
              className={`rounded-xl p-2 ${
                listening ? "bg-red-500/20 text-red-400" : "bg-white/5 text-slate-300"
              }`}
              title="Voice input"
            >
              {listening ? (
                <MicOff className="h-5 w-5" />
              ) : (
                <Mic className="h-5 w-5" />
              )}
            </button>
            <input
              className="flex-1 rounded-xl border border-white/10 bg-night-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
              placeholder="Flat tire on highway…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
            />
            <button
              type="button"
              onClick={send}
              disabled={loading}
              className="rounded-xl bg-brand-600 px-3 py-2 text-white hover:bg-brand-500 disabled:opacity-50"
            >
              <Send className="h-5 w-5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
