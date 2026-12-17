"use client";
import { useEffect, useRef, useState } from "react";
import Img from "./Img";
import { NAV, PACKAGES, ROOMS, type Prefill } from "./data";

const FIELDS = ["checkin", "checkout", "guests", "room", "pkg"] as const;

export default function Reserve() {
  const form = useRef<HTMLFormElement>(null);
  const [today, setToday] = useState<string>();
  const [err, setErr] = useState<{ checkin?: string; checkout?: string }>({});
  const [sent, setSent] = useState("");

  useEffect(() => {
    setToday(new Date().toISOString().slice(0, 10));
    const on = (e: Event) => {
      const d = (e as CustomEvent<Prefill>).detail;
      FIELDS.forEach((k) => {
        const el = form.current?.elements.namedItem(k) as HTMLInputElement | null;
        if (el && d[k]) el.value = d[k]!;
      });
      setErr({});
    };
    addEventListener("sankara:prefill", on);
    return () => removeEventListener("sankara:prefill", on);
  }, []);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const via = ((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)?.value;
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const x: typeof err = {};
    if (!d.checkin) x.checkin = "Choose the day you arrive.";
    if (!d.checkout) x.checkout = "Choose the day you leave.";
    else if (d.checkin && d.checkout <= d.checkin) x.checkout = "Pick a day after check in.";
    setErr(x);
    const bad = x.checkin ? "checkin" : x.checkout ? "checkout" : null;
    if (bad) { (form.current!.elements.namedItem(bad) as HTMLInputElement).focus(); return; }
    const nice = (s: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(s));
    const msg = [
      `Hello Sankara, I would like to stay from ${nice(d.checkin)} to ${nice(d.checkout)}.`,
      `Room: ${d.room}`, `Guests: ${d.guests}`, d.pkg !== "None" && `Package: ${d.pkg}`, d.name && `Name: ${d.name}`,
    ].filter(Boolean).join("\n");
    if (via === "email") location.href = `mailto:info@sankaraubud.com?subject=${encodeURIComponent("Stay request")}&body=${encodeURIComponent(msg)}`;
    else window.open(`https://wa.me/628113903339?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    setSent(via === "email" ? "Your email app has the request ready to send." : "WhatsApp has the request ready to send.");
  };

  return (
    <section id="reserve" className="sec dark res" tabIndex={-1}>
      <div className="res-main">
        <figure className="gate res-photo" data-gate=""><Img n="breakfast" alt="Floating breakfast in a private villa pool" sizes="(max-width: 900px) 92vw, 45vw" /></figure>
        <div className="res-side">
          <h2 data-lines>Tell us when you are coming</h2>
          <form ref={form} onSubmit={submit} noValidate autoComplete="off">
            <label>Check in<input type="date" name="checkin" min={today} aria-invalid={!!err.checkin} aria-describedby="e-in" /><em id="e-in" aria-live="polite">{err.checkin}</em></label>
            <label>Check out<input type="date" name="checkout" min={today} aria-invalid={!!err.checkout} aria-describedby="e-out" /><em id="e-out" aria-live="polite">{err.checkout}</em></label>
            <label>Room or villa<select name="room">{ROOMS.map((r) => <option key={r.id}>{r.name}</option>)}</select></label>
            <label>Guests<select name="guests" defaultValue="2">{[1, 2, 3, 4, 5, 6].map((n) => <option key={n}>{n}</option>)}</select></label>
            <label>Package<select name="pkg"><option>None</option>{PACKAGES.map((p) => <option key={p.id}>{p.name}</option>)}</select></label>
            <label>Your name<input type="text" name="name" autoComplete="name" placeholder="Full name…" /></label>
            <div className="res-go">
              <button className="btn" value="whatsapp">Request on WhatsApp</button>
              <button className="btn ghost" value="email">Request by Email</button>
            </div>
          </form>
          <p className="res-note" aria-live="polite">{sent || "The resort confirms rates and availability when it replies."}</p>
        </div>
      </div>
      <footer className="ft">
        <nav aria-label="Footer">{NAV.map(([id, l]) => <a key={id} href={`#${id}`}>{l}</a>)}</nav>
        <div className="ft-c">
          <a href="tel:+623618493515">+62&nbsp;361&nbsp;8493&nbsp;515</a>
          <a href="tel:+628113903339">+62&nbsp;811&nbsp;3903&nbsp;339</a>
          <a href="mailto:info@sankaraubud.com">info@sankaraubud.com</a>
        </div>
        <div className="ft-c">
          <a href="https://www.instagram.com/sankararesort/" target="_blank" rel="noopener noreferrer">Instagram</a>
          <a href="https://www.facebook.com/thesankararesort/" target="_blank" rel="noopener noreferrer">Facebook</a>
          <a href="https://www.youtube.com/watch?v=iubAprdiYtY" target="_blank" rel="noopener noreferrer">YouTube</a>
        </div>
      </footer>
    </section>
  );
}
