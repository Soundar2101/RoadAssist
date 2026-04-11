import { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Wrench,
  LogOut,
  MapPin,
  Radio,
  DollarSign,
  Navigation,
  CheckCircle,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useSocket } from "../context/SocketContext.jsx";
import MapView from "../components/MapView.jsx";
import LanguageSwitcher from "../components/LanguageSwitcher.jsx";

export default function MechanicDashboard() {
  const nav = useNavigate();
  const { mechanic, logout, refreshProfile } = useAuth();
  const { socket } = useSocket();
  const [pos, setPos] = useState(null);
  const [online, setOnline] = useState(mechanic?.isOnline);
  const [incoming, setIncoming] = useState([]);
  const [earnings, setEarnings] = useState(null);
  const [category, setCategory] = useState("");
  const [busy, setBusy] = useState(false);

  const sync = useCallback(async () => {
    try {
      const { data } = await api.get("/mechanics/earnings");
      setEarnings(data);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    sync();
  }, [sync]);

  useEffect(() => {
    if (mechanic?.isOnline != null) setOnline(mechanic.isOnline);
  }, [mechanic?.isOnline]);

  useEffect(() => {
    if (!navigator.geolocation) return;
    const id = navigator.geolocation.watchPosition(
      (p) => {
        const loc = { lng: p.coords.longitude, lat: p.coords.latitude };
        setPos(loc);
        api.patch("/mechanics/location", {
          lng: loc.lng,
          lat: loc.lat,
        }).catch(() => {});
      },
      () => {
        const fb = { lng: -74.006, lat: 40.7128 };
        setPos(fb);
      },
      { enableHighAccuracy: true, maximumAge: 10000 }
    );
    return () => navigator.geolocation.clearWatch(id);
  }, []);

  const fetchIncoming = useCallback(async () => {
    if (!pos || !mechanic?.isApproved) return;
    try {
      const { data } = await api.get("/mechanic/jobs/incoming", {
        params: {
          lng: pos.lng,
          lat: pos.lat,
          ...(category ? { category } : {}),
        },
      });
      setIncoming(data);
    } catch {
      /* ignore */
    }
  }, [pos, category, mechanic?.isApproved]);

  useEffect(() => {
    fetchIncoming();
    const t = setInterval(fetchIncoming, 8000);
    return () => clearInterval(t);
  }, [fetchIncoming]);

  useEffect(() => {
    if (!socket) return;
    const onNew = () => {
      toast("New job nearby");
      fetchIncoming();
    };
    const onSos = (payload) => {
      toast.error(`SOS alert — user needs help (${payload.coordinates})`);
    };
    socket.on("request:new", onNew);
    socket.on("sos:alert", onSos);
    return () => {
      socket.off("request:new", onNew);
      socket.off("sos:alert", onSos);
    };
  }, [socket, fetchIncoming]);

  const toggleOnline = async () => {
    setBusy(true);
    try {
      const { data } = await api.patch("/mechanics/online", {
        isOnline: !online,
      });
      setOnline(data.isOnline);
      await refreshProfile();
      toast.success(data.isOnline ? "You're online" : "You're offline");
    } catch (e) {
      toast.error(e.response?.data?.message || "Could not update");
    } finally {
      setBusy(false);
    }
  };

  const accept = async (id) => {
    setBusy(true);
    try {
      const { data } = await api.post(`/mechanic/jobs/${id}/accept`);
      toast.success("Job accepted");
      nav(`/track/${data._id}`);
    } catch (e) {
      toast.error(e.response?.data?.message || "Could not accept");
    } finally {
      setBusy(false);
    }
  };

  const mapsUrl = (lat, lng) =>
    `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

  const incomingEmptyMessage = (() => {
    if (!mechanic?.isApproved) {
      return "Nothing will appear here until an admin approves you — same as customers only seeing approved, online mechanics on the map.";
    }
    if (!online) {
      return "You’re offline. Turn Online to receive jobs (approved + online + within ~30 km, matching the customer-side rules).";
    }
    if (!pos) {
      return "Waiting for your location…";
    }
    if (category) {
      return `No open requests for “${category.replace(/_/g, " ")}” in range. Try “All categories”.`;
    }
    if (mechanic?.specialtyCategories?.length) {
      return "No requests matching your specialties in range (~30 km), or no drivers searching yet.";
    }
    return "No open requests in range (~30 km). Stay online — new jobs show here and as toasts when a nearby driver requests help.";
  })();

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-8">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-indigo-400">
            Mechanic
          </p>
          <h1 className="font-display text-2xl font-bold text-white">
            {mechanic?.shopName || mechanic?.name}
          </h1>
          {!mechanic?.isApproved && (
            <p className="mt-1 text-sm text-amber-400">
              Registration pending admin approval — you cannot go online yet.
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <LanguageSwitcher />
          <button
            type="button"
            disabled={busy || !mechanic?.isApproved}
            onClick={toggleOnline}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition ${
              online
                ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40"
                : "border border-white/10 bg-white/5 text-slate-300"
            }`}
          >
            <Radio className={`h-4 w-4 ${online ? "animate-pulse" : ""}`} />
            {online ? "Online" : "Offline"}
          </button>
          <button
            type="button"
            onClick={() => {
              logout();
              nav("/");
            }}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-slate-400"
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="glass-card">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-white">
                Your area
              </h2>
              {pos && (
                <span className="text-xs text-slate-500">
                  <MapPin className="mr-1 inline h-3.5 w-3.5" />
                  {pos.lat.toFixed(3)}, {pos.lng.toFixed(3)}
                </span>
              )}
            </div>
            <MapView center={pos || undefined} height="280px" />
          </div>

          <div className="glass-card">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-white">
                Incoming requests
              </h2>
              <select
                className="rounded-xl border border-white/10 bg-night-950 px-3 py-1.5 text-xs text-slate-300"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">All categories</option>
                <option value="flat_tire">Flat tire</option>
                <option value="no_fuel">No fuel</option>
                <option value="engine_failure">Engine</option>
                <option value="battery">Battery</option>
                <option value="accident">Accident</option>
              </select>
            </div>
            <ul className="space-y-3">
              {incoming.map((job) => {
                const u = job.userLocation?.coordinates;
                const dest = u ? `${u[1]},${u[0]}` : "";
                return (
                  <motion.li
                    layout
                    key={job._id}
                    className="rounded-2xl border border-white/10 bg-night-950/80 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-medium capitalize text-white">
                          {job.issueType?.replace(/_/g, " ")}
                        </p>
                        <p className="text-xs text-slate-500">
                          {job.user?.name} · {job.user?.phone}
                        </p>
                        <p className="mt-1 text-sm text-slate-400">
                          {job.description}
                        </p>
                      </div>
                      <div className="flex flex-col gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => accept(job._id)}
                          className="inline-flex items-center justify-center gap-1 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                        >
                          {busy ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <CheckCircle className="h-4 w-4" />
                          )}
                          Accept
                        </button>
                        {dest && (
                          <a
                            href={mapsUrl(u[1], u[0])}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center justify-center gap-1 rounded-xl border border-white/10 px-3 py-2 text-xs text-slate-200 hover:bg-white/5"
                          >
                            <Navigation className="h-3.5 w-3.5" />
                            Route
                          </a>
                        )}
                      </div>
                    </div>
                  </motion.li>
                );
              })}
              {!incoming.length && (
                <li className="text-center text-sm text-slate-500">
                  {incomingEmptyMessage}
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-card">
            <div className="mb-2 flex items-center gap-2 text-emerald-300">
              <DollarSign className="h-5 w-5" />
              <h3 className="font-display font-semibold text-white">Earnings</h3>
            </div>
            <p className="text-3xl font-bold text-white">
              ${earnings?.daily ?? 0}
              <span className="text-sm font-normal text-slate-500"> / day</span>
            </p>
            <p className="text-sm text-slate-400">
              Weekly: ${earnings?.weekly ?? 0} · Jobs done:{" "}
              {earnings?.jobsCompleted ?? 0}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-violet-900/30 to-night-950 p-5">
            <Wrench className="mb-2 h-8 w-8 text-violet-300" />
            <p className="font-display text-sm font-semibold text-white">
              Job lifecycle
            </p>
            <p className="mt-1 text-xs text-slate-400">
              After accepting, open the job from tracking to move through On the
              way → Reached → Completed.
            </p>
            <Link
              to="/mechanic"
              className="mt-3 inline-block text-xs text-brand-400 hover:underline"
            >
              Refresh list
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
