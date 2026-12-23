/**
 * « Ma mère m'a ramené au magasin… et j'suis plus sous garantie » (garantie) — bande son. Musique de MARQUE (version rapide, ../marque), un seul appel,
 * toujours baissée sous la voix ; elle se tait dans la chambre noire de trois heures du matin, reste muette pendant le cri et revient avec le caddie qui
 * dérape. Bruitages synthétisés (video/public/sfx/garantie/, src/audio/synth-garantie.ts), aucun mot, calés sur les événements de histoire.ts.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { E, N, t } from "./histoire";
import { envol } from "./acteurs";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/garantie/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { tremble: 0.46, montee: 0.3, vapeur: 0.42, promo: 0.42, tampon: 0.44, choeur: 0.3, derape: 0.42, tambourine: 0.3, coupure: 0.42, chat: 0.3, "file-oh": 0.3, "foule-a": 0.26, "foule-b": 0.28, panier: 0.34, tole: 0.34 };

/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain], échantillonnée tous les 0,05 s. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsGarantie(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = N({ data }), c = chef(m, d), fin = d.fin, e = E(d);
  const q = new Proxy({} as Record<string, number>, { get: (_o, k) => e.c(k as Parameters<typeof e.c>[0]) });
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.4), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };

  // ---------------------------------------------------------------- Musique : elle s'éteint avec le courant et revient avec le caddie
  const base = courbeMarque(fin, [[q.s4p1, e.croque], [e.rideau, q.s6p1], [q.s10p1, q.s10p2]]);
  const entree = (x: number) => (x < 1.2 ? Math.max(0.55, base(x)) : base(x));
  const coupe = (x: number) => (x < e.nuit - 0.05 ? 1 : x < e.nuit + 0.05 ? (e.nuit + 0.05 - x) / 0.1 : x < q.s9p1 - 0.1 ? 0 : x < q.s9p1 + 0.5 ? (x - q.s9p1 + 0.1) / 0.6 : 1);
  musiqueMarque(c, "rapide", (x) => entree(x) * Math.max(0, coupe(x)), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => (x >= e.nuit && x < e.yeux && n !== "nuit" ? 0 : lire(pts, x)), { periode: duree(n) - 0.02 });
  boucle("magasin", 0.5, fenetres([[-1, q.s6p2, 0.36], [q.s6p3, q.s7p1, 0.32], [q.s9p1, q.s9p2, 0.26], [q.s10p1, q.s11p1, 0.32]], fin));
  boucle("rayon", 0.5, fenetres([[q.s7p1, e.nuit, 0.34], [q.s9p2, q.s10p1, 0.32]], fin));
  boucle("nuit", 0.5, fenetres([[e.yeux + 0.7, e.cri, 0.4], [e.dehors, q.s9p1, 0.3]], fin));
  boucle("parking", 0.5, fenetres([[q.s6p2, q.s6p3, 0.36], [q.s11p1, fin + 1, 0.42]], fin));

  // ---------------------------------------------------------------- 1 À rendre
  J("bip", 0, 0.4, { duck: 0.6 }); J("deroule", 0.12, 0.26); J("file-oh", 0.3, 0.2); J("bulle", 0.42, 0.18); J("bip", e.bip2, 0.34, { duck: 0.6 });
  J("whoosh", q.s1p2 - 0.12, 0.14, { duree: 0.45 }); J("bip-grave", e.bip3, 0.38, { duck: 0.6 }); J("pizz-b", e.bip3 + 0.34, 0.22);
  // ---------------------------------------------------------------- 2 Un remboursement
  J("eclate", q.s2p1 + 0.01, 0.4); J("tic", q.s2p1 + 0.75, 0.14); J("pizz-a", q.s2p2 - 0.42, 0.16);
  J("whoosh", e.plaque - 0.3, 0.2, { duree: 0.4 }); J("claque", e.plaque - 0.01, 0.42); J("deroule", e.plaque + 0.25, 0.22, { duree: 0.8 });
  J("tissu", e.penche, 0.22); J("file-oh", t(d, 1, 9) + 0.3, 0.26); J("sting", q.s3p1 - 0.42, 0.22); J("foule-a", t(d, 1, 9) + 0.1, 0.2);
  // ---------------------------------------------------------------- 3 La liste des défauts
  J("stylo", q.s3p1 + 0.12, 0.26); J("stylo", q.s3p1 + 1.3, 0.24, { duree: 0.6 }); J("soupir", q.s3p1 + 0.5, 0.12);
  J("sac", q.s3p2 + 0.02, 0.3); J("tas-a", e.vide + 0.1, 0.36); J("tas-b", e.vide + 0.42, 0.3); J("puanteur", e.chaussette + 0.02, 0.34);
  J("bouton-a", e.clic1 - 0.01, 0.4); J("bouton-b", e.clic2 - 0.01, 0.4); J("bouton-a", e.clic3 - 0.01, 0.42); J("allume", e.clic3 + 0.05, 0.3);
  J("saute", q.s3p4 - 0.06, 0.34); J("whoosh", e.debout - 0.05, 0.18); J("pizz-b", t(d, 2, 23) - 0.35, 0.18); J("fier", e.fier + 0.05, 0.22);
  // le magasin réagit : « oh » décalés, téléphone qui filme, panier lancé en l'air qui retombe
  J("foule-b", e.debout + 0.12, 0.26); J("declic", e.debout + 0.3, 0.2); J("whoosh", envol(d) - 0.04, 0.16, { duree: 0.4 }); J("panier", envol(d) + 1.48, 0.28);
  // ---------------------------------------------------------------- 4 Il mord
  J("gant", q.s4p1 + 0.1, 0.24); J("tic", q.s4p1 + 0.85, 0.12); J("grogne", e.grogne, 0.34, { duck: 0.45 }); J("pizz-c", q.s4p2 - 0.3, 0.22);
  J("croc", e.croque - 0.01, 0.44, { duck: 0.35 }); J("dechire", e.croque + 0.08, 0.32); J("gant", e.croque + 0.34, 0.24); J("file-oh", e.croque + 0.5, 0.26); J("foule-a", e.croque + 0.1, 0.22); J("pizz-b", q.s5p1 - 0.32, 0.2);
  // ---------------------------------------------------------------- 5 Plus sous garantie
  J("basket", q.s5p1 + 0.06, 0.32); J("loupe", q.s5p1 + 0.75, 0.2); J("pizz-c", t(d, 4, 2), 0.18);
  J("whoosh", e.tampon - 0.26, 0.2, { duree: 0.35 }); J("tampon", e.tampon - 0.01, 0.44, { duck: 0.35 }); J("tissu", e.ha - 0.04, 0.2); J("fier", e.ha + 0.3, 0.26); J("foule-b", e.tampon + 0.14, 0.24); J("declic", e.tampon + 0.34, 0.18);
  J("sonnette", q.s5p3 + 0.04, 0.2); J("gros-bouton", e.bouton - 0.01, 0.42, { duck: 0.4 });
  J("choeur", e.rideau - 0.02, 0.3, { duck: 0.45 }); J("lanieres", e.rideau + 0.02, 0.26); J("ting-b", e.rideau + 0.9, 0.18);
  // ---------------------------------------------------------------- 6 Le modèle parfait
  J("ting", e.ting, 0.36); J("tole", q.s6p2 - 0.03, 0.34); J("klaxon", q.s6p2 + 0.75, 0.1); J("ting-b", q.s6p2 + 0.55, 0.22);
  J("coeurs", q.s6p3 + 0.02, 0.28); J("soupir", q.s6p3 + 0.5, 0.14); J("file-hum", q.s6p3 + 0.2, 0.16); J("whoosh", e.tourne - 0.16, 0.22, { duree: 0.4 }); J("foule-a", e.tourne + 0.12, 0.16); J("sting", q.s7p1 - 0.5, 0.24);
  // ---------------------------------------------------------------- 7 En rayon
  J("vitre", q.s7p1 + 0.02, 0.34); J("toc-a", q.s7p1 + 0.75, 0.16); J("pizz-c", q.s7p1 + 1.75, 0.18);
  J("whoosh", q.s7p2 - 0.1, 0.16, { duree: 0.4 }); J("etiquette", e.eti1 - 0.11, 0.36); J("whoosh", e.eti2 - 0.3, 0.22, { duree: 0.35 }); J("promo", e.eti2 - 0.01, 0.42, { duck: 0.35 }); J("tiroir", e.eti2 + 0.55, 0.2);
  J("loupe", q.s7p3 + 0.05, 0.3); [0, 0.2, 0.42].forEach((x, k) => J(k % 2 ? "toc-b" : "toc-a", e.toc + x, 0.34 - 0.03 * k)); J("sting", e.crie - 0.42, 0.18, { duree: 0.4 });
  J("eclate", e.eti2 + 0.18, 0.16); J("foule-a", e.eti2 + 0.14, 0.14); J("tambourine", e.crie + 0.02, 0.3, { duck: 0.4 }); J("coupure", e.nuit - 0.01, 0.42, { duck: 0.3 });
  // ---------------------------------------------------------------- 8 Trois heures du matin : le silence, deux yeux, la montée… rien… la lampe
  J("reveil", e.nuit + 0.24, 0.32); J("reveil", e.nuit + 0.74, 0.26); J("yeux", e.yeux, 0.36); J("couette", e.yeux + 0.5, 0.14); [0, 0.36, 0.72].forEach((x, k) => J("reveil", e.reveil - 0.02 + x, 0.3 - 0.04 * k)); J("montee", e.lampe - 0.14 - duree("montee"), 0.28, { duck: 0.4 });
  J("lampe", e.lampe - 0.01, 0.42, { duck: 0.35 }); J("vapeur", e.lampe + 0.02, 0.42, { duck: 0.38 }); J("crepe", e.montre + 0.04, 0.32); J("pschit", e.montre + 0.55, 0.26);
  J("couette", e.cri - 0.12, 0.26); J("tremble", e.cri + 0.02, 0.44, { duck: 0.28, duree: e.dehors - e.cri + 0.1 }); J("neige", e.dehors + 0.03, 0.4, { duck: 0.35 }); J("chat", e.dehors + 0.12, 0.3, { duck: 0.35 });
  // ---------------------------------------------------------------- 9 Le retour en courant
  J("course", q.s9p1 - 0.04, 0.32); J("roulettes", q.s9p1 - 0.08, 0.3, { duree: 1.1 }); J("derape", e.freine - 0.3, 0.42, { duck: 0.38 }); J("tissu", e.vite + 0.02, 0.2); J("foule-b", e.freine + 0.1, 0.26); J("declic", e.freine + 0.36, 0.16);
  J("vitre", q.s9p2 - 0.02, 0.24); J("pizz-a", q.s9p2 + 0.75, 0.2);
  J("serre", e.calin + 0.02, 0.36); J("tissu", e.montreCaddie - 0.18, 0.2); J("whoosh", e.montreCaddie, 0.16, { duree: 0.4 }); J("toc-a", e.montreCaddie + 0.7, 0.14);
  // ---------------------------------------------------------------- 10 Le pire
  J("roulettes", q.s10p1 - 0.05, 0.24, { duree: 0.7 }); J("soupir", q.s10p1 + 0.85, 0.18);
  J("bon", e.sort, 0.32); J("ting-b", e.sort + 0.32, 0.2); J("bip-bon", e.bip, 0.42, { duck: 0.45 }); J("foule-a", e.bip + 0.14, 0.2); J("triste", e.reduc + 0.28, 0.3); J("tiroir", e.bip + 0.2, 0.18);
  // ---------------------------------------------------------------- 11 La question
  J("roulettes-lent", q.s11p1 - 0.05, 0.22); J("tissu", t(d, 10, 4) - 0.1, 0.12);
  J("glisse", e.surgit - 0.02, 0.26); J("ting", e.surgit + 0.66, 0.26); J("fin", fin - 0.95, 0.26);
  return valides(c.sons);
}
