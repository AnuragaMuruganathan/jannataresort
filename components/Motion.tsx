"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { afterIntro } from "./introStage";

/* The resort's reveal: a photograph opens through the stepped outline of a candi bentar, then widens to its frame. */
export const gate = (half: number, s: number, top: number) => {
  const L = (n: number) => `calc(${50 - half}% + ${n * s}px)`, R = (n: number) => `calc(${50 + half}% + ${-n * s}px)`;
  const y = (n: number) => `calc(${top}% + ${n * s}px)`;
  return `polygon(${L(0)} 100%, ${L(0)} ${y(2)}, ${L(1)} ${y(2)}, ${L(1)} ${y(1)}, ${L(2)} ${y(1)}, ${L(2)} ${y(0)}, ${R(2)} ${y(0)}, ${R(2)} ${y(1)}, ${R(1)} ${y(1)}, ${R(1)} ${y(2)}, ${R(0)} ${y(2)}, ${R(0)} 100%)`;
};

export default function Motion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, SplitText);
    history.scrollRestoration = "manual";
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = still ? null : new Lenis({ lerp: 0.11, wheelMultiplier: 1 });
    const tick = (t: number) => lenis?.raf(t * 1000);
    if (lenis) { lenis.on("scroll", ScrollTrigger.update); gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0); }
    // Hold the page still while the intro plays.
    const intro = document.documentElement.dataset.stage === "run";
    if (intro) lenis?.stop();
    const offDone = afterIntro("done", () => lenis?.start());
    const inHero = (el: Element) => intro && !!el.closest("#top");

    const go = (hash: string, instant = false) => {
      const el = hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
      if (!el) return false;
      // A pinned section sits inside a spacer, which holds its true document position.
      const box = el.parentElement?.classList.contains("pin-spacer") ? el.parentElement : el;
      const y = Math.round(box.getBoundingClientRect().top + scrollY);
      if (lenis && !instant) lenis.scrollTo(y, { duration: 1.25, easing: (t) => 1 - Math.pow(1 - t, 4), lock: false });
      else if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
      else scrollTo(0, y);
      return true;
    };
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const h = a.getAttribute("href")!;
      if (go(h)) { e.preventDefault(); history.replaceState(null, "", h); document.getElementById(h.slice(1))?.focus({ preventScroll: true }); }
    };
    document.addEventListener("click", click);
    // Address bar or back/forward changes: land on the section itself, not where the browser guesses.
    const hash = () => { if (location.hash) requestAnimationFrame(() => go(location.hash, true)); };
    addEventListener("hashchange", hash);

    const ctx = gsap.context(() => {
      if (still) return;
      gsap.utils.toArray<HTMLElement>("[data-gate]").forEach((el) => {
        if (inHero(el)) return; // the parting gate of the intro is this frame's reveal
        const step = getComputedStyle(el).getPropertyValue("--s") ? parseFloat(getComputedStyle(el).getPropertyValue("--s")) : 14;
        const img = el.querySelector("img");
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 94%", toggleActions: "play none none none" }, delay: Number(el.dataset.gate || 0) });
        tl.fromTo(el, { clipPath: gate(9, 7, 26) }, { clipPath: gate(50, step, 0), duration: 1.35, ease: "expo.inOut", clearProps: "clipPath" });
        if (img && !el.dataset.noZoom) tl.fromTo(img, { scale: 1.16 }, { scale: 1, duration: 1.6, ease: "power3.out", clearProps: "transform" }, 0.15);
      });
      document.fonts.ready.then(() => ctx.add(() => {
        gsap.utils.toArray<HTMLElement>("[data-lines]").forEach((el) => {
          SplitText.create(el, {
            type: "lines", mask: "lines", autoSplit: true, linesClass: "ln",
            onSplit: (s) => {
              if (!inHero(el)) return gsap.from(s.lines, { yPercent: 112, duration: 1.05, stagger: 0.09, ease: "power4.out", scrollTrigger: { trigger: el, start: "top 97%", toggleActions: "play none none none" } });
              const tw = gsap.from(s.lines, { yPercent: 112, duration: 1.15, stagger: 0.1, ease: "power4.out", paused: true });
              afterIntro("open", () => gsap.delayedCall(0.55, () => { tw.play(); }));
              return tw;
            },
          });
        });
      }));
      gsap.utils.toArray<HTMLElement>("[data-rise]").forEach((el) => {
        gsap.from(el.children, { y: 22, opacity: 0, duration: 0.8, stagger: 0.08, ease: "power3.out", clearProps: "all", scrollTrigger: { trigger: el, start: "top 97%", toggleActions: "play none none none" } });
      });
      // Water line: each bar is drawn to its real travel time.
      gsap.from(".bar i", { scaleX: 0, duration: 1.1, stagger: 0.07, ease: "power3.out", scrollTrigger: { trigger: ".bars", start: "top 80%", toggleActions: "play none none none" } });
    });

    const load = () => { ScrollTrigger.refresh(); if (location.hash) go(location.hash, true); };
    if (document.readyState === "complete") setTimeout(load, 60); else addEventListener("load", load);
    return () => {
      document.removeEventListener("click", click); removeEventListener("load", load); removeEventListener("hashchange", hash); offDone();
      gsap.ticker.remove(tick); lenis?.destroy(); ctx.revert();
    };
  }, []);
  return null;
}
