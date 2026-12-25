/**
 * « Au pain d'hier » (fournil-souvenirs) — bande son. Musique de MARQUE (version mélancolique, ../marque), un seul appel, baissée sous la voix ; silence complet sur « c'est moi ».
 * Bruitages synthétisés (video/public/sfx/fournil/, src/audio/synth-fournil.ts), aucun mot ; tout est calé sur `E(d)`. Un pain qui s'ouvre = LE même son, une teinte plus haut ; le petit pain moche n'a pas droit à la fête : une note bleue.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { Donnees } from "../atelier/temps";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { parcouru, type Trajet } from "../physique/mouvement";
import { E, EA, borne, t, trajets, type Plan } from "./histoire";
import { BOULES } from "./acteurs";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/fournil/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Un instant par appui du pied. */
const pas = (j: Trajet, ech: number): number[] => { const n = 0.62 * ech * borne(0.72 + 0.13 * j.v, 0.7, 1.55), r: number[] = []; let s = n * 0.7; for (let T = j.t0; T <= j.t1; T += 1 / 60) if (parcouru(j, T) >= s) { r.push(T); s += n; } return r; };
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { craque: 0.68, "souvenir-1": 0.46, "souvenir-2": 0.44, "souvenir-3": 0.42, bleu: 0.46, allume: 0.46, sonnette: 0.44, porte: 0.52, souffle: 0.44 };
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsFournil(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = d.fin, e = E(d), q = e.c, Z = trajets(d);
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.42), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };
  const foulees = (j: Trajet, a: number, b: number, vol: number, mouille = false) => pas(j, EA).filter((x) => x > a + 0.03 && x < b - 0.02).forEach((x, k) => J(`${mouille ? "pas-mouille" : "pas"}-${1 + (k % 2)}`, x - 0.01, vol));
  const P = (p: Plan): [number, number] => [e.c(p), e.fc(p)];
  /** Silence de la musique : « c'est moi ». */
  const sil0 = q("moi"), sil1 = e.fc("moi");

  // ---------------------------------------------------------------- Musique
  const base = courbeMarque(fin, [[q("pasfete"), q("fenetre")]]), souffle = (x: number) => (x > sil0 - 0.35 && x < sil0 ? (sil0 - x) / 0.35 : x >= sil0 && x < sil1 ? 0 : x >= sil1 && x < sil1 + 0.9 ? (x - sil1) / 0.9 : 1);
  musiqueMarque(c, "melancolique", (x) => (x < 1 ? Math.max(0.5, base(x)) : base(x)) * souffle(x), { duck: 0.5, chute: t(d, 12, 0) }); // chute : « T'en as mis, du temps »
  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => lire(pts, x), { periode: duree(n) - 0.02 });
  boucle("fournil", 0.5, fenetres([[0.4, q("rue"), 0.34], [q("velo"), q("zero"), 0.44], [q("soirs"), q("cour"), 0.4], [q("moi"), q("demain"), 0.42]], fin));
  boucle("rue", 0.5, fenetres([[q("rue"), q("velo"), 0.46], [q("court"), q("sonne"), 0.4], [q("question"), fin + 1, 0.42]], fin));
  boucle("cour", 0.5, fenetres([[q("cour"), q("moi"), 0.44], [q("deux"), q("court"), 0.42], [q("sonne"), q("question"), 0.42]], fin));
  boucle("ecole", 0.5, fenetres([[q("zero"), q("soirs"), 0.46]], fin));
  boucle("chambre", 0.5, fenetres([[q("demain"), q("deux"), 0.46]], fin));

  // ---------------------------------------------------------------- 1 Ça sort du pain
  J("craque", 0, 0.68, { duck: 0.25 }); J("fete", 0.35, 0.3); J("mirliton", 0.72, 0.24); J("chapeau", e.chapeau - 0.12, 0.42, { duck: 0.35 }); J("hein", e.gauche + 0.12, 0.24); J("hein", e.droite + 0.12, 0.22);
  J("etoffe", e.tous, 0.3); J("souffle", e.souffle - 0.05, 0.44, { duck: 0.4 }); J("meche", e.eteint + 0.02, 0.32);
  // ---------------------------------------------------------------- 2 L'anniversaire d'un autre
  J("rallume", e.rallume, 0.34); J("souvenir-1", e.cousins, 0.28, { duree: 0.9 }); J("fete", e.cousins + 0.1, 0.26); J("mirliton", e.cousins + 0.45, 0.2); J("serviette", q("tarte") + 0.05, 0.28); J("fraise", e.fraise, 0.36); J("croque-mou", e.fraise + 0.5, 0.26);
  J("serre", e.serre, 0.38); J("hein", e.voit + 0.1, 0.3); foulees(Z.sort, e.repart, e.fc("personne"), 0.2); J("repli", e.replie, 0.38);
  // ---------------------------------------------------------------- 3 La boulangerie
  foulees(Z.rue, ...P("rue"), 0.32, true); J("enseigne", q("vitrine") + 0.12, 0.22); J("croque", e.dame, 0.3); J("souvenir-2", e.dame + 0.15, 0.3); J("roue", e.dame + 0.45, 0.3); J("grelot", e.dame + 1.2, 0.2); J("roue", e.dame + 1.7, 0.2);
  // ---------------------------------------------------------------- 4 La boulangère
  J("pose", e.pose1 + 0.3, 0.36); J("souvenir-1", e.ouvre1, 0.34); J("roue", e.ouvre1 + 0.2, 0.26); J("pose", e.pose2 + 0.3, 0.36); J("souvenir-3", e.ouvre2, 0.32); J("but", e.ouvre2 + 0.12, 0.34); J("vapeur", q("chaud") + 0.08, 0.26); J("souffle", e.souffle3, 0.26); J("aie", e.touche, 0.38, { duck: 0.35 });
  // ---------------------------------------------------------------- 5 Zéro copain
  J("ronde", q("zero") + 0.05, 0.36); J("feuille", q("zero") + 0.9, 0.22); J("casier", t(d, 4, 8) - 0.35, 0.34); J("ronde", q("zero") + 2.9, 0.26);
  // ---------------------------------------------------------------- 6 Tous les soirs
  foulees(Z.vient, ...P("soirs"), 0.3); J("sac", e.prend, 0.24); J("croque", e.mord5, 0.36); J("souvenir-1", e.pique, 0.38); J("rires-1", q("pique") + 0.25, 0.26); J("souvenir-2", e.neige, 0.38);
  BOULES(d).forEach((b, k) => { if (b.t0 + 0.5 < e.fc("neige")) J(`boule-${1 + (k % 2)}`, b.t0 + 0.5, 0.3); }); J("rires-2", q("neige") + 0.3, 0.24); J("souvenir-3", e.copains, 0.36); J("rires-1", q("copains") + 0.35, 0.28); J("repli", e.seul5, 0.42, { duck: 0.35 });
  // ---------------------------------------------------------------- 7 Le petit pain
  J("racle", e.baisse + 0.1, 0.3); J("etoffe", e.tend - 0.15, 0.24); J("pose", e.posePain + 0.22, 0.34); J("glisse", e.pousse, 0.34); J("coeur", t(d, 6, 19) - 0.05, 0.26);
  // ---------------------------------------------------------------- 8 Pas de fête : une note bleue
  J("croque-mou", e.mord, 0.4, { duck: 0.35 }); J("bleu", e.mord + 0.12, 0.46); J("hein", e.oeil + 0.3, 0.26); J("fenetre", e.vitre, 0.38); J("rond", e.rond, 0.36, { duree: Math.max(0.3, Math.min(0.9, e.rondFin - e.rond + 0.1)) });
  // ---------------------------------------------------------------- 9 Le banc, c'est moi
  J("feuille", q("cour") + 1.1, 0.22); J("croque-mou", q("seul") + 0.35, 0.2); J("feuille", q("seul") + 0.5, 0.18); J("leve", e.leve, 0.36); J("coeur", e.touche9 + 0.25, 0.4, { duck: 0.3 });
  // ---------------------------------------------------------------- 10 Onze soirs
  J("etoffe", e.veste, 0.34); J("poignee", e.main + 0.3, 0.32); J("lache", e.lache, 0.32); e.nuits.forEach((x, k) => { if (k > 1) { J(`soir-${Math.min(10, k)}`, x, 0.3); if (k % 2 === 0) J("poignee", x + 0.12, 0.18); } }); J("allume", e.allume, 0.46, { duck: 0.35 });
  // ---------------------------------------------------------------- 11 Deux croissants
  foulees(Z.court, ...P("court"), 0.32, true); J("sac", q("court") + 0.4, 0.28); J("sac", q("court") + 1.2, 0.24); J("essouffle", q("sonne") + 0.02, 0.24); J("pas-1", e.recule + 0.2, 0.34); J("sonnette", e.sonne, 0.44, { duck: 0.35 });
  // ---------------------------------------------------------------- 12 T'en as mis, du temps
  J("porte", e.ouvre, 0.52, { duck: 0.3 }); J("pas-2", e.ouvre + 0.3, 0.28); J("etoffe", e.ouvre + 0.45, 0.24);
  // ---------------------------------------------------------------- 13 Les nôtres
  J("sac", q("gout") + 0.1, 0.24); J("croque", e.croque, 0.38); J("croque", e.croque + 0.12, 0.28); J("rires-2", e.rient, 0.3); J("lueur", e.lueur, 0.42, { duck: 0.35 });
  // ---------------------------------------------------------------- 14 Et toi ?
  J("question", t(d, 14, 1), 0.26); for (let k = 0; k < 7; k++) { const x = e.ecrit + ((e.ecritFin - e.ecrit) * k) / 7; J(`craie-${1 + (k % 3)}`, x, 0.28); } J("point", e.ecritFin, 0.36);
  return valides(c.sons);
}
