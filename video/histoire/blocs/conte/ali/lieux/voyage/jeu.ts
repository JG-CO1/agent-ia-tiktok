/** Lieu « voyage » : qui est là et ce qu'il fait, plan par plan. PUR. */
import { bx, cy, pq, sp, tube, type ListeO } from "../../../atelier/dessin";
import { dit, type Donnees } from "../../../atelier/temps";
import { bavarde } from "../../../atelier/temps";
import { acteur, paume } from "../../../atelier/persos";
import { G, PI, alea, borne, debout, fen, k01, mel, mixM, tr, type Mb, type V3 } from "../../../fleurs/poses";
import { bond, trajet } from "../../../physique/mouvement";
import { ALI, RING, boxeur, chute, duel, ecartCombat, point, type Coup } from "../../commun";
import { H, K, deb, type Seg } from "./coupe";
import { AFF, APRES_NOM, PLACES_P, PLANCHE, versTable } from "./decor-presse";
import { MUR_FONTAINE, POUBELLE, RANGS, SIEGES_X, SOCLE } from "./decor-route";
import { ATHLETES, E1, F, LUI, PASSAGERS, PRESSE, QUI, assis, bravo, crie, echarpe, epingle, ganter, loc, m3, marche, porteParachute, teteDe, tient, valise, vers, type ActeurM, type Face, type Opt } from "./outils";
import { journal } from "./betes";
import { texBillet, texEnveloppe, texPochoir } from "./toile";

export const S = RING.h;
const HEUREUX = F("joie", "haut", "rire"), FIER = F("normal", "haut", "sourire"), PEUR = F("grand", "inquiet", "force", undefined, ["sueur"]), DOUX = F("normal", "doux", "doux"), GRAVE = F("normal", "plat", "ferme"), OH = F("grand", "haut", "o");
export const qui = (A: ActeurM[], id: string) => A.find((a) => a.id === id)!;
/** Feuille rigide (lettre, billet) : `M` = centre, face vers +z. */
export function feuille(L: ListeO, M: ReturnType<typeof tr>, l: number, tex: ReturnType<typeof texBillet>, r = 0.645): void { bx(L, [0, 0, 0], [l, l * r, 0.016], "#EAD9AE", "papier", undefined, M, undefined, false); pq(L, [0, 0, 0.012], [l * 0.985, l * r * 0.98], tex, { M, rug: 0.75 }); }

// ================================================================= Les places
export const P = {
  maison: [0.35, 0, 0.7] as V3, piste: [1.7, 0, 4.6] as V3, helice: [6.1, 0, -3.6] as V3, corbeille: [10.0, 0, 4.15] as V3, surplus: [-0.35, 0, 0.35] as V3, cabine: [SIEGES_X[1], 0, 0.42] as V3,
  rome: [0, 0, 0] as V3, maire: [0, SOCLE, MUR_FONTAINE[2] + 0.62] as V3, presse: [0, 0, -1.08] as V3, nom: [3.9, 0, 1.9] as V3, planche: [-5.4, PLANCHE[1], 0.42] as V3, fin: [-2.1, 0, 2.6] as V3,
};
/** Billet lâché : où il est. */
export function billetLache(d: Donnees, T: number): { p: V3; r: V3 } {
  const u = Math.max(0, T - K(d).lacher - 0.05), k = borne(u / 0.62), a = main9(T, d), c0: V3 = [a[0] + 0.56, a[1] + 0.02, a[2] + 0.1];
  return { p: [mel(c0[0], POUBELLE[0], k), Math.max(1.12, c0[1] - 2.6 * u * u), mel(c0[2], POUBELLE[2], k)], r: [-0.9 * k, 0.24 + 0.4 * Math.sin(u * 7) * (1 - k), 0.05 + 0.5 * Math.sin(u * 9) * k] };
}
const main9 = (T: number, d: Donnees): V3 => { const t = 0.02 * Math.sin(T * 17) * (1 - k01(T, K(d).lacher - 0.2, K(d).lacher)); return loc(P.corbeille, 0.24, [0.56 + t, 1.66 + t, 0.74], E1); };

// ================================================================= Les coups (deux rings anonymes)
export function coupsDe(d: Donnees, s: Seg): Coup[] {
  const k = K(d);
  if (s === "VOY-21") return [{ t: deb(d, s) + 0.24, de: "ali", vers: "autre2", cote: "d", genre: "direct", force: 1 }];
  return [];
}
export const TOMBE = (d: Donnees) => deb(d, "VOY-21") + 0.32;

/** VOY-05 : il sautille (`SAUTS` par seconde) ; `saut` = 0..1 dans le bond en cours. */
export const SAUTS = 2.4;
export const saut = (T: number, a: number): number => ((((T - a) * SAUTS) % 1) + 1) % 1;

