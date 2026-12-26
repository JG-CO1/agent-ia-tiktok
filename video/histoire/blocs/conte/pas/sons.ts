/**
 * « L'interdiction de marcher dans les pas d'un autre » (regle-pas) — bande son. Musique de MARQUE (version mélancolique, ../marque), un seul appel ; elle se tait sur « Il me l'a jamais dit », juste avant l'effet,
 * et se coupe avant « Alors, j'ai fait des petits pas. ». Bruitages synthétisés (video/public/sfx/pas/, src/audio/synth-pas.ts), aucun mot ; tout est calé sur `E(d)`.
 * LES PAS ont leur motif : le grand (grave et doux), le petit (clair) ; à la fin, ils tombent toujours au même instant. Chaque appui est lu dans la pose des personnages : le son tombe quand le pied se pose à l'image.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { gens } from "./acteurs";
import { E, pt, t, type Donnees, type Plan } from "./histoire";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/pas/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { deferle: 0.66, fend: 0.5, retrait: 0.6, lumiere: 0.46, montee: 0.36, contact: 0.5, claque: 0.5, enorme: 0.52, moteur: 0.4 };
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}
/** Les instants où un pied de `id` se pose, lus image par image dans sa pose. */
function appuis(d: Donnees, p: Plan, id: string): number[] {
  const e = E(d), r: number[] = [], y: Record<string, number[]> = { G: [], D: [] };
  for (let f = Math.ceil(e.c(p) * 30 + 0.01); f / 30 < e.fc(p) - 0.02; f++) {
    const a = gens(d, f / 30).find((x) => x.id === id); if (!a) { y.G.length = y.D.length = 0; continue; }
    const s = a.sq as unknown as Record<string, Parameters<typeof pt>[0]>;
    for (const c of ["G", "D"]) { const l = y[c], h = pt(s[`genou${c}`], [0, -0.44, 0])[1] / a.ech; l.push(h); const m = Math.min(...l.slice(-14)), n = l.length; if (n > 2 && h < m + 0.012 && l[n - 2] >= m + 0.012 && Math.max(...l.slice(-9)) > m + 0.05 && (!r.length || f / 30 - r[r.length - 1] > 0.12)) r.push(f / 30); }
  }
  return r;
}

