/**
 * « Danse miroir » — personnages (habitants) et événements calés sur les mots (histoires/recits/danse-miroir.json ;
 * scène 1 = indice 0 ; `npx tsx scripts/mots.ts danse-miroir`).
 * Apparences FIXES : Lina (14 ans, blouson jaune, baskets roses, carré noir, serre-tête turquoise, échelle 0,95),
 * trente danseurs aux couleurs vives, quatre voisins qui pleurent, Maya (15 ans, justaucorps noir, queue-de-cheval châtain,
 * cheville bandée), une famille en pyjama qui danse en dormant, le Reflet (géant noir, dessiné par Decor).
 * Quatre lieux éloignés de plus de 400 unités : VILLE (0,0,0), MAISON (-600,0,0), SALLE (600,0,0), VITRE (0,0,800).
 */
import type { V3 } from "../../geo";
import type { Tenue } from "../../avatar";
import type { Emotion } from "../../textures";
import { type Etape, type Habitant } from "../../ville/foule";

type Mot = (s: number, k: number) => number;

// ------------------------------------------------------------------ Lieux
export const VILLE: V3 = [0, 0, 0];
export const MAISON: V3 = [-600, 0, 0];
export const SALLE: V3 = [600, 0, 0];
export const VITRE: V3 = [0, 0, 800];
export const MA = (p: V3): V3 => [MAISON[0] + p[0], p[1], MAISON[2] + p[2]];
export const SA = (p: V3): V3 => [SALLE[0] + p[0], p[1], SALLE[2] + p[2]];
export const VI = (p: V3): V3 => [VITRE[0] + p[0], p[1], VITRE[2] + p[2]];

/** Le Reflet : debout sur l'estrade, au bout de la rue principale (z < 0), face à la ville (regarde vers +z). */
export const REFLET: V3 = [0, 3.5, -67];
export const E_REFLET = 5.2;
export const PORTEE_REFLET = 18;
/** Orientation (lacet) : vers -z = π ; vers +z = 0. */
export const NORD = Math.PI;
export const SUD = 0;
export const EST = Math.PI / 2;
export const OUEST = -Math.PI / 2;

// ------------------------------------------------------------------ Tenues
export const E_LINA = 0.95;
export const T_LINA: Tenue = { genre: "figurant", peau: "#E8BE98", haut: "#FFC81E", bas: "#2F3A8F", chaussures: "#FF5FA8", cheveux: "#14131A", bandeau: "#19D3C5" };
export const T_MAYA: Tenue = { genre: "figurant", peau: "#E9C2A0", haut: "#14121A", bas: "#F0B8C8", chaussures: "#F2D5D0", cheveux: "#8A5A36", robe: "#14121A" };
export const E_MAYA = 1.0;

