/**
 * « Règle n°19 : les rires » (rires) — le monde, en mode cinéma. AUCUNE lampe : la lumière sort des GENS. Éclairage motivé : ciel mauve du
 * crépuscule éternel (hémisphère + astre rasant avec ombres), et des lampes ponctuelles posées DEVANT LA BOUCHE de ceux qui rient (or si le
 * rire est vrai, orangé et tremblant s'il est forcé), plus la nappe qui remplit la pièce. Jeu de lumières FIXE (seules positions et intensités
 * varient) et un appoint doux du côté de la caméra : même dans l'ombre, on lit les visages.
 */
import React, { useMemo } from "react";
import { AmbianceCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { AMBIANCE_CIEL as AMB } from "./ciel";
import { anime, cache, fixe, lieu, lueurSol } from "./decors";
import { E, MINI_P, boucheDe, bornes, luxMaison, luxPiece, luxTom, monteeOr, periode, scene, seg, teteDe, vib, type Act, type DonneesR, type Scene } from "./histoire";
import { BOUL, BX, FOV_MINI, FX, HX, JX, NOUS, Y_CAVE, surMaison, type V3 } from "./monde";
import { Ciel, Dessin, EnvCiel, liste, repereEcran, type ListeO, type SpecCiel } from "./objets";
import { figure } from "./persos";
import { k01, mel } from "./poses";
import { RATIO_ACCROCHE, texAccroche } from "./toile";

/** État d'un plan : `texte` = apparition de l'accroche. */
export type EtatR = EtatConte & { texte?: number };

type Lp = { p: V3; c: string; i: number; dd: number };
const OFF: Lp = { p: [0, -80, 0], c: "#000000", i: 0, dd: 1 };
const OR = "#FFC060";
const ORANGE = "#FF9A4A";
/** Les cinq lampes : deux bouches, trois nappes. */
function lampes(d: DonneesR, T: number, sc: Scene, foyer: V3, mini: boolean): Lp[] {
  if (mini) return [{ p: [MINI_P[0] + 0.1, 0.35, MINI_P[2] + 1.75], c: "#FFB040", i: 8, dd: 8 }, { p: [MINI_P[0] - 1.7, 0.5, MINI_P[2] + 0.4], c: "#FF7A28", i: 4, dd: 7 }, { p: [MINI_P[0] + 2.2, 3.6, MINI_P[2] - 1.5], c: "#5A6AFF", i: 14, dd: 9 }, OFF, OFF];
  const s = seg(d, T);
  const e = E(d);
  const rieurs = [...sc.acts].filter((a) => a.lux > 0.05 && Math.hypot(a.p[0] - foyer[0], a.p[2] - foyer[2]) < 26).sort((a, b) => b.lux - a.lux);
  const bouche = (a?: Act): Lp => {
    if (!a) return OFF;
    // devant et un peu au-dessous du visage : il est éclairé de face, jamais brûlé
    const p = boucheDe(a, a.role === "tom" ? (/^s9p[1234]/.test(s) ? 1.2 : 2.3) : 1.75);
    return { p: [p[0], p[1] + 0.22, p[2]], c: a.pale ? ORANGE : OR, i: a.pale ? 0.4 + 2.4 * a.lux : 1.7 * a.lux, dd: a.pale ? 7 : 11 };
  };
  const [b1, b2] = [bouche(rieurs[0]), bouche(rieurs[1])];
  let n: Lp[] = [];
  switch (lieu(s)) {
    case "rue": {
      const sp = (i: number, f: number): Lp => ({ p: surMaison(i, s === "s2p2" ? [0, 4.6, 2.6] : [0, 2.6, 3.4]), c: OR, i: 1.35 * f * luxMaison(d, T, i), dd: 17 });
      n = s === "s3p5" ? [sp(NOUS, 26), sp(BOUL, 10)] : [sp(BOUL, s === "s2p2" ? 34 : 20), sp(NOUS, 20), sp(foyer[2] < -11 ? 3 : 2, 20)];
      break;
    }
    case "mur":
      n = s === "s10p2" ? [{ p: [foyer[0] - 3.4, 3.4, 4.2], c: OR, i: 16, dd: 13 }] : [];
      break;
    case "boul":
      n = [{ p: [BX - 1.2, 4.3, -0.7], c: OR, i: 17, dd: 12 }, { p: [BX + 2, 3.2, -3.4], c: OR, i: 9, dd: 9 }];
      break;
    case "jum": {
      const k = luxPiece(d, T, "jum");
      n = [{ p: [JX, 3.2, -1.7], c: OR, i: 15 * k, dd: 12 }, { p: [JX, 2.2, -4.0], c: OR, i: 5 * k, dd: 8 }];
      break;
    }
    case "fern": {
      const k = luxPiece(d, T, "fern");
      n = [{ p: [FX + 0.6, 3.6, -1.2], c: OR, i: 20 * k, dd: 12 }];
      break;
    }
    default: {
      if (/^s3p[1234]$/.test(s) || s === "s10p3") {
        const k = s === "s3p4" ? mel(0.45, 1.25, k01(T, bornes(d, s)[0], e.explose3)) : s === "s10p3" ? 1 : s === "s3p3" ? 0.42 : 0.65;
        n = [{ p: [HX - 2.6, 3.3, -1.9], c: OR, i: 18 * k * vib(T, 3), dd: 13 }, { p: [HX - 4.0, 2.3, -5.4], c: OR, i: 7 * k, dd: 8 }];
      } else if (s === "s8p1") n = [{ p: [HX + 2.6, Y_CAVE + 3.4, 0.6], c: "#93A6FF", i: 16, dd: 10 }];
      else if (s === "s5p1") n = [{ p: [HX - 2.6, 6.1, -2.3], c: ORANGE, i: 5 + 3 * lueurSol(d, T), dd: 7 }];
      else if (s === "s4p1") n = [{ p: [HX - 2.8, 2.6, -2.4], c: OR, i: 15 * (1 - k01(T, bornes(d, s)[0] + 0.35, Math.min(bornes(d, s)[1] - 0.25, e.mort + 0.55))), dd: 12 }];
      else if (/^s5|^s6p1/.test(s)) {
        const k = lueurSol(d, T);
        const x = s === "s5p4" || s === "s5p3" ? -1.6 : -3.0;
        n = [{ p: [HX + x, 0.35, s === "s5p4" ? -1.9 : -2.0], c: ORANGE, i: 4.2 * k, dd: 7 }, { p: [HX - 4.0, 0.4, -4.4], c: ORANGE, i: 3 * k, dd: 6 }];
      } else if (/^s6p[2345]/.test(s)) {
        const k = 0.5 + 0.8 * luxTom(d, T);
        n = [{ p: [HX + 1.55, Y_CAVE + 0.35, -2.5], c: ORANGE, i: 3.6 * k, dd: 7 }, { p: [HX + 1.75, Y_CAVE + 1.9, -1.2], c: ORANGE, i: 2.2 * k, dd: 5 }];
      } else {
        const o = s === "s9p5" || s === "s9p6" ? monteeOr(d, T) : null;
        const l = Math.min(1, luxTom(d, T) * 1.6);
        n = o
          ? [{ p: [HX - 2.4, Y_CAVE + 3.0, -1.7], c: OR, i: 5 + (s === "s9p5" ? 11 : 15) * o.cave, dd: 13 }, { p: [HX + 0.6, 3.2, -1.6], c: OR, i: 30 * o.salon * (s === "s9p6" ? 1 : 0), dd: 15 }, { p: [HX + 0.6, 8.0, -1.4], c: OR, i: 26 * o.chambres * (s === "s9p6" ? 1 : 0), dd: 14 }]
          : [{ p: [HX - 2.6, Y_CAVE + 1.7, -2.1], c: ORANGE, i: 1.4 + 7 * l, dd: 9 }, { p: [HX - 1.5, Y_CAVE + 2.2, -1.3], c: ORANGE, i: 2.0 + 3 * l, dd: 7 }, { p: [HX - 3.9, Y_CAVE + 1.9, -5.7], c: ORANGE, i: 0.4 + 3.4 * l, dd: 5 }];
      }
    }
  }
  // aucun visage brûlé : l'éclairement (i / d²) qu'une lampe donne à la tête la plus proche est plafonné
  const tetes = sc.acts.map((a) => ({ p: teteDe(a), r: 0.4 * a.ech }));
  const doux = (l: Lp): Lp => {
    let max = Infinity;
    for (const t of tetes) {
      const q = Math.max(0.25, Math.hypot(l.p[0] - t.p[0], l.p[1] - t.p[1], l.p[2] - t.p[2]) - t.r);
      max = Math.min(max, 2.6 * q * q);
    }
    return l.i > max ? { ...l, i: max } : l;
  };
  return [b1, b2, n[0] ?? OFF, n[1] ?? OFF, n[2] ?? OFF].map(doux);
}

const Lumieres: React.FC<{ d: DonneesR; T: number; cam: V3; look: V3; mini: boolean; sc: Scene }> = ({ d, T, cam, look, mini, sc }) => {
  const per = mini ? "nuit" : periode(d, T);
  const a = AMB[per];
  const s = seg(d, T);
  const ou = mini ? "maison" : lieu(s);
  const dl = Math.hypot(look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]);
  const dedans = ou !== "rue" && ou !== "mur";
  const kf = Math.min(1, (dedans ? 14 : 22) / Math.max(1e-3, dl));
  const foyer: V3 = [cam[0] + (look[0] - cam[0]) * kf, cam[1] + (look[1] - cam[1]) * kf - 0.4, cam[2] + (look[2] - cam[2]) * kf];
  const astre: V3 = [foyer[0] + a.dir[0] * 120, foyer[1] + a.dir[1] * 120, foyer[2] + a.dir[2] * 120];
  // cuisine de Fernand avant le savon : le noir, mais lisible
  const noir = ou === "fern" && !mini ? 1 - 0.75 * luxPiece(d, T, "fern") : 0;
  // la cave de Tom : plus sombre, pour que sa lueur compte
  const f = mini ? 0.3 : /^s7p[23456]|^s8p2|^s9p[1234]/.test(s) ? 0.66 : mel(1, 0.85, noir);
  const appoint: V3 = [cam[0] + (foyer[0] - cam[0]) * 0.2 + 0.7, cam[1] + (foyer[1] - cam[1]) * 0.2 + 0.8, cam[2] + (foyer[2] - cam[2]) * 0.2];
  const da = Math.hypot(appoint[0] - foyer[0], appoint[1] - foyer[1], appoint[2] - foyer[2]);
  return (
    <>
      <AmbianceCine ciel={noir > 0.5 ? "#7A8AE0" : a.hemiC} sol={a.hemiS} i={a.hemiI * f} />
      <SoleilCine pos={astre} cible={foyer} couleur={noir > 0.5 ? "#8A9CF0" : a.solC} i={a.solI * f} zone={dl > 20 ? 26 : dedans ? 13 : 30} portee={260} rayon={2.4} ombre={0.55} />
      {lampes(d, T, sc, foyer, mini).map((l, i) => (
        <pointLight key={i} position={l.p} color={l.c} intensity={Math.max(0, l.i)} distance={l.dd} decay={2} />
      ))}
      <pointLight position={appoint} color={a.appC} intensity={(mini ? 0.12 : a.appoint * mel(1, 1.7, noir)) * Math.min(1.5 * da * da, 150)} distance={0} decay={2} />
    </>
  );
};

