import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Car, Wrench, MapPin, Zap } from "lucide-react";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "../components/LanguageSwitcher.jsx";

export default function Landing() {
  const { t } = useTranslation();
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-brand-900/20 via-night-950 to-indigo-950/40" />
      <div className="pointer-events-none absolute -left-32 top-20 h-96 w-96 rounded-full bg-brand-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-indigo-500/15 blur-3xl" />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-indigo-600 shadow-lg shadow-brand-900/50">
            <Car className="h-6 w-6 text-white" />
          </div>
          <span className="font-display text-xl font-bold tracking-tight text-white">
            RoadAssist
          </span>
        </div>
        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          <Link
            to="/mechanic/login"
            className="hidden rounded-full border border-white/10 px-4 py-2 text-sm text-slate-200 hover:bg-white/5 sm:inline"
          >
            Mechanics
          </Link>
          <Link
            to="/customer/login"
            className="rounded-full bg-gradient-to-r from-brand-500 to-teal-400 px-5 py-2 text-sm font-semibold text-night-950 shadow-lg shadow-brand-900/30"
          >
            {t("login")}
          </Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto grid max-w-6xl gap-12 px-6 pb-24 pt-8 md:grid-cols-2 md:items-center md:pt-16">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-brand-300">
            <Zap className="h-3.5 w-3.5" /> Live tracking · Socket.IO
          </p>
          <h1 className="font-display text-4xl font-extrabold leading-tight text-white md:text-5xl">
            Help is{" "}
            <span className="bg-gradient-to-r from-brand-300 to-indigo-300 bg-clip-text text-transparent">
              on the way
            </span>
            .
          </h1>
          <p className="mt-4 max-w-lg text-lg text-slate-400">
            {t("tagline")}. Request roadside assistance, see mechanics nearby,
            and track your rescue in real time — like Uber, for breakdowns.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              to="/customer/register"
              className="inline-flex items-center justify-center rounded-2xl bg-white px-6 py-3 font-display font-semibold text-night-950 shadow-xl transition hover:scale-[1.02]"
            >
              Get started
            </Link>
            <Link
              to="/admin/login"
              className="inline-flex items-center justify-center rounded-2xl border border-white/15 px-6 py-3 text-sm font-medium text-slate-200 hover:bg-white/5"
            >
              Admin
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15, duration: 0.6 }}
          className="relative"
        >
          <div className="gradient-border rounded-3xl p-[1px]">
            <div className="glass-card relative overflow-hidden rounded-3xl">
              <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-brand-500/30 blur-2xl" />
              <div className="relative grid gap-4">
                <Feature
                  icon={<MapPin className="h-5 w-5" />}
                  title="Geo-matched dispatch"
                  desc="Nearby mechanics get your request instantly."
                />
                <Feature
                  icon={<Wrench className="h-5 w-5" />}
                  title="Issue categories"
                  desc="Flat tire, fuel, battery, engine, accident help."
                />
                <Feature
                  icon={<Car className="h-5 w-5" />}
                  title="Live ETA & chat"
                  desc="Private room per job with AI cost estimates."
                />
              </div>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}

function Feature({ icon, title, desc }) {
  return (
    <div className="flex gap-4 rounded-2xl border border-white/5 bg-night-950/60 p-4">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-500/15 text-brand-300">
        {icon}
      </div>
      <div>
        <p className="font-display font-semibold text-white">{title}</p>
        <p className="text-sm text-slate-500">{desc}</p>
      </div>
    </div>
  );
}
