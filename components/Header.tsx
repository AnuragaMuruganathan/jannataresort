"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, LazyMotion, domAnimation } from "motion/react";
import * as m from "motion/react-m";
import { NAV } from "./data";

export default function Header() {
  const [on, setOn] = useState("top");
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setOn(e.target.id)), { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("section[id]").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); btn.current?.focus(); } };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [open]);

  return (
    <header className="hd">
      <a href="#top" className="logo" aria-label="The Sankara Resort and Spa, back to top" onClick={() => setOpen(false)}>
        <img src="/img/logo.png" width={397} height={199} alt="The Sankara Resort & Spa" fetchPriority="high" />
      </a>
      <nav aria-label="Main" className="nav">
        {NAV.map(([id, label]) => <a key={id} href={`#${id}`} aria-current={on === id ? "true" : undefined}>{label}</a>)}
      </nav>
      <a href="#reserve" className="btn hd-book">Book a Stay</a>
      <button ref={btn} className="burger" aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((o) => !o)}>
        <span /><span />
      </button>
      <LazyMotion features={domAnimation}>
        <AnimatePresence>
          {open ? (
            <m.nav id="menu" className="menu" aria-label="Mobile" initial={{ clipPath: "inset(0 0 100% 0)" }} animate={{ clipPath: "inset(0 0 0% 0)" }} exit={{ clipPath: "inset(0 0 100% 0)" }} transition={{ duration: 0.45, ease: [0.76, 0, 0.24, 1] }}>
              {NAV.map(([id, label], i) => (
                <m.a key={id} href={`#${id}`} onClick={() => setOpen(false)} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 + i * 0.035 }}>{label}</m.a>
              ))}
              <a href="#reserve" className="btn" onClick={() => setOpen(false)}>Book a Stay</a>
            </m.nav>
          ) : null}
        </AnimatePresence>
      </LazyMotion>
    </header>
  );
}
