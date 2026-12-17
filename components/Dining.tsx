"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Img from "./Img";

const clock = (h: number) => `${String(Math.floor(h)).padStart(2, "0")}:${h % 1 ? "30" : "00"}`;
const meal = (h: number) => (h < 11 ? "Breakfast" : h < 17 ? "Lunch" : "Dinner");
const OPEN = 7, CLOSE = 23;

/* Scrolling carries the restaurant through its day: the section holds while the hour runs from breakfast to the last lanterns. */
export default function Dining() {
  const [h, setH] = useState(OPEN);
  const sec = useRef<HTMLElement>(null), night = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = sec.current!, mask = night.current!;
    const paint = (p: number) => {
      const hour = OPEN + p * (CLOSE - OPEN);
      // Evening crosses the room as a soft edge between 17:00 and 20:00.
      const dusk = Math.min(1, Math.max(0, (hour - 17) / 3));
      mask.style.setProperty("--d", `${dusk * 140}%`);
      el.classList.toggle("is-night", dusk > 0.5);
      setH(Math.round(hour * 2) / 2);
    };
    paint(0);
    const mm = gsap.matchMedia();
    // Held in place while the hours pass.
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const st = ScrollTrigger.create({
        trigger: el, start: "top top", end: () => "+=" + innerHeight * 1.5, pin: true, scrub: 0.5, anticipatePin: 1,
        invalidateOnRefresh: true, onUpdate: (s) => paint(s.progress),
      });
      return () => st.kill();
    });
    // Reduced motion: no pinning, the hour simply follows the section through the window.
    mm.add("(prefers-reduced-motion: reduce)", () => {
      const st = ScrollTrigger.create({ trigger: el, start: "top 60%", end: "bottom 40%", onUpdate: (s) => paint(s.progress) });
      return () => st.kill();
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="dining" ref={sec} className="sec dining" tabIndex={-1}>
      <div className="dining-head">
        <h2 data-lines>The Kumbuh Restaurant</h2>
        <p>Forty seats on the second floor above the lobby, where the sunset view is second to none. Balinese specialities share the menu with western cuisine.</p>
      </div>
      <div className="gate dining-photo" data-gate="">
        <Img n="day" alt="The Kumbuh Restaurant set for lunch under its woven roof" sizes="96vw" />
        <div className="dining-night" ref={night}>
          <Img n="night" alt="The same dining room lit by lanterns after dark" sizes="96vw" />
        </div>
      </div>
      <div className="hours">
        <p className="clock num" aria-hidden="true"><b>{clock(h)}</b>{meal(h)}</p>
        <p className="hours-note">Open 07:00 to 23:00 for breakfast, lunch and dinner.</p>
        <a href="#reserve" className="btn">Reserve a Table</a>
      </div>
    </section>
  );
}