const fini = (v: V3) => Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]);
/** Les figurants qui boucheraient l'objectif ne sont pas dessinés. */
const FIGURANTS = new Set(["pr1", "pr3", "ombrelle", "cli"]);
function degages(as: Act[], cam: V3): Set<string> {
  const out = new Set<string>();
  for (const a of as) if (FIGURANTS.has(a.id) && Math.hypot(a.p[0] - cam[0], a.p[2] - cam[2]) < 3.5) out.add(a.id);
  return out;
}

export const MondeRires: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = data as DonneesR;
  const T = frame / 30;
  const en = e as EtatR;
  const cam = e.cam.pos as V3;
  const look = e.cam.look as V3;
  const mini = Math.abs((e.cam.fov ?? 0) - FOV_MINI) < 1e-6;
  const s = seg(d, T);
  const ou = mini ? "maison" : lieu(s);
  const sc = useMemo(() => scene(d, T, mini), [d, T, mini]);
  const mobile = useMemo(() => {
    const sans = degages(sc.acts, cam);
    const L = anime(d, T, cam, sc, mini);
    for (const a of sc.acts) if (!sans.has(a.id) && fini(a.p) && Number.isFinite(a.ry)) figure(L, a, T);
    return L;
  }, [d, T, cam, sc, mini]);
  const k = en.texte ?? 0;
  const accroche = useMemo(() => {
    const L: ListeO = liste();
    if (k > 0.01) L.p.push({ m: repereEcran(e.cam, 2, 0.5, 0.19 + 0.02 * (1 - k), 0.84 * (0.9 + 0.1 * k), RATIO_ACCROCHE), tex: texAccroche(), brut: 1.0, alpha: true, opac: Math.round(k * 10) / 10, dessus: true });
    return L;
  }, [e.cam, k]);
  const a = AMB[mini ? "nuit" : periode(d, T)];
  const spec: SpecCiel = { zen: a.zen, mil: a.mil, hor: a.hor, sol: a.dir, solC: "#FFD0C0", halo: 0.12, disque: 0, nuages: a.nuages, eclair: 0, nuit: a.nuit };
  return (
    <>
      <Lumieres d={d} T={T} cam={cam} look={look} mini={mini} sc={sc} />
      <EnvCiel s={spec} i={a.envI} />
      <Ciel s={spec} cam={cam} />
      <Dessin key={`fixe-${ou}`} l={fixe(ou)} />
      {ou === "maison" && (mini || cache(s)) && <Dessin key="socle" l={fixe("socle")} />}
      <Dessin l={mobile} />
      <Dessin l={accroche} />
    </>
  );
};
export const cielRires = (e?: EtatConte) => e?.ciel ?? "#8A5AA8";
