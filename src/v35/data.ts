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
};

export const CARS: Car[] = [
  { id: "lc300", fa: "لندکروزر", en: "TOYOTA LAND CRUISER", img: "lc300.png", w: 1718, h: 1002, melli: 81, gozar: 37 },
  { id: "patrol", fa: "پاترول", en: "NISSAN PATROL", img: "patrol.png", w: 1079, h: 644, melli: 75, gozar: 28 },
  { id: "lx700", fa: "لکسوس LX700", en: "LEXUS LX", img: "lx700.png", w: 1259, h: 803, melli: 100, gozar: 46 },
  { id: "nismo", fa: "پاترول نیسمو", en: "NISSAN PATROL NISMO", img: "nismo.png", w: 1207, h: 623, melli: 110, gozar: 37 },
  { id: "bmw740", fa: "BMW 740", en: "BMW 7 SERIES", img: "bmw740.png", w: 1037, h: 335, melli: 120, gozar: 26 },
  { id: "s500", fa: "بنز S500", en: "MERCEDES-BENZ S-CLASS", img: "s500.png", w: 958, h: 446, melli: 185, gozar: 43 },
  { id: "g63", fa: "G63", en: "MERCEDES-AMG G 63", img: "g63.png", w: 1236, h: 890, melli: 215, gozar: 70 },
  { id: "escalade", fa: "کادیلاک اسکالید", en: "CADILLAC ESCALADE", img: "escalade.png", w: 974, h: 550, melli: null, gozar: 45 },
];

export const FPS = 30;
const BEAT = 60 / 80.03;
export const INTRO = 4 * BEAT; // 3.0 s
export const SLOT = 6 * BEAT; // 4.5 s
export const OUTRO_START = INTRO + CARS.length * SLOT; // ~39 s
export const END = OUTRO_START + 8 * BEAT; // ~45 s
export const TOTAL_FRAMES = Math.round(END * FPS);
