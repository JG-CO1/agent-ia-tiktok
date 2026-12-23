/**
 * Bruitages du lieu « louisville » : enfance, médaille, centre, adieu, cortège, petite salle. La musique de marque est posée au mixage : jamais ici. Aucun mot.
 * Fichiers : `scripts/gen-sfx-ali-louisville.ts` → video/public/sfx/ali-louisville/. Tout est calé sur les gestes de `gens.ts` et `lieu.ts`.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import { cut, type Donnees } from "../../../atelier/temps";
import { boucle, hit, repete, valides } from "../../../sonslib";
import { COUPS_COULOIR, FRAPPES, M1, M2, M6, coupsGala } from "./gens";

const O = (n: string) => `sfx/ali-louisville/${n}.wav`;
export function sons(_r: RecitBlocs, _m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c1 = (k: number) => cut(d, 1, k), c2 = (k: number) => cut(d, 2, k), c6 = (k: number) => cut(d, 6, k), S: Son[] = [];
  const B = (n: string, a: number, b: number, v: number, f = 0.35) => S.push(boucle(O(n), a, b, v, f)), H = (n: string, t: number, v: number, duree = 3) => S.push(hit(O(n), t, v, duree));
  const fin1 = c1(218) + 5.88, fin2 = c2(232) + 3.03, fin6 = M6(d, 259) + 12.3;

  // ---------------------------------------------------------------- 1942 : la neige, la chambre
  B("vent-hiver", c1(0), c1(4) + 0.3, 0.2); for (let i = 0; i < 5; i++) H(`neige-${i % 3}`, c1(0) + 0.15 + i * 0.42, 0.16, 0.4);
  B("maison", c1(4), c1(27) + 0.2, 0.16); H("page", c1(4) + 0.1, 0.2, 1.2); H("gazouillis", c1(8) + 0.5, 0.17, 1.8); H("gazouillis", M1(d, 15) + 0.3, 0.12, 1.8);
  H("montee", M1(d, 20) - 0.5, 0.2, 2.6); H("scintille", M1(d, 22), 0.13, 2.5);
  // ---------------------------------------------------------------- le petit court ; les deux fontaines
  B("rue-ete", c1(27), c1(62), 0.17); for (let i = 0; i < 8; i++) H(`course-${1 + (i % 3)}`, c1(27) + 0.05 + i * 0.22, 0.17, 0.3);
  B("eau", c1(34), c1(43) + 0.15, 0.1); H("goutte-0", M1(d, 40), 0.17, 0.8); H("goutte-1", c1(43) + 0.35, 0.24, 0.8); H("goutte-0", c1(43) + 1.1, 0.24, 0.8); H("grave", M1(d, 43) - 0.1, 0.16, 3.2);
  // ---------------------------------------------------------------- le vélo : fier, puis volé
  B("velo", c1(54), c1(62) + 0.1, 0.22, 0.15); H("sonnette", c1(54) + 0.35, 0.2, 1.3);
  H("chaine", M1(d, 65) - 0.06, 0.36, 1.6); B("velo", M1(d, 65), c1(68), 0.2, 0.12); for (let i = 0; i < 4; i++) H(`course-${1 + (i % 3)}`, M1(d, 65) + 0.12 + i * 0.2, 0.22, 0.3);
  H("cornet", M1(d, 69) + 0.36, 0.24, 1); B("rue-ete", c1(68), c1(102), 0.12); S.push(...repete(O("coeur"), c1(71), c1(77), 0.72, 0.24, 0.7)); H("grave", c1(68), 0.2, 3);
  // ---------------------------------------------------------------- le policier, la petite salle
  for (let i = 0; i < 6; i++) H(`course-${1 + (i % 3)}`, c1(77) + 0.05 + i * 0.27, 0.18, 0.3); for (let i = 0; i < 3; i++) H("frole", M1(d, 90) + 0.12 + i * 0.7, 0.13, 0.5);
  const salle = (a: number, b: number) => { B("salle-boxe", a, b, 0.2, 0.2); B("corde", a, b, 0.15, 0.15); let n = -1; for (let t = a; t < b - 0.05; t += 1 / 60) { const q = FRAPPES(t, 0, 0.5); if (q.n !== n && q.u >= 0.24) { n = q.n; H(`sac-${n % 3}`, t, 0.2, 0.7); } } };
  salle(c1(102), c1(113)); B("rue-ete", c1(113), c1(136), 0.13);
  H("porte", c1(131) - 0.1, 0.28, 1.6); B("salle-boxe", c1(131) + 0.1, c1(136), 0.14); H("lumiere", c1(131) + 0.1, 0.14, 1.5);
  // ---------------------------------------------------------------- « imagine » : l'arène dans le miroir, puis les gants
  B("salle-boxe", c1(136), c1(151), 0.18); H("lampe-on", M1(d, 137) - 0.02, 0.26, 1); H("clameur", M1(d, 137), 0.3, 2.3); H("lampe-off", M1(d, 142) + 0.05, 0.28, 1); H("gant", M1(d, 147) - 0.05, 0.3, 1.6); H("gants-poing", M1(d, 150), 0.26, 0.6);
  // ---------------------------------------------------------------- le premier combat
  B("gala-foule", c1(151), c1(176), 0.24); H("cloche-ring", c1(151) + 0.12, 0.26, 2.6);
  coupsGala(d).forEach((q, i) => { H("frole", q.t - 0.12, 0.12, 0.4); if (!q.rate) H(`coup-${1 + (i % 2)}`, q.t - 0.01, 0.24 + 0.1 * (q.force ?? 0.7), 0.8); }); H("clameur", M1(d, 157) + 1.95, 0.18, 2.4);
  [0, 0.42, 0.78].forEach((x) => H("carton", M1(d, 166) + x + 0.05, 0.22, 0.5)); H("ovation", M1(d, 175) - 0.02, 0.32, 2.2); H("confettis", M1(d, 175) + 0.1, 0.16, 2);
  // ---------------------------------------------------------------- l'école
  B("classe", c1(176), c1(186) + 0.1, 0.16); H("scintille", c1(182), 0.12, 1.6); B("classe", c1(186), c1(195), 0.2); COUPS_COULOIR(d).forEach((q, i) => { if (q.t < c1(195) - 0.05) { H("frole", q.t - 0.1, 0.18, 0.4); if (i % 2) H(`parquet-${1 + (i % 4 > 1 ? 1 : 0)}`, q.t + 0.06, 0.15, 0.4); } }); H("casier", c1(186) + 0.9, 0.14, 0.8);
  B("maison", c1(195), c1(224), 0.15); H("page", c1(195) + 0.05, 0.26, 1.2); H("glisse", M1(d, 204) - 0.1, 0.26, 0.6); H("main", M1(d, 213), 0.36, 0.8); H("glisse", M1(d, 215), 0.22, 0.6);
  for (let i = 0; i < 6; i++) H("frole", c1(218) + 0.05 + i * 0.27, 0.07, 0.4); B("classe", c1(224), fin1, 0.16); for (let i = 0; i < 4; i++) H("frole", c1(224) + 0.2 + i * 0.3, 0.16, 0.4);
  for (let i = 0; i < 10; i++) H(`parquet-${1 + (i % 2)}`, c1(229) + 0.05 + i * 0.2, 0.16, 0.4); H("grande-porte", c1(229), 0.24, 1.2); H("lumiere", c1(229) + 0.1, 0.22, 1.6); H("montee", c1(229) - 0.1, 0.26, 2.5);

  // ---------------------------------------------------------------- New York, le défilé, le restaurant
  B("ville", c2(180), c2(196), 0.24, 0.2); H("medaille", c2(180) + 0.1, 0.18, 2); B("moteur-vieux", c2(186), c2(196), 0.13, 0.4); H("klaxon", M2(d, 188), 0.13, 0.6); for (let i = 0; i < 8; i++) H(`course-${1 + (i % 3)}`, c2(180) + 0.2 + i * 0.5, 0.1, 0.3);
  B("defile-foule", c2(196), c2(202), 0.34, 0.12); B("moteur-vieux", c2(196), c2(202), 0.1, 0.2); H("confettis", c2(196), 0.2, 2);
  H("clochette", c2(202) + 0.05, 0.26, 1.8); B("resto", c2(202), c2(212), 0.26, 0.2); B("resto", c2(212), c2(232), 0.09, 0.3); for (let i = 0; i < 5; i++) H(`parquet-${1 + (i % 2)}`, c2(202) + 0.35 + i * 0.42, 0.16, 0.4);
  H("grave", c2(212), 0.24, 5.4); H("tasse", M2(d, 225) + 0.1, 0.16, 1.2); B("pluie", c2(224), c2(232), 0.07, 0.4); B("pluie", c2(232), fin2, 0.26, 0.2); H("essuie", c2(232) + 0.1, 0.14, 0.7); for (let i = 0; i < 3; i++) H(`course-${1 + i}`, M2(d, 235) + 0.2 + i * 0.55, 0.12, 0.3);

  // ---------------------------------------------------------------- 2005 : le centre
  B("matin", c6(130), c6(145) + 0.1, 0.18); H("vitre-porte", c6(138) + 0.2, 0.2, 1.5); B("applaudit", c6(138) + 0.1, c6(145) + 0.2, 0.2, 0.3); B("hall", c6(145), c6(166), 0.17); for (let i = 0; i < 6; i++) H(`parquet-${1 + (i % 2)}`, c6(153) + i * 0.3, 0.1, 0.4);
  H("mosaique", c6(161) - 0.05, 0.34, 3.1);
  // ---------------------------------------------------------------- 3 juin 2016
  B("soir", c6(166), c6(178) + 0.1, 0.17); H("grave", c6(166), 0.26, 4.6); H("souffle", c6(174), 0.12, 2.4);
  // ---------------------------------------------------------------- le cortège
  B("foule-cortege", c6(178), c6(227) + 0.15, 0.24, 0.4); B("moteur", c6(178), c6(225), 0.13, 0.4); B("roses", c6(178) + 0.2, c6(227), 0.2, 0.3); B("applaudit", c6(186), c6(225), 0.14, 0.8);
  for (let i = 0; i < 4; i++) H("lancer", c6(197) + 0.24 + i * 0.14, 0.17, 0.6); H("cris", c6(202) - 0.05, 0.36, 2.6); H("cris", c6(202) + 0.85, 0.26, 2.6);
  // ---------------------------------------------------------------- la petite salle, le vélo, la question
  B("aube", c6(227) - 0.1, fin6 + 0.4, 0.2, 0.8); B("matin", c6(227), fin6 + 0.4, 0.07, 1.4); H("porte", c6(227) - 0.2, 0.28, 1.6); for (let i = 0; i < 6; i++) H(`parquet-${1 + (i % 2)}`, c6(227) + 0.75 + i * 0.44, 0.17, 0.4);
  H("sonnette", c6(238) + 0.15, 0.1, 1.3); H("gants-poing", M6(d, 251), 0.2, 0.6);
  const f = M6(d, 259); [1.7, 2.05, 2.4, 3.1, 3.4].forEach((x) => { H("frole", f + x - 0.1, 0.17, 0.4); H("parquet-1", f + x + 0.05, 0.12, 0.4); });
  H("lampe-on", f + 4.4, 0.24, 1); H("montee", f + 3.4, 0.2, 2.6); S.push(boucle(O("defile-foule"), f + 4.5, f + 11.8, 0.17, 1.8)); H("frole", f + 9.72, 0.2, 0.4); H("gants-poing", f + 10.1, 0.14, 0.6); H("scintille", f + 10.05, 0.14, 2.6); // le poing levé, comme celui du bébé
  return valides(S);
}