const TOPS = ["#FF3FA4", "#19D3C5", "#8A4DFF", "#FFFFFF", "#FF8A3D", "#3DA5FF", "#B8FF4D", "#FF5C7A", "#5CF0E0", "#C86BFF"];
const BAS = ["#2A1B4D", "#1B2B5C", "#4A1F5E", "#202030", "#5A2A6E", "#2D4B7A", "#7A1F5A"];
const PEAUX = ["#E8BE98", "#D9AE8B", "#C99A72", "#EDC29A", "#B98A64", "#F0CBA8"];
const CHEVEUX = ["#14131A", "#3A2418", "#6B4A2F", "#B0462E", "#E8D27A", "#2B1E18", "#FF5CC0", "#19B8C5"];
const CHAUSS = ["#FFFFFF", "#FF5FA8", "#19D3C5", "#2A2A38", "#FFE93B"];
const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const pick = <T,>(a: T[], i: number, s: number) => a[Math.floor(alea(i * 7 + s) * a.length) % a.length];
export function tenueDanseur(i: number): Tenue {
  const t: Tenue = { genre: "figurant", peau: pick(PEAUX, i, 1), haut: pick(TOPS, i, 2), bas: pick(BAS, i, 3), chaussures: pick(CHAUSS, i, 4), cheveux: pick(CHEVEUX, i, 5) };
  const r = alea(i * 3 + 9);
  if (r < 0.2) t.chapeau = pick(["#FF3FA4", "#19D3C5", "#8A4DFF"], i, 6);
  else if (r < 0.34) t.casquette = pick(["#FF3FA4", "#19D3C5", "#FFE93B"], i, 7);
  else if (r < 0.5) t.bandeau = pick(["#FFE93B", "#FF3FA4", "#19D3C5"], i, 8);
  else if (r < 0.6) t.echarpe = pick(["#FFE93B", "#FFFFFF"], i, 9);
  else if (r < 0.68) t.lunettes = "#1A1A24";
  if (alea(i * 5 + 1) < 0.4) t.longs = t.cheveux;
  return t;
}
/** Les quatre voisins qui pleurent en dansant (proches de Lina). */
export const T_VOISINS: Record<string, Tenue> = {
  v1: { genre: "dame", peau: "#E6B98F", haut: "#C86BFF", bas: "#4A1F5E", chaussures: "#EDE6D8", cheveux: "#B5B5B5" },
  v2: { genre: "figurant", peau: "#D9AE8B", haut: "#3DA5FF", bas: "#1B2B5C", chaussures: "#FFFFFF", cheveux: "#2B1E18", lunettes: "#2A2A30" },
  v3: { genre: "figurant", peau: "#C99A72", haut: "#FF5C7A", bas: "#202030", chaussures: "#19D3C5", cheveux: "#14131A", longs: "#14131A" },
  v4: { genre: "figurant", peau: "#EDC29A", haut: "#B8FF4D", bas: "#5A2A6E", chaussures: "#FF5FA8", cheveux: "#B0462E", casquette: "#19D3C5" },
};
/** Famille endormie (pyjamas) : papa, maman, petit. */
export const T_PAPA: Tenue = { genre: "figurant", peau: "#D9AE8B", haut: "#6FB6F2", bas: "#6FB6F2", chaussures: "#E8E0F0", cheveux: "#3A2418" };
export const T_MAMAN: Tenue = { genre: "figurant", peau: "#EDC29A", haut: "#F6A8D8", bas: "#F6A8D8", chaussures: "#F6E8F0", cheveux: "#6B4A2F", longs: "#6B4A2F" };
export const T_PETIT: Tenue = { genre: "figurant", peau: "#E8BE98", haut: "#FFE08A", bas: "#9AD0FF", chaussures: "#FFFFFF", cheveux: "#B0462E" };

// ------------------------------------------------------------------ La foule : trente danseurs tournés vers le Reflet
export type Place = { id: string; p: V3; v: number; amp: number; tenue: Tenue };
export const LINA_P: V3 = [-2.6, 0, 7.0];
export const DORMEUR_P: V3 = [2.8, 0, 5.6];
export const VOISINS_P: Record<string, V3> = { v1: [-7.4, 0, 5.4], v2: [2.0, 0, 9.8], v3: [-4.4, 0, 1.4], v4: [-0.4, 0, 3.4] };
export function foule(): Place[] {
  const out: Place[] = [];
  const rangs = [1.5, -4.5, -10.5, -16.5, -22.5, -28.5];
  let n = 0;
  rangs.forEach((z, r) => {
    const cols = r % 2 ? [-15.5, -9.7, -3.9, 1.9, 7.7, 13.5] : [-12.6, -6.8, -1.0, 4.8, 10.6, 16.4];
    cols.forEach((x, c) => {
      const jx = (alea(n * 3 + 1) - 0.5) * 1.4;
      const jz = (alea(n * 5 + 2) - 0.5) * 1.4;
      const p: V3 = [x + jx, 0, z + jz];
      // on libère la place de Lina, du dormeur et des voisins (au premier rang)
      const proche = (q: V3) => Math.hypot(q[0] - p[0], q[2] - p[2]) < 3.4;
      if (proche(LINA_P) || proche(DORMEUR_P) || Object.values(VOISINS_P).some(proche)) {
        n++;
        return;
      }
      out.push({ id: `d${String(n).padStart(2, "0")}`, p, v: n % 4, amp: 0.85 + 0.15 * alea(n), tenue: tenueDanseur(n) });
      n++;
    });
  });
  return out;
}
export const FOULE = foule();

