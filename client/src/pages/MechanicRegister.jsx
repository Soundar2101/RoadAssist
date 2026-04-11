import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext.jsx";
import { Wrench } from "lucide-react";

const CATS = [
  { id: "flat_tire", label: "Flat tire" },
  { id: "no_fuel", label: "No fuel" },
  { id: "engine_failure", label: "Engine" },
  { id: "battery", label: "Battery" },
  { id: "accident", label: "Accident" },
];

export default function MechanicRegister() {
  const nav = useNavigate();
  const { registerMechanic } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [shopName, setShopName] = useState("");
  const [phone, setPhone] = useState("");
  const [specialtyCategories, setSpecialtyCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  const toggleCat = (id) => {
    setSpecialtyCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await registerMechanic({
        name,
        email,
        password,
        phone,
        shopName,
        specialtyCategories,
        services: ["Roadside", "Towing"],
        lng: -74.006,
        lat: 40.7128,
      });
      toast.success("Account created — pending admin approval");
      nav("/mechanic");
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
        className="w-full max-w-lg glass-card"
      >
        <div className="mb-6 flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600">
            <Wrench className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-white">Partner signup</h1>
            <p className="text-xs text-slate-500">Specialties help route the right jobs</p>
          </div>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs text-slate-400">Your name</label>
              <input
                required
                className="mt-1 w-full rounded-xl border border-white/10 bg-night-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <label className="text-xs text-slate-400">Shop name</label>
              <input
                className="mt-1 w-full rounded-xl border border-white/10 bg-night-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
              />
            </div>
          </div>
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
            <label className="text-xs text-slate-400">Phone</label>
            <input
              className="mt-1 w-full rounded-xl border border-white/10 bg-night-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div>
            <label className="text-xs text-slate-400">Password</label>
            <input
              type="password"
              required
              minLength={6}
              className="mt-1 w-full rounded-xl border border-white/10 bg-night-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div>
            <p className="text-xs text-slate-400">Categories (filters incoming jobs)</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {CATS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => toggleCat(c.id)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    specialtyCategories.includes(c.id)
                      ? "bg-indigo-600 text-white"
                      : "border border-white/10 bg-night-950 text-slate-400 hover:border-white/20"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 py-2.5 font-display font-semibold text-white disabled:opacity-50"
          >
            {loading ? "…" : "Submit application"}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-slate-500">
          <Link to="/mechanic/login" className="text-indigo-400 hover:underline">
            Back to login
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
