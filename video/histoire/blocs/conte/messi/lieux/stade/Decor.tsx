/**
 * Lieu « stade » (vidéo Messi) — décor dynamique : le grand stade générique bleu et grenat de nuit (aucun lettrage), ses projecteurs, sa foule,
 * ses écrans géants (« 1ER MAI 2005 », « 91' », « MARS 2012 », « 2012 »), les trophées dorés génériques qui s'allument sur la pelouse, le podium,
 * la jauge du record (91 au-dessus de la ligne 85 · 1972), les dominos, les ballons (modèle partagé), confettis, lanternes, feux d'artifice,
 * flashs d'appareils, et les cartons de dates et de chiffres collés à l'écran (au-dessus de la zone des sous-titres).
 * Toute l'ambiance est une fonction du temps (phases du récit), jamais du plan.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import type { Teinte } from "../../../../avatar";
import { Faisceau, Lueur, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import type { Acteur } from "../../../../ville/foule";
import { Ballon, R_BALLON } from "../../commun/ballon";
import { Carton, CielDeg, Etoiles, PI, Persos, PointsFn, alea, dans, k01, pop, pulse, texCielDeg, type Retouche } from "./outils";
import { ECRANS, ECRAN_H, ECRAN_W, HX_EXT, HZ_EXT, LAMPES, LAMPE_Y, LONG_X, NB_RANGS, PAL_BARCA, REBORD_Y, construireStade, contour, rangY, HX0, HZ0, RC0, DR, RANG_BALCON } from "./monde";
import { texChiffre, texDate, texEcran, texNombre, texPlaque, texCarton, OR, HALO_OR, CIEL, HALO_CIEL } from "./toile";
import { H_SOCLE, Medaille, PLAQUE_H, SOMMETS_PLAQUE, Trophee, TropheeMain, domino, jauge, podium } from "./objets";
import { ANS_SPHERES, COUPES_2006, COUPES_2009, DOMINOS, FORMES_2009, GRILLE35, SPHERES, scenario, type Action, type Scenario, type SegBallon, type Tps } from "./histoire";
import {
  brasEcartes, poseApplaudit, poseAssisSol, poseCelebre, poseFrappe, poseGarde, poseHanches, poseOvation, posePasse, posePlongeon, poseRegarde, poseSalut, poseSautGardien, poseTeteBasse, poseTropheeHaut, sautY,
} from "./poses";

const BLANC = [1.12, 1.12, 1.12] as unknown as THREE.ColorRepresentation;
const CIEL_NUIT = () => texCielDeg("stade-nuit", ["#04060E", "#0A1430", "#18284E", "#2C3A62"]);

// ------------------------------------------------------------------ Phases et lumière
type Phase = "match05" | "u20" | "c2006" | "pekin" | "c2009" | "bo" | "m2012" | "jauge" | "domino" | "m778" | "b672" | "t35" | "fin";
export function phase(T: number, t: Tps): Phase {
  if (T < t.u20) return "match05";
  if (T < t.c2006) return "u20";
  if (T < t.pekin) return "c2006";
  if (T < t.p2009) return "pekin";
  if (T < t.bo) return "c2009";
  if (T < t.mars) return "bo";
  if (T < t.record) return "m2012";
  if (T < t.records) return "jauge";
  if (T < t.saisons) return "domino";
  if (T < t.matchs) return "m778";
  if (T < t.remporte) return "b672";
  if (T < t.plus) return "t35";
  return "fin";
}
type Humeur = { lampes: number; tribunes: number; pelouse: number; foule: 0 | 1 | 2; accent: string; spot: number; perso: number };
const BASE: Record<Phase, Humeur> = {
  match05: { lampes: 1, tribunes: 0.86, pelouse: 1, foule: 1, accent: "#FFF1D2", spot: 0, perso: 1.05 },
  u20: { lampes: 0.55, tribunes: 0.6, pelouse: 0.72, foule: 2, accent: "#A8DCFF", spot: 1, perso: 1.05 },
  c2006: { lampes: 0.28, tribunes: 0.48, pelouse: 0.52, foule: 1, accent: "#FFD890", spot: 1, perso: 1 },
  pekin: { lampes: 0.28, tribunes: 0.48, pelouse: 0.55, foule: 1, accent: "#FF8A5A", spot: 1, perso: 1.05 },
  c2009: { lampes: 0.3, tribunes: 0.48, pelouse: 0.52, foule: 1, accent: "#FFD890", spot: 1, perso: 1 },
  bo: { lampes: 0.26, tribunes: 0.45, pelouse: 0.5, foule: 1, accent: "#FFD890", spot: 1, perso: 1.05 },
  m2012: { lampes: 1, tribunes: 0.86, pelouse: 1, foule: 1, accent: "#FFF1D2", spot: 0, perso: 1.05 },
  jauge: { lampes: 0.45, tribunes: 0.55, pelouse: 0.62, foule: 1, accent: "#FFD890", spot: 0.6, perso: 1 },
  domino: { lampes: 0.5, tribunes: 0.58, pelouse: 0.66, foule: 1, accent: "#FFD890", spot: 0.4, perso: 1 },
  m778: { lampes: 0.95, tribunes: 0.82, pelouse: 0.95, foule: 1, accent: "#FFF1D2", spot: 0, perso: 1.05 },
  b672: { lampes: 0.9, tribunes: 0.8, pelouse: 0.92, foule: 2, accent: "#FFF1D2", spot: 0, perso: 1 },
  t35: { lampes: 0.4, tribunes: 0.52, pelouse: 0.6, foule: 1, accent: "#FFD890", spot: 0.8, perso: 1 },
  fin: { lampes: 1, tribunes: 0.92, pelouse: 1, foule: 2, accent: "#FFF1D2", spot: 0.5, perso: 1.08 },
};
function humeur(T: number, t: Tps, sc: Scenario): Humeur {
  const ph = phase(T, t);
  const h = { ...BASE[ph] };
  if (ph === "match05" && T > t.lobe + 1.4) h.foule = 2;
  if (ph === "m2012" && sc.filets.some(([s, f]) => s > 0 && T > f && T < f + 1.2)) h.foule = 2;
  if (ph === "jauge" && T > t.q91 + 0.6) {
    h.foule = 2;
    h.lampes = 0.45 + 0.4 * k01(T, t.q91 + 0.3, t.q91 + 1.0);
  }
  return h;
}

// ------------------------------------------------------------------ Écran géant
function ecranDe(T: number, t: Tps): [string, string?] | null {
  if (T < t.entre) return ["1ER MAI 2005"];
  if (T < t.min91 - 0.1) return null;
  if (T < t.u20) return ["91'"];
  if (dans(T, t.mars, t.record)) return ["MARS 2012"];
  if (dans(T, t.record, t.records)) return ["2012"];
  if (dans(T, t.saisons, t.matchs) && T > t.m778 + 0.4) return ["778", "MATCHS"];
  if (dans(T, t.matchs, t.remporte) && T > t.b672 + 0.4) return ["672", "BUTS"];
  return null;
}

// ------------------------------------------------------------------ Retouches des personnages (poses par actions)
const actionDe = (sc: Scenario, id: string, T: number): Action | undefined => sc.actions[id]?.find((x) => T >= x.t0 && T < x.t1);
function visible(sc: Scenario, id: string, T: number) {
  const w = sc.vis[id];
  return !w || w.some(([a, b]) => T >= a && T < b);
}
function retouche(sc: Scenario, id: string, a: Acteur, T: number): Retouche {
  if (!visible(sc, id, T)) return { cache: true };
  const r: Retouche = {};
  if (id === "stade.lmarg" && T >= sc.t.pekin) r.enfant = <Medaille eclat={pulse(T, sc.t.medaille, 0.8)} />;
  const ac = actionDe(sc, id, T);
  if (!ac) return r;
  const k = Math.min(1, Math.max(0, (T - ac.t0) / Math.max(0.01, ac.t1 - ac.t0)));
  const g = a.graine * 10;
  switch (ac.n) {
    case "frappe": r.pose = poseFrappe(k); r.emotion = "resolu"; break;
    case "lob": r.pose = poseFrappe(k, true); r.emotion = "resolu"; break;
    case "passe": r.pose = posePasse(k); break;
    case "celebre": r.pose = poseCelebre(T, g); r.emotion = "sourire"; break;
    case "ecartes": r.pose = { ...a.pose, ...brasEcartes(T) }; r.emotion = "sourire"; break;
    case "trophee":
      r.pose = poseTropheeHaut(T);
      r.emotion = "sourire";
      r.mainD = <TropheeMain forme="petite" echelle={0.4} />;
      break;
    case "salut": r.pose = poseSalut(T, k01(T, ac.t0, ac.t0 + 0.6)); r.emotion = "sourire"; break;
    case "garde": r.pose = poseGarde(T); r.emotion = "resolu"; break;
    case "sautg": r.pose = poseSautGardien(); r.dy = sautY(k, 1.0); r.emotion = "surpris"; break;
    case "plonge": {
      const s = ac.a ?? 1;
      const u = Math.sin(Math.PI * Math.min(1, k * 1.3));
      r.pose = posePlongeon();
      r.ry = s > 0 ? 0 : PI;
      r.rx = 1.25 * Math.min(1, k * 2.2);
      r.dy = 0.6 * u;
      r.dp = [0, 0, s * 2.6 * Math.min(1, k * 1.8)];
      r.emotion = "effraye";
      break;
    }
    case "assis": r.pose = poseAssisSol(T); r.emotion = "triste"; break;
    case "tetebasse": r.pose = poseTeteBasse(T); r.emotion = "triste"; break;
    case "hanches": r.pose = poseHanches(T); r.emotion = id === "stade.lm" ? "resolu" : "triste"; break;
    case "applaudit": r.pose = poseApplaudit(T); r.emotion = "sourire"; break;
    case "regarde": r.pose = poseRegarde(T, g); r.emotion = id === "stade.lm" ? "surpris" : "apaise"; break;
    case "ovation": r.pose = poseOvation(T, k01(T, ac.t0, ac.t0 + 1.8)); r.emotion = "sourire"; r.ry = 0.25 + 0.5 * Math.sin((T - ac.t0) * 0.35); break;
  }
  return r;
}

// ------------------------------------------------------------------ Ballons
function pied(data: DonneesConte, id: string, T: number): V3 | null {
  const a = data.acteur(id, T);
  if (!a) return null;
  const e = a.echelle;
  const av = 0.95 * e + 0.12 * Math.abs(Math.sin(T * 6));
  return [a.p[0] + Math.sin(a.ry) * av - Math.cos(a.ry) * 0.15, R_BALLON, a.p[2] + Math.cos(a.ry) * av + Math.sin(a.ry) * 0.15];
}
function posBallon(data: DonneesConte, segs: SegBallon[], T: number): { p: V3; roule: number } | null {
  const s = segs.find((g) => T >= g.t0 && T < g.t1);
  if (!s) return null;
  const res = (r: V3 | { id: string; t: number }): V3 | null => (Array.isArray(r) ? (r as V3) : pied(data, r.id, r.t));
  if (s.k === "pied") {
    const p = pied(data, s.id, T);
    return p ? { p, roule: 2.2 } : null;
  }
  if (s.k === "pos") return { p: s.p, roule: 0 };
  const de = res(s.de);
  const vers = res(s.vers);
  if (!de || !vers) return null;
  const u = Math.min(1, Math.max(0, (T - s.t0) / (s.t1 - s.t0)));
  return { p: [de[0] + (vers[0] - de[0]) * u, de[1] + (vers[1] - de[1]) * u + s.arc * 4 * u * (1 - u), de[2] + (vers[2] - de[2]) * u], roule: 1.4 };
}

// ------------------------------------------------------------------ Effets
const Confettis: React.FC<{ T: number; t0: number; t1: number; couleurs: string[]; c: V3; R: number; H?: number }> = ({ T, t0, t1, couleurs, c, R, H = 16 }) => {
  if (T < t0 - 0.1 || T > t1 + 4) return null;
  return (
    <>
      {couleurs.map((col, j) => (
        <PointsFn key={j} n={70} T={T} taille={0.42} couleur={col} opacite={0.95} additif={false} fn={(i, tt, o) => {
          const dt = tt - t0 - alea(i * 3.3 + j) * 2.2;
          if (dt < 0 || tt > t1 + 3) return false;
          const y = H - dt * (3.2 + alea(i + j * 7) * 2);
          if (y < 0.15) return false;
          o[0] = c[0] + (alea(i * 1.7 + j) * 2 - 1) * R + Math.sin(dt * 2.3 + i) * 0.8;
          o[1] = y;
          o[2] = c[2] + (alea(i * 2.9 + j) * 2 - 1) * R + Math.cos(dt * 1.9 + i) * 0.8;
          return true;
        }} />
      ))}
    </>
  );
};
/** Lanternes rouges qui montent doucement (évocation de Pékin, aucun symbole). */
const Lanternes: React.FC<{ T: number; t0: number; t1: number }> = ({ T, t0, t1 }) =>
  T < t0 || T > t1 ? null : (
    <PointsFn n={46} T={T} taille={1.5} couleur="#FF5A3A" opacite={0.85} fn={(i, tt, o) => {
      const dt = tt - t0 + alea(i * 2.1) * 8;
      o[0] = (alea(i * 3.7) * 2 - 1) * 26 + Math.sin(dt * 0.5 + i) * 0.6;
      o[1] = 4 + ((dt * (0.9 + alea(i) * 0.5)) % 24);
      o[2] = -14 + alea(i * 5.3) * 10 + Math.cos(dt * 0.4 + i) * 0.6;
      return true;
    }} />
  );