// ------------------------------------------------------------------ Événements
export function evenements(mot: Mot): Record<string, number> {
  // Maya s'arrête sur « arrêtée » (la musique se coupe) ; la ville se fige une demi-seconde plus tard, sur « nous nous sommes arrêtés »
  const stopM = mot(5, 26) + 0.1;
  const stop = mot(5, 28);
  return {
    // scène 1 : la règle
    panneau: mot(0, 6),
    dormant: mot(0, 14),
    // scène 3 : le retard (1 s -> 0,5 s -> 0) et le panneau lumineux
    retard1: mot(2, 7),
    retard0: mot(2, 9) + 0.9,
    led1: mot(2, 6),
    led2: mot(2, 8) + 0.05,
    led3: mot(2, 11) + 0.1,
    larmes: mot(2, 19),
    // scène 4 : le piège de Lina
    leveL: mot(3, 5),
    tente: mot(3, 10),
    echec: mot(3, 12),
    refus: mot(3, 13),
    fils: mot(3, 17),
    // scène 5 : le miroir
    droite: mot(4, 6),
    gauche: mot(4, 10),
    vitreMiroir: mot(4, 25) - 0.2,
    // scène 6 : le ciel se fissure, Maya, la ville se fige
    crack0: mot(5, 3),
    veil0: mot(5, 3) + 0.3,
    veil1: mot(5, 6) - 0.1,
    stopM,
    stop,
    // scène 7 : Maya se relève, la musique reprend, la ville rouvre les bras
    leve: mot(6, 0),
    debout: mot(6, 3) + 0.2,
    sourit: mot(6, 4),
    repart: Math.round(mot(6, 6) * 2) / 2,
    ouvre: mot(6, 13),
    cloture: mot(6, 16),
  };
}

