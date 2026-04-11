import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Shield, Users, Wrench, ClipboardList, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function AdminDashboard() {
  const { logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [mechanics, setMechanics] = useState([]);
  const [requests, setRequests] = useState([]);

  const load = async () => {
    try {
      const [s, u, m, r] = await Promise.all([
        api.get("/admin/stats"),
        api.get("/admin/users"),
        api.get("/admin/mechanics"),
        api.get("/admin/requests"),
      ]);
      setStats(s.data);
      setUsers(u.data);
      setMechanics(m.data);
      setRequests(r.data);
    } catch {
      toast.error("Failed to load admin data");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const approve = async (id) => {
    try {
      await api.patch(`/admin/mechanics/${id}/approve`);
      toast.success("Mechanic approved");
      load();
    } catch {
      toast.error("Approve failed");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-8">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-700">
            <Shield className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-white">Admin</h1>
            <p className="text-xs text-slate-500">Users, mechanics, requests</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            logout();
            window.location.href = "/";
          }}
          className="rounded-full border border-white/10 px-4 py-2 text-sm text-slate-400"
        >
          Log out
        </button>
      </header>

      {stats && (
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat icon={<Users />} label="Users" value={stats.users} />
          <Stat icon={<Wrench />} label="Mechanics" value={stats.mechanics} />
          <Stat icon={<ClipboardList />} label="Requests" value={stats.requests} />
          <Stat
            icon={<CheckCircle />}
            label="Pending approvals"
            value={stats.pendingMechanics}
          />
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="glass-card">
          <h2 className="mb-4 font-display text-lg font-semibold text-white">
            Mechanics
          </h2>
          <ul className="max-h-80 space-y-2 overflow-y-auto text-sm">
            {mechanics.map((m) => (
              <li
                key={m._id}
                className="flex items-center justify-between rounded-xl border border-white/5 bg-night-950/80 px-3 py-2"
              >
                <span>
                  {m.shopName || m.name}{" "}
                  <span className="text-slate-500">({m.email})</span>
                </span>
                {!m.isApproved ? (
                  <button
                    type="button"
                    onClick={() => approve(m._id)}
                    className="rounded-lg bg-emerald-600 px-2 py-1 text-xs text-white"
                  >
                    Approve
                  </button>
                ) : (
                  <span className="text-xs text-emerald-400">Approved</span>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section className="glass-card">
          <h2 className="mb-4 font-display text-lg font-semibold text-white">
            Recent requests
          </h2>
          <ul className="max-h-80 space-y-2 overflow-y-auto text-sm">
            {requests.map((r) => (
              <li
                key={r._id}
                className="rounded-xl border border-white/5 bg-night-950/80 px-3 py-2"
              >
                <Link
                  to={`/track/${r._id}`}
                  className="font-medium text-brand-300 hover:underline"
                >
                  {r.issueType}
                </Link>{" "}
                · {r.status}{" "}
                <span className="text-slate-500">
                  {r.user?.name} → {r.mechanic?.name || "—"}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-8 glass-card">
        <h2 className="mb-4 font-display text-lg font-semibold text-white">
          Users
        </h2>
        <ul className="grid gap-2 text-sm md:grid-cols-2">
          {users.map((u) => (
            <li
              key={u._id}
              className="rounded-xl border border-white/5 bg-night-950/60 px-3 py-2 text-slate-300"
            >
              {u.name} <span className="text-slate-500">{u.email}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Stat({ icon, label, value }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-night-900/60 px-4 py-3">
      <div className="text-brand-400">{icon}</div>
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="font-display text-xl font-bold text-white">{value}</p>
      </div>
    </div>
  );
}
