/**
 * « Prénom vivant » — lumière de la journée : fin d'après-midi dorée (scène 1), orangé (scène 2), matin pâle et tendu (scène 3),
 * matin clair (scène 4), orangé (scène 5), crépuscule doré-bleu (scène 6). Une seule fonction du temps, partagée par les plans
 * (ciel et brouillard) et par le décor (teintes des zones et des personnages, soleil).
 */
import type { Teinte } from "../../avatar";

type Cle = { t: number; ciel: string; fog: string; tz: Teinte; ta: Teinte; sun: string; sunO: number };
const CLES: Cle[] = [
  { t: 0, ciel: "#FFD79A", fog: "#FFDDA8", tz: [1.3, 1.2, 1.0], ta: [1.22, 1.14, 1.0], sun: "#FFF0B8", sunO: 0.95 },
  { t: 8.2, ciel: "#FFD79A", fog: "#FFDDA8", tz: [1.3, 1.2, 1.0], ta: [1.22, 1.14, 1.0], sun: "#FFF0B8", sunO: 0.95 },
  { t: 10.8, ciel: "#FFA25E", fog: "#FFB677", tz: [1.34, 1.12, 0.9], ta: [1.26, 1.08, 0.92], sun: "#FFC070", sunO: 1 },
  { t: 17.6, ciel: "#FF9250", fog: "#FFA868", tz: [1.34, 1.1, 0.88], ta: [1.26, 1.06, 0.9], sun: "#FFB060", sunO: 1 },
  { t: 17.8, ciel: "#D3E0BE", fog: "#DEE6C8", tz: [1.1, 1.14, 1.04], ta: [1.12, 1.12, 1.06], sun: "#FFF6D0", sunO: 0.6 },
  { t: 27.0, ciel: "#D3E0BE", fog: "#DEE6C8", tz: [1.1, 1.14, 1.04], ta: [1.12, 1.12, 1.06], sun: "#FFF6D0", sunO: 0.6 },
  { t: 27.2, ciel: "#FFE6B0", fog: "#FFE9BC", tz: [1.3, 1.24, 1.06], ta: [1.22, 1.16, 1.04], sun: "#FFF4C8", sunO: 0.95 },
  { t: 35.4, ciel: "#FFE0A6", fog: "#FFE3B4", tz: [1.3, 1.22, 1.04], ta: [1.22, 1.15, 1.03], sun: "#FFF0BC", sunO: 0.95 },
  { t: 38.0, ciel: "#FFB26C", fog: "#FFC48C", tz: [1.32, 1.14, 0.94], ta: [1.26, 1.1, 0.95], sun: "#FFC878", sunO: 1 },
  { t: 45.2, ciel: "#FFAC6A", fog: "#FFBE88", tz: [1.3, 1.12, 0.94], ta: [1.25, 1.1, 0.96], sun: "#FFC074", sunO: 1 },
  { t: 48.2, ciel: "#8D8FCB", fog: "#DDB6A4", tz: [1.02, 1.0, 1.14], ta: [1.12, 1.06, 1.12], sun: "#FFB48A", sunO: 0.85 },
  { t: 56, ciel: "#4D579A", fog: "#B49AB0", tz: [0.84, 0.86, 1.08], ta: [1.02, 1.0, 1.12], sun: "#FF9E80", sunO: 0.7 },
];

const hex = (c: string): [number, number, number] => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const mixHex = (a: string, b: string, k: number) => {
  const A = hex(a);
  const B = hex(b);
  return `#${[0, 1, 2].map((i) => Math.round(A[i] + (B[i] - A[i]) * k).toString(16).padStart(2, "0")).join("")}`;
};
const mixT = (a: Teinte, b: Teinte, k: number): Teinte => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const lis = (x: number) => {
  const u = Math.min(1, Math.max(0, x));
  return u * u * (3 - 2 * u);
};

export type Ambiance = { ciel: string; fog: string; tz: Teinte; ta: Teinte; sun: string; sunO: number };
export function amb(T: number): Ambiance {
  let i = 0;
  while (i < CLES.length - 2 && T >= CLES[i + 1].t) i++;
  const a = CLES[i];
  const b = CLES[i + 1];
  const k = lis((T - a.t) / Math.max(0.001, b.t - a.t));
  return { ciel: mixHex(a.ciel, b.ciel, k), fog: mixHex(a.fog, b.fog, k), tz: mixT(a.tz, b.tz, k), ta: mixT(a.ta, b.ta, k), sun: mixHex(a.sun, b.sun, k), sunO: a.sunO + (b.sunO - a.sunO) * k };
}