const memo = new WeakMap<object, Son[]>();
export function sonsPas(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, deja = memo.get(d); if (deja) return deja;
  const c = chef(m, d as never), fin = d.fin, e = E(d), q = e.c;
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.42), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };
  const foulees = (p: Plan, id: string, n: string, k: number, vol: number) => appuis(d, p, id).forEach((x, i) => J(`${n}-${1 + (i % k)}`, x - 0.02, vol));

  // ---------------------------------------------------------------- Musique
  const base = courbeMarque(fin, [[q("quai"), e.fc("restes")], [q("dernier"), q("restait")]]);
  /** Silences : [disparue à, revenue à partir de, durée du retour]. */
  const S: Array<[number, number, number]> = [[q("jamais") - 0.05, e.fc("jamais") + 0.05, 0.8], [q("effet") - 0.5, q("effet") + 0.05, 0.5]];
  const muet = (x: number) => S.reduce((g, [a, b, r]) => g * (x < a - 0.4 ? 1 : x < a ? (a - x) / 0.4 : x < b ? 0 : x < b + r ? (x - b) / r : 1), 1);
  musiqueMarque(c, "melancolique", (x) => (x < 1 ? Math.max(0.5, base(x)) : base(x)) * muet(x), { duck: 0.42, chute: e.chute }); // chute : « Alors, j'ai fait des petits pas. »
  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => lire(pts, x), { periode: duree(n) - 0.02 });
  boucle("mer", 0.5, fenetres([[0.4, q("regle"), 0.5], [q("restes"), q("sommeil"), 0.5], [q("sommeil"), q("entrepot"), 0.26], [q("jamais"), q("effet"), 0.46], [q("effet") + 2.6, q("dernier"), 0.12], [q("abonne"), q("demain"), 0.4], [q("question"), fin + 1, 0.46]], fin));
  boucle("ville", 0.5, fenetres([[q("regle"), q("chat"), 0.42], [q("chat"), q("frere"), 0.32], [q("demain"), q("question"), 0.3]], fin));
  boucle("entrepot", 0.5, fenetres([[q("entrepot"), q("jamais"), 0.5]], fin));
  boucle("matin", 0.5, fenetres([[q("frere"), q("restes"), 0.44], [q("dernier"), q("abonne"), 0.44]], fin));

  // ---------------------------------------------------------------- 1 La mer refuse
  J("deferle", 0, 0.66, { duck: 0.3 }); J("fend", 0.42, 0.46); J("nu-1", e.arret0 - 0.22, 0.38); J("nu-2", e.arret0, 0.4); J("vaguelette-1", q("pieds") + 0.1, 0.32); J("fend", q("haut") + 0.02, 0.26); J("ressac", q("haut") + 0.1, 0.22);
  // ---------------------------------------------------------------- 2 Règle n° 37
  J("panneau", e.montre1, 0.42); J("rire", e.montre1 + 0.9, 0.18); ["presse", "gamin", "mamie", "papa"].slice(0, 2).forEach((id, k) => appuis(d, "marelle", id).forEach((x, i) => J(`saute-${1 + ((i + k) % 3)}`, x - 0.2, 0.3 - 0.08 * k)));
  J("frotte", e.orteil - 0.35, 0.26); J("orteil", e.orteil, 0.36); J("grand-3", e.dedans, 0.22); J("sanglot", e.pleure, 0.36, { duree: Math.max(0.4, Math.min(duree("sanglot"), e.retire - e.pleure)) }); J("retire", e.retire, 0.42, { duck: 0.4 }); J("renifle", e.sec + 0.05, 0.3);
  // ---------------------------------------------------------------- 3 Le facteur
  [0.12, 0.5, 0.88, 1.26, 1.64, 2.02].forEach((x, k) => { if (q("chat") + x < e.fc("chat") - 0.1) J(`genou-${1 + (k % 2)}`, q("chat") + x, 0.28); }); J("sacoche", e.pattes, 0.28); J("miaou", e.miaou + 0.3, 0.26);
  J("tuile-1", q("toit") + 0.12, 0.36); J("tuile-2", q("toit") + 0.62, 0.3); J("miaou", q("toit") + 0.95, 0.26);
  // ---------------------------------------------------------------- 4 Mon frère : le grand pas, le petit pas
  J("cuir", e.semelle, 0.36); J("grand-1", e.semelleFin - 0.12, 0.34); foulees("matins", "ruben", "grand", 3, 0.34); foulees("matins", "petite", "petit", 3, 0.24); foulees("retard", "ruben", "grand", 3, 0.28); foulees("retard", "petite", "petit", 3, 0.24); J("cloche-loin", e.cloche, 0.3);
  // ---------------------------------------------------------------- 5 Avance !
  J("manche", e.tire, 0.36); J("tire", e.tire + 0.55, 0.34); J("manche", e.tire + 1.0, 0.3); J("tire", e.cede, 0.32); J("grand-2", e.cede + 0.3, 0.32); foulees("lent", "ruben", "grand", 3, 0.32); foulees("lent", "petite", "petit", 3, 0.22); J("soupir", e.soupire, 0.24);
  // ---------------------------------------------------------------- 6 Septembre
  J("porte-bus", q("quai") + 0.08, 0.36); J("vitre", e.main5 + 0.25, 0.3); J("moteur", e.depart, 0.22, { duck: 0.35 }); J("ressac", q("restes") + 0.05, 0.3); J("vaguelette-2", t(d, 5, 10), 0.18); J("note-g", t(d, 5, 12), 0.26);
  // ---------------------------------------------------------------- 7 Le premier
  J("lacet", e.pose1 - 0.4, 0.3); J("botte-1", e.pose1, 0.36); J("lacet", e.pose2 - 0.4, 0.26); J("botte-2", e.pose2, 0.36); J("vaguelette-1", q("premier") + 0.05, 0.24); J("frotte", e.leve6, 0.2); J("contact", e.contact, 0.5, { duck: 0.25 }); J("ressac", e.contact + 0.55, 0.26);
  // ---------------------------------------------------------------- 8 Il travaillait la nuit (puis : plus de musique)
  J("bascule", e.nuit, 0.24); J("baille", e.baille + 0.1, 0.2); J("tube", q("entrepot") + 0.02, 0.24); J("chariot", q("entrepot") + 0.1, 0.18); J("tictac", t(d, 7, 6), 0.34); J("jour", e.jour, 0.3); J("vaguelette-2", e.jourFin - 0.4, 0.2);
  // ---------------------------------------------------------------- 9 Un truc bizarre
  J("penche", e.penche, 0.3); J("goutte", t(d, 8, 5), 0.3); J("enorme", t(d, 8, 9), 0.52, { duck: 0.4 }); J("vaguelette-1", q("minuscules") + 0.1, 0.24); J("minuscules", t(d, 8, 13), 0.42, { duck: 0.4 });
  // ---------------------------------------------------------------- 10 L'effet : montée, silence, la mer s'en va
  J("note-g", t(d, 9, 2), 0.26); J("montee", q("effet") - 0.62, 0.36, { duree: Math.max(0.3, Math.min(1, 0.6)) }); J("retrait", e.retrait, 0.42, { duck: 0.22 }); J("lumiere", e.retrait + 0.75, 0.24, { duck: 0.3 });
  { const n = 6, a = e.allume, b = Math.min(e.fc("effet") - 0.5, a + 1.9); for (let k = 0; k < n; k++) J(`allume-${k + 1}`, a + ((b - a) * k) / (n - 1), 0.26 - 0.015 * k, { duck: 0.35 }); }
  { const pas: number[] = []; for (let x = e.marche9 + 0.7; x < e.fc("effet") - 0.2; x += 0.62) pas.push(x); pas.forEach((x) => J("ensemble", x, 0.18, { duck: 0.3 })); }
  // ---------------------------------------------------------------- 11 Le dernier
  foulees("dernier", "lison", "petit", 3, 0.2); J("goutte", e.regarde10 - 0.4, 0.26); J("flaque", e.regarde10 + 0.1, 0.36); J("enorme", t(d, 10, 7), 0.36); J("pluie", q("restait") + 0.02, 0.34, { duree: Math.max(0.4, e.fc("restait") - q("restait") + 0.1) }); J("cloche", e.cloche10, 0.26, { duree: Math.max(0.6, Math.min(2.2, e.fc("restait") - e.cloche10 + 0.8)) });
  foulees("ferme", "petite", "petit", 3, 0.24); J("cartable", q("ferme") + 0.15, 0.24); J("claque", e.claque, 0.46, { duck: 0.3 });
  // ---------------------------------------------------------------- 12 Ce matin
  foulees("matin", "lison", "enjambe", 2, 0.34); J("appel", e.eh - 0.02, 0.22); J("volte", e.tourne, 0.36); J("sac", q("souriant") + 0.3, 0.26); J("rire", t(d, 11, 14) + 0.35, 0.2);
  foulees("petitspas", "ruben", "grand", 3, 0.28); foulees("petitspas", "lison", "petit", 3, 0.26);
  // ---------------------------------------------------------------- 13 Et toi ?
  J("tampon", e.abonne + 0.1, 0.38); J("tour", e.bouton - 0.1, 0.32); J("vaguelette-2", e.bouton + 0.85, 0.2); J("panneau", e.n38, 0.36); J("miaou", e.n38 + 0.42, 0.24); J("tuile-1", q("demain") + 0.1, 0.28);
  J("revient", e.ouvre, 0.34); foulees("question", "ruben", "grand", 3, 0.3); foulees("question", "lison", "petit", 3, 0.24); J("fend", e.regard - 0.2, 0.28); J("question", t(d, 12, 11), 0.28); J("ensemble", e.finQ + 0.15, 0.36);
  const L = valides(c.sons); memo.set(d, L); return L;
}
