import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Clock, MapPin, Star } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useSocket } from "../context/SocketContext.jsx";
import MapView from "../components/MapView.jsx";
import ChatPanel from "../components/ChatPanel.jsx";

const STATUSES = [
  { id: "accepted", label: "Accepted" },
  { id: "on_the_way", label: "On the way" },
  { id: "reached", label: "Reached" },
  { id: "completed", label: "Completed" },
];

export default function TrackRequest() {
  const { id } = useParams();
  const nav = useNavigate();
  const { role } = useAuth();
  const { socket } = useSocket();
  const [req, setReq] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewed, setReviewed] = useState(false);

  const load = async () => {
    try {
      const { data } = await api.get(`/requests/${id}`);
      setReq(data);
    } catch {
      toast.error("Could not load request");
      nav(-1);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  useEffect(() => {
    if (!socket || !id) return;
    socket.emit("request:join", id, () => {});
    const onLoc = (payload) => {
      if (payload.requestId !== id) return;
      setReq((r) =>
        r
          ? {
              ...r,
              mechanicLiveLocation: {
                type: "Point",
                coordinates: payload.coordinates,
              },
              etaMinutes: payload.etaMinutes,
            }
          : r
      );
    };
    const onUp = (data) => {
      if (data._id === id || data._id === id) setReq(data);
    };
    socket.on("mechanic:location", onLoc);
    socket.on("request:update", onUp);
    return () => {
      socket.off("mechanic:location", onLoc);
      socket.off("request:update", onUp);
    };
  }, [socket, id]);

  const updateStatus = async (status) => {
    try {
      const { data } = await api.patch(`/mechanic/jobs/${id}/status`, {
        status,
      });
      setReq(data);
      toast.success(`Status: ${status}`);
    } catch (e) {
      toast.error(e.response?.data?.message || "Update failed");
    }
  };

  const pushLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      async (p) => {
        try {
          const { data } = await api.patch(
            `/mechanic/jobs/${id}/mechanic-location`,
            { lng: p.coords.longitude, lat: p.coords.latitude }
          );
          toast.success(`ETA ~${data.etaMinutes} min`);
        } catch {
          toast.error("Could not update location");
        }
      },
      () => toast.error("Location denied")
    );
  };

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/reviews/${id}`, { rating, comment });
      setReviewed(true);
      toast.success("Thanks for your feedback!");
    } catch (e) {
      toast.error(e.response?.data?.message || "Could not submit review");
    }
  };

  if (!req) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-500">
        Loading…
      </div>
    );
  }

  const userC = req.userLocation?.coordinates;
  const mechC = req.mechanicLiveLocation?.coordinates;
  const center = userC
    ? { lat: userC[1], lng: userC[0] }
    : { lat: 0, lng: 0 };
  const markers = [];
  if (userC)
    markers.push({ position: { lat: userC[1], lng: userC[0] }, label: "You" });
  if (mechC)
    markers.push({
      position: { lat: mechC[1], lng: mechC[0] },
      label: "Mechanic",
    });

  const isMechanic = role === "mechanic";

  return (
    <div className="mx-auto max-w-4xl px-4 pb-24 pt-8">
      <button
        type="button"
        onClick={() => nav(-1)}
        className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <div className="glass-card mb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase text-slate-500">Request</p>
            <h1 className="font-display text-2xl font-bold capitalize text-white">
              {req.issueType?.replace(/_/g, " ")}
            </h1>
            <p className="mt-1 flex items-center gap-2 text-sm text-slate-400">
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs">
                {req.status}
              </span>
              {req.etaMinutes != null && (
                <span className="flex items-center gap-1 text-brand-300">
                  <Clock className="h-4 w-4" />
                  ETA ~{req.etaMinutes} min
                </span>
              )}
            </p>
          </div>
          {req.mechanic && (
            <div className="rounded-2xl border border-white/10 bg-night-950/80 px-4 py-3 text-sm">
              <p className="font-semibold text-white">
                {req.mechanic.shopName || req.mechanic.name}
              </p>
              <p className="flex items-center gap-1 text-amber-400">
                <Star className="h-3.5 w-3.5 fill-current" />
                {req.mechanic.rating?.toFixed(1)} rating
              </p>
              <p className="text-slate-500">{req.mechanic.phone}</p>
            </div>
          )}
        </div>

        {req.pricing && (
          <div className="mt-4 grid gap-2 rounded-2xl border border-white/5 bg-night-950/50 p-4 text-sm sm:grid-cols-2">
            <p className="text-slate-400">
              Travel / service:{" "}
              <span className="text-white">${req.pricing.travelCharge}</span>
            </p>
            <p className="text-slate-400">
              Est. repair:{" "}
              <span className="text-white">${req.pricing.estimatedRepair}</span>
            </p>
            <p className="text-slate-400">
              Distance:{" "}
              <span className="text-white">{req.pricing.distanceKm} km</span>
            </p>
            <p className="text-slate-400">
              Total estimate:{" "}
              <span className="font-semibold text-brand-300">
                ${req.pricing.totalEstimated}
              </span>
            </p>
          </div>
        )}
      </div>

      <MapView center={center} markers={markers} height="300px" />

      <div className="mt-4 flex items-start gap-2 text-xs text-slate-500">
        <MapPin className="h-4 w-4 shrink-0" />
        Live locations update when the mechanic shares GPS (mechanic tap “Update
        my location”).
      </div>

      {isMechanic && req.mechanic && (
        <div className="mt-6 glass-card">
          <h3 className="mb-3 font-display font-semibold text-white">
            Update job
          </h3>
          <div className="flex flex-wrap gap-2">
            {STATUSES.map((s) => (
              <button
                key={s.id}
                type="button"
                disabled={req.status === "completed"}
                onClick={() => updateStatus(s.id)}
                className="rounded-xl border border-white/10 bg-night-950 px-4 py-2 text-xs font-medium text-slate-200 hover:border-brand-500/50 disabled:opacity-40"
              >
                {s.label}
              </button>
            ))}
            <button
              type="button"
              onClick={pushLocation}
              className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-night-950"
            >
              Update my location
            </button>
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ChatPanel requestId={id} />
        {role === "customer" && req.status === "completed" && !reviewed && (
          <form onSubmit={submitReview} className="glass-card space-y-3">
            <h3 className="font-display font-semibold text-white">Rate mechanic</h3>
            <input
              type="range"
              min="1"
              max="5"
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="w-full"
            />
            <p className="text-sm text-slate-400">{rating} / 5</p>
            <textarea
              className="w-full rounded-xl border border-white/10 bg-night-950 px-3 py-2 text-sm text-white"
              rows={3}
              placeholder="Quick feedback"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-amber-500 py-2 text-sm font-semibold text-night-950"
            >
              Submit review
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
