import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext.jsx";
import { Car } from "lucide-react";

export default function CustomerRegister() {
  const nav = useNavigate();
  const { registerCustomer } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await registerCustomer({ name, email, password, phone });
      toast.success("Account created");
      nav("/app");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md glass-card"
      >
        <div className="mb-6 flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-indigo-600">
            <Car className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-white">Create account</h1>
            <p className="text-xs text-slate-500">Start getting roadside help</p>
          </div>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-xs text-slate-400">Name</label>
            <input
              required
              className="mt-1 w-full rounded-xl border border-white/10 bg-night-950 px-3 py-2 text-sm text-white focus:border-brand-500 focus:outline-none"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <label className="text-xs text-slate-400">Email</label>
            <input
              type="email"
              required
              className="mt-1 w-full rounded-xl border border-white/10 bg-night-950 px-3 py-2 text-sm text-white focus:border-brand-500 focus:outline-none"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="text-xs text-slate-400">Phone</label>
            <input
              className="mt-1 w-full rounded-xl border border-white/10 bg-night-950 px-3 py-2 text-sm text-white focus:border-brand-500 focus:outline-none"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div>
            <label className="text-xs text-slate-400">Password (min 6)</label>
            <input
              type="password"
              required
              minLength={6}
              className="mt-1 w-full rounded-xl border border-white/10 bg-night-950 px-3 py-2 text-sm text-white focus:border-brand-500 focus:outline-none"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-brand-500 to-teal-500 py-2.5 font-display font-semibold text-night-950 disabled:opacity-50"
          >
            {loading ? "…" : "Register"}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-slate-500">
          Have an account?{" "}
          <Link to="/customer/login" className="text-brand-400 hover:underline">
            Log in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
