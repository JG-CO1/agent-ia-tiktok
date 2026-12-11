/**
 * Lieu « paris » (vidéo LeBron) — géométrie fixe. Salle olympique GÉNÉRIQUE bleu / blanc / or : terrain en bois clair à raquettes bleues, tour de terrain bleu
 * marine, tribunes en gradins tout autour (public en blocs, hauts blancs / bleus / or), anneau de lumière blanche, cube d'écrans suspendu (aplats, aucun texte),
 * podium à trois marches (or, argent, bronze ; aucun chiffre). Décor mural : disques colorés génériques espacés (jamais entrelacés), aucun anneau olympique.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import { alea } from "../../outils-b/pure";
import { PODIUM } from "./histoire";

export type ZonesParis = { salle: THREE.BufferGeometry; lum: THREE.BufferGeometry; foule: [THREE.BufferGeometry, THREE.BufferGeometry] };

const PEAUX = ["#8A5A3C", "#C99873", "#6E4A33", "#E6B98F", "#A8734C", "#B58463", "#5E3E2A", "#F0C4A0"];
const HAUTS = ["#F2F4F8", "#2A4A9A", "#E8C14A", "#F2F4F8", "#6F9CE0", "#1F3366", "#D9DDE4", "#E8C14A", "#3A6AC8"];
const CHEV = ["#17120F", "#3A2A1E", "#0C0A09", "#5A4030", "#8A6A3A", "#C9A060"];
export const SALLE = { x: 40, z: 34, h: 26 };

export function construireParis(): ZonesParis {
  const S = new Batisseur(true);
  const L = new Batisseur(false);
  const FA = new Batisseur(false);
  const FB = new Batisseur(false);
  const s = (x: number, y: number, z: number, sx: number, sy: number, sz: number, c: string, r?: V3) => S.boite([x, y, z], [sx, sy, sz], c, r);
  const l = (x: number, y: number, z: number, sx: number, sy: number, sz: number, c: string) => L.boite([x, y, z], [sx, sy, sz], c);

  // sol : tour de terrain bleu marine, parquet clair en lattes, raquettes bleues, lignes blanches
  s(0, -0.06, 0, 2 * SALLE.x, 0.1, 2 * SALLE.z, "#14244E");
  for (let i = 0; i < 15; i++) s(-14 + i * 2 + 1, 0.0, 0, 2.0, 0.1, 15, i % 2 ? "#E2C08E" : "#D8B47E");
  const ligne = (cx: number, cz: number, w: number, d: number, c = "#F6F8FC") => s(cx, 0.08, cz, w, 0.04, d, c);
  ligne(0, -7.5, 28, 0.14);
  ligne(0, 7.5, 28, 0.14);
  ligne(-14, 0, 0.14, 15);
  ligne(14, 0, 0.14, 15);
  ligne(0, 0, 0.14, 15);
  for (const sx of [-1, 1]) {
    s(sx * 11.2, 0.06, 0, 5.6, 0.04, 4.9, "#2A4A9A");
    ligne(sx * 8.4, 0, 0.14, 4.9);
  }
  // podium à trois marches (blanc, faces or / argent / bronze), aucun chiffre
  for (const [m, face] of [["or", "#E8C14A"], ["ag", "#C9CED8"], ["br", "#C08A52"]] as Array<["or" | "ag" | "br", string]>) {
    const { x, h } = PODIUM[m];
    s(x, h / 2, 0, PODIUM.l, h, PODIUM.p, "#F4F6FA");
    s(x, h / 2, PODIUM.p / 2 + 0.02, PODIUM.l - 0.3, h - 0.18, 0.05, face);
    l(x, h + 0.01, PODIUM.p / 2 - 0.05, PODIUM.l, 0.03, 0.06, "#FFFFFF");
  }
  // tribunes en gradins tout autour (rangs bleus) et public
  let id = 0;
  const rangs = 12;
  const tribune = (axe: "n" | "s" | "e" | "o") => {
    for (let r = 0; r < rangs; r++) {
      const d = (axe === "n" || axe === "s" ? 12 : 19) + r * 1.6;
      const y = 0.6 + r * 0.95;
      const long = axe === "n" || axe === "s" ? 44 + r * 3 : 30 + r * 3;
      const sg = axe === "n" || axe === "o" ? -1 : 1;
      if (axe === "n" || axe === "s") s(0, y / 2, sg * d, long, y, 1.6, r % 2 ? "#1C3270" : "#233C82");
      else s(sg * d, y / 2, 0, 1.6, y, long, r % 2 ? "#1C3270" : "#233C82");
      const n = Math.floor(long / 1.15);
      for (let i = 0; i < n; i++) {
        id++;
        if (alea(id * 3) < 0.07) continue;
        const t = -long / 2 + (i + 0.5) * (long / n) + (alea(id) - 0.5) * 0.25;
        const x = axe === "n" || axe === "s" ? t : sg * d;
        const z = axe === "n" || axe === "s" ? sg * d : t;
        const B = alea(id * 5) < 0.5 ? FA : FB;
        const hh = 1.3 + alea(id + 13) * 0.3;
        B.boite([x, y + hh / 2 - 0.2, z], [0.9, hh, 0.7], HAUTS[Math.floor(alea(id + 19) * HAUTS.length)]);
        B.boite([x, y + hh + 0.15, z], [0.62, 0.62, 0.62], PEAUX[Math.floor(alea(id + 23) * PEAUX.length)]);
        B.boite([x, y + hh + 0.5, z], [0.66, 0.16, 0.66], CHEV[Math.floor(alea(id + 29) * CHEV.length)]);
        if (alea(id + 31) < 0.25) B.boite([x + 0.55, y + hh * 0.9, z], [0.22, hh * 0.9, 0.22], PEAUX[Math.floor(alea(id + 37) * PEAUX.length)]);
      }
    }
  };
  for (const a of ["n", "s", "e", "o"] as const) tribune(a);
  // murs hauts, bandeau lumineux blanc (les disques colorés sont dessinés par Decor.tsx)
  for (const sg of [-1, 1]) {
    s(0, SALLE.h / 2, sg * SALLE.z, 2 * SALLE.x, SALLE.h, 0.4, "#0E1A3C");
    s(sg * SALLE.x, SALLE.h / 2, 0, 0.4, SALLE.h, 2 * SALLE.z, "#0E1A3C");
    l(0, 16.2, sg * (SALLE.z - 0.3), 2 * SALLE.x, 0.5, 0.1, "#EAF0FF");
    l(sg * (SALLE.x - 0.3), 16.2, 0, 0.1, 0.5, 2 * SALLE.z, "#EAF0FF");
  }
  // plafond : anneau de lumière, cube d'écrans suspendu (aplats sans texte)
  s(0, SALLE.h, 0, 2 * SALLE.x, 0.4, 2 * SALLE.z, "#0A1330");
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    l(Math.cos(a) * 22, SALLE.h - 1.2, Math.sin(a) * 17, 2.2, 0.2, 1.2, "#FFF8E8");
  }
  s(0, 19.5, 0, 6.6, 4.2, 6.6, "#10162A");
  for (const [dx, dz, w, d] of [[0, 3.32, 6.0, 0.04], [0, -3.32, 6.0, 0.04], [3.32, 0, 0.04, 6.0], [-3.32, 0, 0.04, 6.0]] as Array<[number, number, number, number]>) l(dx, 19.5, dz, w, 3.6, d, "#2E58C8");
  l(0, 17.35, 0, 6.6, 0.12, 6.6, "#E8C14A");
  for (const x of [-2.5, 2.5]) s(x, 23.4, 0, 0.08, 4.0, 0.08, "#3A3E4A");
  return { salle: S.construire(), lum: L.construire(), foule: [FA.construire(), FB.construire()] };
}
