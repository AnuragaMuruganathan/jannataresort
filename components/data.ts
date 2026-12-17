export const SIZES: Record<string, [number, number]> = {
  hero: [1920, 1080], garden: [1920, 1080], offering: [1920, 800], balcony: [1920, 1080], aerial: [1620, 780],
  room: [1920, 1080], villa: [1920, 881], onebed: [1600, 734], twobed: [1920, 881], spa: [720, 480],
  spabath: [1920, 800], yoga: [1920, 1080], day: [1830, 754], night: [1830, 754], cooking: [720, 480],
  dance: [720, 480], dress: [720, 480], practice: [960, 640], romantic: [960, 640], adventure: [1920, 1280],
  wellness: [1920, 881], harvest: [1920, 800], poolside: [1920, 800], breakfast: [1600, 834], terrace: [1920, 1080],
};

export const NAV = [
  ["resort", "Resort"], ["pool", "Pool"], ["stay", "Stay"], ["wellness", "Wellness"],
  ["dining", "Dining"], ["activities", "Activities"], ["packages", "Packages"], ["location", "Location"],
] as const;

export type Rect = [x: number, y: number, w: number, h: number];
export type Zone = "bed" | "bed2" | "bath" | "dining" | "pool" | "balcony";
export type Room = {
  id: string; name: string; size: string; img: string; alt: string; text: string; has: string[];
  plan: Partial<Record<Zone, Rect>>;
};

/* Every measurement is from the resort's own room pages, in metres. */
export const ROOMS: Room[] = [
  {
    id: "deluxe-room", name: "Deluxe Room", size: "45", img: "room",
    alt: "Deluxe Room with a canopied king bed and a balcony facing the palms",
    text: "In a two-storey building looking over coconut trees and rice field. King or twin beds, a marble bathtub and a separate shower.",
    has: ["King or twin", "Balcony", "Marble bath"],
    plan: { balcony: [0, 0, 6, 1.5], bed: [0, 1.5, 6, 5], bath: [6, 1.5, 3, 5] },
  },
  {
    id: "deluxe-pool-villa", name: "Deluxe Pool Villa", size: "140", img: "villa",
    alt: "Private pool of the Deluxe Pool Villa with a stone waterfall",
    text: "The bedroom opens straight onto your own infinity pool and terrace. The shower is open to the sky and lined in natural stone.",
    has: ["King bed", "Private pool", "Open-air shower"],
    plan: { pool: [0, 0, 7, 5], bed: [7, 0, 5, 5], dining: [8, 5, 5, 2], bath: [0, 5, 8, 3] },
  },
  {
    id: "one-bedroom-pool-villa", name: "One Bedroom Pool Villa", size: "150", img: "onebed",
    alt: "Poolside pavilion of the One Bedroom Pool Villa",
    text: "A private garden and infinity pool with a wooden sun deck, plus a dining pavilion with its own kitchenette.",
    has: ["King bed", "Private pool", "Kitchenette"],
    plan: { pool: [0, 0, 6, 4], dining: [0, 4, 8, 3], bed: [8, 0, 5, 6], bath: [8, 6, 5, 3] },
  },
  {
    id: "two-bedroom-pool-villa", name: "Two Bedroom Pool Villa", size: "225", img: "twobed",
    alt: "Living pavilion of the Two Bedroom Pool Villa opening to the pool",
    text: "The family villa. Two king bedrooms, a private infinity pool with sun deck, and a dining pavilion with kitchenette.",
    has: ["Two king beds", "Private pool", "Kitchenette"],
    plan: { pool: [0, 0, 5, 5], dining: [5, 0, 7, 4], bed: [0, 5, 5, 5], bed2: [5, 6, 5, 5], bath: [5, 4, 6, 2] },
  },
];

export const PACKAGES = [
  { id: "sweet-romantic", name: "Sweet Romantic", img: "romantic", alt: "Candlelit dinner for two beside the pool", text: "A honeymoon stay for the first days of your marriage, in a genuinely Balinese resort." },
  { id: "bliss-wellness", name: "Bliss Wellness", img: "practice", alt: "Two guests practising yoga in the open pavilion", text: "A personal retreat of healing sessions, built around the regeneration of mind and body." },
  { id: "adventure-times", name: "Adventure Times", img: "adventure", alt: "Two guests cycling along a palm-lined lane", text: "Ubud is not only for resting. Trade the sun lounger for the thrills around the jungle." },
];

export const ACTIVITIES = [
  { name: "Cooking Class", img: "cooking", alt: "A guest cooking with the resort chef outdoors", text: "Shop the Ubud market at 8 am, then cook lunch or dinner with our chef. Keep the recipes." },
  { name: "Balinese Dance", img: "dance", alt: "A guest learning a Balinese dance in the rice field", text: "Learn a few simple movements with our team. Village children often join in." },
  { name: "Making Canang", img: "offering", alt: "Balinese women carrying offerings on stone steps", text: "Weave the small daily offering you will see at every temple and doorstep." },
  { name: "Balinese Dress", img: "dress", alt: "A couple in traditional Balinese dress beside the pool", text: "Be draped, wrapped and tied into temple clothes, and take the photograph home." },
  { name: "Morning Yoga", img: "practice", alt: "Yoga practice in the rooftop pavilion", text: "Join a Balinese instructor above the rice field. It is free for every guest." },
];

export const DISTANCES: [string, number][] = [
  ["Ubud Monkey Forest", 10], ["Ubud Palace and Market", 15], ["Tegallalang Rice Terrace", 30], ["Tampak Siring Holy Spring", 30],
  ["Batur Volcano", 45], ["Sanur", 50], ["Kuta", 85], ["Ngurah Rai Airport", 90], ["Nusa Dua and Jimbaran", 95],
];

export type Prefill = { room?: string; pkg?: string; checkin?: string; checkout?: string; guests?: string };
export const prefill = (d: Prefill) => window.dispatchEvent(new CustomEvent("sankara:prefill", { detail: d }));
