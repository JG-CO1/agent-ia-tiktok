/**
 * « Tout ce que tu trouves devient à toi » — personnages (habitants) et événements calés sur les mots.
 * Repères [scène, mot] : voir histoires/recits/objets-trouves.json (scène 1 = indice 0) ; instants réels : `scripts/mots.ts objets-trouves`.
 * Apparences FIXES : Sacha (blouson olive, mèche relevée), le vieil homme (cheveux blancs, long manteau gris, écharpe bordeaux, canne),
 * trois voisins grognons, le brocanteur (tablier). Les poses fines, les mains et les larmes sont décidées dans Decor.tsx
 * à partir de ces instants (fonction pure du temps). Un seul Sacha traverse tous les lieux : des « sauts » aux coupes de plan
 * le placent là où la caméra l'attend.
 */
import type { V3 } from "../../geo";
import { HANCHE, type Pose, type Tenue } from "../../avatar";
import { type Etape, type Habitant, type Mode, duree } from "../../ville/foule";
import { CH, RL } from "./monde";

type Mot = (scene: number, k: number) => number;

// ------------------------------------------------------------------ Tenues (apparence fixe)
export const T_SACHA: Tenue = { genre: "figurant", peau: "#E6B98F", haut: "#6E7B3A", bas: "#35466B", chaussures: "#EDE3CF", cheveux: "#7B5334" };
export const T_VIEUX: Tenue = { genre: "figurant", peau: "#D9AE8B", haut: "#6F7078", bas: "#3E3E46", chaussures: "#1E1E22", cheveux: "#F6F6F6", manteau: "#6F7078", echarpe: "#7A1F2B" };
export const T_VOISINE: Tenue = { genre: "figurant", peau: "#E6B98F", haut: "#B8466E", bas: "#5B3A4A", chaussures: "#3A2A2A", cheveux: "#5A3A2A", robe: "#B8466E", bandeau: "#F4E7C0" };
export const T_VOISIN: Tenue = { genre: "figurant", peau: "#D9AE8B", haut: "#8A8F3A", bas: "#4A4A52", chaussures: "#2A2A2E", cheveux: "#B8B8B8", casquette: "#6B3F22" };
export const T_VOISINE2: Tenue = { genre: "figurant", peau: "#C98F66", haut: "#2E7D86", bas: "#3A3A44", chaussures: "#2A2A2E", cheveux: "#2A2A2E", lunettes: "#17171C", longs: "#2A2A2E" };
export const T_BROCANTEUR: Tenue = { genre: "figurant", peau: "#D9AE8B", haut: "#8A5A36", bas: "#3A3A44", chaussures: "#2A2A2E", cheveux: "#4A3A2A", tablier: "#E8D9B0", feutre: "#4A3A2A" };
export const T_RAMASSEUR: Tenue = { genre: "figurant", peau: "#C98F66", haut: "#3A4A6A", bas: "#2A2A34", chaussures: "#1E1E22", cheveux: "#2A2A2E", manteau: "#3A4A6A", capuche: "#3A4A6A" };
const PEAU = ["#E6B98F", "#D9AE8B", "#C98F66", "#F1C9A0", "#A66B45"];
const CHEV = ["#16161A", "#3A2A1E", "#D8B25A", "#7A4E2D", "#9A9A9A", "#D4561C"];
const HAUTS = ["#B8466E", "#2E7D86", "#E8B22A", "#6E3A5A", "#3E7A4A", "#C4451C", "#2B6E9C", "#EAD9B0"];
const BAS = ["#35466B", "#4A4A52", "#5A3B2A", "#2A3A2E", "#1B1B22"];
export function tenuePassant(i: number): Tenue {
  const h = (n: number, m: number) => Math.floor((Math.abs(Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1) * m);
  const t: Tenue = { genre: "figurant", peau: PEAU[h(1, PEAU.length)], haut: HAUTS[h(2, HAUTS.length)], bas: BAS[h(3, BAS.length)], chaussures: h(4, 2) ? "#EDE3CF" : "#1B1B22", cheveux: CHEV[h(5, CHEV.length)] };
  const a = h(6, 6);
  if (a === 0) t.casquette = HAUTS[h(7, HAUTS.length)];
  else if (a === 1) t.lunettes = "#23232C";
  else if (a === 2) { t.longs = t.cheveux; t.robe = HAUTS[h(8, HAUTS.length)]; }
  else if (a === 3) t.feutre = "#5A4632";
  return t;
}

// ------------------------------------------------------------------ Cinématique directe : bout de la main (monde)
const rotX = (v: V3, a: number): V3 => [v[0], v[1] * Math.cos(a) - v[2] * Math.sin(a), v[1] * Math.sin(a) + v[2] * Math.cos(a)];
const rotZ = (v: V3, a: number): V3 => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a), v[2]];
/** Bout de la main d'un avatar (cote = -1 : sa main droite ; +1 : sa main gauche), en repère monde. */
export function boutMain(a: { p: V3; ry: number; pose: Pose; echelle: number }, cote: 1 | -1 = -1): V3 {
  const m = cote === 1 ? a.pose.brasG : a.pose.brasD;
  const fore = rotX([0, -0.5, 0], m.pli ?? 0);
  const bras = rotX(rotZ([fore[0], fore[1] - 0.4, fore[2]], cote * (m.z ?? 0)), m.x);
  const l = rotX([cote * 0.68 + bras[0], 0.9 + bras[1], bras[2]], a.pose.torse ?? 0);
  const x = l[0] * a.echelle;
  const y = (l[1] + HANCHE + (a.pose.y ?? 0)) * a.echelle;
  const z = l[2] * a.echelle;
  return [a.p[0] + x * Math.cos(a.ry) + z * Math.sin(a.ry), a.p[1] + y, a.p[2] - x * Math.sin(a.ry) + z * Math.cos(a.ry)];
}