/** Feux d'artifice au-dessus du rebord (bouquets de points additifs). */
const Feux: React.FC<{ T: number; t0: number; t1: number }> = ({ T, t0, t1 }) => {
  if (T < t0 || T > t1 + 2) return null;
  const cols = ["#FFD46A", "#6E9BFF", "#FF5A7A", "#FFFFFF", "#FFD46A", "#9FD6FF"];
  const bouquets = Array.from({ length: 10 }, (_, b) => {
    const tb = t0 + b * 0.62 + alea(b * 9.1) * 0.3;
    const a = alea(b * 4.7) * 2 * PI;
    const c: V3 = [Math.cos(a) * (HX_EXT * 0.7), REBORD_Y + 26 + alea(b * 2.2) * 14, Math.sin(a) * (HZ_EXT * 0.7)];
    return { tb, c, col: cols[b % cols.length] };
  });
  return (
    <>
      {bouquets.map((bq, b) => {
        const dt = T - bq.tb;
        if (dt < 0 || dt > 2.4) return null;
        const o = Math.max(0, 1 - dt / 2.4);
        return (
          <group key={b}>
            <PointsFn n={48} T={T} taille={1.6} couleur={bq.col} opacite={o} fn={(i, _tt, out) => {
              const th = alea(i * 1.3 + b) * 2 * PI;
              const ph = Math.acos(alea(i * 2.7 + b) * 2 - 1);
              const v = 13 * (1 - Math.exp(-dt * 2.2));
              out[0] = bq.c[0] + Math.sin(ph) * Math.cos(th) * v;
              out[1] = bq.c[1] + Math.cos(ph) * v - 2.5 * dt * dt;
              out[2] = bq.c[2] + Math.sin(ph) * Math.sin(th) * v;
              return true;
            }} />
            {dt < 0.5 && <Lueur p={bq.c} s={30} c={bq.col} o={0.5 * (1 - dt / 0.5)} />}
          </group>
        );
      })}
    </>
  );
};
/** Flashs d'appareils dans les tribunes. */
let pointsFoule: V3[] | null = null;
function lesPointsFoule(): V3[] {
  if (pointsFoule) return pointsFoule;
  const out: V3[] = [];
  for (let i = 1; i < NB_RANGS; i += 2) {
    if (i === RANG_BALCON) continue;
    for (const [x, z] of contour(HX0 + DR * i + 1.2, HZ0 + DR * i + 1.2, RC0 + DR * i + 1.2, 5)) out.push([x, rangY(i) + 2.2, z]);
  }
  pointsFoule = out;
  return out;
}
const Flashs: React.FC<{ T: number; n: number; actif: number }> = ({ T, n, actif }) => {
  const pts = lesPointsFoule();
  return (
    <PointsFn n={n} T={T} taille={1.9} couleur="#FFFFFF" opacite={0.95} fn={(i, tt, o) => {
      const cad = 0.4 + alea(i * 3.1) * (0.8 + actif);
      const ph = (((tt * cad + alea(i * 7.7)) % 1) + 1) % 1;
      if (ph > 0.07) return false;
      const p = pts[Math.floor(alea(i * 5.3 + Math.floor(tt * cad + alea(i * 7.7)) * 0.37) * pts.length)];
      o[0] = p[0];
      o[1] = p[1];
      o[2] = p[2];
      return true;
    }} />
  );
};

