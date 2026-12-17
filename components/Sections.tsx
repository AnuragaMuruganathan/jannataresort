"use client";
import Img from "./Img";
import { DISTANCES, PACKAGES, prefill } from "./data";

export function Resort() {
  return (
    <section id="resort" className="sec light resort" tabIndex={-1}>
      <figure className="gate r-main" data-gate=""><Img n="garden" alt="Stepping stones through the resort garden, lit by candles at dusk" sizes="(max-width: 900px) 92vw, 55vw" /></figure>
      <div className="r-text">
        <h2 data-lines>Thirty rooms in a garden of rare trees</h2>
        <div data-rise>
          <p>The Sankara sits in Kumbuh, a traditional village in Mas. Frangipani, mangosteen, coconut and red palm grow around its Balinese-styled rooms and villas.</p>
          <dl>
            <div><dt>Monkey Forest</dt><dd className="num">10 min</dd></div>
            <div><dt>Ubud Palace</dt><dd className="num">15 min</dd></div>
            <div><dt>Bali airport</dt><dd className="num">90 min</dd></div>
          </dl>
        </div>
      </div>
      <figure className="gate r-a" data-gate="0.12"><Img n="offering" alt="Women in Balinese dress preparing an offering on stone steps" sizes="(max-width: 900px) 45vw, 22vw" /></figure>
      <figure className="gate r-b" data-gate="0.24"><Img n="balcony" alt="A private balcony looking into coconut palms" sizes="(max-width: 900px) 45vw, 22vw" /></figure>
    </section>
  );
}

export function Wellness() {
  return (
    <section id="wellness" className="sec light well" tabIndex={-1}>
      <div className="well-ring">
        <i aria-hidden="true" /><i aria-hidden="true" />
        <figure><Img n="yoga" alt="Yoga mats arranged around a flower mandala on the round pavilion floor" sizes="(max-width: 900px) 80vw, 40vw" /></figure>
      </div>
      <div className="well-text">
        <h2 data-lines>A round floor, a grass roof and nowhere to be</h2>
        <div className="well-pair" data-rise>
          <article>
            <h3>Rooftop Yoga Pavilion</h3>
            <p>A circular floor under a cone of grass, above the rice field. Daily yoga is complimentary for guests.</p>
            <p className="fact num">08:00 to 09:00, up to 10 people</p>
          </article>
          <article>
            <h3>Radha Spa</h3>
            <p>Designed as a shrine of wellbeing. Try Coconut Secret Beauty, a long ritual built on fresh coconut.</p>
            <p className="fact num">2&nbsp;hr 30&nbsp;min, IDR&nbsp;750,000++ per person</p>
          </article>
        </div>
        <div className="well-pics">
          <figure className="gate" data-gate="0.1"><Img n="spabath" alt="Flower bath beside the treatment beds at Radha Spa" sizes="(max-width: 900px) 45vw, 28vw" /></figure>
          <figure className="gate" data-gate="0.22"><Img n="spa" alt="A therapist giving a massage in an open garden room" sizes="(max-width: 900px) 45vw, 22vw" /></figure>
        </div>
        <a href="#reserve" className="btn">Book a Treatment</a>
      </div>
    </section>
  );
}

export function Packages() {
  return (
    <section id="packages" className="sec light packs" tabIndex={-1}>
      <div className="packs-head">
        <h2 data-lines>Stay for a reason</h2>
        <p>Flexible cancellation, a best rate guarantee and free benefits with a minimum stay.</p>
      </div>
      <div className="packs-row">
        {PACKAGES.map((p, i) => (
          <a key={p.id} href="#reserve" className="pack" onClick={() => prefill({ pkg: p.name })}>
            <figure className="gate" data-gate={i * 0.12}><Img n={p.img} alt={p.alt} sizes="(max-width: 900px) 92vw, 31vw" /></figure>
            <h3>{p.name}</h3>
            <p>{p.text}</p>
            <span className="go">Ask About {p.name}</span>
          </a>
        ))}
      </div>
    </section>
  );
}

export function Location() {
  return (
    <section id="location" className="sec mist loc" tabIndex={-1}>
      <div className="loc-text">
        <h2 data-lines>How far you are from everything</h2>
        <ol className="bars">
          {DISTANCES.map(([n, m]) => (
            <li key={n}><span>{n}</span><span className="bar" aria-hidden="true"><i style={{ width: `${(m / 95) * 100}%` }} /></span><span className="num">{m}&nbsp;min</span></li>
          ))}
        </ol>
      </div>
      <div className="loc-side">
        <figure className="gate" data-gate="0.1"><Img n="aerial" alt="Thatched villa roofs and the pool seen over the palm canopy" sizes="(max-width: 900px) 92vw, 42vw" /></figure>
        <div className="loc-foot">
          <address>Banjar Kumbuh, Desa Mas, Ubud,<br />Gianyar, Bali 80571, Indonesia</address>
          <a className="btn" href="https://www.google.com/maps/search/?api=1&query=The%20Sankara%20Resort%20%26%20Spa%2C%20Kumbuh%2C%20Ubud" target="_blank" rel="noopener noreferrer">Open in Google Maps</a>
        </div>
      </div>
    </section>
  );
}
