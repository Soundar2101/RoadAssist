import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/client.js";

export default function SOSButton({ lng, lat }) {
  const [sending, setSending] = useState(false);

  const onSos = async () => {
    setSending(true);
    try {
      const { data } = await api.post("/requests/sos", {
        lng,
        lat,
        note: "Emergency SOS from RoadAssist user",
      });
      toast.success(`Alert sent to ${data.notified} nearby mechanics`);
    } catch (e) {
      toast.error(e.response?.data?.message || "Could not send SOS");
    } finally {
      setSending(false);
    }
  };

  return (
    <button
      type="button"
      disabled={sending}
      onClick={onSos}
      className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-red-600 to-orange-500 px-4 py-3 font-display text-sm font-semibold text-white shadow-lg shadow-red-900/40 transition hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60"
    >
      <span className="absolute inset-0 bg-white/10 opacity-0 transition group-hover:opacity-100" />
      <AlertTriangle className="relative h-5 w-5" />
      <span className="relative">
        {sending ? "Sending…" : "Emergency SOS"}
      </span>
    </button>
  );
}
