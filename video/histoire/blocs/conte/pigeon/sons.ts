/**
 * « Tout le monde a un pigeon sur la tête, sauf moi » (pigeon) — bande son. Musique de MARQUE (version rapide, ../marque), un seul appel, toujours
 * baissée sous la voix ; elle s'arrête NET sur le COIN et ne revient à plein qu'à l'envol général. Bruitages synthétisés (video/public/sfx/pigeon/,
 * src/audio/synth-pigeon.ts), aucun mot, calés sur les événements de histoire.ts et sur les vrais appuis des pieds (mêmes trajets que l'image).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { chef, duree, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { borne } from "../fleurs/poses";
import { parcouru, type Trajet } from "../physique/mouvement";
import { E, ECH_G, ENTREE6, FUITE9, MARCHE10, MARCHE7, N, VIREUR, tLent } from "./histoire";

const O = (n: string) => `sfx/pigeon/${n}.wav`;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { [O("coin")]: 0.72, [O("envol-masse")]: 0.6, [O("cri")]: 0.36, [O("montee")]: 0.3, [O("tampon")]: 0.46, [O("pas-geant")]: 0.5, [O("sting")]: 0.32, [O("clochette")]: 0.24, [O("scintille")]: 0.24 };

/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain], échantillonnée tous les 0,05 s. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (t: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (t - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - t) / 0.3))));
  const pts: Pt[] = [];
  for (let t = 0; t <= fin + 0.05; t += 0.05) pts.push([Math.round(t * 100) / 100, Math.round(g(t) * 1000) / 1000]);
  return pts;
}
/** Instants où un pied se POSE sur un trajet (même phase que `suit` : un pas par unité, 84 % en vol). `h` = horloge du personnage (ralenti). */
function appuis(j: Trajet, a: number, b: number, ech = 1, h: (T: number) => number = (T) => T): number[] {
  const n0 = 0.62 * ech * borne(0.72 + 0.13 * j.v, 0.7, 1.55), n = j.l > 1.2 * n0 ? j.l / (Math.round(j.l / n0 - 0.5) + 0.5) : n0;
  const f = (T: number) => { const s = parcouru(j, h(T)); return (s < 0.5 * n ? s / (0.5 * n) : 1 + (s - 0.5 * n) / n) + 0.16; };
  const r: number[] = [];
  let p = Math.floor(f(a));
  for (let T = a; T < b; T += 1 / 60) { const k = Math.floor(f(T)); if (k > p) r.push(T); p = k; }
  return r;
}

