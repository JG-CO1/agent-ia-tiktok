/**
 * « Règle floue » — bande son. Règle : la cuisine vit (pendule, eau, tasses), puis tout se vide à mesure qu'elle s'efface ; montée, un quart de seconde de silence, FLASH.
 * Musique de MARQUE (version mélancolique), un seul appel : creusée quand le voisin disparaît, quand il comprend, quand l'ombre s'allume ; coupée juste avant l'éclair, elle
 * revient avec la ville. Bruitages synthétisés (video/public/sfx/floue/, src/audio/synth-floue.ts), aucun mot, calés sur histoire.ts.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { tFen, tVoisin } from "./acteurs";
import { E, N, t } from "./histoire";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/floue/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const MAXI: Record<string, number> = { flash: 0.44, "cafe-coule": 0.46, splat: 0.48, "bol-casse": 0.46, charge: 0.3, aboi: 0.32, mouette: 0.18, cascade: 0.42, nette: 0.42, ombre: 0.44, disparait: 0.36, onde: 0.42, plonge: 0.38 };

/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain], échantillonnée tous les 0,05 s. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsFloue(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = N({ data }), c = chef(m, d), fin = d.fin, e = E(d);
  const q = new Proxy({} as Record<string, number>, { get: (_o, k) => e.c(k as Parameters<typeof e.c>[0]) });
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, MAXI[n] ?? 0.42), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };

  // ---------------------------------------------------------------- Musique
  const base = courbeMarque(fin, [[e.plus - 0.3, e.plus + 0.6], [e.sort - 0.1, e.sort + 1.0], [q.s4p4, q.s5p1], [q.s5p2, e.compris + 0.9], [e.ombre - 0.4, e.ombre + 1.0], [q.s7p2 - 0.1, q.s8p1], [q.s8p2, q.s9p1], [q.s11p2 - 0.2, q.s11p2 + 0.4]]);
  const coupe = (x: number) => (x < q.s9p3 ? 1 : x < e.flash - 0.28 ? 1 - 0.8 * ((x - q.s9p3) / (e.flash - 0.28 - q.s9p3)) : x < q.s10p2 - 0.2 ? 0 : Math.min(1, (x - q.s10p2 + 0.2) / 0.5));
  musiqueMarque(c, "melancolique", (x) => (x < 1.2 ? Math.max(0.5, base(x)) : base(x)) * Math.max(0, coupe(x)), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles) : silence avant l'éclair
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => (x >= e.flash - 0.28 && x < e.flash ? 0 : lire(pts, x)), { periode: duree(n) - 0.02 });
  boucle("cuisine", 0.5, fenetres([[-1, q.s2p1, 0.36], [q.s4p1, q.s4p2, 0.34], [q.s4p4, q.s6p2, 0.32], [q.s8p1, q.s8p2, 0.24], [q.s9p1, q.s9p3, 0.3], [q.s11p1, q.s12p2, 0.32], [q.s12p3, fin + 1, 0.34]], fin));
  boucle("rue", 0.5, fenetres([[q.s2p1, q.s3p1, 0.38], [q.s10p3, q.s10p4, 0.26], [q.s12p2, q.s12p3, 0.38]], fin));
  boucle("palier", 0.5, fenetres([[q.s3p1, q.s4p1, 0.32]], fin));
  boucle("plage", 0.5, fenetres([[q.s6p2, q.s8p1, 0.42]], fin));
  boucle("suspens", 0.5, fenetres([[q.s8p2, q.s9p1, 0.34], [e.flash + 0.25, q.s10p2, 0.46], [q.s11p2, q.s11p3, 0.3]], fin));
  boucle("ville", 0.5, fenetres([[q.s10p2, q.s11p1, 0.42]], fin));

  // ---------------------------------------------------------------- 1 Le café à côté du bol
  J("cafe-coule", 0, 0.46, { duck: 0.55 }); J("fouet-b", 0.02, 0.2); J("tartine-tombe", e.lache, 0.24); J("goutte-a", 0.95, 0.2); J("splat", e.splat, 0.46, { duck: 0.35 }); J("goutte-b", e.splat + 0.33, 0.24); J("griffes", e.splat + 0.12, 0.26);
  J("frotte", e.frotte - 0.02, 0.28); J("goutte-c", q.s1p2 + 0.28, 0.2); J("langue", q.s1p2 + 0.75, 0.22); J("tasse", e.regarde + 0.06, 0.2); J("goutte-a", e.regarde + 0.42, 0.18);
  // ---------------------------------------------------------------- 2 La règle
  J("fouet", q.s2p1 - 0.05, 0.18); J("panneau", q.s2p1 + 0.05, 0.36); J("tic", t(d, 1, 3), 0.24); J("tic", t(d, 1, 6), 0.18);
  J("cadre", q.s2p2 + 0.02, 0.3); J("efface", e.efface - 0.12, 0.38, { duck: 0.35 }); J("cadre", e.efface + 0.62, 0.16);
  J("banc", q.s2p3 + 0.08, 0.26); J("fouet", q.s2p3 + 0.72, 0.16); J("buee", t(d, 1, 16) - 0.05, 0.28); J("efface", e.plus - 0.42, 0.34, { duck: 0.35, duree: 0.8 }); J("chapeau", e.plus + 0.48, 0.42);
  // ---------------------------------------------------------------- 3 Le voisin
  J("ding", e.ding, 0.34); J("portes", e.ouvre - 0.02, 0.36); J("buee", e.ouvre + 0.5, 0.2); for (let k = 0; k < 7; k++) J(k % 2 ? "chausson-b" : "chausson-a", e.sort + 0.27 * k + 0.08, 0.4 - 0.02 * k, { duck: 0.4 }); J("bulle", q.s3p2 + 0.62, 0.2);
  // ---------------------------------------------------------------- 4 La pellicule
  J("tel", e.prend - 0.02, 0.34); J("vaisselle", q.s4p1 + 0.1, 0.24); J("bulle", e.prend + 0.5, 0.18);
  [0, 0.42, 0.86].forEach((x, k) => J(`glisse-${"abc"[k]}`, e.defile + x, 0.36)); e.vues.forEach((x, k) => J(`photo-${k + 1}`, x, 0.38)); J("mouette", e.vues[1] + 0.18, 0.14); J("aboi", e.vues[4] + 0.02, 0.26);
  J("arret", e.stop, 0.42, { duck: 0.35 }); J("lueur", e.stop + 0.12, 0.26); J("goutte-b", e.stop + 0.7, 0.2);
  // ---------------------------------------------------------------- 5 C'est moi qui les prends
  J("vaisselle", q.s5p1 + 0.35, 0.18); J("goutte-c", t(d, 4, 5) + 0.1, 0.2); J("vaisselle", q.s5p2 + 0.02, 0.28); J("bulle", q.s5p2 + 0.5, 0.2); J("tasse", q.s5p2 + 0.86, 0.2); J("battement", e.compris, 0.42, { duck: 0.35 }); J("battement", e.compris + 0.62, 0.3);
  // ---------------------------------------------------------------- 6 L'ombre
  J("plonge", q.s6p2 - 1.62, 0.38, { duck: 0.45 }); J("vague", q.s6p2 - 0.05, 0.34); J("mouette", q.s6p2 + 0.5, 0.16); J("pas-a", q.s6p2 + 0.18, 0.2); J("pas-b", q.s6p2 + 0.5, 0.18); J("ombre", e.ombre, 0.44, { duck: 0.3 }); J("vague", q.s6p3 + 0.1, 0.18);
  J("fouet", q.s6p4 - 0.05, 0.2); J("or-3", e.reflet, 0.42, { duck: 0.35 });
  // ---------------------------------------------------------------- 7 Elle était là
  for (let k = 0; k < 5; k++) J("page", q.s7p1 - 0.08 + 0.07 * k, 0.14, { duree: 0.34 }); e.or.forEach((x, k) => J(`or-${k + 1}`, x, 0.38, { duck: 0.4 })); J("couchant", q.s7p2 - 0.05, 0.36, { duck: 0.4 }); J("photo-1", q.s7p2 + 0.42, 0.26);
  // ---------------------------------------------------------------- 8 Elle s'efface
  J("tasse", q.s8p1 + 0.05, 0.2); J("disparait", q.s8p1 + 0.22, 0.36, { duck: 0.35 }); J("goutte-a", q.s8p1 + 1.2, 0.16); J("verre", q.s8p2, 0.32); J("battement", t(d, 7, 8) - 0.04, 0.34);
  // ---------------------------------------------------------------- 9 Bouge pas !
  J("saut", e.grimpe, 0.34); J("chaise", e.grimpe + 0.22, 0.36); J("bol-casse", e.bol + 0.4, 0.46, { duck: 0.3 }); J("lait", e.bol + 0.02, 0.32); J("cereales", e.bol + 0.46, 0.3); J("griffes", e.bol + 0.75, 0.2); J("tel", t(d, 8, 3), 0.28);
  J("fouet", e.cache - 0.04, 0.24); J("pas-a", e.recule + 0.12, 0.24); J("pas-b", e.recule + 0.42, 0.22); J("mains", e.recule + 0.62, 0.18); J("tasse", e.flash - 0.38, 0.24); J("charge", e.flash - 0.28 - duree("charge"), 0.3, { duck: 0.35 }); J("clic", e.appuie, 0.3);
  // ---------------------------------------------------------------- 10 FLASH, silence, l'onde, la ville
  J("flash", e.flash, 0.44, { duck: 0.1 }); J("fige", e.flash + 0.3, 0.3); J("onde", e.flash + 0.4, 0.42, { duck: 0.3 }); J("vitre", e.vitre - 0.06, 0.34);
  J("onde", q.s10p2 - 0.05, 0.28, { duree: 1.4 }); J("eclair-1", q.s10p2 + 0.35, 0.24); J("eclair-2", q.s10p2 + 0.75, 0.24); [0, 2, 4].forEach((i, k) => J(`eclair-${k + 1}`, tFen(d, i), 0.36)); J("eclair-4", tVoisin(d), 0.42, { duck: 0.3 }); J("soleil", tVoisin(d) + 0.1, 0.24); J("cascade", q.s10p4 - 0.05, 0.4, { duck: 0.35 });
  // ---------------------------------------------------------------- 11 La plus belle
  J("photo-sort", q.s11p1 - 0.04, 0.34); J("bulle", t(d, 10, 7), 0.16); J("tic", t(d, 10, 10), 0.18); J("nette", q.s11p2 - 0.06, 0.42, { duck: 0.3 }); J("soleil", q.s11p2 + 0.8, 0.22);
  J("mains", e.supprime - 0.1, 0.26); J("page", e.supprime + 0.35, 0.18); J("aimant", e.colle - 0.01, 0.46, { duck: 0.3 }); J("or-4", e.colle + 0.08, 0.26);
  // ---------------------------------------------------------------- 12 La photo à deux, demain, et toi ?
  J("tel", q.s12p1 + 0.05, 0.24); J("griffes", e.chien - 0.32, 0.24, { duree: 0.4 }); J("saut", e.chien, 0.34); J("aboi", e.chien + 0.24, 0.32); J("photo-7", e.clic, 0.44, { duck: 0.3 });
  J("page", e.n29 - 0.62, 0.32); J("question", e.n29 - 0.1, 0.32); [0.1, 0.58, 1.06, 1.54].forEach((x, k) => J(k % 2 ? "pas-b" : "pas-a", q.s12p2 + x, 0.2)); J("griffes", q.s12p2 + 0.5, 0.14);
  J("pointe", t(d, 11, 9) - 0.1, 0.24); J("tic", t(d, 11, 12), 0.18); J("fouet", e.leve - 0.04, 0.18); J("tel", e.leve + 0.34, 0.26); J("fin", fin - 1.72, 0.34);
  return valides(c.sons);
}
