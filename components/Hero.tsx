"use client";
import { useEffect, useRef, useState } from "react";
import Img from "./Img";
import { prefill } from "./data";
import { startWater } from "./water";
import { afterIntro } from "./introStage";

export default function Hero() {
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [today, setToday] = useState<string>();
  const [live, setLive] = useState(false);

  useEffect(() => {
    setToday(new Date().toISOString().slice(0, 10));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stop: (() => void) | undefined, id = 0;
    // The water wakes once the gate has opened, so the intro keeps the GPU to itself.
    const off = afterIntro("open", () => { id = window.setTimeout(() => { stop = startWater(canvas.current!, frame.current!, () => setLive(true)); }, 300); });
    return () => { off(); clearTimeout(id); stop?.(); };
  }, []);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    prefill(Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>);
    document.querySelector<HTMLAnchorElement>(".hd-book")?.click();
  };

  return (
    <section id="top" className="sec dark hero" tabIndex={-1}>
      <div className="hero-frame gate" ref={frame} data-gate="0.1" data-no-zoom="1">
        <Img n="hero" eager alt="The Sankara's infinity pool at dusk, ringed by palms, sun loungers and the lantern-lit restaurant" sizes="96vw" />
        <canvas ref={canvas} aria-hidden="true" style={{ opacity: live ? 1 : 0 }} />
      </div>
      <div className="hero-row">
        <h1 data-lines>An Ubud tropical living</h1>
        <div className="hero-side">
          <p>Thirty rooms and pool villas in a palm garden in the village of Kumbuh, 15 minutes from the centre of Ubud.</p>
          <form className="avail" onSubmit={submit} autoComplete="off">
            <label>Check in<input type="date" name="checkin" min={today} /></label>
            <label>Check out<input type="date" name="checkout" min={today} /></label>
            <label>Guests<select name="guests" defaultValue="2">{[1, 2, 3, 4, 5, 6].map((n) => <option key={n}>{n}</option>)}</select></label>
            <button className="btn">Plan Your Stay</button>
          </form>
        </div>
      </div>
    </section>
  );
}
