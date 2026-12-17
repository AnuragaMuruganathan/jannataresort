"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { setStage } from "./introStage";

/* Arrival: the logo, a thread of light down the middle, then the screen parts like a candi bentar
   (the split gate at a Balinese entrance) and you step through onto the pool. */
export default function Intro() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const d = document.documentElement, el = root.current!;
    if (d.dataset.stage !== "run") return;
    el.style.animation = "none";
    // Hold the page still without touching overflow, so scroll measurements stay true.
    const block = (e: Event) => e.preventDefault();
    const keys = (e: KeyboardEvent) => { if ([" ", "PageDown", "PageUp", "ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) e.preventDefault(); };
    const opts = { passive: false } as const;
    addEventListener("wheel", block, opts); addEventListener("touchmove", block, opts); addEventListener("keydown", keys);
    const release = () => { removeEventListener("wheel", block); removeEventListener("touchmove", block); removeEventListener("keydown", keys); };
    const q = (s: string) => el.querySelector(s);
    const hero = document.querySelector(".hero-frame img");
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: () => {
          try { sessionStorage.setItem("sankara-intro", "1"); } catch {}
          release();
          setStage("done");
        },
      });
      tl.fromTo(q(".intro-mark"), { clipPath: "inset(100% 0% 0% 0%)", y: 26 }, { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 0.95 }, 0.15)
        .fromTo(q(".intro-seam"), { scaleY: 0 }, { scaleY: 1, duration: 0.6, ease: "power2.inOut" }, 0.6)
        .to(q(".intro-mark"), { opacity: 0, y: -18, duration: 0.4, ease: "power2.in" }, 1.1)
        .call(() => setStage("open"), [], 1.25)
        .to(q(".intro-l"), { xPercent: -101, duration: 1.3, ease: "expo.inOut" }, 1.2)
        .to(q(".intro-r"), { xPercent: 101, duration: 1.3, ease: "expo.inOut" }, 1.2)
        .to(q(".intro-seam"), { opacity: 0, duration: 0.35, ease: "none" }, 1.3);
      if (hero) tl.fromTo(hero, { scale: 1.14 }, { scale: 1, duration: 2, clearProps: "transform" }, 1.25);
      tl.from(".hero-side > *", { y: 24, opacity: 0, duration: 0.85, stagger: 0.1, clearProps: "all" }, 1.85);
    });
    return () => { ctx.revert(); release(); };
  }, []);

  return (
    <div className="intro" ref={root} aria-hidden="true">
      <i className="intro-l" />
      <i className="intro-r" />
      <span className="intro-seam" />
      <div className="intro-mark"><img src="/img/logo.png" width={397} height={199} alt="" /></div>
    </div>
  );
}