export function sonsPigeon(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = N({ data }), c = chef(m, d), fin = d.fin, e = E(d);
  const q = new Proxy({} as Record<string, number>, { get: (_o, k) => e.c(k as Parameters<typeof e.c>[0]) });
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    const src = O(n);
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(src), fin - t0);
    if (dur < 0.06) return;
    c.hit(src, t0, Math.min(vol, PLAFOND[src] ?? 0.4), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(src) - 0.02 ? 0.08 : 0 });
  };
  const pas = (ts: number[], vol: number) => ts.forEach((x, k) => J(k % 2 ? "pas-b" : "pas-a", x - 0.01, vol * (k % 2 ? 0.88 : 1)));

  // ---------------------------------------------------------------- Musique : creux devant le bureau et la chute, arrêt NET au COIN, silence avant l'envol
  const base = courbeMarque(fin, [[e.etAlors - 0.2, e.tampon - 0.3], [e.torchon - 0.4, q.s6p5 - 0.2], [q.s9p1 + 0.6, e.grue - 0.4]]);
  const entree = (t: number) => (t < 1.2 ? Math.max(0.55, base(t)) : base(t)); // la scène démarre à fond : pas de fondu d'entrée sensible
  const coupe = (t: number) => (t < e.coin ? 1 : t < e.baisse + 0.1 ? 0 : t < q.s8p2 + 0.1 ? 0.3 * Math.min(1, (t - e.baisse - 0.1) / 0.5) : t < e.panique ? 0 : 1);
  musiqueMarque(c, "rapide", (t) => entree(t) * coupe(t), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles) : la rue se tait d'un coup au COIN
  const boucle = (n: string, gain: number, duck: number, pts: Pt[]) => c.piste(O(n), gain, duck, (x) => (n === "rue" && x >= e.coin && x < e.baisse ? 0 : lire(pts, x)), { periode: duree(O(n)) - 0.02 });
  boucle("rue", 0.5, 0.45, fenetres([[-1, q.s3p1, 0.34], [q.s3p1, q.s4p1, 0.1], [q.s6p1, q.s6p2, 0.24], [q.s7p1, e.coin - 0.1, 0.34], [e.baisse + 0.2, q.s8p2, 0.12]], fin));
  boucle("terrasse", 0.5, 0.45, fenetres([[q.s5p1, q.s6p1, 0.34]], fin));
  boucle("ruelle", 0.5, 0.45, fenetres([[q.s6p2, q.s7p1, 0.34]], fin));
  boucle("hauteur", 0.5, 0.45, fenetres([[q.s4p1, q.s5p1, 0.06], [q.s9p1, q.s10p1, 0.2], [q.s10p1 + 1.2, fin, 0.34]], fin));

  // ---------------------------------------------------------------- 1 Toutes les têtes se tournent
  J("tetes", 0, 0.42);
  J("doigt", 0.03, 0.26);
  J("rou-question", 0.12, 0.34);
  J("cou-a", 0.55, 0.2); J("rou-a", 1.15, 0.2); J("cou-b", 1.7, 0.18);
  J("tetes", e.penche - 0.12, 0.34);
  J("rou-foule", e.penche + 0.02, 0.26, { duree: 1.3 });
  J("cou-a", e.toise, 0.26); J("cou-b", e.toise + 0.22, 0.24); J("cou-a", e.toise + 0.5, 0.22);
  J("rou-indigne", q.s1p2 + 1.45, 0.3);
  // ---------------------------------------------------------------- 2 Leur vie avec leur pigeon
  J("poussette", q.s2p1 + 0.05, 0.24); J("piou", q.s2p1 + 0.35, 0.3); J("rou-c", q.s2p1 + 1.25, 0.2); J("piou", q.s2p1 + 1.75, 0.16);
  pas(appuis(VIREUR(d), q.s2p2, q.s2p3 - 0.05), 0.2);
  J("cou-a", e.vire - 0.05, 0.34); J("rou-d", e.vire, 0.28); J("whoosh", e.vire + 0.18, 0.14);
  J("souffle", q.s2p3 + 0.1, 0.24);
  J("plume", e.plumeA - 0.55, 0.26);
  J("cheveux", e.cheveux - 0.04, 0.34);
  J("plume", e.plumeB - 0.1, 0.2, { duree: 0.5 });
  // ---------------------------------------------------------------- 3 La boulangerie
  J("clochette", q.s3p1 + 0.02, 0.2);
  J("cou-b", q.s3p2 + 0.15, 0.24);
  J("rou-doux", e.murmure - 0.12, 0.4, { duck: 0.35 });
  J("cou-a", e.non - 0.12, 0.3); J("cou-b", e.non + 0.1, 0.3); J("cou-a", e.non + 0.32, 0.26);
  J("rou-non", e.non + 0.28, 0.36);
  J("sting", q.s3p3 + 0.05, 0.22);
  J("rou-b", q.s3p3 + 1.0, 0.18);
  J("biscotte", e.biscotte - 0.3, 0.36); J("biscotte", e.biscotte + 0.55, 0.22, { duree: 0.5 });
  J("rou-a", q.s3p4 + 1.15, 0.18);
  // ---------------------------------------------------------------- 4 L'entretien
  J("papier", e.tourneCV - 0.1, 0.36); J("papier-court", e.tourneCV + 0.75, 0.26);
  J("cou-b", q.s4p2 - 0.35, 0.22);
  J("cou-a", q.s4p2 + 0.35, 0.26);
  J("rou-question", e.etAlors - 0.1, 0.42, { duck: 0.35 });
  [0.12, 0.62, 1.12].forEach((x, k) => J(k % 2 ? "toc" : "tic", q.s4p3 + x, 0.26, { duck: 0.3 }));
  J("aile", q.s4p4 + 0.12, 0.2); J("pas-a", q.s4p4 + 0.4, 0.14); J("pas-b", q.s4p4 + 0.62, 0.14);
  J("whoosh", e.tampon - 0.3, 0.18, { duree: 0.3 });
  J("tampon", e.tampon - 0.01, 0.46, { duck: 0.3 });
  J("rou-indigne", e.tampon + 0.34, 0.32);
  // ---------------------------------------------------------------- 5 La terrasse
  J("chaise", q.s5p1 + 0.12, 0.2);
  J("rou-b", q.s5p1 + 0.95, 0.18);
  J("hop", e.trois - 0.05, 0.34); J("rou-d", e.trois + 0.1, 0.36, { duck: 0.4 });
  J("cou-a", q.s5p2 + 0.95, 0.2);
  J("cou-b", e.pan, 0.24);
  J("frite", e.frite - 0.06, 0.42, { duck: 0.4 }); J("croque", e.frite + 0.3, 0.34, { duck: 0.4 });
  J("avale", e.avale, 0.36, { duck: 0.4 });
  J("sting", q.s5p3 + 0.1, 0.18);
  J("rou-c", q.s5p3 + 1.1, 0.24);
  // ---------------------------------------------------------------- 6 Même les pigeons du banc ; la ruelle
  J("rou-a", q.s6p1 + 0.3, 0.26);
  J("rou-indigne", e.refus - 0.05, 0.3);
  J("envol", e.refus + 0.7, 0.4, { duck: 0.4 });
  J("chute", e.refus + 0.95, 0.14, { duree: 0.9 });
  pas(appuis(ENTREE6(d), q.s6p2, q.s6p3), 0.24);
  J("whoosh", q.s6p2 - 0.12, 0.12);
  J("manteau", e.manteau - 0.1, 0.42, { duck: 0.4 });
  J("coin-doux", q.s6p4 + 0.55, 0.2);
  J("torchon", e.torchon - 0.08, 0.4); J("pas-b", e.torchon + 0.4, 0.14); J("coin-doux", e.torchon + 0.8, 0.16);
  J("sting", e.prix + 0.55, 0.26);
  J("hoquet", q.s6p5 - 0.05, 0.14, { duree: 0.5 });
  J("billets", e.donne - 0.4, 0.36); J("papier-court", e.prend, 0.34); J("billets", e.prend + 0.1, 0.24, { duree: 0.4 });
  // ---------------------------------------------------------------- 7 Le défilé au ralenti, puis COIN
  J("scintille", q.s7p1 + 0.03, 0.22);
  J("lunettes", q.s7p1 + 0.55, 0.22);
  pas(appuis(MARCHE7(d), q.s7p1, e.coin - 0.1, 1, (T) => tLent(d, T)), 0.26);
  J("rou-b", q.s7p1 + 1.1, 0.18); J("rou-d", q.s7p1 + 2.0, 0.16); J("rou-a", q.s7p1 + 2.9, 0.16);
  J("coin-loin", q.s7p1 + 1.7, 0.12);
  J("rou-question", q.s7p2 + 0.1, 0.2);
  J("ailes", e.fouet - 0.02, 0.26, { duree: 0.34, duck: 0.2 });
  J("coin", e.coin - 0.01, 0.72, { duck: 0.2 });
  J("hoquet", e.coin + 0.62, 0.28, { duck: 0.3 });
  J("lunettes", e.baisse, 0.2); J("cou-a", e.baisse + 0.25, 0.16);
  J("tic", q.s7p3 + 0.95, 0.2); J("toc", q.s7p3 + 1.4, 0.18);
  // ---------------------------------------------------------------- 8 « Ça, c'est pas un pigeon »
  J("cou-b", q.s8p1 + 0.1, 0.24); J("cou-a", q.s8p1 + 0.75, 0.2);
  J("rou-question", q.s8p1 + 1.2, 0.2);
  J("coin-doux", q.s8p2 + 0.15, 0.26);
  J("montee", e.panique - 1.42, 0.26, { duck: 0.35 });
  J("envol-masse", e.panique - 0.01, 0.6, { duck: 0.25 });
  J("cri", e.panique + 0.05, 0.34, { duck: 0.4 });
  J("course", e.panique + 0.42, 0.4, { duck: 0.35 });
  [0.08, 0.24, 0.45].forEach((x, k) => J("chapeau", e.panique + x, 0.24 - 0.04 * k));
  [0.5, 0.85, 1.25].forEach((x, k) => J("envol", e.panique + x, 0.22 - 0.05 * k));
  J("plumes", e.panique + 0.6, 0.36);
  J("atterrit", e.panique + 1.15, 0.16);
  // ---------------------------------------------------------------- 9 Seul sous les plumes
  J("plumes-retombe", q.s9p1 - 0.1, 0.3);
  J("compte-1", e.un - 0.03, 0.3); J("compte-2", e.deux - 0.03, 0.3); J("compte-3", e.trois9 - 0.03, 0.3);
  J("coin-petit", e.canard9 + 0.28, 0.34, { duck: 0.35 });
  pas(appuis(FUITE9(d), q.s9p1, q.s9p2), 0.08);
  J("plume", q.s9p2 + 0.1, 0.22);
  J("cou-b", e.donc + 0.4, 0.14);
  J("grave", e.moi + 0.12, 0.3); J("chute", e.moi + 0.3, 0.16, { duree: 0.65 });
  // ---------------------------------------------------------------- 10 Le changement d'échelle
  J("whoosh", q.s10p1 - 0.12, 0.16);
  J("cheveux", q.s10p1 + 0.3, 0.18, { duree: 0.3 });
  J("grue", e.grue - 0.05, 0.36, { duck: 0.4 });
  appuis(MARCHE10(d), e.grue - 0.3, fin, ECH_G).forEach((x, k) => J("pas-geant", x - 0.01, x < q.s10p2 ? 0.36 : k % 2 ? 0.42 : 0.46, { duck: 0.45 }));
  J("cou-a", e.rou1 - 0.1, 0.24); J("cou-b", e.rou1 + 0.42, 0.22); J("cou-a", e.rou2 - 0.08, 0.24);
  J("rou-foule", e.rou2 + 0.35, 0.18, { duree: 1.4 });
  // ---------------------------------------------------------------- 11 Et sur SA tête…
  J("ailes", e.pose - 0.4, 0.3, { duree: 0.42 });
  J("atterrit", e.pose - 0.01, 0.42, { duck: 0.35 });
  J("coin-petit", e.pose + 0.5, 0.26);
  J("grue", e.recule - 0.05, 0.16);
  J("fin", fin - 1.75, 0.28);
  return valides(c.sons);
}
