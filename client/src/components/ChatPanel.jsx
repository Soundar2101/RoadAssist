import { useEffect, useState, useRef } from "react";
import { Send } from "lucide-react";
import api from "../api/client.js";
import { useSocket } from "../context/SocketContext.jsx";

export default function ChatPanel({ requestId }) {
  const { socket } = useSocket();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    if (!requestId) return;
    (async () => {
      try {
        const { data } = await api.get(`/chat/${requestId}`);
        setMessages(data);
      } catch {
        setMessages([]);
      }
    })();
  }, [requestId]);

  useEffect(() => {
    if (!socket || !requestId) return;
    socket.emit("request:join", requestId, () => {});
    const onMsg = (msg) => {
      const rid = msg.request?._id ?? msg.request;
      if (String(rid) === String(requestId)) {
        setMessages((m) => [...m, msg]);
      }
    };
    socket.on("chat:message", onMsg);
    return () => socket.off("chat:message", onMsg);
  }, [socket, requestId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = () => {
    if (!text.trim() || !requestId) return;
    socket?.emit(
      "chat:send",
      { requestId, text: text.trim() },
      (res) => {
        if (res?.ok && res.message) {
          setMessages((m) => [...m, res.message]);
        }
      }
    );
    setText("");
  };

  return (
    <div className="flex max-h-80 flex-col rounded-2xl border border-white/10 bg-night-900/80">
      <div className="border-b border-white/10 px-3 py-2 text-xs font-medium text-slate-400">
        Live chat
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto p-3 text-sm">
        {messages.map((msg) => (
          <div
            key={msg._id || msg.createdAt + msg.text}
            className={`max-w-[90%] rounded-xl px-3 py-1.5 ${
              msg.senderRole === "mechanic"
                ? "bg-indigo-600/25 text-slate-100"
                : "ml-auto bg-brand-600/25 text-slate-100"
            }`}
          >
            {msg.text}
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <div className="flex gap-2 border-t border-white/10 p-2">
        <input
          className="flex-1 rounded-xl border border-white/10 bg-night-950 px-3 py-2 text-xs text-white focus:border-brand-500 focus:outline-none"
          placeholder="Message mechanic…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
        />
        <button
          type="button"
          onClick={send}
          className="rounded-xl bg-brand-600 p-2 text-white hover:bg-brand-500"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
