import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import s1 from "@/assets/street-1.jpg";
import s2 from "@/assets/street-2.jpg";
import s3 from "@/assets/street-3.jpg";
import s4 from "@/assets/street-4.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Exhaust — a street that erodes as you walk" },
      { name: "description", content: "Zoom forward through a Chinese oil-town street as it decays into dust. Inspired by Xin Liu's Exhaust." },
      { property: "og:title", content: "Exhaust — a street that erodes as you walk" },
      { property: "og:description", content: "Zoom forward through a street as it decays into nothing." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const LAYERS = [s1, s2, s3, s4];

const FACTS = [
  { at: 0.08, zh: "新疆 · 油城", text: "Oil towns are built on a resource that runs out. When the wells dry, the city follows." },
  { at: 0.2, zh: "塑料", text: "Only about 9% of all plastic ever made has been recycled. The rest is buried, burned, or drifting." },
  { at: 0.32, zh: "空气", text: "Air pollution is linked to roughly 7 million premature deaths every year." },
  { at: 0.44, zh: "冷湖镇", text: "Lenghu, Qinghai: once home to 20,000 oil workers. Today, mostly mud-brick ruins in the wind." },
  { at: 0.56, zh: "垃圾", text: "The world produces over 2 billion tonnes of municipal waste a year — set to rise 70% by 2050." },
  { at: 0.68, zh: "沙漠化", text: "Desertification and drought degrade around 12 million hectares of land each year." },
  { at: 0.8, zh: "温度", text: "Each of the last ten years ranks among the hottest ever recorded." },
];

const LINKS = [
  { label: "UN Environment Programme", href: "https://www.unep.org/" },
  { label: "NASA — Climate Change", href: "https://science.nasa.gov/climate-change/" },
  { label: "IPCC Reports", href: "https://www.ipcc.ch/" },
  { label: "Ellen MacArthur Foundation — Circular Economy", href: "https://www.ellenmacarthurfoundation.org/" },
  { label: "Plastic Pollution Coalition", href: "https://www.plasticpollutioncoalition.org/" },
  { label: "Shellworks — Vivomer", href: "https://www.shellworks.com/" },
];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function Index() {
  const [p, setP] = useState(0);
  const target = useRef(0);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 100 : 1);
      // pinch-out (ctrlKey, negative delta) or scroll up = go forward
      const dir = e.ctrlKey ? -dy * 6 : -dy;
      target.current = clamp(target.current + dir * 0.00035);
    };
    let t0 = 0;
    const onTouchStart = (e: TouchEvent) => (t0 = (e.touches[0]?.clientY ?? 0));
    const onTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      const y = (e.touches[0]?.clientY ?? 0);
      target.current = clamp(target.current + (y - t0) * 0.0012);
      t0 = y;
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    let raf = 0;
    const tick = () => {
      setP((cur) => {
        const n = cur + (target.current - cur) * 0.08;
        return Math.abs(n - cur) < 0.00005 ? target.current : n;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
    };
  }, []);

  const journey = clamp(p / 0.88); // street phase
  const stage = journey * (LAYERS.length - 1);
  const white = clamp((p - 0.82) / 0.1);
  const ending = clamp((p - 0.93) / 0.05);
  const shake = journey > 0.3 ? Math.sin(p * 900) * journey * 2 : 0;

  return (
    <div ref={ref} className="exhaust-stage fixed inset-0 overflow-hidden select-none">
      {/* street layers */}
      <div className="absolute inset-0" style={{ transform: `translate(${shake}px, ${shake * 0.6}px)` }}>
        {LAYERS.map((src, i) => {
          const d = stage - i;
          const opacity = i === 0 ? clamp(1 - d) : clamp(1 - Math.abs(d));
          const scale = 1 + clamp(d + 1, 0, 2.2) * 0.55;
          if (opacity <= 0.001) return null;
          return (
            <img
              key={src}
              src={src}
              alt=""
              width={1920}
              height={1088}
              className="absolute inset-0 h-full w-full object-cover"
              style={{
                opacity,
                transform: `scale(${scale})`,
                filter: `saturate(${1 - journey * 0.8}) contrast(${1 + journey * 0.15}) blur(${journey * journey * 3}px)`,
              }}
            />
          );
        })}
      </div>

      {/* grain + dust */}
      <div className="exhaust-grain absolute inset-0 pointer-events-none" style={{ opacity: 0.15 + journey * 0.5 }} />
      <div className="exhaust-dust absolute inset-0 pointer-events-none" style={{ opacity: journey }} />
      <div className="exhaust-vignette absolute inset-0 pointer-events-none" style={{ opacity: 1 - white }} />

      {/* checkpoint text */}
      {FACTS.map((f) => {
        const o = clamp(1 - Math.abs(p - f.at) / 0.045);
        if (o <= 0) return null;
        return (
          <div
            key={f.at}
            className="absolute inset-0 flex items-center justify-center px-6 pointer-events-none"
            style={{ opacity: o, transform: `scale(${0.9 + o * 0.1})`, filter: `blur(${(1 - o) * 6}px)` }}
          >
            <div className="exhaust-card max-w-xl text-center">
              <div className="font-display text-5xl md:text-7xl text-exhaust-red">{f.zh}</div>
              <p className="mt-4 font-mono text-sm md:text-base leading-relaxed text-exhaust-ink">{f.text}</p>
            </div>
          </div>
        );
      })}

      {/* whiteout */}
      <div className="absolute inset-0 bg-background pointer-events-none" style={{ opacity: white }} />

      {/* intro hint */}
      <div
        className="absolute bottom-10 left-0 right-0 text-center font-mono text-xs uppercase tracking-[0.3em] text-exhaust-ink pointer-events-none"
        style={{ opacity: clamp(1 - p * 25) }}
      >
        <div className="font-display text-6xl normal-case tracking-normal">Exhaust · 排放</div>
        <div className="mt-3">zoom in / scroll to walk forward</div>
      </div>

      {/* progress */}
      <div className="absolute left-6 top-6 font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground" style={{ opacity: 1 - ending }}>
        {Math.round(p * 100).toString().padStart(3, "0")} / 100
      </div>

      {/* ending */}
      {ending > 0 && (
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center" style={{ opacity: ending }}>
          <p className="font-display text-3xl md:text-5xl max-w-3xl leading-tight text-foreground">
            This is not the future of one town. It is the future of every place we refuse to care for.
          </p>
          <p className="mt-6 font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">learn · act · repair</p>
          <ul className="mt-8 grid gap-2 md:grid-cols-2">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} target="_blank" rel="noreferrer" className="exhaust-link font-mono text-sm">
                  {l.label} ↗
                </a>
              </li>
            ))}
          </ul>
          <button onClick={() => (target.current = 0)} className="mt-10 font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground hover:text-foreground">
            ← walk back
          </button>
        </div>
      )}
    </div>
  );
}
