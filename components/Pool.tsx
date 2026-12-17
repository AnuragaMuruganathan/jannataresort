"use client";
import { useEffect, useRef, useState } from "react";
import Img from "./Img";
import type { PoolApi } from "./poolScene";

export default function Pool() {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<PoolApi | null>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let dead = false;
    const el = host.current!;
    const scroll = () => {
      const r = el.getBoundingClientRect(), h = innerHeight;
      api.current?.tilt(Math.min(1, Math.max(0, (h - r.top) / (h + r.height))));
    };
    // three.js is only fetched when the pool is one screen away
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      import("./poolScene").then(({ createPool }) => {
        if (dead) return;
        try { api.current = createPool(el, () => setLive(true)); scroll(); } catch { /* no WebGL: the photograph stays */ }
      });
    }, { rootMargin: "60% 0px" });
    io.observe(el);
    addEventListener("scroll", scroll, { passive: true });
    return () => { dead = true; io.disconnect(); removeEventListener("scroll", scroll); api.current?.destroy(); api.current = null; };
  }, []);

  return (
    <section id="pool" className="sec mist pool" tabIndex={-1}>
      <div className="pool-text">
        <h2 data-lines>Don’t grab hold of the water. Relax, and float.</h2>
        <div data-rise>
          <p>The infinity pool runs out from the lobby, lined in green stone and skirted by palms. Take a chair on the arched wooden sundeck and let the breeze do the rest.</p>
          <button type="button" className="btn" onClick={() => api.current?.drop()} disabled={!live}>Drop a Frangipani</button>
        </div>
        <figure className="gate pool-photo" data-gate="0.2">
          <Img n="poolside" alt="Sun loungers along the arched deck of the main pool at twilight" sizes="(max-width: 900px) 92vw, 30vw" />
        </figure>
      </div>
      <div className="gate pool-scene" data-gate="" data-no-zoom="1" role="img" aria-label="Frangipani flowers floating on a green stone pool. Moving the pointer ripples the water.">
        <Img n="villa" alt="" sizes="60vw" />
        <div ref={host} className="pool-gl" style={{ opacity: live ? 1 : 0 }} />
      </div>
    </section>
  );
}
