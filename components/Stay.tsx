"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { AnimatePresence, LazyMotion, domAnimation } from "motion/react";
import * as m from "motion/react-m";
import Img from "./Img";
import { gate } from "./Motion";
import { ROOMS, prefill, type Zone } from "./data";

const ZONES: [Zone, string][] = [["pool", "Pool"], ["dining", "Dining"], ["bed", "Bedroom"], ["bed2", "Bedroom"], ["bath", "Bathroom"], ["balcony", "Balcony"]];
const VW = 13, VH = 11;
const place = (i: number, z: Zone) => {
  const p = ROOMS[i].plan, all = Object.values(p);
  const w = Math.max(...all.map((r) => r[0] + r[2])), h = Math.max(...all.map((r) => r[1] + r[3]));
  const ox = (VW - w) / 2, oy = (VH - h) / 2, r = p[z];
  return r ? { x: r[0] + ox, y: r[1] + oy, w: r[2], h: r[3], o: 1 } : { x: VW / 2, y: VH / 2, w: 0, h: 0, o: 0 };
};
const labelY = (p: { y: number; h: number }, n: number) => p.y + p.h / 2 + (n ? 0.5 : p.h < 1.8 ? 0.15 : -0.04);

export default function Stay() {
  const [i, setI] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [plan, setPlan] = useState(false);
  const svg = useRef<SVGSVGElement>(null), top = useRef<HTMLDivElement>(null), shown = useRef(0);
  const room = ROOMS[i];

  const pick = (n: number) => { if (n !== i) { setPrev(i); setI(n); } };
  const keys = (e: React.KeyboardEvent) => {
    const d = ({ ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as Record<string, number>)[e.key];
    if (!d) return;
    e.preventDefault();
    const n = (i + d + ROOMS.length) % ROOMS.length;
    pick(n);
    document.getElementById(`tab-${ROOMS[n].id}`)?.focus();
  };

  useEffect(() => {
    if (shown.current === i) return;
    shown.current = i;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches, d = still ? 0 : 1;
    // The plan redraws itself: the same walls slide and stretch to the next villa's real measurements.
    ZONES.forEach(([z], k) => {
      const p = place(i, z), g = svg.current!.querySelector(`[data-z="${z}"]`)!;
      const how = { duration: 0.95 * d, delay: k * 0.03 * d, ease: "expo.inOut", overwrite: true as const };
      gsap.to(g, { opacity: p.o, duration: 0.5 * d, overwrite: true });
      gsap.to(g.querySelector("rect"), { attr: { x: p.x, y: p.y, width: p.w, height: p.h }, ...how });
      g.querySelectorAll("text").forEach((t, n) => gsap.to(t, { attr: { x: p.x + p.w / 2, y: labelY(p, n) }, ...how }));
    });
    if (!still) gsap.fromTo(top.current, { clipPath: gate(6, 7, 30) }, { clipPath: gate(50, 20, 0), duration: 1.05, ease: "expo.inOut", clearProps: "clipPath" });
  }, [i]);

  return (
    <section id="stay" className={`sec dark stay${plan ? " plan-on" : ""}`} tabIndex={-1}>
      <div className="stay-left">
        <h2 data-lines>Four ways to stay</h2>
        <div role="tablist" aria-label="Rooms and villas" aria-orientation="vertical" className="tabs" onKeyDown={keys}>
          {ROOMS.map((r, n) => (
            <button type="button" key={r.id} id={`tab-${r.id}`} role="tab" aria-selected={n === i} aria-controls="stay-panel" tabIndex={n === i ? 0 : -1} onClick={() => pick(n)}>
              <span>{r.name}</span><span className="num">{r.size}&nbsp;m²</span>
            </button>
          ))}
        </div>
        <figure className="plan" id="stay-plan">
          <svg ref={svg} viewBox={`-.1 -.1 ${VW + 0.2} ${VH + 0.2}`} role="img" aria-label={`Room sizes of the ${room.name}, drawn to scale`}>
            {ZONES.map(([z, label]) => {
              const p = place(0, z), d = room.plan[z], flat = d && d[3] < 1.8;
              return (
                <g key={z} data-z={z} className={`z z-${z}`} opacity={p.o}>
                  <rect x={p.x} y={p.y} width={p.w} height={p.h} />
                  <text x={p.x + p.w / 2} y={labelY(p, 0)}>{label}</text>
                  <text className="dim" x={p.x + p.w / 2} y={labelY(p, 1)}>{d && !flat ? `${d[2]} × ${d[3]} m` : ""}</text>
                </g>
              );
            })}
          </svg>
          <figcaption>Sizes are to scale. The arrangement is illustrative.</figcaption>
        </figure>
      </div>
      <div id="stay-panel" role="tabpanel" aria-labelledby={`tab-${room.id}`} className="stay-right">
        <div className="stay-photo gate" data-gate="" data-no-zoom="1">
          {prev !== null ? <Img key={`p${prev}`} n={ROOMS[prev].img} alt="" sizes="60vw" /> : null}
          <div className="stay-top gate" ref={top} key={room.id}><Img n={room.img} alt={room.alt} sizes="(max-width: 900px) 92vw, 60vw" /></div>
        </div>
        <LazyMotion features={domAnimation}>
          <AnimatePresence mode="wait" initial={false}>
            <m.div key={room.id} className="stay-info" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }}>
              <div><h3>{room.name}</h3><p>{room.text}</p></div>
              <ul>{room.has.map((h) => <li key={h}>{h}</li>)}</ul>
              <div className="stay-go">
                <a href="#reserve" className="btn" onClick={() => prefill({ room: room.name })}>Book This {room.name.includes("Villa") ? "Villa" : "Room"}</a>
                <button type="button" className="btn ghost plan-toggle" aria-controls="stay-plan" aria-pressed={plan} onClick={() => setPlan((v) => !v)}>{plan ? "Photo" : "Floor Plan"}</button>
              </div>
            </m.div>
          </AnimatePresence>
        </LazyMotion>
      </div>
    </section>
  );
}
