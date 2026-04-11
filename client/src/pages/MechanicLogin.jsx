import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext.jsx";
import { Wrench } from "lucide-react";

export default function MechanicLogin() {
  const nav = useNavigate();
  const { loginMechanic } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await loginMechanic(email, password);
      toast.success("Welcome");
      nav("/mechanic");
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md glass-card"
      >
        <div className="mb-6 flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600">
            <Wrench className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-white">Mechanic login</h1>
            <p className="text-xs text-slate-500">RoadAssist partner</p>
          </div>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-xs text-slate-400">Email</label>
            <input
              type="email"
              required
              className="mt-1 w-full rounded-xl border border-white/10 bg-night-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="text-xs text-slate-400">Password</label>
            <input
              type="password"
              required
              className="mt-1 w-full rounded-xl border border-white/10 bg-night-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 py-2.5 font-display font-semibold text-white disabled:opacity-50"
          >
            {loading ? "…" : "Log in"}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-slate-500">
          New partner?{" "}
          <Link to="/mechanic/register" className="text-indigo-400 hover:underline">
            Register shop
          </Link>
        </p>
        <p className="mt-2 text-center text-xs">
          <Link to="/" className="text-slate-500 hover:text-slate-300">
            ← Home
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