// ------------------------------------------------------------------ Compteur (chiffres collés à l'écran)
const Chiffres: React.FC<{ e: EtatConte; texte: string; x: number; y: number; h: number; o: number; couleur?: string; halo?: string }> = ({ e, texte, x, y, h, o, couleur = OR, halo = HALO_OR }) => {
  const cw = h * (256 / 384) * (9 / 16) * 0.86;
  const n = texte.length;
  return (
    <>
      {texte.split("").map((ch, i) =>
        ch === " " ? null : <Carton key={i} e={e} tex={texChiffre(ch, couleur, halo)} x={x + (i - (n - 1) / 2) * cw} y={y} h={h} aspect={256 / 384} o={o} />,
      )}
    </>
  );
};
const compte = (T: number, t0: number, t1: number, N: number) => Math.round(N * (1 - (1 - Math.min(1, Math.max(0, (T - t0) / (t1 - t0)))) ** 2));
const fen = (T: number, a: number, b: number, f = 0.25) => k01(T, a, a + f) * (1 - k01(T, b - f, b));

const Cartons: React.FC<{ e: EtatConte; T: number; t: Tps; sc: Scenario }> = ({ e, T, t, sc }) => {
  const L: React.ReactNode[] = [];
  const date = (k: string, titre: string, a: number, b: number, x = 0, y = 0.33, h = 0.13, sous?: string, cs?: string) => {
    const o = fen(T, a, b);
    if (o > 0.005) {
      const tex = texDate(titre, sous, cs);
      L.push(<Carton key={k} e={e} tex={tex} x={x} y={y} h={sous ? h * 1.46 : h} aspect={tex.image.width / tex.image.height} o={o} echelle={0.94 + 0.06 * k01(T, a, a + 0.4)} />);
    }
  };
  const nombre = (k: string, n: string, a: number, b: number, x = 0, y = 0.26, h = 0.24, lib?: string, coul = OR) => {
    const o = fen(T, a, b, 0.15);
    if (o > 0.005) {
      const tex = texNombre(n, lib, coul);
      L.push(<Carton key={k} e={e} tex={tex} x={x} y={y} h={h} aspect={tex.image.width / tex.image.height} o={o} echelle={1 + 0.25 * pulse(T, a, 0.25)} />);
    }
  };
  const libelle = (k: string, s: string, a: number, b: number, x: number, y: number, h = 0.075) => {
    const o = fen(T, a, b);
    if (o > 0.005) {
      const tex = texCarton([{ t: s, taille: 120 }], 1400, 170);
      L.push(<Carton key={k} e={e} tex={tex} x={x} y={y} h={h} aspect={1400 / 170} o={o} />);
    }
  };
  const compteur = (k: string, N: number, a: number, b: number, c0: number, c1: number, lib: string, x = 0.27, y = 0.24, h = 0.17) => {
    const o = fen(T, a, b, 0.2);
    if (o < 0.005) return;
    const v = compte(T, c0, c1, N);
    L.push(<Chiffres key={`${k}n`} e={e} texte={String(v)} x={x} y={y} h={h} o={o} />);
    if (lib) libelle(`${k}l`, lib, a, b, x, y - h * 0.62, h * 0.42);
  };
  // 2005
  date("d05", "1ER MAI 2005", t.debut + 0.4, t.entre - 0.1, 0.17, 0.3);
  nombre("m91", "91'", t.min91, t.passe + 0.3, 0.3, 0.3, 0.17);
  date("a17", "17 ANS", t.ans17 - 0.1, t.u20 - 0.05, 0, 0.32, 0.13);
  // U-20
  date("u20", "2005", t.u20 + 0.1, t.c2006 - 0.05, 0, 0.36, 0.11, T > t.u20txt ? "MOINS DE 20 ANS" : undefined, CIEL);
  // 2006 · 1 / 4
  date("c06", "2006", t.c2006 + 0.05, t.quatre - 0.05, 0, 0.35, 0.12);
  nombre("q4", "1 / 4", t.q4, t.pekin - 0.05, 0, 0.3, 0.2);
  // Pékin
  date("pk", "PÉKIN 2008", t.pekin + 0.1, t.p2009 - 0.05, 0, 0.36, 0.12);
  // 2009
  date("a09", "2009", t.an2009 - 0.2, t.six - 0.05, 0, 0.36, 0.12);
  nombre("six", "6", t.six, t.bo - 0.05, 0, 0.3, 0.26);
  // Ballon d'Or
  date("bo", "2009", t.bo + 0.1, t.encore - 0.2, 0, 0.36, 0.11);
  date("bo3", "2010 · 2011 · 2012", t.encore, t.mars - 0.05, 0, 0.36, 0.11);
  // mars 2012
  date("m12", "MARS 2012", t.mars + 0.05, t.record - 0.05, -0.22, 0.34, 0.11);
  {
    const arrivees = sc.filets.filter(([s, f]) => s > 0 && f > t.mars && f < t.record).map(([, f]) => f);
    const n = arrivees.filter((f) => T >= f).length;
    const o = fen(T, arrivees[0] ?? t.mars, t.record - 0.05, 0.12);
    if (n > 0 && o > 0.01) L.push(<Chiffres key="c5" e={e} texte={String(n)} x={0.3} y={0.26} h={0.24 * (1 + 0.25 * pulse(T, arrivees[n - 1], 0.2))} o={o} />);
  }
  // record : 0 → 91
  compteur("j91", 91, t.q91 - 1.4, t.prec - 0.05, t.q91 - 1.3, t.q91 + 0.7, "", 0.3, 0.26, 0.24);
  // compteurs de carrière
  compteur("c778", 778, t.saisons + 0.3, t.matchs - 0.05, t.saisons + 0.4, t.m778 + 0.45, "MATCHS");
  compteur("c672", 672, t.matchs + 0.05, t.remporte - 0.05, t.matchs + 0.1, t.b672 + 0.45, "BUTS");
  compteur("c35", 35, t.remporte + 0.2, t.dix - 0.05, t.remporte + 0.3, t.t35 + 0.6, "TROPHÉES", 0, 0.27);
  nombre("n10", "10", t.dix, t.quatre4 - 0.05, 0, 0.3, 0.22);
  nombre("n4", "4", t.quatre4, t.plus - 0.05, 0, 0.3, 0.22);
  return <>{L}</>;
};
void CIEL;
void HALO_CIEL;

