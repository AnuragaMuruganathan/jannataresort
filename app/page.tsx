import Motion from "@/components/Motion";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import { Resort, Wellness, Packages, Location } from "@/components/Sections";
import Pool from "@/components/Pool";
import Stay from "@/components/Stay";
import Dining from "@/components/Dining";
import Activities from "@/components/Activities";
import Reserve from "@/components/Reserve";
import Intro from "@/components/Intro";

export default function Page() {
  return (
    <>
      <a className="skip" href="#resort">Skip to Content</a>
      <Header />
      <main>
        <Hero />
        <Resort />
        <Pool />
        <Stay />
        <Wellness />
        <Dining />
        <Activities />
        <Packages />
        <Location />
        <Reserve />
      </main>
      <Intro />
      <Motion />
    </>
  );
}
