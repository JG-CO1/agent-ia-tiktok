/**
 * « Prénom vivant » — personnages (habitants) et événements calés sur les mots. Repères [scène, mot] : histoires/recits/prenom-vivant.json
 * (scène 1 = indice 0). Apparences FIXES : Léo (veste corail, cheveux châtains en pointe, échelle 0,92), huit « crieurs » payés, la foule
 * de la place (≈ 140), trois passants qui traversent Léo, l'homme-lettres (dessiné par homme.tsx ; ici seulement son trajet).
 * Les poses, émotions, bulles et la transparence de Léo sont décidées dans Decor.tsx à partir de ces instants (fonction pure du temps).
 */
import type { V3 } from "../../geo";
import type { Tenue } from "../../avatar";
import { type Etape, type Habitant, type Mode, duree } from "../../ville/foule";
import { ESTRADE_H, FONTAINES, IN, LEO, PALIER_H, PLACE, locLeo } from "./monde";

type Mot = (s: number, k: number) => number;

// ------------------------------------------------------------------ Tenues (apparence fixe)
const PEAU = ["#E6B98F", "#D9AE8B", "#C98F66", "#F1C9A0", "#A66B45"];
const CHEV = ["#16161A", "#3A2A1E", "#D8B25A", "#7A4E2D", "#9A9A9A", "#D4561C"];
export const T_LEO: Tenue = { genre: "figurant", peau: "#E6B98F", haut: "#F0594A", bas: "#2B3A55", chaussures: "#F4F4F0", cheveux: "#7A4E2D" };
export const T_HOMME: Tenue = { genre: "figurant", peau: "#FFC43A", haut: "#F0B323", bas: "#D99A00", chaussures: "#9B6A0B", cheveux: "#FFC43A" };
export const CRIEURS: Tenue[] = [
  { genre: "figurant", peau: "#D9AE8B", haut: "#2FA6A0", bas: "#2B3A55", chaussures: "#F4F4F0", cheveux: "#3A2A1E", casquette: "#F5D142" },
  { genre: "figurant", peau: "#C98F66", haut: "#8A5CD6", bas: "#34415E", chaussures: "#E5252A", cheveux: "#16161A", lunettes: "#23232C" },
  { genre: "figurant", peau: "#F1C9A0", haut: "#F5C842", bas: "#243B32", chaussures: "#F4F4F0", cheveux: "#D4561C" },
  { genre: "figurant", peau: "#A66B45", haut: "#FF8A3D", bas: "#3A3A48", chaussures: "#1B1B22", cheveux: "#16161A", bandeau: "#FFFFFF" },
  { genre: "figurant", peau: "#E6B98F", haut: "#E4208C", bas: "#2B3A55", chaussures: "#F4F4F0", cheveux: "#6B3F22", longs: "#6B3F22", robe: "#E4208C" },
  { genre: "figurant", peau: "#D9AE8B", haut: "#3F8FE0", bas: "#5A3B2A", chaussures: "#F4F4F0", cheveux: "#9A9A9A" },
  { genre: "figurant", peau: "#C98F66", haut: "#43B66F", bas: "#1B1B22", chaussures: "#F4F4F0", cheveux: "#16161A", casquette: "#E5252A" },
  { genre: "figurant", peau: "#F1C9A0", haut: "#FFFFFF", bas: "#6B2BD9", chaussures: "#1B1B22", cheveux: "#7A4E2D", longs: "#7A4E2D" },
];
const SHIRTS = ["#E4208C", "#FFC21A", "#0FB36B", "#E5484D", "#7A4AD9", "#FF8A3D", "#3F8FE0", "#F4F1EA", "#11A98E", "#FF6FAE"];
const BAS = ["#2B3A55", "#3A3A48", "#5A3B2A", "#243B32", "#6B2BD9", "#1B1B22"];
export function tenueCitoyen(i: number): Tenue {
  const h = (n: number, m: number) => Math.floor(Math.abs(Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 * m);
  const t: Tenue = { genre: "figurant", peau: PEAU[h(1, PEAU.length)], haut: SHIRTS[h(2, SHIRTS.length)], bas: BAS[h(3, BAS.length)], chaussures: h(4, 2) ? "#F4F4F0" : "#1B1B22", cheveux: CHEV[h(5, CHEV.length)] };
  const a = h(6, 9);
  if (a === 0) t.casquette = SHIRTS[h(7, SHIRTS.length)];
  else if (a === 1) t.lunettes = "#23232C";
  else if (a === 2) { t.longs = t.cheveux; t.robe = SHIRTS[h(8, SHIRTS.length)]; }
  else if (a === 3) t.bandeau = "#FFFFFF";
  else if (a === 4) t.longs = t.cheveux;
  return t;
}
export const echelleCitoyen = (i: number) => 0.92 + (i % 4) * 0.035;

// ------------------------------------------------------------------ Lieux des personnages
/** Léo dans la rue (scènes 1 et 2) et ses crieurs, tous tournés vers lui. */
export const L_RUE: V3 = [0.4, 0, 32];
export const POS_CRIEURS: V3[] = [[-3.4, 0, 27.4], [3.8, 0, 28.2], [-0.6, 0, 27.0], [2.6, 0, 22.0], [-4.8, 0, 19.2], [4.8, 0, 17.4], [0.6, 0, 14.6], [-3.4, 0, 11.4]];
export const L_CHAMBRE: V3 = IN([3.6, 0, -0.6]);
/** Léo devant sa porte : sur le palier. */
export const L_PALIER: V3 = locLeo([0.5, PALIER_H, 1.55]);
export const L_ARRET: V3 = [-5.4, 0, 22.2];
export const RY_ARRET = Math.atan2(-11.3 - L_ARRET[0], 18 - L_ARRET[2]);
export const L_RECUL: V3 = [-3.3, 0, 24.8];
/** Léo à l'entrée de la place (personne ne le voit). */
export const L_PLACE: V3 = [0.3, 0, 5.6];
/** L'homme-lettres : naissance sur le palier, face à la rue, puis la rue, la place, l'estrade. */
export const H_NAIT: V3 = locLeo([0.3, PALIER_H, 2.0]);
export const H_ESTRADE: V3 = [PLACE[0], ESTRADE_H, PLACE[2]];
export const ECH_HOMME = 1.6;

// ------------------------------------------------------------------ La foule de la place (anneaux autour de l'estrade)
export const CITOYENS: Array<{ x: number; z: number; ry: number }> = [];
{
  let n = 0;
  for (const r of [9.2, 11.8, 14.4, 17.0]) {
    const k = Math.round((2 * Math.PI * r) / 2.3);
    for (let j = 0; j < k; j++) {
      const a = (j / k) * Math.PI * 2 + r * 0.37;
      const jx = Math.sin(n * 91.7) * 0.3;
      const jz = Math.sin(n * 47.3) * 0.3;
      const x = PLACE[0] + r * Math.sin(a) + jx;
      const z = PLACE[2] + r * Math.cos(a) + jz;
      n++;
      if (z > PLACE[2] && Math.abs(x) < 2.8) continue; // couloir d'entrée
      if (FONTAINES.some((f) => Math.hypot(f[0] - x, f[2] - z) < 5.2)) continue;
      CITOYENS.push({ x, z, ry: Math.atan2(PLACE[0] - x, PLACE[2] - z) + Math.sin(n * 3.1) * 0.22 });
    }
  }
}
export const NB_CITOYENS = CITOYENS.length;

// ------------------------------------------------------------------ Compte de Léo (dollars) : interpolé en logarithme
export function argent(T: number, ev: Record<string, any>): number {
  const arr = ev.arrivees as number[];
  if (T < ev.palier0) return arr.filter((t) => T >= t).length;
  const pts = ev.pts as Array<[number, number]>;
  if (T >= pts[pts.length - 1][0]) return pts[pts.length - 1][1];
  for (let i = 0; i < pts.length - 1; i++) {
    const [t0, v0] = pts[i];
    const [t1, v1] = pts[i + 1];
    if (T >= t0 && T < t1) {
      const k = (T - t0) / (t1 - t0);
      if (v1 <= 0) return Math.max(0, v0 * (1 - k * k));
      return Math.exp(Math.log(Math.max(1, v0)) + (Math.log(v1) - Math.log(Math.max(1, v0))) * k);
    }
  }
  return pts[0][1];
}

// ------------------------------------------------------------------ Événements
export function evenements(mot: Mot): Record<string, number> {
  const crisS1 = [0.12, 1.25, 2.35, 3.35];
  const ev: Record<string, any> = {
    crisS1,
    arrivees: crisS1.map((t) => t + 0.62),
    palier0: 4.6,
    paye: mot(1, 0) - 0.05, // « J'ai payé »
    crie0: mot(1, 3) - 0.1, // les crieurs payés
    crieFin: mot(1, 19) + 1.0,
    foule0: mot(1, 14) - 0.05, // « Mille dollars » : la place chante
    foule0Fin: mot(1, 19) + 1.2,
    mille: mot(1, 14) - 0.04,
    dix: mot(1, 16) - 0.04,
    million: mot(1, 18) - 0.04,
    confetti0: mot(1, 22) - 0.1, // « sortaient de mes poches »
    confettiFin: mot(2, 0) + 0.3,
    // scène 3 : les lettres de la plaque
    tremble0: mot(2, 9) + 0.25,
    trembleMax: mot(2, 14),
    lettreL: mot(2, 15),
    lettreE: mot(2, 16),
    lettreO: mot(2, 17),
    brille: mot(2, 18) + 0.5, // « Elles brillaient »
    faim: mot(2, 23) - 0.2,
    // scène 4 : elles se décollent, s'assemblent, marchent
    decolle: mot(3, 4) - 0.1,
    converge: mot(3, 6) + 0.05,
    corps: mot(3, 8) + 0.1,
    humain: mot(3, 11) + 0.2,
    marche: mot(3, 13) - 0.1,
    sourire: mot(3, 27),
    // scène 5 : la place
    place: mot(4, 0),
    foule1: mot(4, 10) + 0.12, // « Tout le monde a crié »
    mains: mot(4, 20),
    leoCrie: mot(4, 23),
    invisible: mot(4, 27),
    // scène 6 : le twist
    silence: mot(5, 0) - 0.08,
    retourne: mot(5, 0),
    merci: mot(5, 5),
    perdPrenom: mot(5, 13),
    zero: mot(5, 19) + 0.05,
    question: mot(5, 20),
  };
  ev.arrive = trajetHomme(ev.marche).arrive;
  ev.pts = [
    [4.6, 4], [7.1, 14], [mot(1, 0), 90], [9.7, 330], [11.2, 880], [ev.mille + 0.1, 1000], [12.8, 1900], [ev.dix + 0.1, 10000], [13.6, 52000], [ev.million + 0.1, 1000000],
    [16.6, 1340000], [18.4, 1820000], [24, 2300000], [27, 2480000], [ev.place, 2600000], [ev.foule1, 2660000],
    [ev.foule1 + 1.4, 1500000], [ev.mains + 0.4, 540000], [ev.leoCrie, 240000], [ev.invisible, 80000], [ev.perdPrenom, 1500], [ev.zero, 0],
  ];
  return ev as Record<string, number>;
}

// ------------------------------------------------------------------ Aides
const etape = (t: number, p: V3, mode: Mode = "debout", extra: Partial<Etape> = {}): Etape => ({ t, p, mode, ...extra });
const fixe = (id: string, tenue: Tenue, p: V3, ry: number, echelle = 1, graine = 0): Habitant => ({ id, tenue, graine, echelle, sansClin: false, etapes: [etape(-5, p, "debout", { ry })] });
const cap = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
/** Position (monde) du bout de la bouche d'un personnage (pour les pièces et les bulles). */
export const bouche = (p: V3, ry: number, e: number): V3 => [p[0] + Math.sin(ry) * 0.45 * e, p[1] + 2.5 * e, p[2] + Math.cos(ry) * 0.45 * e];

/** Trajet de l'homme-lettres : du palier, par les marches, la rue et la place, jusqu'au centre de l'estrade. */
function trajetHomme(tMarche: number): { etapes: Etape[]; arrive: number } {
  const wp: Array<[V3, number]> = [
    [locLeo([0.3, 0.6, 2.7]), 3.6],
    [locLeo([0.3, 0.3, 3.4]), 3.6],
    [[-7.0, 0.08, H_NAIT[2]], 3.6],
    [[-3.0, 0, 13.0], 4.4],
    [[0, 0, 5.0], 4.4],
    [[0, 0, -5.2], 4.5],
    [[0, 0.4, -6.2], 3.6],
    [[0, 0.8, -7.2], 3.6],
    [[0, ESTRADE_H, -8.2], 3.6],
    [H_ESTRADE, 4.4],
  ];
  // il n'existe qu'à partir du moment où les lettres se décollent (aucun plan ne le cadre avant)
  const etapes: Etape[] = [etape(tMarche - 3.2, H_NAIT, "debout", { ry: Math.PI / 2 }), etape(tMarche, H_NAIT, "debout", { ry: Math.PI / 2 })];
  let tt = tMarche;
  let prev: V3 = H_NAIT;
  for (const [p, v] of wp) {
    tt += duree(prev, p, v) + Math.abs(p[1] - prev[1]) * 0.1;
    etapes.push(etape(tt, p, "marche"));
    prev = p;
  }
  etapes.push(etape(tt + 0.01, H_ESTRADE, "debout", { ry: Math.PI }));
  return { etapes, arrive: tt };
}

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const out: Habitant[] = [];

  // ---------------- Léo
  const etapesLeo: Etape[] = [
    etape(-5, L_RUE, "debout", { ry: cap(L_RUE, POS_CRIEURS[2]) + 0.15 }),
    // scène 3 : le palier (il y arrive pendant la coupe entre deux scènes, hors champ)
    etape(mot(2, 0) - 0.12, L_RUE, "debout", { ry: Math.PI }),
    etape(mot(2, 0) - 0.11, L_ARRET, "debout", { ry: RY_ARRET }), // le lendemain matin, devant sa plaque
    etape(ev.converge + 0.1, L_ARRET, "debout", { ry: RY_ARRET }),
    etape(ev.converge + 0.9, L_RECUL, "debout", { ry: RY_ARRET }), // il recule de deux pas
    etape(ev.marche + 1.6, L_RECUL, "debout", { ry: RY_ARRET }),
    etape(ev.marche + 1.6 + duree(L_RECUL, [0.3, 0, 14], 3.2), [0.3, 0, 14], "marche"),
    etape(ev.marche + 1.6 + duree(L_RECUL, [0.3, 0, 14], 3.2) + duree([0.3, 0, 14], L_PLACE, 3.2), L_PLACE, "debout", { ry: Math.PI }),
  ];
  out.push({ id: "leo", tenue: T_LEO, graine: 0.4, echelle: 0.92, sansClin: false, etapes: etapesLeo });
  // Léo dans sa chambre (scène 2) : un autre lieu, jamais visible en même temps que la rue
  out.push({ id: "leoCh", tenue: T_LEO, graine: 0.4, echelle: 0.92, sansClin: false, etapes: [etape(-5, L_CHAMBRE, "debout", { ry: 0.3 })] });

  // ---------------- les crieurs payés : devant Léo, puis ils rejoignent la place
  CRIEURS.forEach((t, i) => {
    const p = POS_CRIEURS[i];
    const t1 = mot(2, 0) - 0.12;
    const loin: V3 = [0, 0, -400];
    out.push({ id: `c${i + 1}`, tenue: t, graine: i * 0.37 + 0.2, echelle: 0.95 + (i % 3) * 0.03, sansClin: false, etapes: [etape(-5, p, "debout", { ry: cap(p, L_RUE) }), etape(t1, p, "debout", { ry: cap(p, L_RUE) }), etape(t1 + 0.01, loin, "debout", { ry: Math.PI })] });
  });

  // ---------------- la foule de la place : debout autour de l'estrade
  CITOYENS.forEach((c, i) => {
    out.push({ id: `v${i}`, tenue: tenueCitoyen(i), graine: i * 0.37, echelle: echelleCitoyen(i), sansClin: true, etapes: [etape(-5, [c.x, 0, c.z], "debout", { ry: c.ry })] });
  });

  // ---------------- trois passants qui traversent Léo sans le voir (scène 5)
  const traverse = (id: string, de: V3, vers: V3, t0: number, tenue: Tenue, g: number) => out.push({ id, tenue, graine: g, echelle: 0.97, sansClin: true, etapes: [etape(t0, de, "marche"), etape(t0 + duree(de, vers, 3.0), vers, "marche")] });
  const croise = (k: number, de: V3, tCroise: number, id: string, tenue: Tenue, g: number) => {
    // droite passant par Léo : de → L_PLACE → au-delà
    const dx = L_PLACE[0] - de[0];
    const dz = L_PLACE[2] - de[2];
    const L = Math.hypot(dx, dz);
    const vers: V3 = [L_PLACE[0] + (dx / L) * 6.5, 0, L_PLACE[2] + (dz / L) * 6.5];
    const t0 = tCroise - L / 3.0;
    void k;
    traverse(id, de, vers, t0, tenue, g);
  };
  croise(0, [-5.6, 0, 9.4], mot(4, 27) + 0.5, "pa1", tenueCitoyen(401), 0.2);
  croise(1, [5.4, 0, 10.2], mot(4, 28) + 0.35, "pa2", tenueCitoyen(402), 0.7);
  croise(2, [-1.8, 0, 12.5], mot(4, 30) + 0.2, "pa3", tenueCitoyen(403), 1.1);

  // ---------------- l'homme-lettres (trajet seulement : le corps est dessiné par homme.tsx)
  out.push({ id: "homme", tenue: T_HOMME, graine: 0.3, echelle: ECH_HOMME, sansClin: true, etapes: trajetHomme(ev.marche).etapes });
  void fixe;
  return out;
}

/** Lacet de l'homme-lettres : il se retourne face à Léo (et à la rue) pendant « Il s'est retourné ». */
export function ryHomme(T: number, ev: Record<string, number>, ryBase: number): number {
  if (T < ev.retourne - 0.05) return ryBase;
  const k = Math.min(1, Math.max(0, (T - ev.retourne - 0.1) / 1.0));
  const u = k * k * (3 - 2 * k);
  return ryBase + (0 - ryBase) * u;
}