// ================================================================= Le public de la salle de presse
export const ORATEUR: V3 = [0, 2.28, -1.05];
function journalistes(d: Donnees, T: number, o: { sauf?: number[]; etat: "note" | "deborde" | "calme" | "oh"; cible?: V3 }): ActeurM[] {
  void d;
  return PLACES_P.map((q, i) => ({ q, i })).filter((x) => !o.sauf?.includes(x.i)).map(({ q, i }) => {
    const ry = versTable(q.p), st = PRESSE[i % PRESSE.length], regard = o.cible ?? ORATEUR, id = `j${i}`, vite = o.etat === "deborde" ? 17 : o.etat === "calme" ? 5 : 11, w = 0.07 * Math.sin(T * vite + i * 2);
    const face: Face = o.etat === "deborde" ? F("grand", "inquiet", i % 2 ? "force" : "o", undefined, ["sueur"]) : o.etat === "oh" ? OH : o.etat === "calme" ? F("normal", i % 2 ? "haut" : "plat", "ferme") : F("normal", "haut", "pince");
    const carnet = (L: ListeO, sq: ActeurM["sq"]) => { const M = tr(sq.torse, [0.16, 0.42, 0.72], [-1.0, 0, 0]); bx(L, [0, 0, 0], [0.5, 0.64, 0.04], "#3A4A6A", "papier", undefined, M, undefined, false); bx(L, [0, 0, 0.026], [0.46, 0.6, 0.012], "#EFE6D0", "papier", undefined, M, undefined, false); for (let k = 0; k < 5; k++) bx(L, [-0.03 * (k % 2), 0.2 - k * 0.08, 0.034], [0.34, 0.02, 0.003], "#4A5068", "mat", undefined, M, undefined, false); const N = paume(sq as Parameters<typeof paume>[0], "d", [0, 0, 0.02]); tube(L, [N.elements[12], N.elements[13], N.elements[14]], [N.elements[12] + 0.06, N.elements[13] + 0.3, N.elements[14] + 0.02], 0.045, "#E8B03A", "bois"); };
    if (q.assis) return assis(id, q.p, ry, 1, 0.46, st, face, T, { g: i, regard: o.etat === "note" && (Math.floor(T * 1.2 + i) % 3 === 0) ? loc(q.p, ry, [0, 0.9, 1.3]) : regard, mains: { g: loc(q.p, ry, [0.34, 1.02, 0.66]), d: loc(q.p, ry, [-0.06 + w, 1.14, 0.74]) }, plus: carnet, etat: { glisse: true } });
    // debout : micro tendu à bout de bras
    const main: V3 = loc(q.p, ry, [-0.2, 1.72 + 0.03 * Math.sin(T * 6 + i), 0.95]), bout = m3(main, [ORATEUR[0], 1.95, ORATEUR[2]], 0.2);
    return tient(id, q.p, ry, 1.02, st, face, T, { g: i, regard, mains: { d: main }, bg: o.etat === "deborde" ? [-2.3 + w * 2, 0.35, -1.3] : [-0.6, 0.1, -1.2], figurant: true, plus: (L) => { tube(L, main, bout, 0.09, "#3A3E48", "metal"); sp(L, bout, [0.2, 0.24, 0.2], ["#D8483A", "#E8B03A", "#3E7AB0", "#3A3E48"][i % 4], "laine"); } });
  });
}

// ================================================================= Les plans
const ali = (p: V3, ry: number, style: Parameters<typeof tient>[4], face: Face, T: number, o: Opt = {}) => tient("ali", p, ry, E1, style, face, T, o);
const valiseEn = (c = "#A8683A"): NonNullable<ActeurM["plus"]> => (L, sq) => { const m = paume(sq, "d", [0, -0.05, -0.06]); valise(L, tr(null, [m.elements[12], m.elements[13], m.elements[14]], [0, Math.atan2(sq.torse.elements[8], sq.torse.elements[10]) + PI / 2, 0]), [1.0, 0.74, 0.34], c); };
const passager = (T: number, r: number, i: number, o: Opt = {}, face: Face = GRAVE, g = r * 4 + i) => assis(`p${r}${i}`, [SIEGES_X[i], 0, RANGS[r] - 0.02], 0, 1, 0.46, PASSAGERS[g % PASSAGERS.length], face, T, { g, ...o });