// ------------------------------------------------------------------ Lieux et repères
export const ECHELLE_SACHA = 0.9;
/** Position des pieds de Sacha quand il ramasse un objet situé en `o` (sa main droite arrive sur l'objet : `d` devant lui, 0,61 sur sa droite, cap `ry`). */
export const piedsPour = (o: V3, ry: number, d: number): V3 => [o[0] - Math.sin(ry) * d + 0.61 * Math.cos(ry), 0, o[2] - Math.cos(ry) * d - 0.61 * Math.sin(ry)];
export const SACHA_MURET: V3 = RL([3.05, 0, 5.6]);
export const VIEUX_FACE: V3 = RL([1.3, 0, 9.0]);
export const RY_VIEUX = Math.atan2(SACHA_MURET[0] - VIEUX_FACE[0], SACHA_MURET[2] - VIEUX_FACE[2]);
export const LANDAU: V3 = RL([0.4, 0, -25]);
export const SACHA_CHAMBRE: V3 = CH([-0.4, 0, 2.2]);

// ------------------------------------------------------------------ Événements
export function evenements(mot: Mot): Record<string, number> {
  const ev: Record<string, number> = {
    // scène 1 : la pièce du hook, la course aux objets
    piece0: mot(0, 15) - 0.05, // « ramasse. » : la main ferme sur la pièce
    cles: mot(0, 22) + 0.05, // « toujours, »
    lunettes: mot(0, 24), // « ramasse »
    ballon: mot(0, 25) + 0.04, // « tout. »
    // scène 2 : montage pièce / vélo / parapluie, voisins, chambre
    piece1: mot(1, 1) + 0.04, // « pièce, »
    velo: mot(1, 3) + 0.0, // « vélo, »
    parapluie: mot(1, 5) - 0.02, // « parapluie. »
    voisins: mot(1, 6), // « Les voisins »
    regle: mot(1, 11), // « règle »
    rends: mot(1, 17), // « rends »
    chambre: mot(1, 20) - 0.06, // « et ma chambre »
    deborde: mot(1, 23),
    tresors: mot(1, 25),
    // scène 3 : la ruelle, la montre, la rue qui se décolore
    montre0: mot(2, 8) - 0.06, // la montre apparaît dans le cadre
    prise: mot(2, 14) + 0.05, // « ramassant, » : la main se referme sur la montre
    fige: mot(2, 17), // « la rue » : les passants se figent
    decolore0: mot(2, 16) + 0.04, // « vu »
    decolore1: mot(2, 21) + 0.1, // « comme »
    // scène 4 : le vieil homme
    vieuxPart: mot(2, 2) - 0.2,
    arrive: mot(3, 6) + 0.3, // il est là, face à Sacha
    larmes: mot(3, 5), // « les larmes »
    supplie: mot(3, 12), // « montre »
    rendsLa: mot(3, 16),
    refuse: mot(3, 25),
    // scène 5 : la montre s'ouvre, la photo, le flashback
    souri: mot(4, 2),
    ouvre0: mot(4, 4) + 0.15, // « et l'a »
    ouvre1: mot(4, 6) + 0.1, // « ouverte »
    photo: mot(4, 11), // « photo »
    souvenir0: mot(4, 19) - 0.1, // « cette ruelle » : flashback
    ramasseur0: mot(4, 24) - 0.4,
    ramasse: mot(4, 28), // « ramassé. »
    souvenir1: mot(4, 29) - 0.05, // « La règle est la règle » : retour au présent
    // scène 6 : le twist
    compare: mot(5, 0),
    moi: mot(5, 3), // « moi. » : Sacha reconnaît le bébé
    fils: mot(5, 13), // « fils. »
    trouve: mot(5, 17), // « un objet trouvé »
    repart: mot(5, 24), // la montre repart
  };
  return ev;
}

