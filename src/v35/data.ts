// Price comparison: national plate (پلاک ملی) vs temporary pass (گذر موقت), billions of toman.
// Numbers supplied by the owner (Nov 2026). Order: smallest gap -> biggest, Escalade last as the twist.
export type Car = {
  id: string;
  fa: string;
  en: string;
  img: string;
  w: number;
  h: number;
  melli: number | null;
  gozar: number;
  start: number; // slot start (s), synced to the narrator saying the name
  m: number; // narrator says the national-plate price
  g: number; // narrator says the temporary-pass price
  d: number; // difference badge
  end: number;
};

export const CARS: Car[] = [
  { id: "lc300", fa: "لندکروزر", en: "TOYOTA LAND CRUISER", img: "lc300.png", w: 1718, h: 1002, melli: 81, gozar: 37, start: 2.85, m: 4.5, g: 7.5, d: 8.2, end: 8.75 },
  { id: "patrol", fa: "پاترول", en: "NISSAN PATROL", img: "patrol.png", w: 1079, h: 644, melli: 75, gozar: 28, start: 8.75, m: 10.4, g: 13.3, d: 13.9, end: 14.6 },
  { id: "s500", fa: "بنز S500", en: "MERCEDES-BENZ S-CLASS", img: "s500.png", w: 958, h: 446, melli: 185, gozar: 43, start: 14.6, m: 17.0, g: 20.6, d: 21.05, end: 21.55 },
  { id: "g63", fa: "G63", en: "MERCEDES-AMG G 63", img: "g63.png", w: 1236, h: 890, melli: 215, gozar: 70, start: 21.55, m: 23.9, g: 27.2, d: 27.8, end: 28.4 },
  { id: "bmw740", fa: "BMW 740", en: "BMW 7 SERIES", img: "bmw740.png", w: 1037, h: 335, melli: 120, gozar: 27, start: 28.4, m: 31.2, g: 35.0, d: 35.6, end: 36.3 },
  { id: "lx700", fa: "لکسوس LX700", en: "LEXUS LX", img: "lx700.png", w: 1259, h: 803, melli: 100, gozar: 46, start: 36.3, m: 38.6, g: 41.5, d: 42.1, end: 42.75 },
  { id: "nismo", fa: "پاترول نیسمو", en: "NISSAN PATROL NISMO", img: "nismo.png", w: 1207, h: 623, melli: 110, gozar: 37, start: 42.75, m: 45.0, g: 48.0, d: 48.5, end: 49.1 },
  { id: "escalade", fa: "کادیلاک اسکالید", en: "CADILLAC ESCALADE", img: "escalade.png", w: 974, h: 550, melli: null, gozar: 45, start: 49.1, m: 51.0, g: 52.3, d: 52.8, end: 53.4 },
];

export const FPS = 30;
// timeline follows the original narration track (58.1 s)
export const INTRO = 2.85;
export const SLOT = 6; // not used for timing any more
export const OUTRO_START = 53.4;
export const END = 58.1;
export const TOTAL_FRAMES = Math.round(END * FPS);
