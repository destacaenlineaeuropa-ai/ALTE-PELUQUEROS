import React, { useEffect, useRef, useState } from "react";
import { Award, Users, Star, Sparkles } from "lucide-react";

function useCountUp(target, duration = 1600) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    const node = ref.current;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const start = performance.now();
          const tick = (t) => {
            const elapsed = t - start;
            const progress = Math.min(1, elapsed / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            setVal(eased * target);
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          obs.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [target, duration]);

  return [ref, val];
}

function StatCard({ target, decimals = 0, suffix = "", prefix = "", label, icon: Icon, testid }) {
  const [ref, val] = useCountUp(target);
  const display = decimals > 0 ? val.toFixed(decimals) : Math.round(val).toString();

  return (
    <div
      ref={ref}
      data-testid={testid}
      className="group relative cursor-default px-4 py-4 rounded-xl transition-all duration-500 hover:bg-gold/5"
    >
      <span className="absolute inset-0 rounded-xl border border-transparent group-hover:border-gold/30 transition-colors duration-500" />
      <div className="relative flex items-center gap-3 justify-center">
        <Icon size={18} className="text-gold/70 group-hover:text-gold group-hover:scale-110 transition-all duration-500" />
        <div className="font-display text-2xl md:text-4xl text-gold tracking-tight tabular-nums">
          {prefix}
          {display}
          {suffix}
        </div>
      </div>
      <div className="text-[0.65rem] uppercase tracking-widest2 text-ash mt-2 group-hover:text-bone transition-colors duration-500">
        {label}
      </div>
      <div className="h-px w-0 group-hover:w-12 bg-gold mt-2 mx-auto transition-all duration-700" />
    </div>
  );
}

export default function AnimatedStats() {
  return (
    <section className="bg-black/85 border-y border-white/10 backdrop-blur-md" data-testid="stats-section">
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-8 grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-6 text-center">
        <StatCard target={20} suffix="+" label="años de oficio" icon={Award} testid="stat-years" />
        <StatCard target={4} label="estilistas senior" icon={Users} testid="stat-stylists" />
        <StatCard target={4.7} decimals={1} suffix="★" label="valoración Google" icon={Star} testid="stat-rating" />
        <StatCard target={100} suffix="%" label="productos premium" icon={Sparkles} testid="stat-premium" />
      </div>
    </section>
  );
}