export function jeu(d: Donnees, T: number, seg: Seg = H.seg(d, T)): ActeurM[] {
  const k = K(d), a = deb(d, seg);
  switch (seg) {
    case "VOY-01": case "VOY-02": case "VOY-03": {
      if (seg === "VOY-01") return [];
      const p = P.maison, ry = 0.12, lit = seg === "VOY-03", sort = k01(T, a + 0.35, a + 1.35), joie = lit ? 1 : k01(T, a + 1.5, a + 1.8);
      const C = (v: V3) => loc(p, ry, v, E1), bas = lit ? 0 : 1;
      const mains = lit ? { g: C([0.6, 1.2, 0.72]), d: C([-0.6, 1.2, 0.72]) } : { g: C([0.3, 1.1, 0.66]), d: C([-0.36, 1.2 + 0.3 * sort, 0.66]) };
      const plus: ActeurM["plus"] = (L) => { if (lit) feuille(L, tr(null, C([0, 1.34, 0.86]), [-0.1, ry, 0.01 * Math.sin(T * 3)], E1), 1.34, texBillet()); else { feuille(L, tr(null, C([0.02, 1.0 + 0.36 * sort, 0.74]), [-0.06, ry, 0.02], E1), 0.78, texBillet()); const M = tr(null, C([0.05, 0.9, 0.78]), [-0.06, ry, 0.03], E1); bx(L, [0, 0, 0], [0.98, 0.62, 0.03], "#F0E4C8", "papier", undefined, M, undefined, false); pq(L, [0, 0, 0.02], [0.97, 0.61], texEnveloppe(), { M, rug: 0.9 }); } };
      const f = lit ? (T > k.reve - 0.1 ? F("joie", "haut", "rire") : F("grand", "haut", "sourire")) : joie > 0.4 ? F("grand", "haut", "rire") : F("normal", "haut", "pince");
      void bas;
      const A = ali(p, ry, QUI.maison, f, T, { regard: lit ? undefined : joie > 0.5 ? C([0.3, 2.2, 4]) : C([0, 0.9, 1.4]), tete: lit ? [0.05 * Math.sin(T * 2), -0.05, 0.05 * Math.sin(T * 2.6)] : undefined, mains, ouv: joie > 0.4 && !lit ? 1 : 0, plus, y: -0.03 * joie * Math.abs(Math.sin(T * 9)) });
      const pm: V3 = [-1.75, 0, -0.1], jm = 0.72; return [A, tient("mere", pm, jm, 0.97, QUI.mere, joie > 0.4 ? F("joie", "haut", "sourire", undefined, ["joues"]) : F("grand", "haut", "pince"), T, { g: 2, regard: C([0, 1.9, 0]), mains: { g: loc(pm, jm, [0.12, 1.52 + 0.03 * Math.sin(T * 8), 0.6]), d: loc(pm, jm, [-0.12, 1.52 + 0.03 * Math.sin(T * 8), 0.6]) } })];
    }
    case "VOY-04": {
      const p = P.piste, ry = 0.1, v = k01(T, k.souci - 0.35, k.souci), r = k01(T, k.gros + 0.1, k.gros + 0.45), n = v * (1 - r);
      return [ali(p, ry, QUI.depart, v > 0.4 ? (r > 0.4 ? F("grand", "inquiet", "force", undefined, ["sueur"]) : F("grand", "haut", "o")) : F("joie", "haut", "sourire"), T, { tete: [mel(0.05, 1.0, n), mel(-0.02, -0.34, n) + 0.06 * r, 0], bd: [0.02, 0.06, -0.05], bg: mixM([-0.05, 0.1, -0.2], [-0.95, -0.25, -1.7], r), torse: 0.02 - 0.06 * v, plus: valiseEn(), y: -0.05 * r }),
        tient("piste1", [-5.4, 0, -1.8], 0.6, 1, QUI.piste1, FIER, T, { g: 3, bd: [-2.6 + 0.2 * Math.sin(T * 6), 0.2, -0.3], figurant: true }), tient("piste2", [6.6, 0, -4.4], -0.7, 1, QUI.piste2, DOUX, T, { g: 5, bg: [-2.4 + 0.2 * Math.sin(T * 5), 0.25, -0.4], figurant: true }), tient("hotesse", [-3.35, 4.4, -7.2], -1.2, 0.98, QUI.hotesse, FIER, T, { g: 1, bd: [-2.6 + 0.25 * Math.sin(T * 7), 0.3, -0.4], figurant: true })];
    }
    case "VOY-05": {
      // Lui seul, face à nous : gants à hauteur de poitrine, sourire en coin, il sautille ; l'adversaire, loin derrière dans son coin, recule d'un pas.
      const u = saut(T, a), h = 4 * u * (1 - u), p: V3 = [-0.6, S + 0.13 * h, 0.2], pas = k01(T, k.personne - 0.05, k.personne + 0.25), pa: V3 = [mel(2.0, 2.42, pas), S, mel(-2.3, -2.72, pas)], g = 0.06 * Math.sin(u * PI * 2);
      const A0 = boxeur(T, { id: "ali", p: [p[0], S, p[2]], ry: 0.12, ech: E1, style: { ...ALI.rome, haut: "#F2EDE0" }, face: F("normal", "colere", "sourire"), jeu: "danse", garde: 0.3 }, []), B0 = boxeur(T, { id: "autre", p: pa, ry: -0.8, ech: 1, style: LUI.autre, face: F("grand", "inquiet", "pince"), jeu: "danse", garde: 0.55 }, []);
      return [ganter(acteur("ali", p, 0.12, E1, { ...A0.pose, roulis: 0.03 * Math.sin((T - a) * PI * SAUTS), bg: [-0.5 + g, 0.12, -1.42], bd: [-0.44 - g, 0.14, -1.48], tete: [0.12, 0.02, 0.07] }, A0.style, A0.face, { etat: { glisse: true, recule: true, enLair: h > 0.02 } })), ganter(B0)];
    }
    case "VOY-06": {
      const p = P.helice, ry = 0.25, b = k01(T, k.bleue - 0.35, k.bleue), jure = k01(T, k.jure - 0.35, k.jure - 0.05), tr0 = b * 0.03, C = (v: V3) => loc(p, ry, v, E1), sa = tr0 * Math.sin(T * 43);
      return [ali(p, ry, QUI.depart, b > 0.3 ? F("grand", "inquiet", "force", jure > 0.5 ? undefined : undefined, ["sueur"]) : F("normal", "haut", "pince"), T, { tete: [mel(0.32, 0.02, jure) + sa, mel(-0.16, 0.02, jure), 0.03 * Math.sin(T * 37) * b], roulis: 0.016 * Math.sin(T * 41) * b, torse: 0.04, mains: { g: C([0.34 + sa, 1.12, 0.66]), d: C([-0.34 + sa, 1.12, 0.66]) }, plus: (L) => valise(L, tr(null, C([0 + sa, 1.5, 0.62]), [0, ry, 0]), [1.12, 0.8, 0.34]) })];
    }
    case "VOY-07": {
      const sec = Math.sin(T * 23) * 0.05 + Math.sin(T * 37) * 0.03, saute = Math.abs(Math.sin(T * 8.5)) * 0.1, G2: Mb = [-0.55 + sec, 0.3, -0.75];
      const A = assis("ali", [SIEGES_X[1], saute * 0.6, 0.0], 0, E1, 0.46, QUI.depart, F(Math.sin(T * 5) > 0.2 ? "ferme" : "grand", "inquiet", "force", undefined, ["sueur"]), T, { roulis: sec, tete: [sec * 2, -0.12 + sec, sec * 2], mains: { g: [SIEGES_X[1] + 0.62, 0.98 + saute * 0.6, 0.38], d: [SIEGES_X[1] - 0.62, 0.98 + saute * 0.6, 0.38] }, etat: { enLair: true, glisse: true } });
      const o = (g: number): Opt => ({ roulis: Math.sin(T * 21 + g) * 0.09, bg: G2, bd: G2, etat: { enLair: true, glisse: true }, figurant: true });
      return [A, passager(T, 0, 0, { ...o(1), tete: [0.5, 0, 0] }, OH, 1), passager(T, 0, 2, o(2), PEUR, 2), passager(T, 0, 3, o(3), F("ferme", "inquiet", "force"), 4), passager(T, 1, 1, o(4), OH, 0), passager(T, 1, 2, o(5), PEUR, 5), passager(T, 1, 3, o(6), OH, 6), passager(T, 1, 0, o(7), F("ferme", "triste", "triste"), 3), passager(T, 2, 2, o(8), OH, 8), passager(T, 2, 1, o(9), PEUR, 7)];
    }
    case "VOY-08": {
      const j = trajet([[-10.5, -7.2], [-11.5, -6.6], [-12.7, -4.9]], a - 0.5, 1.25, { ry0: -1.2, ryFin: -0.62 }), non = Math.sin((T - k.plus) * 11) * k01(T, k.plus - 0.3, k.plus) * (1 - k01(T, k.jamais + 0.9, k.jamais + 1.2)), M = (v: V3) => v; void M;
      return [marche("ali", j, T, E1, QUI.depart, F("ferme", "colere", "force"), { haut: { bg: [-1.05, -0.1 + 0.5 * non, -1.0], bd: [0.02, 0.08, -0.05] }, tete: [0.42 * non, 0.02, 0], plus: valiseEn() }), tient("hotesse", [-3.35, 4.4, -7.2], -1.15, 0.98, QUI.hotesse, F("grand", "haut", "o"), T, { g: 1, regard: [-12, 2, -5], bd: [-1.5 + 0.12 * Math.sin(T * 5), 0.5, -0.3], bg: [-1.5 - 0.12 * Math.sin(T * 5), 0.5, -0.3] }), tient("piste1", [-14.0, 0, -8.6], 0.9, 1, QUI.piste1, OH, T, { g: 3, regard: [-12, 2.2, -5.5], bd: G.hanche(), bg: G.hanche(), figurant: true })];
    }
    case "VOY-09": {
      const p = P.corbeille, ry = 0.24, L0 = T > k.lacher - 0.02;
      return [ali(p, ry, QUI.depart, L0 ? F("ferme", "triste", "triste") : F("bas", "inquiet", "pince"), T, { mains: { g: main9(T, d) }, bd: [-0.05, 0.08, -0.15], tete: [mel(0.42, -0.1, k01(T, k.lacher, k.lacher + 0.3)), 0.1, 0.04], plus: (L) => { const b = billetLache(d, T); feuille(L, tr(null, b.p, b.r), 1.06, texBillet()); } })];
    }
    case "VOY-10": {
      const p: V3 = [P.corbeille[0], 0, P.corbeille[2]], arr = k01(T, a - 0.2, k.arrive - 0.02), pc: V3 = [p[0] - mel(2.5, 1.56, arr), 0, p[2] + mel(-0.5, 0.02, arr)], rc = 0.42, mon = k01(T, k.arrive + 0.05, k.convaincre), oui = k01(T, k.convaincre, k.convaincre + 0.3);
      const jc = trajet([[p[0] - 2.9, p[2] - 0.7], [p[0] - 1.56, p[2] + 0.02]], a - 0.55, 1.7, { ry0: 1.0, ryFin: rc }); void pc;
      return [ali(p, 0.05, QUI.depart, oui > 0.5 ? F("haut", "inquiet", "pince") : F("bas", "colere", "pince"), T, { tete: [mel(0.35, -0.3, oui), mel(0.12, -0.22, oui), 0], bg: [-0.82, -0.42, -1.75], bd: [-0.82, -0.42, -1.75], etat: { touche: ["coach"] } }),
        marche("coach", jc, T, 1.03, QUI.coach, F("normal", "haut", "sourire"), { regard: mon > 0.5 ? [p[0] + 1, 3.4, p[2] + 4] : loc(p, 0, [0, 2.2, 0.4]), mains: { g: ((q: V3): V3 => [q[0], q[1] + 0.6 * Math.sin(arr * PI), q[2]])(m3(loc([p[0] - 1.56, 0, p[2]], rc, [0.7, 1.9, 0.6]), [p[0] - 0.56, 2.0, p[2] + 0.04], arr)), d: m3(loc([p[0] - 1.56, 0, p[2]], rc, [-0.7, 1.0, 0.3]), loc([p[0] - 1.56, 0, p[2]], rc, [-0.75, 2.5 + 0.04 * Math.sin(T * 7), 0.75]), mon) }, etat: { touche: ["ali"] } })];
    }
    case "VOY-11": case "VOY-12": {
      const v: V3 = [2.75, 0, -0.55], j = trajet([[-3.75, -3.3], [-3.2, -1.4], [-0.35, 0.35]], a + 0.05, 2.15, { ry0: 0.1, ryFin: PI / 2 }), chez = seg === "VOY-12";
      const vend = tient("vendeur", v, chez ? -PI / 2 + 0.25 : -0.95, 1.04, QUI.vendeur, chez ? HEUREUX : F("normal", "haut", "sourire"), T, { g: 4, regard: chez ? [-0.3, 2.2, 0.3] : [-0.6, 2.2, 2.2], bg: [-0.7, 0.1, -0.9], bd: [-0.7, 0.1, -0.9] });
      if (!chez) return [marche("ali", j, T, E1, QUI.maison, T > k.surplus ? F("grand", "haut", "sourire") : F("normal", "haut", "pince"), { haut: { bg: mixM([-0.1, 0.1, -0.3], [-1.75, -0.05, -0.15], k01(T, k.armee - 0.1, k.armee + 0.2)) }, regard: T > k.surplus - 0.7 ? [2.6, 2.5, 2.6] : undefined }), vend];
      const pose = T > k.parachute - 0.42 ? 1 : 0, kk = k01(T, k.parachute - 0.42, k.parachute - 0.2);
      return [ali(P.surplus, PI / 2, QUI.maison, kk > 0.5 ? F("joie", "haut", "rire") : F("grand", "haut", "o"), T, { torse: 0.02 + 0.1 * kk, regard: kk > 0.5 ? [3.6, 2.2, 1.2] : [1.2, 1.6, 0.4], mains: pose ? { g: [0.72, 1.74, -0.2], d: [0.72, 1.74, 0.72] } : { g: [0.45, 1.5, -0.35], d: [0.45, 1.5, 0.95] } }), vend];
    }
    case "VOY-13": {
      const p = P.cabine, sou = k01(T, k.avec - 0.1, k.avec + 0.1), sangle = (L: ListeO, sq: ActeurM["sq"], t: number) => porteParachute(texPochoir(["PARACHUTE"], "#7C8450", "#F2DE9E", 0.33))(L, sq as Parameters<NonNullable<ActeurM["plus"]>>[1], t);
      const journ = (g: number): Opt => ({ plus: (L: ListeO, sq: ActeurM["sq"]) => journal(L, tr(sq.torse, [0, 0.62, 0.86], [-0.3, PI, 0]), g) });
      const lit = (r: number, i: number): Opt => { const x = SIEGES_X[i], z = RANGS[r]; return { mains: { g: [x + 0.62, 1.32, z + 0.76], d: [x - 0.62, 1.32, z + 0.76] }, ...journ(i) }; };
      const boit = (r: number, i: number): Opt => { const x = SIEGES_X[i], z = RANGS[r], h = 1.42 + 0.18 * Math.sin(T * 1.6 + i); return { mains: { d: [x - 0.18, h, z + 0.62] }, plus: (L: ListeO) => { cy(L, [x - 0.18, h + 0.12, z + 0.7], [0.24, 0.24, 0.24], "#EFE6D2", "lisse", undefined, null, undefined, false); cy(L, [x - 0.18, h + 0.245, z + 0.7], [0.19, 0.01, 0.19], "#7A4A28", "lisse", undefined, null, undefined, false); } }; };
      return [assis("ali", p, 0, E1, 0.46, QUI.depart, sou > 0.5 ? F("grand", "haut", "sourire") : F("grand", "inquiet", "pince"), T, { torse: 0.0, tete: [0.03 * Math.sin(T * 5), -0.04, 0], mains: { g: [p[0] + 0.32, 1.32, p[2] + 0.5], d: [p[0] - 0.32, 1.32, p[2] + 0.5] }, plus: sangle, etat: { touche: ["p00"] } }),
        passager(T, 0, 0, { regard: [p[0] - 0.2, 1.5, -0.3], roulis: -0.03 }, F("grand", "haut", "pince"), 1), passager(T, 0, 2, { ...boit(0, 2), regard: [p[0], 1.7, 0.2] }, F("normal", "haut", "pince"), 2), passager(T, 0, 3, lit(0, 3), DOUX, 4), passager(T, 1, 0, { tete: [0.2, 0.3, 0.25] }, F("ferme", "doux", "doux"), 0), passager(T, 1, 2, { regard: [p[0], 2.2, 0] }, F("normal", "haut", "sourire"), 3), passager(T, 1, 3, { tete: [0.9, 0, 0] }, DOUX, 5), passager(T, 2, 1, lit(2, 1), DOUX, 6), passager(T, 2, 3, {}, DOUX, 8), passager(T, 2, 0, {}, FIER, 7), passager(T, 3, 2, {}, DOUX, 2),
        tient("hotesse", [0, 0, -4.25], 0, 0.97, QUI.hotesse, F("normal", "haut", "sourire"), T, { g: 1, regard: [p[0], 2.2, 0.3], mains: { g: [0.36, 1.42, -3.59], d: [-0.36, 1.42, -3.59] }, plus: (L) => { bx(L, [0, 1.5, -3.5], [0.94, 0.05, 0.56], "#D8B45A", "metal", undefined, null, undefined, false); for (const x of [-0.26, 0.02, 0.28]) cy(L, [x, 1.62, -3.5], [0.18, 0.2, 0.18], "#EFE6D2", "lisse", undefined, null, undefined, false); } })];
    }
    case "VOY-14": {
      const p: V3 = [0, 0, mel(-0.35, 0, k01(T, a - 0.1, a + 0.5))], pa: V3 = [-1.55, 0, 0.72], pb: V3 = [1.55, 0, 0.72], h = 0.075 * Math.sin((T - k.serre) * 15), g1: V3 = [-0.78, 1.38 + h, 0.66], g2: V3 = [0.78, 1.38 - h, 0.66], vA = vers(pa, [0, 0, 0.1]), vB = vers(pb, [0, 0, 0.1]);
      const file: Array<[V3, number]> = [[[-3.1, 0, 0.1], 2], [[3.05, 0, 0.0], 3], [[-2.3, 0, -1.7], 4], [[2.35, 0, -1.8], 5], [[-4.3, 0, -1.7], 6], [[4.4, 0, -1.6], 7], [[-0.92, 0, -3.2], 8], [[1.02, 0, -3.2], 9]];
      return [ali([0, 0, 0], 0.0, QUI.rome, HEUREUX, T, { mains: { g: g2, d: g1 }, tete: [0.42 * Math.sin((T - a) * 3.4 + 0.6), 0.02, 0.05 * Math.sin(T * 6)], ouv: bavarde(T, a, a + 1.6), etat: { touche: ["ath0", "ath1"] } }), tient("ath0", pa, vA, 0.98, ATHLETES[0], HEUREUX, T, { g: 1, regard: [0, 2.3, 0.1], mains: { d: g1 }, etat: { touche: ["ali"] } }), tient("ath1", pb, vB, 1.02, ATHLETES[1], HEUREUX, T, { g: 2, regard: [0, 2.3, 0.1], mains: { g: g2 }, etat: { touche: ["ali"] } }),
        ...file.map(([q, i]) => tient(`ath${i}`, q, vers(q, p), 0.94 + 0.02 * (i % 5), ATHLETES[i], i % 2 ? FIER : HEUREUX, T, { g: i, regard: [0, 2.3, 0], bd: i % 2 ? [-2.5 + 0.25 * Math.sin(T * 8 + i), 0.25, -0.3] : G.hanche(), figurant: true }))];
    }
    case "VOY-15": {
      const p = P.rome, q: V3 = [-1.42, 0, 0.95], vq = vers(q, [0, 0, 0.05]), donne = k01(T, k.pins - 0.45, k.pins - 0.1), cx: V3 = [mel(-0.62, -0.24, donne), mel(1.5, 1.42, donne), 0.78], parle = T > k.parle - 0.1, r = k01(T, k.parle - 0.1, k.parle + 0.35);
      const gens: Array<[V3, number]> = [[[1.75, 0, 0.6], 3], [[-3.0, 0, 0.2], 2], [[3.1, 0, -0.5], 5], [[-1.7, 0, -1.7], 6], [[1.3, 0, -2.1], 7], [[-3.9, 0, -1.6], 10], [[3.6, 0, -2.4], 11]];
      return [ali(p, 0, QUI.rome, parle ? HEUREUX : F("bas", "haut", "sourire"), T, { mains: { g: m3([0.2, 1.3, 0.76], [0.85, 1.75 + 0.2 * Math.sin(T * 7), 0.7], r), d: m3([-0.5, 1.2, 0.5], [-0.85, 1.6 + 0.25 * Math.sin(T * 6 + 2), 0.65], r) }, tete: parle ? [0.55 * Math.sin((T - k.parle) * 3.1), 0.0, 0.06 * Math.sin(T * 7)] : [-0.25, 0.22, 0], ouv: parle ? bavarde(T, k.parle, k.monde + 0.4) : 0, etat: { touche: ["ath4", "ath3"] },
        plus: (L, sq) => { for (let i = 0; i < 9; i++) epingle(L, tr(sq.torse, [(i % 2 ? 1 : -1) * (0.36 + 0.13 * (i % 3 === 2 ? 1 : 0)), 0.84 - 0.115 * Math.floor(i / 2) * 1.3, 0.335], [0, 0, 0.1 * (i % 3)]), i, 0.92); if (T < k.parle + 0.1) for (let i = 0; i < 3; i++) epingle(L, tr(null, [0.1 + i * 0.15, 1.41, 0.9 + 0.05 * (i % 2)], [-0.9, 0, 0]), i + 4, 1.05); } }),
        tient("ath4", q, vq, 0.98, ATHLETES[4], F("joie", "haut", "sourire"), T, { g: 1, regard: parle ? [0, 2.3, 0] : [-0.1, 1.5, 0.8], mains: { d: m3(cx, loc(q, vq, [-0.5, 1.0, 0.4]), r) }, etat: { touche: ["ali"] }, plus: (L) => { if (T < k.pins + 0.2) epingle(L, tr(null, [cx[0] + 0.12, cx[1] + 0.12, cx[2] + 0.1], [-0.2, 0.1, 0.2]), 1, 1.7); } }),
        ...gens.map(([w, i]) => tient(`ath${i}`, w, vers(w, p), 0.95 + 0.02 * (i % 4), ATHLETES[i], i % 2 ? HEUREUX : FIER, T, { g: i, regard: [0, 2.3, 0], bd: i % 3 ? [-0.9 + 0.1 * Math.sin(T * 6 + i), 0.05, -1.3] : G.hanche(), figurant: i !== 3 }))];
    }
    case "VOY-16": {
      const p = P.maire, sal = k01(T, k.maire - 0.25, k.maire), arc: Array<[V3, number]> = [[[-1.85, 0, -2.6], 1], [[1.9, 0, -2.55], 0], [[-3.35, 0, -3.2], 2], [[3.4, 0, -3.2], 3], [[-3.0, 0, -1.35], 4], [[3.05, 0, -1.3], 5], [[-4.7, 0, -2.4], 6], [[4.75, 0, -2.5], 7], [[-1.4, 0, -10.6], 8], [[1.3, 0, -10.7], 9], [[-3.6, 0, -9.7], 10], [[3.5, 0, -9.8], 11]];
      return [ali(p, 0, QUI.rome, sal > 0.4 ? HEUREUX : F("joie", "haut", "sourire"), T, { torse: 0.02 + 0.2 * fen(T, k.surnommer - 0.4, k.surnommer - 0.1, k.surnommer + 0.2, k.surnommer + 0.5), bd: mixM([-0.6, 0.12, -1.5], [-2.65 + 0.22 * Math.sin(T * 8), 0.36, -0.35], sal), bg: mixM([-0.2, 0.15, -0.3], [-2.1, 0.75, -0.2], sal), tete: [0.25 * Math.sin(T * 1.9), -0.05, 0.04 * Math.sin(T * 5)], plus: echarpe }),
        ...arc.map(([q, i], n) => { const v = vers(q, p), b = i > 7 ? null : bravo(q, v, 0.97, T, i, 1.55), ech = 0.95 + 0.02 * (i % 4), sa = n % 3 === 2 ? 0.16 * Math.abs(Math.sin(T * 6 + i)) : 0; return tient(`ath${i}`, [q[0], sa, q[2]], v, ech, ATHLETES[i], n % 2 ? HEUREUX : FIER, T, { g: i, regard: [p[0], 2.9, p[2]], ...(b && n % 4 !== 3 ? { mains: b } : { bg: [-2.7 + 0.2 * Math.sin(T * 9 + i), 0.25, -0.3], bd: [-2.7 - 0.2 * Math.sin(T * 9 + i), 0.25, -0.3] }), ouv: n % 2 ? crie(T, i) : 0, figurant: true, etat: sa ? { enLair: true } : undefined }); })];
    }
    case "VOY-20": {
      const j = trajet([[-4.6, 1.55], [3.2, 1.55]], a - 0.8, 2.9, { ry0: PI / 2, ryFin: PI / 2 });
      return [marche("ali", j, T, E1, QUI.presse, F("joie", "haut", "sourire"), { tete: [-0.62 + 0.1 * Math.sin(T * 4), -0.02, 0.03 * Math.sin(T * 8)], haut: { bg: [-0.5 + 0.35 * Math.sin(T * 8), 0.12, -1.0], bd: [-0.5 - 0.35 * Math.sin(T * 8), 0.12, -1.0] } })];
    }
    case "VOY-21": {
      const C = coupsDe(d, seg), t0 = TOMBE(d), w = PI + 0.62, { p1, ry1, p2, ry2 } = duel([-0.5, S, -0.3], w, 1.9 * E1), leve = k01(T, t0 + 0.3, t0 + 0.6);
      const A0 = boxeur(T, { id: "ali", p: p1, ry: ry1, ech: E1, style: { ...ALI.miami, c2: "#D8322E" }, face: leve > 0.5 ? F("joie", "haut", "rire") : F("normal", "colere", "force"), jeu: "danse", garde: 0.5 }, C, { etat: { touche: ["autre2"] } });
      const A = leve > 0.02 ? acteur("ali", A0.p, A0.ry, E1, { ...A0.pose, bg: mixM(A0.pose.bg, [-1.95 + 0.1 * Math.sin(T * 9), 0.95, -0.3], leve), bd: mixM(A0.pose.bd, [-1.7 - 0.1 * Math.sin(T * 9), 1.12, -0.3], leve), torse: mel(A0.pose.torse ?? 0, 0, leve), tete: [mel(0.1, -0.8, leve), -0.1, 0] }, A0.style, A0.face, { ouv: leve > 0.5 ? 1 : 0, etat: { glisse: true, recule: true, touche: ["autre2"] } }) : A0;
      const B0 = boxeur(Math.min(T, t0), { id: "autre2", p: p2, ry: ry2, ech: 1.02, style: { ...LUI.autre, haut: "#3E7A5A", bas: "#3E7A5A" }, face: F("ferme", "triste", "triste"), jeu: "danse" }, C), c = T > t0 ? chute(T, t0, p2, ry2, 1.02, B0.pose) : null;
      return [ganter(A), ganter(c ? acteur("autre2", c.p, ry2, 1.02, c.pose, B0.style, B0.face, { rx: c.rx, posture: c.posture, etat: { apparait: false, enLair: !c.aTerre, glisse: true, recule: true, touche: ["ali"] } }) : B0)];
    }
    case "VOY-22": case "VOY-23": case "VOY-24": case "VOY-25": case "VOY-26": case "VOY-27": return conference(d, T, seg, a, k);
    case "VOY-30": case "VOY-31": {
      const p = P.presse, gros = seg === "VOY-31";
      return [ali(p, gros ? 0.25 : 0.06, QUI.sobre, gros ? F("normal", "plat", "ferme") : GRAVE, T, { mains: { g: [0.5, 1.3, -0.42], d: [-0.5, 1.3, -0.42] }, tete: [gros ? 0.12 * Math.sin((T - a) * 1.3) : 0.03, gros ? 0.03 : 0.05, 0], torse: 0.05, ouv: gros ? dit(d, T, 3, 157, 163) : dit(d, T, 3, 153, 156), etat: { glisse: true } }), ...journalistes(d, T, { etat: "calme", sauf: gros ? [3, 5, 7] : [4, 5] })];
    }
    default: return nom(d, T, seg, a, k);
  }
}