// ------------------------------------------------------------------ Monde
export const cielStade = () => "#0A1330";

export const MondeStade: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const z = useMemo(() => construireStade(PAL_BARCA), []);
  const sc = scenario(data.mot);
  const t = sc.t;
  const h = humeur(T, t, sc);
  const ph = phase(T, t);
  const cam = e.cam.pos;
  const ecran = ecranDe(T, t);
  const texE = ecran ? texEcran(ecran[0], ecran[1]) : texEcran("");
  const L = h.lampes;
  const tr = h.tribunes;
  const teinteT: Teinte = [tr * 0.92, tr * 0.95, tr * 1.08];
  const pel: Teinte = [h.pelouse * 0.95, h.pelouse * 1.0, h.pelouse * 0.95];
  const pulseFilet = (s: number) => sc.filets.reduce((m, [c, f]) => (c === s ? Math.max(m, T >= f ? Math.exp(-(T - f) / 0.18) * (T - f < 0.9 ? 1 : 0) : 0) : m), 0);

  return (
    <>
      <CielDeg cam={cam} tex={CIEL_NUIT()} />
      <Etoiles cam={cam} o={0.75} />
      <Zone g={z.ext} t={[0.55, 0.6, 0.78]} />
      <Zone g={z.extL} t={[1.3, 1.1, 0.75]} />
      <Zone g={z.pelouse} t={pel} />
      <Zone g={z.gradins} t={teinteT} />
      <Zone g={z.rebord} t={[tr * 0.9, tr * 0.92, tr * 1.05]} />
      <Zone g={z.cages} t={[1.15, 1.15, 1.15]} />
      {[-1, 1].map((s, i) => {
        const b = 0.32 * pulseFilet(s);
        return (
          <group key={s} position={[s * LONG_X, 0, 0]} scale={[1 + b, 1, 1]}>
            <group position={[-s * LONG_X, 0, 0]}>
              <Zone g={z.filets[i]} t={[1.1, 1.1, 1.12]} />
            </group>
          </group>
        );
      })}
      {h.foule === 1 && <Zone g={z.foule} t={[tr * 0.92, tr * 0.92, tr]} />}
      {h.foule === 2 && <Zone g={Math.floor(T * 4.4) % 2 ? z.foule : z.foule2} t={[tr * 0.95, tr * 0.95, tr]} />}
      <Zone g={z.lampes} t={[0.25 + 1.0 * L, 0.25 + 0.95 * L, 0.3 + 0.8 * L]} />

      {/* projecteurs : halos, faisceaux, nappes sur la pelouse */}
      {LAMPES.map(([x, zz], i) =>
        L > 0.03 ? (
          <group key={i}>
            <Lueur p={[x, LAMPE_Y + 0.9, zz]} s={14 * (0.7 + 0.3 * L)} c="#FFF4DA" o={0.7 * L} />
            <Lueur p={[x, LAMPE_Y + 0.9, zz]} s={44 * L} c="#FFE6B0" o={0.16 * L} />
            <Faisceau p={[x, LAMPE_Y, zz]} dir={[-x * 0.4, -(LAMPE_Y - 2), -zz * 0.75]} long={Math.hypot(x * 0.4, LAMPE_Y - 2, zz * 0.75)} rayon={16} c="#FFEBC8" o={0.028 * L} />
            <Tache p={[x * 0.45, 0.06, zz * 0.32]} s={[60, 44]} c="#FFF0D0" o={0.13 * L} />
          </group>
        ) : null,
      )}

      {/* écrans géants */}
      {ECRANS.map((s, i) => (
        <group key={i} position={s.p} rotation={[0, s.ry, 0]}>
          <mesh>
            <planeGeometry args={[ECRAN_W, ECRAN_H]} />
            <meshBasicMaterial map={texE} color={ecran ? BLANC : ([0.6, 0.6, 0.7] as unknown as THREE.ColorRepresentation)} toneMapped={false} />
          </mesh>
          {ecran && <Lueur p={[0, 0, 3]} s={40} c="#9FB8FF" o={0.12} />}
        </group>
      ))}

      {/* poursuite / faisceau de cérémonie au centre */}
      {h.spot > 0.02 && ph !== "m2012" && ph !== "match05" && ph !== "m778" && ph !== "b672" && (
        <Ceremonie T={T} t={t} ph={ph} h={h} />
      )}

      <Trophees T={T} t={t} ph={ph} />
      {ph === "jauge" && <Jauge T={T} t={t} />}
      {ph === "domino" && <Dominos T={T} t={t} />}

      {/* ballons */}
      {sc.ballons.map((segs, i) => {
        const b = posBallon(data, segs, T);
        if (!b) return null;
        if (Math.hypot(b.p[0] - cam[0], b.p[1] - cam[1], b.p[2] - cam[2]) > 150) return null;
        return <Ballon key={i} p={b.p} T={T} roule={b.roule} lueur={ph === "fin" || ph === "u20" ? 0.6 : 0} />;
      })}

      {/* effets */}
      {ph === "u20" && <Confettis T={T} t0={t.u20 + 0.2} t1={t.c2006} couleurs={["#86C3EC", "#FFFFFF", "#FFD46A"]} c={[0, 0, 0]} R={9} />}
      {ph === "pekin" && <Lanternes T={T} t0={t.pekin} t1={t.p2009} />}
      {ph === "c2009" && T > t.six && <Confettis T={T} t0={t.six} t1={t.bo} couleurs={["#FFD46A", "#1F4AA8", "#B23048"]} c={[0, 0, 4]} R={12} />}
      {ph === "fin" && <Feux T={T} t0={t.plus + 0.8} t1={t.fin} />}
      {ph === "fin" && <Confettis T={T} t0={t.plus + 0.3} t1={t.fin} couleurs={["#FFD46A", "#3A6BD8", "#C0305A"]} c={[0, 0, 0]} R={14} H={18} />}
      {(h.foule === 2 || ph === "match05" || ph === "m2012" || ph === "fin") && L > 0.5 && <Flashs T={T} n={90} actif={h.foule === 2 ? 1 : 0} />}

      {/* personnages */}
      <Persos
        lieu="stade"
        data={data}
        T={T}
        frame={frame}
        cam={cam}
        teinte={() => [h.perso, h.perso, h.perso * 1.02]}
        retouche={(id, a, tt) => retouche(sc, id, a, tt)}
        portee={110}
      />

      <Cartons e={e} T={T} t={t} sc={sc} />
    </>
  );
};