// ------------------------------------------------------------------ Aides
const etape = (t: number, p: V3, mode: Mode = "debout", extra: Partial<Etape> = {}): Etape => ({ t, p, mode, ...extra });
const fixe = (id: string, tenue: Tenue, p: V3, ry: number, echelle = 1, graine = 0): Habitant => ({ id, tenue, graine, echelle, etapes: [etape(-5, p, "debout", { ry })] });
/** Saut instantané (coupe de plan) : on reste en place jusqu'à t - 2 ms puis on réapparaît ailleurs. */
function saut(e: Etape[], t: number, p: V3, mode: Mode, extra: Partial<Etape> = {}) {
  const l = e[e.length - 1];
  e.push(etape(t - 0.002, l.p, l.mode, { ry: l.ry, emotion: l.emotion }));
  e.push(etape(t, p, mode, extra));
}

/** Pivot sur place : de `ryDe` à `ryVers` entre t0 et t1 (déplacement de 6 cm dans le cap de départ pour que le cap ne saute pas). */
function tourne(e: Etape[], t0: number, t1: number, p: V3, ryDe: number, ryVers: number) {
  const l = e[e.length - 1];
  if (l.t < t0 - 0.001) e.push(etape(t0, p, "debout", { ry: ryDe, emotion: l.emotion }));
  e.push(etape(t1, [p[0] + Math.sin(ryDe) * 0.06, p[1], p[2] + Math.cos(ryDe) * 0.06], "debout", { ry: ryVers, emotion: l.emotion }));
}

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const out: Habitant[] = [];

  // ---------------- SACHA : un seul personnage, plusieurs lieux (sauts aux coupes de plan)
  {
    const e: Etape[] = [];
    const piece0 = piedsPour([1.6, 0.12, 17], Math.PI, 0.78);
    // il n'est pas dans le cadre du tout premier plan (la pièce seule, qui brille) : il saute à la coupe suivante
    e.push(etape(-5, [300, 0, 300], "debout", { ry: Math.PI, emotion: "curieux" }));
    saut(e, mot(0, 7) - 0.06, piece0, "debout", { ry: Math.PI, emotion: "curieux" });
    e.push(etape(ev.piece0 + 0.25, piece0, "debout", { ry: Math.PI, emotion: "sourire" }));
    tourne(e, ev.piece0 + 0.25, ev.piece0 + 0.75, piece0, Math.PI, 0);
    e.push(etape(4.9, piece0, "course", { ry: 0, emotion: "sourire" }));
    const cles = piedsPour([3.2, 0.12, 14.2], Math.PI, 0.78);
    const lunettes = piedsPour([0.6, 0.12, 11.4], Math.PI, 0.78);
    const ballon = piedsPour([-0.8, 0.7, 8.8], Math.PI, 0.78);
    e.push(etape(ev.cles - 0.05, cles, "debout", { emotion: "sourire" }));
    e.push(etape(ev.cles + 0.28, cles, "course", { emotion: "sourire" }));
    e.push(etape(ev.lunettes - 0.05, lunettes, "debout", { emotion: "sourire" }));
    e.push(etape(ev.lunettes + 0.28, lunettes, "course", { emotion: "sourire" }));
    e.push(etape(ev.ballon - 0.05, ballon, "debout", { emotion: "sourire" }));
    e.push(etape(ev.ballon + 0.25, ballon, "debout", { emotion: "sourire" }));
    // montage : pièce, vélo, parapluie (un lieu par plan, saut exactement à la coupe)
    const dp = (s: number, k: number) => mot(s, k) - 0.06;
    const piece1 = piedsPour([3.6, 0.12, -3], Math.PI, 0.78);
    const velo = piedsPour([-5.0, 0, -6], Math.PI, 1.2);
    const parap = piedsPour([4.4, 0.12, -10.5], Math.PI, 0.78);
    saut(e, dp(1, 0), piece1, "debout", { ry: Math.PI, emotion: "curieux" });
    e.push(etape(ev.piece1 + 0.3, piece1, "debout", { ry: Math.PI, emotion: "sourire" }));
    saut(e, dp(1, 2), velo, "debout", { ry: Math.PI, emotion: "curieux" });
    e.push(etape(ev.velo + 0.5, velo, "debout", { ry: Math.PI, emotion: "sourire" }));
    saut(e, dp(1, 5), parap, "debout", { ry: Math.PI, emotion: "curieux" });
    e.push(etape(ev.parapluie + 0.6, parap, "debout", { ry: Math.PI, emotion: "sourire" }));
    // balade sur le trottoir devant les voisins
    const d0: V3 = [8.2, 0, 8.4];
    const d1: V3 = [8.2, 0, -3.2];
    saut(e, dp(1, 6), d0, "marche", { emotion: "sourire" });
    e.push(etape(dp(1, 20) - 0.05, d1, "marche", { emotion: "sourire" }));
    // la chambre
    saut(e, dp(1, 20), SACHA_CHAMBRE, "debout", { ry: 0.2, emotion: "sourire" });
    // la ruelle : il marche vers le muret, tend la main, se retourne vers la rue qui se vide, fait face au vieil homme, lui tourne le dos, revient
    const a0 = RL([1.0, 0, 12.5]);
    saut(e, dp(2, 0), a0, "marche", { emotion: "neutre" });
    e.push(etape(mot(2, 6) + 0.2, SACHA_MURET, "debout", { ry: Math.PI / 2, emotion: "curieux" }));
    e.push(etape(ev.decolore0, SACHA_MURET, "debout", { ry: Math.PI / 2, emotion: "surpris" }));
    tourne(e, ev.decolore0 + 0.0, ev.decolore0 + 0.55, SACHA_MURET, Math.PI / 2, -Math.PI / 2);
    tourne(e, ev.arrive - 1.6, ev.arrive - 0.9, e[e.length - 1].p, -Math.PI / 2, 0);
    tourne(e, ev.refuse + 0.1, ev.refuse + 0.6, e[e.length - 1].p, 0, Math.PI * 0.62);
    tourne(e, ev.compare - 0.9, ev.compare - 0.3, e[e.length - 1].p, Math.PI * 0.62, -0.2);
    out.push({ id: "sacha", tenue: T_SACHA, graine: 0.4, echelle: ECHELLE_SACHA, etapes: e });
  }

  // ---------------- VOISINS GROGNONS (rue)
  out.push(fixe("voisine", T_VOISINE, [12.4, 0, 6.4], -Math.PI / 2, 1.0, 0.7));
  out.push(fixe("voisin", T_VOISIN, [12.4, 0, 1.4], -Math.PI / 2, 1.04, 1.5));
  out.push(fixe("voisine2", T_VOISINE2, [12.4, 0, -3.2], -Math.PI / 2, 0.98, 2.3));

  // ---------------- piétons lointains (vie de la rue, scène 1)
  for (let i = 0; i < 4; i++) {
    const x = i % 2 ? 7.4 : -7.4;
    const z0 = 60 - i * 14;
    out.push({ id: `rp${i}`, tenue: tenuePassant(40 + i), graine: i, echelle: 0.95 + (i % 3) * 0.04, etapes: [etape(-5, [x, 0, z0], "marche"), etape(-5 + duree([x, 0, z0], [x, 0, z0 - 100], 2.4), [x, 0, z0 - 100], "marche")] });
  }

  // ---------------- RUELLE : le vieil homme et les passants
  {
    const e: Etape[] = [];
    const dep = RL([-3.0, 0, 23.0]);
    e.push(etape(-5, dep, "debout", { ry: Math.PI, emotion: "triste" }));
    e.push(etape(ev.vieuxPart, dep, "debout", { ry: Math.PI, emotion: "triste" }));
    const prod = RL([2.3, 0, 12.0]);
    e.push(etape(ev.arrive - 1.2, prod, "marche", { emotion: "triste" }));
    e.push(etape(ev.arrive, VIEUX_FACE, "marche", { ry: RY_VIEUX, emotion: "triste" }));
    e.push(etape(ev.larmes + 0.5, VIEUX_FACE, "debout", { ry: RY_VIEUX, emotion: "larmes" }));
    e.push(etape(ev.souri, VIEUX_FACE, "debout", { ry: RY_VIEUX, emotion: "triste" }));
    out.push({ id: "vieux", tenue: T_VIEUX, graine: 1.1, echelle: 1.02, etapes: e });
  }
  {
    // passants qui marchent jusqu'à l'instant où la rue se décolore, puis se figent en regardant Sacha
    const tf = ev.fige;
    const alleesTemps = (t0: number, a: V3, b: V3, ry: number) => [etape(-5, a, "debout", { ry }), etape(t0, a, "marche", { ry }), etape(tf, b, "debout", { ry, emotion: "vide" })];
    const vers = (p: V3) => Math.atan2(SACHA_MURET[0] - p[0], SACHA_MURET[2] - p[2]);
    const mk = (id: string, i: number, a: V3, b: V3, t0 = 14.6) => out.push({ id, tenue: tenuePassant(i), graine: i * 0.37, echelle: 0.92 + (i % 4) * 0.04, etapes: alleesTemps(t0, a, b, vers(b)) });
    mk("pa1", 1, RL([-2.4, 0, 25.5]), RL([-1.8, 0, 14.2]));
    mk("pa2", 2, RL([1.6, 0, -18]), RL([1.6, 0, -1.8]));
    mk("pa3", 3, RL([-2.2, 0, -22]), RL([-2.2, 0, -5.4]));
    mk("pa4", 4, RL([3.0, 0, 25]), RL([1.2, 0, 15.8]));
    mk("pa5", 5, RL([0.2, 0, -14]), RL([0.0, 0, 1.2]));
    mk("pa6", 6, RL([-3.6, 0, 30]), RL([-3.2, 0, 19.5]));
    // badauds immobiles devant les étals qui se retournent d'un coup
    const tourne = (id: string, i: number, p: V3, ry0: number) => out.push({ id, tenue: tenuePassant(i), graine: i * 0.37, echelle: 0.94 + (i % 3) * 0.04, etapes: [etape(-5, p, "debout", { ry: ry0 }), etape(tf, p, "debout", { ry: vers(p), emotion: "vide" })] });
    tourne("pb1", 7, RL([-2.4, 0, 3.6]), -Math.PI / 2);
    tourne("pb2", 8, RL([2.6, 0, -6.6]), Math.PI / 2);
    tourne("pb3", 9, RL([-2.5, 0, 16.4]), -Math.PI / 2);
    tourne("pb4", 10, RL([2.4, 0, 19.4]), Math.PI / 2);
    // le brocanteur, derrière son étal
    out.push({ id: "broc", tenue: T_BROCANTEUR, graine: 2.2, echelle: 1.0, etapes: [etape(-5, RL([-5.5, 0, 2.0]), "debout", { ry: Math.PI / 2 }), etape(tf, RL([-5.5, 0, 2.0]), "debout", { ry: vers(RL([-5.5, 0, 2.0])), emotion: "vide" })] });
  }
  // flashback : celui qui ramasse le bébé (il attend au fond de la ruelle, près de la porte du fond)
  {
    const e: Etape[] = [];
    const base = RL([3.0, 0, -31.5]);
    const pied = RL([-0.9, 0, -24.0]);
    e.push(etape(-5, base, "debout", { ry: -Math.PI / 2 }));
    e.push(etape(ev.ramasseur0, base, "marche", { ry: 0 }));
    e.push(etape(ev.ramasse - 0.3, pied, "debout", { ry: Math.PI / 2, emotion: "inquiet" }));
    e.push(etape(ev.ramasse + 0.5, pied, "debout", { ry: Math.PI / 2, emotion: "neutre" }));
    e.push(etape(ev.ramasse + 2.2, base, "marche", { emotion: "neutre" }));
    out.push({ id: "ramasseur", tenue: T_RAMASSEUR, graine: 3.1, echelle: 1.0, etapes: e });
  }
  void ev;
  return out;
}
