/**
 * « Batterie faible » (humour-batterie) — bande son. Musique de MARQUE (version rapide, ../marque), un seul appel, baissée sous la voix : elle s'enfonce avec Jade quand elle passe
 * en économie d'énergie, traîne au décompte, se tait d'un coup quand elle s'éteint (l'écran noir n'a que deux bips) et revient avec le jour.
 * Bruitages synthétisés (video/public/sfx/batterie/, src/audio/synth-batterie.ts), aucun mot, calés sur les événements de histoire.ts.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { t, type Donnees } from "../atelier/temps";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { E, J_LINA8, J_PORTE, J_RUE, J_TATA, pas } from "./histoire";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/batterie/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { eteint: 0.56, craquage: 0.46, sursaut: 0.42, montee: 0.3, alarme: 0.24, ressort: 0.42, refus: 0.36, penche: 0.34, arret: 0.36, langue: 0.3, porte: 0.32, ralenti: 0.3, paillettes: 0.3, stupeur: 0.32, bip: 0.34, vapeur: 0.2, jappe: 0.28 };

/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain]. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsBatterie(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = d.fin, e = E(d), q = e.c;
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.4), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };

  // ---------------------------------------------------------------- Musique : elle a la même batterie que Jade
  const base = courbeMarque(fin, [[q("s5p2"), q("s5p4") + 0.2], [e.gris, q("s8p2") - 0.2], [q("s10p3"), q("s10p4")]]);
  const noir = (x: number) => (x > e.eteint - 0.06 && x < e.jour ? 0 : x >= e.jour && x < e.jour + 0.5 ? 0.45 * ((x - e.jour) / 0.5) : x >= e.jour + 0.5 && x < e.reveil ? 0.45 : 1);
  const traine = (x: number) => (x > e.ralenti && x < e.eteint ? Math.max(0.3, 1 - 0.7 * Math.min(1, (x - e.ralenti) / 0.8)) : 1), entree = (x: number) => (x < 1 ? Math.max(0.6, base(x)) : base(x));
  musiqueMarque(c, "rapide", (x) => entree(x) * noir(x) * traine(x), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles) : silence complet dès qu'elle s'éteint
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => (x >= e.eteint - 0.05 && x < e.jour ? 0 : lire(pts, x)), { periode: duree(n) - 0.02 });
  boucle("fete", 0.5, fenetres([[-1, q("s2p1"), 0.5], [q("s2p3"), e.rouge, 0.5], [e.rouge + 1.0, q("s3p1"), 0.2], [q("s6p1"), e.gris, 0.42], [e.gris, q("s8p2"), 0.18], [q("s8p2"), e.ralenti, 0.46], [e.ralenti, e.eteint, 0.16]], fin));
  boucle("rue", 0.5, fenetres([[q("s2p1"), q("s2p3"), 0.46]], fin));
  boucle("cafe", 0.5, fenetres([[q("s3p1"), q("s5p1"), 0.5]], fin));
  boucle("chambre", 0.5, fenetres([[q("s5p1"), q("s5p2"), 0.26], [q("s5p2"), q("s6p1"), 0.5]], fin));
  boucle("matin", 0.5, fenetres([[e.jour + 0.1, fin + 1, 0.46]], fin));

  // ---------------------------------------------------------------- 1 Trois pour cent
  J("bip", 0, 0.34, { duck: 0.7 }); J("bascule", 0, 0.34); J("sursaut", e.rattrape - 0.02, 0.4, { duck: 0.4 }); J("alarme", q("s1p2") + 0.02, 0.2); J("paupiere", q("s1p2") + 0.06, 0.34);
  J("fiches", q("s1p3") + 0.05, 0.3); J("refus", e.complet - 0.01, 0.36, { duck: 0.35 }); J("fiches", e.complet + 0.22, 0.2); J("bip", e.complet + 0.85, 0.22);
  // ---------------------------------------------------------------- 2 Dans ma ville
  pas(J_RUE(d)).filter((x) => x > q("s2p1") && x < q("s2p2")).forEach((x, k) => J(`neige-${1 + (k % 2)}`, x - 0.01, 0.26)); J("grelots", q("s2p1") + 0.1, 0.2); J("roucoule", q("s2p1") + 1.45, 0.22); J("plein", 4.42, 0.24);
  J("baille", e.baille, 0.34); J("chute", e.baille + 0.2, 0.26); J("bip", e.voit + 0.1, 0.24);
  J("plein", q("s2p3") + 0.15, 0.26); J("jappe", q("s2p3") + 0.85, 0.26); J("confettis", q("s2p3") + 1.7, 0.18); J("retourne", e.rouge - 0.03, 0.34); J("stupeur", e.rouge + 0.16, 0.32); J("alarme", e.rouge + 0.62, 0.22);
  // ---------------------------------------------------------------- 3 Le café
  J("torchon", q("s3p1") + 0.35, 0.2); J("vapeur", q("s3p1") + 1.25, 0.16); J("ronfle-1", q("s3p2") + 0.25, 0.2); J("ronfle-2", 15.85, 0.32); J("bip", 16.72, 0.2);
  J("tapote", e.touche - 0.02, 0.34); J("penche", e.penche, 0.34, { duck: 0.4 }); J("dominos", e.penche + 0.18, 0.24); J("retient", e.retient - 0.05, 0.3); J("ronfle-1", e.retient + 0.5, 0.2, { duree: 0.9 });
  // ---------------------------------------------------------------- 4 L'bon embout
  J("chaise", q("s4p1") + 0.05, 0.14); J("torchon", q("s4p1") + 0.45, 0.16); J("tiroir", e.tiroir, 0.4, { duck: 0.4 }); J("force", e.enfonce - 0.35, 0.3); J("pop", e.saute - 0.01, 0.4, { duck: 0.35 }); J("gouttes", e.saute + 0.4, 0.14);
  J("force", e.jamais - 0.62, 0.24); J("craquage", e.jamais - 0.02, 0.46, { duck: 0.35 }); J("pluie", e.jamais + 0.45, 0.28); J("ronfle-2", 24.95, 0.16, { duree: 0.8 });
  // ---------------------------------------------------------------- 5 Papi
  pas(J_PORTE(d)).filter((x) => x > q("s5p1") && x < q("s5p2")).forEach((x, k) => J(`robot-${1 + (k % 2)}`, x - 0.01, 0.12, { duree: 0.07 })); J("porte", e.ouvre - 0.02, 0.32); J("tictac", q("s5p2") + 0.05, 0.22); J("main", e.coucou - 0.2, 0.26); J("main", e.coucou + 0.55, 0.2); J("tapote", e.claque, 0.24);
  J("maj", q("s5p3") + 0.05, 0.3); J("maj", t(d, 4, 13) + 0.1, 0.2); J("fil", q("s5p4") + 0.35, 0.28); J("tictac", q("s5p4") + 0.8, 0.22); J("sting", t(d, 4, 17) + 0.3, 0.2);
  // ---------------------------------------------------------------- 6 Branchée sur moi
  J("jauge", e.baisse - 0.3, 0.34); J("bip", e.baisse + 0.16, 0.3); J("cable", e.tire, 0.3); J("feuilles", e.voit6 - 0.35, 0.3); J("mache", e.voit6 + 0.25, 0.32); J("stupeur", e.voit6 + 0.12, 0.2);
  J("mache", q("s6p3") + 0.15, 0.2); J("plein", q("s6p3") + 0.75, 0.2); J("debranche", e.debranche - 0.01, 0.4, { duck: 0.35 });
  // ---------------------------------------------------------------- 7 Tata
  J("paillettes", e.tata + 0.02, 0.3); pas(J_TATA(d)).filter((x) => x > q("s7p1") && x < q("s7p2")).forEach((x, k) => J(`robot-${1 + (k % 2)}`, x - 0.01, 0.16, { duree: 0.07 })); J("tour", e.vrille, 0.32); J("plein", e.vrille + 0.9, 0.3);
  J("lunettes", 44.4, 0.36); J("paillettes", e.eblouit + 0.5, 0.18); J("cadres", q("s7p3") + 0.02, 0.32); J("tour", q("s7p3") + 0.6, 0.18); J("paillettes", q("s7p3") + 1.0, 0.2, { duree: 1.0 });
  // ---------------------------------------------------------------- 8 Mode économie d'énergie
  J("bip", t(d, 7, 0) + 0.28, 0.24); J("arret", e.gris - 0.02, 0.36, { duck: 0.4 }); [0.28, 0.56, 0.84].forEach((x) => J("cran", e.gris + x, 0.2));
  pas(J_LINA8(d)).filter((x) => x > q("s8p2") - 0.05).forEach((x, k) => J(`robot-${1 + (k % 2)}`, x - 0.01, 0.14, { duree: 0.07 })); J("assiette", e.gateau + 0.35, 0.24); J("manteau", e.manteau1, 0.32); [0.05, 0.3, 0.55].forEach((x) => J("cran", e.tete1 + x, 0.24));
  J("manteau", e.manteau2, 0.32); J("chapeau", e.chapeau - 0.08, 0.34); J("langue", e.chapeau + 0.18, 0.28); [0.05, 0.42].forEach((x) => J("cran", 55.75 + x, 0.2)); J("assiette", q("s9p1") - 0.42, 0.18);
  // ---------------------------------------------------------------- 9 Minuit
  J("bip", e.un + 0.5, 0.3); J("pince", e.un + 0.05, 0.36); J("pince", e.un + 0.3, 0.34); J("force", t(d, 8, 4) - 0.1, 0.16); J("cable", e.minuit - 0.2, 0.14); J("compte-1", e.n5 - 0.03, 0.36); J("compte-2", e.n4 - 0.03, 0.36); J("alarme", e.n4 + 0.4, 0.14); J("compte-3", e.n3 - 0.03, 0.36); J("ralenti", e.ralenti + 0.12, 0.28); J("pince", e.n3 + 0.35, 0.38); J("compte-4", e.n2 - 0.03, 0.36); J("pince", e.n2 + 0.05, 0.36);
  // ---------------------------------------------------------------- 10 « Bonne ann… »
  J("montee", e.eteint - 0.14 - duree("montee"), 0.28, { duck: 0.4 }); J("compte-5", e.n1 - 0.03, 0.34); J("eteint", e.eteint - 0.01, 0.56, { duck: 0.2, duree: 0.6 });
  J("bip-noir", e.bip1, 0.3); J("bip-noir", e.bip2, 0.26); J("aube", e.jour + 0.25, 0.24); J("ronfle-1", e.jour + 0.35, 0.24, { duree: 1.2 }); J("plein", e.reveil - 0.32, 0.24);
  J("ressort", e.reveil, 0.42, { duck: 0.35 }); J("confettis", e.reveil + 0.3, 0.26); J("confettis", e.cherche + 0.3, 0.2); J("chaise", e.cherche + 0.6, 0.18); J("cape", e.papi - 0.05, 0.34); J("tictac", e.papi + 0.6, 0.16); J("sofa", e.retombe + 0.12, 0.36);
  // ---------------------------------------------------------------- 11 Mode danse
  J("maj", e.fini - 0.05, 0.3); J("plein", e.fini + 0.7, 0.26); J("lunettes", e.danse - 0.12, 0.34); for (let k = 0; e.danse + k * 0.485 < fin - 0.3; k++) J(`robot-${1 + (k % 2)}`, e.danse + k * 0.485, k < 4 ? 0.34 : 0.12); J("chute", e.danse + 0.45, 0.16);
  // ---------------------------------------------------------------- 12 Et toi ?
  J("cape", q("s12p1") + 0.05, 0.16); J("question", t(d, 11, 3) - 0.05, 0.24); J("bip", e.compte + 0.1, 0.24); J("gouttes", e.hoche, 0.24); J("bip", fin - 0.62, 0.3);
  return valides(c.sons);
}