function conference(d: Donnees, T: number, seg: Seg, a: number, k: ReturnType<typeof K>): ActeurM[] {
  const p = P.presse, st = QUI.presse, m = (n: number) => 0.5 + 0.5 * Math.sin(T * 7.4 + n), mots = bavarde(T, a, a + 9, 1);
  const libre = (amp = 1): Opt => ({ mains: { g: loc(p, 0, [0.78 + 0.12 * m(1), 1.55 + 0.42 * amp * m(0), 0.72], E1), d: loc(p, 0, [-0.78 - 0.12 * m(3), 1.5 + 0.42 * amp * m(2), 0.72], E1) } });
  if (seg === "VOY-22") return [ali(p, 0.1, st, F("joie", "haut", "rire"), T, { ...libre(0.7), tete: [0.2 * Math.sin(T * 3.1), -0.02, 0.07 * Math.sin(T * 6)], ouv: mots }), ...journalistes(d, T, { etat: "note", sauf: [3, 5, 7] })];
  if (seg === "VOY-23") { const ry = 0.95; return [ali(p, ry, st, F("joie", "haut", "rire"), T, { mains: { g: loc(p, ry, [0.6, 1.6 + 0.45 * m(0), 0.8], E1), d: loc(p, ry, [-0.62, 1.55 + 0.45 * m(2), 0.8], E1) }, tete: [0.3 * Math.sin(T * 4.2), 0, 0.09 * Math.sin(T * 7)], roulis: 0.05 * Math.sin(T * 4), ouv: mots }), ...journalistes(d, T, { etat: "deborde", sauf: [1, 7] })]; }
  if (seg === "VOY-24") return [ali(p, 0, st, T > k.vante - 0.1 ? F("ferme", "haut", "rire") : F("joie", "haut", "sourire"), T, { bg: mixM([-0.9, 0.3, -1.2], [-1.5, 1.05, -0.25], k01(T, k.vante - 0.5, k.vante - 0.1)), bd: mixM([-0.9, 0.3, -1.2], [-1.5, 1.05, -0.25], k01(T, k.vante - 0.5, k.vante - 0.1)), tete: [0.16 * Math.sin(T * 3), -0.1, 0.06 * Math.sin(T * 5)], torse: -0.04, ouv: mots }), ...journalistes(d, T, { etat: "note", sauf: [4, 5] })];
  if (seg === "VOY-25") { const g = k01(T, k.grand - 0.45, k.grand - 0.1), l = k01(T, k.lui - 0.3, k.lui - 0.05); return [ali(p, 0.12, st, l > 0.5 ? F("joie", "haut", "sourire") : F("grand", "haut", "rire"), T, { mains: { g: m3(loc(p, 0.12, [0.7, 1.7, 0.6], E1), loc(p, 0.12, [0.92, 2.75, 0.3], E1), g), d: m3(loc(p, 0.12, [-0.7, 1.4, 0.6], E1), loc(p, 0.12, [-0.1, 1.5, 0.46], E1), l) }, tete: [0.05, mel(-0.02, -0.12, g), -0.05 * l], ouv: l > 0.6 ? 0 : mots }), ...journalistes(d, T, { etat: "note", sauf: [3, 5, 7] })]; }
  if (seg === "VOY-26") {
    const v = k01(T, k.flotte - 0.35, k.flotte + 0.15), f = 0.5 + 0.5 * Math.sin((T - k.flotte) * 9), haut = 1.5 + 0.75 * f; // ses mains deviennent des ailes
    return [ali(p, 0, st, v > 0.5 ? F("joie", "haut", "rire") : F("grand", "haut", "sourire"), T, { mains: { g: m3(loc(p, 0, [0.62, 1.5 + 0.2 * m(0), 0.75], E1), loc(p, 0, [1.18, haut, 0.35], E1), v), d: m3(loc(p, 0, [-0.62, 1.5 + 0.2 * m(2), 0.75], E1), loc(p, 0, [-1.18, haut, 0.35], E1), v) }, tete: [0.14 * Math.sin(T * 2.6), -0.1 * v, 0.1 * Math.sin(T * 4.4) * v], roulis: 0.08 * Math.sin(T * 4.4) * v, ouv: v > 0.5 ? 0 : mots }), ...journalistes(d, T, { etat: v > 0.4 ? "oh" : "note", sauf: [4, 5], cible: v > 0.4 ? [0, 4.6, -1.4] : undefined })];
  }
  // VOY-27 : esquive, puis deux directs vers la caméra
  const C: Coup[] = [{ t: k.pique + 0.02, de: "ali", vers: "x", cote: "g", genre: "direct", force: 1, rate: true }, { t: k.abeille + 0.04, de: "ali", vers: "x", cote: "d", genre: "direct", force: 1, rate: true }], es = Math.sin(borne((T - a) / 0.42) * PI);
  const b = boxeur(T, { id: "ali", p: [p[0], 0, p[2]], ry: 0, ech: E1, style: QUI.piqueur, face: F("normal", "colere", "sourire"), jeu: "danse", garde: 0.5 }, C);
  const q = es > 0.02 ? acteur("ali", b.p, b.ry, E1, { ...b.pose, roulis: (b.pose.roulis ?? 0) + 0.34 * es, tete: [0.1, 0.02, -0.2 * es] }, b.style, b.face, { etat: { glisse: true, recule: true } }) : b;
  return [ganter(q), ...journalistes(d, T, { etat: "oh", sauf: [1, 3, 4, 5, 7] })];
}

