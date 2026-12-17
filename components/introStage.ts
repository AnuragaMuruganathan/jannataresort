/* Shared timing for the opening sequence.
   The page head marks <html data-stage="run"> before first paint when the intro will play;
   the Intro component moves it to "open" when the gate starts to part and "done" when it has cleared. */
export type Stage = "open" | "done";

export const STAGE_SCRIPT = `try{var d=document.documentElement,f=location.search.indexOf("intro")>-1;if(f||(!sessionStorage.getItem("sankara-intro")&&!matchMedia("(prefers-reduced-motion: reduce)").matches)){d.classList.add("has-intro");d.dataset.stage="run";setTimeout(function(){if(d.dataset.stage!=="done"){d.dataset.stage="done";d.classList.remove("has-intro");dispatchEvent(new Event("sankara:open"));dispatchEvent(new Event("sankara:done"))}},7000)}}catch(e){}`;

/** Runs fn once the intro has reached the given stage, or straight away when there is no intro. */
export function afterIntro(stage: Stage, fn: () => void) {
  const s = document.documentElement.dataset.stage;
  if (!s || s === "done" || s === stage) { fn(); return () => {}; }
  const h = () => fn();
  addEventListener(`sankara:${stage}`, h, { once: true });
  return () => removeEventListener(`sankara:${stage}`, h);
}

export function setStage(stage: Stage) {
  const d = document.documentElement;
  d.dataset.stage = stage;
  if (stage === "done") d.classList.remove("has-intro");
  dispatchEvent(new Event(`sankara:${stage}`));
}