// ------------------------------------------------------------------ Faisceau de cérémonie (trophées, podium)
const Ceremonie: React.FC<{ T: number; t: Tps; ph: Phase; h: Humeur }> = ({ T, t, ph, h }) => {
  const centres: V3[] =
    ph === "c2006" ? (T < t.quatre ? [COUPES_2006[0]] : COUPES_2006) :
    ph === "bo" ? (T < t.encore - 0.3 ? [SPHERES[0]] : SPHERES) :
    ph === "c2009" ? [[0, 0, 4]] :
    ph === "t35" ? [[0, 0, 0]] :
    ph === "jauge" || ph === "domino" ? [] : [[0, 0, 0]];
  const large = ph === "c2009" || ph === "t35";
  return (
    <>
      {centres.map((c, i) => (
        <group key={i}>
          <Faisceau p={[c[0], 34, c[2] - 4]} dir={[0, -1, 0.12]} long={34} rayon={large ? 15 : 4.2} c={h.accent} o={0.07 * h.spot} />
          <Tache p={[c[0], 0.08, c[2]]} s={large ? [34, 26] : [11, 11]} c={h.accent} o={0.42 * h.spot} />
        </group>
      ))}
    </>
  );
};

// ------------------------------------------------------------------ Trophées par phase
const Trophees: React.FC<{ T: number; t: Tps; ph: Phase }> = ({ T, t, ph }) => {
  if (ph === "c2006") {
    return (
      <>
        {COUPES_2006.map((p, i) => {
          const k = i === 0 ? pop(T, t.c2006 + 0.05, 0.6) : pop(T, t.quatre + 0.15 + i * 0.12, 0.45);
          return <Trophee key={i} p={p} forme="anses" k={k} allume={i === 0 ? 1 : 0} eclat={i === 0 ? pulse(T, t.c2006 + 0.3, 0.5) + pulse(T, t.q4, 0.5) : 0} echelle={1.3} />;
        })}
      </>
    );
  }
  if (ph === "pekin") {
    return (
      <mesh geometry={podium()}>
        <meshBasicMaterial vertexColors color={new THREE.Color(0.95, 0.9, 0.9)} />
      </mesh>
    );
  }
  if (ph === "c2009") {
    const tOn = [t.champ, t.roi, t.ligue, t.termine, t.termine + 0.45, t.termine + 0.9];
    return (
      <>
        {COUPES_2009.map((p, i) => (
          <Trophee key={i} p={p} forme={FORMES_2009[i]} k={pop(T, t.p2009 + 0.1 + i * 0.1, 0.5)} allume={k01(T, tOn[i], tOn[i] + 0.25)} eclat={pulse(T, tOn[i], 0.4) + (T > t.six ? 0.3 * pulse(T, t.six, 0.6) : 0)} echelle={1.25} />
        ))}
      </>
    );
  }
  if (ph === "bo") {
    const tOn = [t.bo, t.encore, t.trois, t.annees];
    return (
      <>
        {SPHERES.map((p, i) => {
          const k = i === 0 ? 1 : pop(T, tOn[i] - 0.05, 0.4);
          if (k <= 0.001) return null;
          return (
            <group key={i}>
              <Trophee p={p} forme="sphere" k={k} allume={1} eclat={pulse(T, tOn[i], 0.5) + (i === 0 ? 0.35 * pulse(T, t.argentin, 0.8) : 0)} echelle={1.35} />
              <mesh position={[p[0], 0.62, p[2] + 1.32]}>
                <planeGeometry args={[2.0, 0.75]} />
                <meshBasicMaterial map={texPlaque(ANS_SPHERES[i])} color={BLANC} transparent opacity={Math.min(1, k)} toneMapped={false} />
              </mesh>
            </group>
          );
        })}
        {/* « premier Argentin » : liseré bleu ciel autour de la première sphère */}
        {T > t.argentin - 0.1 && T < t.encore && <Lueur p={[SPHERES[0][0], H_SOCLE * 1.35 + 2.5, 0]} s={6.5} c="#9FD6FF" o={0.35 * k01(T, t.argentin - 0.1, t.argentin + 0.4)} />}
      </>
    );
  }
  if (ph === "t35") {
    return (
      <>
        {GRILLE35.map((g, i) => {
          const tA = t.remporte + 0.3 + (g.ordre / 35) * 1.15;
          const k = pop(T, tA, 0.35);
          if (k <= 0.001) return null;
          const focus = T < t.dix ? 1 : T < t.quatre4 ? (g.g === "champ" ? 1 : 0.28) : g.g === "ligue" ? 1 : 0.28;
          const f0 = T < t.dix ? 1 : T < t.quatre4 ? k01(T, t.dix, t.dix + 0.3) : k01(T, t.quatre4, t.quatre4 + 0.3);
          const al = 1 + (focus - 1) * f0;
          const ec = (g.g === "champ" ? pulse(T, t.dix, 0.6) : 0) + (g.g === "ligue" ? pulse(T, t.quatre4, 0.6) : 0) + 0.3 * pulse(T, tA, 0.3);
          return <Trophee key={i} p={g.p} forme={g.f} k={k} allume={al} eclat={ec} echelle={g.g === "ligue" ? 1.05 : 0.85} />;
        })}
      </>
    );
  }
  return null;
};