/** Quand chaque lettre de l'ancien nom se décroche. */
export const decroche = (d: Donnees, i: number): number => { const k = K(d); return i < 7 ? k.cassius + 0.05 + i * 0.085 : i < 10 ? k.clay + 0.06 + (i - 7) * 0.12 : k.termine + 0.02; };
/** Quand chaque lettre du nouveau nom s'allume. */
export const allume = (d: Donnees, i: number): number => { const k = K(d); return i < 8 ? k.muhammad - 0.02 + i * 0.065 : k.ali + (i - 8) * 0.1; };
function nom(d: Donnees, T: number, seg: Seg, a: number, k: ReturnType<typeof K>): ActeurM[] {
  if (seg === "VOY-32") return [ali(P.nom, -1.0, QUI.sobre, DOUX, T, { tete: [-0.15, -0.26, 0], bg: [-0.1, 0.08, -0.15], bd: [-0.1, 0.08, -0.15] })];
  if (seg === "VOY-33") { const c = [-1, 4, 7, 10].map((i) => (i < 0 ? 0 : decroche(d, i))).reduce((m, t) => (T > t ? t : m), a); void c; return [ali(P.nom, -1.45, QUI.sobre, DOUX, T, { tete: [0.1, mel(-0.42, 0.02, k01(T, k.clay, k.termine + 0.3)), 0], bg: [-0.1, 0.08, -0.15], bd: [-0.1, 0.08, -0.15] })]; }
  if (seg === "VOY-34") { const M0 = APRES_NOM[0], pousse = k01(T, k.maintenant + 0.05, k.maintenant + 0.42), z = mel(0.12, -0.42, pousse); const vu = k01(T, k.maintenant + 0.45, k.maintenant + 0.8); return [ali(P.planche, 0.62, QUI.sobre, F("normal", "doux", "sourire"), T, { tete: [mel(0.75, -0.08, vu), -0.04, 0.04 * vu], mains: { g: [M0.x - 0.4, M0.y - 0.42, z + 0.24] }, bd: [-0.12, 0.1, -0.2], torse: 0.03 })]; }
  const p = P.fin; void bond; void alea; return [ali(p, 0.16, QUI.sobre, T > k.ali ? F("normal", "doux", "sourire") : GRAVE, T, { tete: [-0.02, -0.04, 0], bg: [-0.08, 0.07, -0.12], bd: [-0.08, 0.07, -0.12] })];
}
void debout; void teteDe; void point; void AFF;
