/**
 * Bruitages du lieu « borne ». UNE seule fonction exportée (sons), pour le film et le Short : ambiances limitées à mes passages (avec fondus), puis chaque geste, calé sur `coupe.ts`.
 * Un son par objet : la bille = un verre frotté ; le rouleau du chiffre = des clics de bois ; la Borne = une note grave. Aucun mot. La musique est posée ailleurs.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import { chef, lire, valides, type Pt } from "../../../numbers";
import type { Donnees } from "../../commun";
import { bornes, type Passage } from "../../temps";
import { K } from "./coupe";
import { dons, saut } from "./jeu";
import { v2 } from "../../temps";
import { sonsEntrainement } from "../sons-v2";
import DUREES from "./durees.json";

type Nom = keyof typeof DUREES;
const src = (n: Nom) => `sfx/niveau99-borne/${n}.wav`;

export function sons(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d), q = K(d), LIEU: Passage[] = ["regle", "cent", "premier", "pluie", "non", "mur", "neuf", "encore", "centun"];
  // mes séjours : les passages qui se suivent n'en font qu'un, un son peut courir de l'un à l'autre
  const P = LIEU.map((p) => bornes(d, p)).filter(([a, b]) => Number.isFinite(a) && b > a).sort((x, y) => x[0] - y[0]).reduce<Array<[number, number]>>((L, [a, b]) => { const u = L[L.length - 1]; if (u && a - u[1] < 0.2) u[1] = b; else L.push([a, b]); return L; }, []);
  const S = (n: Nom, t: number, vol: number, o: { duck?: number; duree?: number; fade?: number } = {}) => {
    const s = P.find(([x, y]) => t >= x - 0.15 && t < y); if (!s) return; // hors de mes passages, ou geste absent de cette vidéo
    const dur = Math.min(o.duree ?? DUREES[n], DUREES[n], s[1] + 0.25 - t); if (dur < 0.08) return;
    c.hit(src(n), t, Math.min(vol, 0.62), { duck: o.duck ?? 0.35, duree: dur, fade: Math.max(o.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.35, dur * 0.4) : 0) });
  };
  const amb = (n: Nom, pts: Pt[]) => { if (!pts.every(([t]) => Number.isFinite(t))) return; c.piste(src(n), 0.5, 0.4, (t) => (t < pts[0][0] || t > pts[pts.length - 1][0] ? 0 : lire(pts, t)), { periode: 8, t0: pts[0][0], t1: pts[pts.length - 1][0] }); };
  const pasA = (t0: number, t1: number, v: number, e = 0.31, eau = false) => { for (let i = 0; t0 + i * e < t1; i++) S(eau ? (i % 2 ? "flic-2" : "flic-1") : i % 2 ? "pas-2" : "pas-1", t0 + i * e, v); };
  /** Un souvenir donné : la paume, la lumière qui monte, la bille qui sort et s'en va, le chiffre. */
  const donne = (o: { contact?: number; sort: number; part: number; plus?: number; v?: number }) => {
    const v = o.v ?? 1; if (o.contact !== undefined) { S("paume", o.contact - 0.02, 0.46 * v); S("borne-monte", o.contact + 0.04, 0.42 * v); }
    S("verre", o.sort - 0.02, 0.46 * v, { duck: 0.25 }); S("bille-part", o.part - 0.1, 0.36 * v); if (o.plus !== undefined) { S("rouleau", o.plus - 0.02, 0.56 * v, { duck: 0.15 }); S("borne-note", o.plus - 0.01, 0.42 * v, { duck: 0.25 }); }
  };

  // ------------------------------------------------------------------ La règle, puis les cent souvenirs
  const g = q.regle, fin1 = q.F ? q.cent.fin : g.fin;
  amb("amb-place", [[g.a - 0.05, 0], [g.a + 0.3, 0.6], [g.contact, 0.42], [g.plus, 0.5], [fin1 - 0.9, q.F ? 0.24 : 0.5], [fin1 - 0.15, q.F ? 0.2 : 0.45], [fin1 + 0.05, 0]]);
  pasA(Math.max(g.a + 0.1, g.contact - 2.35), g.contact - 0.55, 0.24); S("jappe", g.sortie + 0.42, 0.34, { duck: 0.25 }); donne({ contact: g.contact, sort: g.sortie, part: g.plus - 0.42, plus: g.plus }); S("banc", g.plus + 0.58, 0.5, { duck: 0.2 }); S("jappe", g.plus + 1.0, 0.22);
  const x = q.cent; S("vitrine", x.a + 0.3, 0.42); S("tissu", x.a + 0.18, 0.28); S("doree", x.dore - 0.3, 0.52, { duck: 0.2 }); S("tient", x.lui, 0.44); S("tissu", x.touche - 0.05, 0.4);
  S("verre", x.si, 0.34); S("passe", x.donne + 0.05, 0.46, { duck: 0.25 }); S("rouleau-bas", x.descend, 0.58, { duck: 0.12 }); S("borne-note", x.descend + 0.02, 0.36); S("banc", x.descend + 0.26, 0.24);
  S("pieds", x.personne + 0.1, 0.5, { duck: 0.2 }); S("pieds", x.personne + (x.fin - x.personne) * 0.5 + 0.1, 0.42, { duck: 0.2 }); S("borne-note", x.personne + 0.1, 0.3);

  // ------------------------------------------------------------------ Le premier souvenir de Nino, au soir
  const p = q.premier, w = q.pluie, n = q.non, u = q.mur;
  amb("amb-soir", [[p.a - 0.05, 0], [p.a + 0.3, 0.6], [p.sortie, 0.42], [p.fin - 0.35, 0.36], [p.fin + 0.05, 0]]);
  pasA(p.a + 0.05, p.pose - 0.3, 0.24, 0.29); S("paume", p.contact - 0.02, 0.5, { duck: 0.2 }); S("borne-monte", p.contact + 0.04, 0.46); S("verre", p.sortie - 0.02, 0.54, { duck: 0.2 }); S("bille-loin", p.penche + 0.3, 0.26);
  // dans la bille : la pluie, étouffée par le verre
  amb("amb-pluie", [[w.a - 0.1, 0], [w.a + 0.3, 0.66], [w.poing - 0.1, 0.5], [w.loin, 0.5], [w.fin - 0.1, 0.14], [w.fin + 0.05, 0]]);
  S("referme", w.a - 0.48, 0.34); pasA(w.court, w.arrive, 0.36, 0.2, true); S("flic-1", w.arrive + 0.03, 0.42); S("tissu", w.montre, 0.4); S("poings", w.poing, 0.62, { duck: 0.1 }); S("lettres", w.eff0, 0.46, { duck: 0.2 }); S("bille-loin", w.loin + 0.1, 0.34);
  // non !
  amb("amb-soir", [[n.a - 0.05, 0], [n.a + 0.12, 0.5], [n.un, 0.4], [u.serre, 0.3], [u.onde, 0.12], [u.craque + 1.4, 0.3], [u.fin - 0.2, 0.46], [u.fin + 0.05, 0]]);
  S("bille-part", n.a + 0.05, 0.5, { duck: 0.25 }); S("saut", n.saut, 0.5, { duck: 0.2 }); S("chute", saut(d).t1, 0.54, { duck: 0.2 }); S("bille-loin", saut(d).t1 + 0.25, 0.36);
  S("rouleau", n.un - 0.34, 0.6, { duck: 0.1 }); S("borne-note", n.un, 0.56, { duck: 0.12 });
  // le mur
  S("serre", u.serre - 0.05, 0.56, { duck: 0.2, duree: Math.max(0.3, u.onde - u.serre + 0.05) }); S("onde", u.onde, 0.6, { duck: 0.1 }); S("craque", u.craque - 0.02, 0.62, { duck: 0.08 }); S("pan", u.craque + 0.42, 0.52, { duck: 0.2 }); S("gravats", u.craque + 0.75, 0.42, { duck: 0.25 }); S("tissu", u.revient, 0.3); S("tissu", u.regarde, 0.3); S("gravats", u.regarde + 0.4, 0.18);

  // ------------------------------------------------------------------ Trois jours en un seul mouvement : le son s'éteint quand maman chante
  if (!q.F) return valides(c.sons);
  const e = q.neuf, D = dons(d); amb("amb-place", [[e.a - 0.05, 0], [e.a + 0.3, 0.5], [e.jours, 0.46], [e.neuf, 0.4], [e.mamie, 0.3], [e.maman - 0.1, 0.24], [e.maman + 0.35, 0], [e.chaque - 0.1, 0], [e.chaque + 0.5, 0.34], [e.commence, 0.2], [e.fin + 0.05, 0]]);
  S("paume", e.a + 0.82, 0.36); D.neuf.forEach((b, i) => { S("verre", b.s, i ? 0.3 : 0.5, { duck: 0.25, duree: i > 0 && i < 4 ? 0.7 : undefined }); S("bille-part", b.e - 0.05, 0.3, { duree: i > 0 && i < 4 ? 0.8 : undefined }); });
  S("jours", e.jours - 0.12, 0.5, { duck: 0.25 }); S("rouleau", e.jours - 0.1, 0.44, { duree: 0.5 }); S("rouleau", e.jours + (e.neuf - e.jours) / 3 - 0.05, 0.48, { duree: 0.5 }); S("rouleau", e.neuf - 0.3, 0.6, { duck: 0.12 }); S("borne-note", e.neuf + 0.02, 0.5, { duck: 0.2 });
  S("grelot", e.velo + 0.1, 0.42, { duck: 0.25 }); S("referme", e.mamie - 0.54, 0.38); S("marmite", e.mamie + 0.1, 0.46); S("referme", e.maman - 0.54, 0.38); S("notes", e.maman + 0.06, 0.4, { duree: Math.max(0.6, e.endort - e.maman + 0.1), fade: 0.7 });
  S("tissu", e.besoin - 0.5, 0.36); S("paume", e.chaque + 1.0, 0.3); S("tissu", e.commence - 0.25, 0.32); S("bille-loin", e.commence - 0.1, 0.44); S("borne-note", e.commence + 0.02, 0.4);

  if (v2(d)) sonsEntrainement(d, c);
  // ------------------------------------------------------------------ Encore : les mêmes gestes, plus secs, plus rien autour
  const f = q.encore; amb("amb-soir", [[f.a - 0.05, 0], [f.a + 0.3, 0.42], [f.pose, 0.3], [f.fin - 0.2, 0.2], [f.fin + 0.05, 0]]);
  S("paume", f.pose + 0.36, 0.46); S("borne-monte", f.pose + 0.42, 0.34, { duree: 1.1 }); D.encore.forEach((b, i) => { S("verre", b.s, 0.34 - 0.05 * i, { duree: 0.9 }); S("bille-part", b.e - 0.05, 0.28 - 0.05 * i, { duree: 0.9 }); }); [f.a1, f.a2, f.a3].forEach((t0, i) => { S("rouleau", t0 - 0.02, 0.58 - 0.04 * i, { duck: 0.12 }); S("borne-note", t0, 0.46, { duck: 0.2, duree: 1.1 }); });

  // ------------------------------------------------------------------ La dernière nuit : tout s'arrête avec l'image
  const z = q.nuit, noir = z.fin - 1.5, t1 = z.pas + 1.05; amb("amb-nuit", [[z.a - 0.05, 0], [z.a + 0.5, 0.56], [z.allume, 0.4], [z.personne, 0.5], [t1, 0.36], [noir - 0.4, 0.5], [noir + 0.3, 0]]);
  S("borne-seule", z.allume - 0.05, 0.6, { duck: 0.2 }); S("bille-loin", z.affiche - 0.4, 0.26); S("cherche", z.affiche - 0.12, 0.5, { duck: 0.35, duree: Math.max(0.5, t1 - z.affiche + 0.05), fade: 0.05 }); S("bille-loin", z.pas - 0.1, 0.3); S("cent", t1 - 0.01, 0.62, { duck: 0.05, duree: Math.max(1, noir + 0.35 - t1), fade: 1.2 });
  return valides(c.sons);
}