// ------------------------------------------------------------------ Jauge du record (91 au-dessus de la ligne 85 · 1972)
const Jauge: React.FC<{ T: number; t: Tps }> = ({ T, t }) => {
  const g = jauge();
  const n = compte(T, t.q91 - 1.3, t.q91 + 0.7, 91);
  g.setDrawRange(0, Math.max(0, n) * SOMMETS_PLAQUE);
  const haut = n * PLAQUE_H;
  const k85 = k01(T, t.q85 - 0.1, t.q85 + 0.4);
  const k72 = k01(T, t.an1972 - 0.1, t.an1972 + 0.4);
  const y85 = 85 * PLAQUE_H;
  return (
    <group>
      <mesh geometry={g}>
        <meshBasicMaterial vertexColors color={new THREE.Color(1.25, 1.12, 0.85)} />
      </mesh>
      {n > 0 && <Lueur p={[0, haut + 0.4, 0]} s={7 + 6 * pulse(T, t.q91 + 0.7, 0.5)} c="#FFD27A" o={0.55} />}
      <Lueur p={[0, haut * 0.5, 0]} s={haut * 1.1 + 2} c="#FFC860" o={0.12} />
      {/* plaque « 91 » à droite du sommet */}
      {T > t.q91 + 0.5 && (
        <mesh position={[3.4, 91 * PLAQUE_H + 0.1, 0.4]} rotation={[0, -0.25, 0]}>
          <planeGeometry args={[3.0, 1.12]} />
          <meshBasicMaterial map={texPlaque("91")} color={BLANC} transparent opacity={k01(T, t.q91 + 0.5, t.q91 + 0.9)} toneMapped={false} />
        </mesh>
      )}
      {/* ligne grise 85, avec « 85 » et « 1972 » à gauche */}
      {k85 > 0.01 && (
        <group>
          <mesh position={[0, y85, 0]}>
            <boxGeometry args={[9 * k85, 0.12, 0.12]} />
            <meshBasicMaterial color="#B8BCC6" transparent opacity={0.9} />
          </mesh>
          <mesh position={[0, y85, 0]}>
            <boxGeometry args={[0.12, 0.12, 9 * k85]} />
            <meshBasicMaterial color="#B8BCC6" transparent opacity={0.9} />
          </mesh>
          <mesh position={[-3.6, y85 + 0.75, 0.4]} rotation={[0, 0.25, 0]}>
            <planeGeometry args={[2.6, 0.98]} />
            <meshBasicMaterial map={texPlaque("85", false)} color={[1.6, 1.6, 1.7] as unknown as THREE.ColorRepresentation} transparent opacity={k85} toneMapped={false} />
          </mesh>
          {k72 > 0.01 && (
            <mesh position={[-3.6, y85 - 0.55, 0.4]} rotation={[0, 0.25, 0]}>
              <planeGeometry args={[2.6, 0.98]} />
              <meshBasicMaterial map={texPlaque("1972", false)} color={[1.6, 1.6, 1.7] as unknown as THREE.ColorRepresentation} transparent opacity={k72} toneMapped={false} />
            </mesh>
          )}
        </group>
      )}
    </group>
  );
};

// ------------------------------------------------------------------ Dominos (les records tombent)
const Dominos: React.FC<{ T: number; t: Tps }> = ({ T, t }) => {
  const g = domino();
  return (
    <>
      {DOMINOS.map((p, i) => {
        const t0 = t.tombent - 0.2 + i * 0.13;
        const dernier = i === DOMINOS.length - 1;
        const fin = dernier ? 1.5 : 0.72;
        const u = Math.min(1, Math.max(0, (T - t0) / 0.32));
        const rx = fin * u * u;
        return (
          <group key={i} position={p} rotation={[0, PI / 2, 0]}>
            <group rotation={[rx, 0, 0]}>
              <mesh geometry={g}>
                <meshBasicMaterial vertexColors color={new THREE.Color(1.05, 1.02, 0.95)} />
              </mesh>
            </group>
            {u > 0.85 && u < 1 && <Lueur p={[0, 0.6, 2.6]} s={4} c="#FFD27A" o={0.6} />}
            {T > t0 + 0.3 && T < t0 + 0.9 && <Lueur p={[0, 0.4, 3]} s={5} c="#FFE2A0" o={0.5 * (1 - (T - t0 - 0.3) / 0.6)} />}
          </group>
        );
      })}
    </>
  );
};
