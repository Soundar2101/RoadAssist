import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Car,
  MapPin,
  History,
  Bot,
  LogOut,
  Loader2,
  CircleDot,
} from "lucide-react";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useSocket } from "../context/SocketContext.jsx";
import MapView from "../components/MapView.jsx";
import SOSButton from "../components/SOSButton.jsx";
import AIChatbot from "../components/AIChatbot.jsx";
import LanguageSwitcher from "../components/LanguageSwitcher.jsx";

const ISSUES = [
  { id: "flat_tire", label: "Flat tire", emoji: "🛞" },
  { id: "no_fuel", label: "No fuel", emoji: "⛽" },
  { id: "engine_failure", label: "Engine", emoji: "🔧" },
  { id: "battery", label: "Battery", emoji: "🔋" },
  { id: "accident", label: "Accident", emoji: "🚨" },
];

export default function CustomerDashboard() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const { socket } = useSocket();
  const nav = useNavigate();
  const [pos, setPos] = useState(null);
  const [nearby, setNearby] = useState([]);
  const [history, setHistory] = useState([]);
  const [issueType, setIssueType] = useState("flat_tire");
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [searching, setSearching] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);

  const syncLocation = useCallback(async (lng, lat) => {
    try {
      await api.patch("/users/location", { lng, lat });
      const { data } = await api.get("/users/nearby-mechanics", {
        params: { lng, lat, radius: 20 },
      });
      setNearby(data);
    } catch {
      toast.error("Could not sync location");
    }
  }, []);

  useEffect(() => {
    if (!navigator.geolocation) {
      toast.error("Geolocation not available");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const loc = { lng: p.coords.longitude, lat: p.coords.latitude };
        setPos(loc);
        syncLocation(loc.lng, loc.lat);
      },
      () => {
        const fallback = { lng: -74.006, lat: 40.7128 };
        setPos(fallback);
        syncLocation(fallback.lng, fallback.lat);
        toast("Using demo coordinates — enable location for real data");
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  }, [syncLocation]);

  const loadHistory = useCallback(async () => {
    try {
      const { data } = await api.get("/requests/mine");
      setHistory(data);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    if (!socket) return;
    const onAccepted = (req) => {
      toast.success("Mechanic accepted your request!");
      setSearching(false);
      nav(`/track/${req._id}`);
    };
    const onStatus = ({ status }) => {
      if (status === "on_the_way") toast("Mechanic is on the way");
      if (status === "reached") toast("Mechanic has arrived");
      if (status === "completed") toast.success("Job completed");
      loadHistory();
    };
    socket.on("request:accepted", onAccepted);
    socket.on("request:status", onStatus);
    return () => {
      socket.off("request:accepted", onAccepted);
      socket.off("request:status", onStatus);
    };
  }, [socket, nav, loadHistory]);

  const submitRequest = async (e) => {
    e.preventDefault();
    if (!pos) return;
    setSubmitting(true);
    setSearching(true);
    try {
      const fd = new FormData();
      fd.append("issueType", issueType);
      fd.append("description", description);
      fd.append("lng", String(pos.lng));
      fd.append("lat", String(pos.lat));
      for (const f of files) fd.append("images", f);
      const { data } = await api.post("/requests", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const n = data?.notifiedMechanicsCount;
      if (n === 0) {
        toast.error(
          "No approved mechanics are online in range (≈25 km). Try again later or expand your area."
        );
        setSearching(false);
      } else if (typeof n === "number" && n > 0) {
        toast.success(
          n === 1
            ? "Request sent to 1 nearby mechanic"
            : `Request sent to ${n} nearby mechanics`
        );
      } else {
        toast.success("Request sent to nearby mechanics");
      }
      loadHistory();
    } catch (err) {
      toast.error(err.response?.data?.message || "Request failed");
      setSearching(false);
    } finally {
      setSubmitting(false);
    }
  };

  const markers =
    pos && nearby.length > 0
      ? nearby.slice(0, 12).map((m) => ({
          position: {
            lat: m.location.coordinates[1],
            lng: m.location.coordinates[0],
          },
          label: m.shopName || m.name,
        }))
      : [];

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-8">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-brand-400">
            {t("customer")}
          </p>
          <h1 className="font-display text-2xl font-bold text-white md:text-3xl">
            Hi, {user?.name || "driver"}
          </h1>
          <p className="text-sm text-slate-500">{t("tagline")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <LanguageSwitcher />
          <button
            type="button"
            onClick={() => setAiOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200 hover:bg-white/10"
          >
            <Bot className="h-4 w-4" />
            {t("ai")}
          </button>
          <button
            type="button"
            onClick={() => {
              logout();
              nav("/");
            }}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-slate-400 hover:bg-white/5"
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="glass-card">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-white">
                Live map
              </h2>
              {pos && (
                <span className="flex items-center gap-1 text-xs text-slate-500">
                  <MapPin className="h-3.5 w-3.5" />
                  {pos.lat.toFixed(3)}, {pos.lng.toFixed(3)}
                </span>
              )}
            </div>
            <MapView
              center={pos || undefined}
              markers={markers}
              height="340px"
            />
            <p className="mt-2 text-xs text-slate-500">
              {nearby.length} mechanic shops online nearby (max 20 km).
            </p>
          </div>

          <div className="glass-card">
            <h2 className="mb-4 font-display text-lg font-semibold text-white">
              {t("issues")}
            </h2>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
              {ISSUES.map((i) => (
                <button
                  key={i.id}
                  type="button"
                  onClick={() => setIssueType(i.id)}
                  className={`rounded-2xl border px-3 py-3 text-left text-sm transition ${
                    issueType === i.id
                      ? "border-brand-400/60 bg-brand-500/15 text-white"
                      : "border-white/10 bg-night-950/80 text-slate-400 hover:border-white/20"
                  }`}
                >
                  <span className="text-lg">{i.emoji}</span>
                  <p className="mt-1 font-medium">{i.label}</p>
                </button>
              ))}
            </div>

            <form onSubmit={submitRequest} className="mt-6 space-y-4">
              <div>
                <label className="text-xs text-slate-400">Description</label>
                <textarea
                  className="mt-1 w-full rounded-xl border border-white/10 bg-night-950 px-3 py-2 text-sm text-white focus:border-brand-500 focus:outline-none"
                  rows={3}
                  placeholder="Car model, lane position, hazards…"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-slate-400">Photos (optional)</label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="mt-1 w-full text-xs text-slate-400"
                  onChange={(e) => setFiles([...e.target.files])}
                />
              </div>
              <AnimatePresence>
                {searching && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-2 rounded-xl bg-brand-500/10 px-3 py-2 text-sm text-brand-200"
                  >
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t("searching")}
                  </motion.div>
                )}
              </AnimatePresence>
              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={submitting || !pos}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-brand-500 to-teal-400 px-6 py-3 font-display font-semibold text-night-950 shadow-lg disabled:opacity-50"
                >
                  {submitting ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <CircleDot className="h-5 w-5" />
                  )}
                  {t("requestHelp")}
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-card border-red-500/20">
            <SOSButton lng={pos?.lng} lat={pos?.lat} />
            <p className="mt-2 text-xs text-slate-500">
              Notifies all nearby online partners with your coordinates.
            </p>
          </div>

          <div className="glass-card">
            <div className="mb-3 flex items-center gap-2 text-white">
              <History className="h-4 w-4 text-slate-400" />
              <h3 className="font-display font-semibold">Order history</h3>
            </div>
            <ul className="max-h-64 space-y-2 overflow-y-auto text-sm">
              {history.map((h) => (
                <li
                  key={h._id}
                  className="flex cursor-pointer items-center justify-between rounded-xl border border-white/5 bg-night-950/80 px-3 py-2 hover:border-brand-500/30"
                  onClick={() => nav(`/track/${h._id}`)}
                >
                  <span className="capitalize text-slate-300">
                    {h.issueType?.replace(/_/g, " ")}
                  </span>
                  <span className="text-xs text-slate-500">{h.status}</span>
                </li>
              ))}
              {!history.length && (
                <li className="text-slate-500">No requests yet.</li>
              )}
            </ul>
          </div>

          <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-indigo-900/40 to-night-950 p-5">
            <Car className="mb-2 h-8 w-8 text-indigo-300" />
            <p className="font-display text-sm font-semibold text-white">
              Estimated pricing
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Final quote is confirmed when a mechanic accepts. Travel + repair
              estimates are shown on the tracking screen.
            </p>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setAiOpen(true)}
        className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-indigo-600 text-white shadow-xl shadow-brand-900/50 md:hidden"
      >
        <Bot className="h-7 w-7" />
      </button>

      <AIChatbot open={aiOpen} onClose={() => setAiOpen(false)} />
    </div>
  );
}