// ------------------------------------------------------------------ Habitants
const pt = (t: number, p: V3, mode: Etape["mode"], ry: number | undefined, emotion: Emotion, extra: Partial<Etape> = {}): Etape => ({ t, p, mode, ry, emotion, ...extra });
const dep = (id: string, tenue: Tenue, graine: number, echelle: number, etapes: Etape[]): Habitant => ({ id, tenue, graine, echelle, etapes });

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const out: Habitant[] = [];

  // ---- la foule : sourires forcés, puis larmes, surprise à l'arrêt, sourire à la reprise
  FOULE.forEach((d, i) => {
    const pleure = alea(i * 11 + 4) < 0.45;
    const base: Emotion = alea(i * 13) < 0.65 ? "sourire" : alea(i * 13) < 0.85 ? "neutre" : "inquiet";
    const e: Etape[] = [pt(-1, d.p, "debout", NORD, base)];
    if (pleure) e.push(pt(ev.larmes + 0.04 * (i % 7), d.p, "debout", NORD, "larmes"));
    e.push(pt(ev.stop - 0.05, d.p, "debout", NORD, "surpris"), pt(ev.repart + 0.1, d.p, "debout", NORD, "sourire"));
    out.push(dep(d.id, d.tenue, 0.4 + i * 0.37, 0.96 + 0.08 * alea(i + 3), e));
  });
  // ---- voisins qui pleurent en dansant
  (["v1", "v2", "v3", "v4"] as const).forEach((id, i) => {
    const p = VOISINS_P[id];
    out.push(
      dep(id, T_VOISINS[id], 0.9 + i * 0.5, id === "v1" ? 0.94 : 1.0, [
        pt(-1, p, "debout", NORD, "inquiet"),
        pt(ev.larmes - 0.2 + 0.12 * i, p, "debout", NORD, "larmes"),
        pt(ev.stop - 0.05, p, "debout", NORD, "surpris"),
        pt(ev.repart + 0.1, p, "debout", NORD, "sourire"),
      ]),
    );
  });
  // ---- le danseur qui danse en dormant (accroche) : yeux fermés
  out.push(
    dep("dormeur", { genre: "figurant", peau: "#EDC29A", haut: "#FF5C7A", bas: "#2A1B4D", chaussures: "#19D3C5", cheveux: "#3A2418", casquette: "#8A4DFF" }, 1.7, 1.0, [
      pt(-1, DORMEUR_P, "debout", NORD, "dort"),
      pt(mot(0, 14) + 0.1, DORMEUR_P, "debout", NORD, "dort"),
      pt(ev.stop - 0.05, DORMEUR_P, "debout", NORD, "surpris"),
      pt(ev.repart + 0.1, DORMEUR_P, "debout", NORD, "sourire"),
    ]),
  );
  // ---- Lina
  out.push(
    dep("lina", T_LINA, 0.7, E_LINA, [
      pt(-1, LINA_P, "debout", NORD, "inquiet"),
      pt(mot(1, 18) - 0.3, LINA_P, "debout", NORD, "neutre"),
      pt(mot(1, 21), LINA_P, "debout", NORD, "effraye"),
      pt(ev.larmes - 1.2, LINA_P, "debout", NORD, "inquiet"),
      pt(mot(3, 0), LINA_P, "debout", NORD, "resolu"),
      pt(ev.tente, LINA_P, "debout", NORD, "curieux"),
      pt(ev.echec - 0.1, LINA_P, "debout", NORD, "effraye"),
      pt(mot(3, 16), LINA_P, "debout", NORD, "larmes"),
      pt(mot(4, 0), LINA_P, "debout", NORD, "surpris"),
      pt(mot(4, 2), LINA_P, "debout", NORD, "curieux"),
      pt(ev.droite - 0.1, LINA_P, "debout", NORD, "resolu"),
      pt(mot(4, 13), LINA_P, "debout", NORD, "surpris"),
      pt(ev.stop - 0.05, LINA_P, "debout", NORD, "effraye"),
      pt(ev.repart + 0.1, LINA_P, "debout", NORD, "sourire"),
    ]),
  );
  // ---- Maya dans la salle de danse (assise par terre, face au miroir au nord de la salle)
  const mayaP = SA([0, 0, -5.2]);
  out.push(
    dep("maya", T_MAYA, 0.2, E_MAYA, [
      pt(-1, mayaP, "debout", NORD, "larmes"),
      pt(ev.stopM + 0.4, mayaP, "debout", NORD, "triste"),
      pt(ev.leve, mayaP, "debout", NORD, "triste"),
      pt(ev.debout, mayaP, "debout", NORD, "apaise"),
      pt(ev.sourit, mayaP, "debout", NORD, "sourire"),
    ]),
  );
  // ---- la famille endormie (maison) : papa dans son lit, maman et le petit debout, yeux fermés
  out.push(
    dep("papa", T_PAPA, 0.3, 1.0, [pt(-1, MA([-6.2, 0, -1.0]), "debout", EST, "dort")]),
    dep("maman", T_MAMAN, 0.5, 1.0, [pt(-1, MA([4.0, 0, 2.6]), "debout", OUEST, "dort")]),
    dep("petit", T_PETIT, 0.8, 0.78, [pt(-1, MA([0.6, 0, 3.6]), "debout", Math.PI * 0.8, "dort")]),
  );
  // ---- la dernière image : Lina et Maya de part et d'autre de la vitre
  out.push(
    dep("linaV", T_LINA, 0.7, E_LINA, [pt(-1, VI([0.0, 0, -1.05]), "debout", SUD + 0.5, "curieux"), pt(ev.cloture - 0.2, VI([0, 0, -1.05]), "debout", SUD + 0.5, "apaise")]),
    dep("mayaV", T_MAYA, 0.2, E_MAYA, [pt(-1, VI([0.0, 0, 1.1]), "debout", NORD - 0.5, "sourire")]),
  );
  return out;
}
