"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Img from "./Img";
import { ACTIVITIES } from "./data";

/* Desktop: a curved wall of photographs that turns as you scroll. Touch and narrow screens: a native swipe row. */
export default function Activities() {
  const sec = useRef<HTMLElement>(null), st = useRef<ScrollTrigger | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)", () => {
      const cards = gsap.utils.toArray<HTMLElement>(".act", sec.current), n = cards.length;
      sec.current!.classList.add("curved");
      const draw = (p: number) => {
        const c = p * (n - 1), w = cards[0].offsetWidth, R = w * 1.72, A = 40;
        cards.forEach((el, i) => {
          // The wall is a closed loop, so both sides are always filled
          const d = ((((i - c + n / 2) % n) + n) % n) - n / 2, a = (d * A * Math.PI) / 180;
          el.style.transform = `translate3d(${Math.sin(a) * R}px,0,${(Math.cos(a) - 1) * R * 0.9}px) rotateY(${d * A * 0.8}deg)`;
          el.style.setProperty("--f", Math.max(0, 1 - Math.abs(d)).toFixed(3));
          el.style.visibility = Math.abs(d) > 1.95 ? "hidden" : "";
        });
      };
      const o = { p: 0 };
      draw(0);
      const tween = gsap.to(o, {
        p: 1, ease: "none", onUpdate: () => draw(o.p),
        scrollTrigger: {
          trigger: sec.current, start: "top top", end: () => "+=" + innerHeight * 2.2, pin: true, scrub: 0.6, invalidateOnRefresh: true,
          snap: { snapTo: 1 / (n - 1), duration: { min: 0.2, max: 0.5 }, ease: "power2.inOut" }, onRefresh: () => draw(o.p),
        },
      });
      st.current = tween.scrollTrigger!;
      return () => { st.current = null; sec.current?.classList.remove("curved"); cards.forEach((c) => c.removeAttribute("style")); };
    });
    return () => mm.revert();
  }, []);

  const face = (i: number) => {
    const s = st.current;
    if (s) window.scrollTo({ top: s.start + ((s.end - s.start) * i) / (ACTIVITIES.length - 1), behavior: "smooth" });
  };

  return (
    <section id="activities" ref={sec} className="sec dark acts" tabIndex={-1}>
      <div className="acts-head">
        <h2 data-lines>Learn it from the people who live it</h2>
        <p>Dance, cook and weave with the resort’s own team. Most sessions run in the afternoon, after lunch.</p>
      </div>
      <ul className="wall">
        {ACTIVITIES.map((a, i) => (
          <li key={a.name} className="act" onClick={() => face(i)}>
            <div className="act-img"><Img n={a.img} alt={a.alt} sizes="(max-width: 900px) 80vw, 480px" /></div>
            <h3>{a.name}</h3>
            <p>{a.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
