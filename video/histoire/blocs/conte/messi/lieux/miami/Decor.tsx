/**
 * Lieu « miami » (vidéo Messi, scène 6) — décor dynamique : le stade rose et noir de Miami au couchant (fer à cheval ouvert sur le soleil),
 * la ville (océan, tours pastel aux néons roses, palmiers), puis un stade générique de nuit pour 2026 et les adieux. Trophées dorés
 * GÉNÉRIQUES (huit sphères, coupes, bouclier uni, deux statuettes), ballons (modèle partagé), confettis, feux d'artifice, flashs,
 * et cartons de dates et de chiffres collés à l'écran (au-dessus de la zone des sous-titres). Aucun logo, aucun texte hors de la régie.
 * Toute l'ambiance est une fonction du temps (phases du récit), jamais du plan.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import type { Teinte } from "../../../../avatar";
import { halo } from "../../../../textures";
import { Faisceau, Lueur, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import type { Acteur } from "../../../../ville/foule";
import { Ballon, R_BALLON } from "../../commun/ballon";
import { Carton, CielDeg, Etoiles, PI, Persos, PointsFn, alea, dans, k01, pop, pulse, texCielDeg, type Retouche } from "./outils";
import {
  DIR_SOLEIL, DR, ECRAN, ECRAN_H, ECRAN_W, HX0, HX_EXT, HZ0, HZ_EXT, LAMPES, LAMPE_Y, LONG_X, NB_RANGS, PAL_MIAMI, PAL_NEUTRE, RANG_BALCON, RC0, REBORD_Y,
  construireStade, construireVille, contour, rangY,
} from "./monde";
import { texChiffre, texDate, texEcran, texNombre, texPlaque, texCarton, OR, HALO_OR, CIEL } from "./toile";
import { Trophee, TropheeMain } from "./objets";
import { ANS_MVP, BOUCLIER, COPAS, MVPS, SPHERES8, scenario, type Action, type Scenario, type SegBallon, type Tps } from "./histoire";
import {
  brasEcartes, poseApplaudit, poseAssisSol, poseCelebre, poseFrappe, poseGarde, poseHanches, posePasse, posePlongeon, poseRegarde, poseSalut, poseTeteBasse, poseTropheeHaut, sautY,
} from "./poses";

const BLANC = [1.12, 1.12, 1.12] as unknown as THREE.ColorRepresentation;
const CIEL_COUCHANT = () => texCielDeg("miami-couchant", ["#2B1E5C", "#7A3C8C", "#F0707A", "#FFB86A"]);
const CIEL_NUIT = () => texCielDeg("miami-nuit", ["#04060E", "#0B1330", "#1A2550", "#2A3462"]);
const CIEL_ADIEUX = () => texCielDeg("miami-adieux", ["#0E0F28", "#2A2454", "#7A4E7E", "#D0927A"]);

// ------------------------------------------------------------------ Phases et lumière
export type Phase = "sph8" | "ville" | "lcup" | "shield" | "copa" | "mvp" | "mls" | "mlscup" | "wc" | "finale" | "adieux" | "suite";
export function phase(T: number, t: Tps): Phase {
  if (T < t.ville) return "sph8";
  if (T < t.lcup) return "ville";
  if (T < t.shield0) return "lcup";
  if (T < t.copa) return "shield";
  if (T < t.mvp) return "copa";
  if (T < t.mls) return "mvp";
  if (T < t.coupe) return "mls";
  if (T < t.wc) return "mlscup";
  if (T < t.finale) return "wc";
  if (T < t.adieux) return "finale";
  if (T < t.suite) return "adieux";
  return "suite";
}
export const neutre = (ph: Phase) => ph === "wc" || ph === "finale" || ph === "adieux";
type Humeur = { lampes: number; tribunes: number; pelouse: Teinte; foule: 0 | 1 | 2; accent: string; spot: number; perso: Teinte; ciel: "couchant" | "nuit" | "adieux" };
const CHAUD: Teinte = [1.1, 0.94, 0.88];
const BASE: Record<Phase, Humeur> = {
  sph8: { lampes: 0.45, tribunes: 0.75, pelouse: [0.86, 0.74, 0.72], foule: 1, accent: "#FFD890", spot: 1, perso: [1.05, 0.95, 0.92], ciel: "couchant" },
  ville: { lampes: 0.6, tribunes: 0.9, pelouse: CHAUD, foule: 1, accent: "#FFC890", spot: 0, perso: [1.1, 1.0, 0.96], ciel: "couchant" },
  lcup: { lampes: 0.65, tribunes: 0.88, pelouse: CHAUD, foule: 2, accent: "#FFB0D0", spot: 0.7, perso: [1.1, 1.0, 0.98], ciel: "couchant" },
  shield: { lampes: 0.6, tribunes: 0.85, pelouse: CHAUD, foule: 1, accent: "#FFD890", spot: 0.8, perso: [1.08, 0.98, 0.96], ciel: "couchant" },
  copa: { lampes: 0.6, tribunes: 0.8, pelouse: [1.0, 0.95, 0.95], foule: 2, accent: "#A8DCFF", spot: 1, perso: [1.04, 1.02, 1.04], ciel: "couchant" },
  mvp: { lampes: 0.4, tribunes: 0.7, pelouse: [0.88, 0.76, 0.74], foule: 1, accent: "#FFD890", spot: 1, perso: [1.06, 0.97, 0.94], ciel: "couchant" },
  mls: { lampes: 0.85, tribunes: 0.92, pelouse: CHAUD, foule: 1, accent: "#FFF1D2", spot: 0, perso: [1.1, 1.0, 0.97], ciel: "couchant" },
  mlscup: { lampes: 0.85, tribunes: 0.92, pelouse: CHAUD, foule: 2, accent: "#FFB0D0", spot: 0.6, perso: [1.1, 1.0, 0.98], ciel: "couchant" },
  wc: { lampes: 1, tribunes: 0.85, pelouse: [0.95, 1.0, 1.02], foule: 1, accent: "#E6F0FF", spot: 0, perso: [1.02, 1.03, 1.08], ciel: "nuit" },
  finale: { lampes: 0.85, tribunes: 0.75, pelouse: [0.85, 0.9, 0.98], foule: 1, accent: "#C8D6F0", spot: 0, perso: [0.96, 0.98, 1.06], ciel: "nuit" },
  adieux: { lampes: 0.7, tribunes: 0.82, pelouse: [1.0, 0.92, 0.84], foule: 2, accent: "#FFD8A8", spot: 0.8, perso: [1.08, 1.0, 0.94], ciel: "adieux" },
  suite: { lampes: 0.5, tribunes: 0.85, pelouse: [1.14, 0.94, 0.82], foule: 1, accent: "#FFC070", spot: 0, perso: [1.14, 1.0, 0.9], ciel: "couchant" },
};
function humeur(T: number, t: Tps, sc: Scenario): Humeur {
  const ph = phase(T, t);
  const h = { ...BASE[ph] };
  if (ph === "mls" && sc.filets.some(([, f]) => T > f && T < f + 1.4)) h.foule = 2;
  if (ph === "shield" && T > t.gagne) h.foule = 2;
  if (ph === "finale" && T > t.perd) {
    const k = k01(T, t.perd, t.perd + 1.2);
    h.lampes = 0.85 - 0.3 * k;
    h.tribunes = 0.75 - 0.18 * k;
  }
  return h;
}

// ------------------------------------------------------------------ Écran géant (stade est)
function ecranDe(T: number, t: Tps): string | null {
  if (T < t.ville) return T > t.a2023 ? "2023" : null;
  if (dans(T, t.trois - 0.05, t.wc)) return "3 – 1";
  return null;
}

// ------------------------------------------------------------------ Retouches des personnages
const actionDe = (sc: Scenario, id: string, T: number): Action | undefined => sc.actions[id]?.find((x) => T >= x.t0 && T < x.t1);
function visible(sc: Scenario, id: string, T: number) {
  const w = sc.vis[id];
  return !w || w.some(([a, b]) => T >= a && T < b);
}
function retouche(sc: Scenario, id: string, a: Acteur, T: number): Retouche {
  if (!visible(sc, id, T)) return { cache: true };
  const r: Retouche = {};
  const ac = actionDe(sc, id, T);
  if (!ac) return r;
  const k = Math.min(1, Math.max(0, (T - ac.t0) / Math.max(0.01, ac.t1 - ac.t0)));
  const g = a.graine * 10;
  switch (ac.n) {
    case "frappe": r.pose = poseFrappe(k); r.emotion = "resolu"; break;
    case "passe": r.pose = posePasse(k); r.emotion = "resolu"; break;
    case "celebre": r.pose = poseCelebre(T, g); r.emotion = "sourire"; break;
    case "saute": {
      const u = ((T + alea(g) * 0.7) % 0.7) / 0.7;
      r.pose = poseCelebre(T, g);
      r.dy = sautY(u, 0.75);
      r.emotion = "sourire";
      break;
    }
    case "ecartes": r.pose = { ...a.pose, ...brasEcartes(T) }; r.emotion = "sourire"; break;
    case "trophee":
      r.pose = poseTropheeHaut(T);
      r.emotion = "sourire";
      r.mainD = <TropheeMain forme={ac.objet ?? "coupe"} echelle={0.46} />;
      break;
    case "salut": r.pose = poseSalut(T, k01(T, ac.t0, ac.t0 + 0.6)); r.emotion = "sourire"; break;
    case "garde": r.pose = poseGarde(T); r.emotion = "resolu"; break;
    case "plonge": {
      const s = ac.a ?? 1;
      const u = Math.sin(Math.PI * Math.min(1, k * 1.3));
      r.pose = posePlongeon();
      r.ry = s > 0 ? 0 : PI;
      r.rx = 1.25 * Math.min(1, k * 2.2);
      r.dy = 0.6 * u;
      r.dp = [0, 0, s * 2.4 * Math.min(1, k * 1.8)];
      r.emotion = "effraye";
      break;
    }
    case "assis": r.pose = poseAssisSol(T); r.emotion = "triste"; break;
    case "tetebasse": r.pose = poseTeteBasse(T); r.emotion = "triste"; break;
    case "hanches": r.pose = poseHanches(T); r.emotion = "triste"; break;
    case "applaudit": r.pose = poseApplaudit(T); r.emotion = "sourire"; break;
    case "regarde": r.pose = poseRegarde(T, g); r.emotion = "apaise"; break;
    case "ovation": {
      // les adieux : un bras levé vers chaque tribune, il tourne lentement sur lui-même
      r.pose = poseSalut(T, k01(T, ac.t0, ac.t0 + 0.8));
      r.emotion = "apaise";
      r.ry = 0.2 + 0.9 * Math.sin((T - ac.t0) * 0.28);
      break;
    }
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
/** Feux d'artifice au-dessus du rebord (bouquets de points additifs). */
const Feux: React.FC<{ T: number; t0: number; t1: number; cols: string[] }> = ({ T, t0, t1, cols }) => {
  if (T < t0 || T > t1 + 2) return null;
  const n = Math.max(1, Math.floor((t1 - t0) / 0.55));
  return (
    <>
      {Array.from({ length: n }, (_, b) => {
        const tb = t0 + b * 0.55 + alea(b * 9.1) * 0.3;
        const a = alea(b * 4.7) * PI + PI * 0.5;
        const c: V3 = [Math.cos(a) * HX_EXT * 0.6 + 20, REBORD_Y + 22 + alea(b * 2.2) * 12, Math.sin(a) * HZ_EXT * 0.8];
        const col = cols[b % cols.length];
        const dt = T - tb;
        if (dt < 0 || dt > 2.4) return null;
        const o = Math.max(0, 1 - dt / 2.4);
        return (
          <group key={b}>
            <PointsFn n={48} T={T} taille={1.6} couleur={col} opacite={o} fn={(i, _tt, out) => {
              const th = alea(i * 1.3 + b) * 2 * PI;
              const ph = Math.acos(alea(i * 2.7 + b) * 2 - 1);
              const v = 12 * (1 - Math.exp(-dt * 2.2));
              out[0] = c[0] + Math.sin(ph) * Math.cos(th) * v;
              out[1] = c[1] + Math.cos(ph) * v - 2.5 * dt * dt;
              out[2] = c[2] + Math.sin(ph) * Math.sin(th) * v;
              return true;
            }} />
            {dt < 0.5 && <Lueur p={c} s={28} c={col} o={0.5 * (1 - dt / 0.5)} />}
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
    for (const [x, z] of contour(HX0 + DR * i + 1.2, HZ0 + DR * i + 1.2, RC0 + DR * i + 1.2, 5)) if (x > -40) out.push([x, rangY(i) + 2.2, z]);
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
/** Le soleil couchant (disque et halo collés à la voûte, sans brouillard). */
const Soleil: React.FC<{ cam: V3; o: number }> = ({ cam, o }) => {
  const d = 380;
  const p: V3 = [cam[0] + DIR_SOLEIL[0] * d, cam[1] + DIR_SOLEIL[1] * d, cam[2] + DIR_SOLEIL[2] * d];
  return (
    <>
      <sprite position={p} scale={[230, 230, 1]} renderOrder={-28}>
        <spriteMaterial map={halo()} color="#FF9A5A" transparent opacity={0.55 * o} depthWrite={false} fog={false} toneMapped={false} />
      </sprite>
      <sprite position={p} scale={[70, 70, 1]} renderOrder={-27}>
        <spriteMaterial map={halo()} color="#FFE0A0" transparent opacity={0.95 * o} depthWrite={false} fog={false} toneMapped={false} />
      </sprite>
    </>
  );
};

// ------------------------------------------------------------------ Compteurs et cartons (collés à l'écran)
const Chiffres: React.FC<{ e: EtatConte; texte: string; x: number; y: number; h: number; o: number; couleur?: string; halo?: string }> = ({ e, texte, x, y, h, o, couleur = OR, halo: hl = HALO_OR }) => {
  const cw = h * (256 / 384) * (9 / 16) * 0.86;
  const n = texte.length;
  return (
    <>
      {texte.split("").map((ch, i) =>
        ch === " " ? null : <Carton key={i} e={e} tex={texChiffre(ch, couleur, hl)} x={x + (i - (n - 1) / 2) * cw} y={y} h={h} aspect={256 / 384} o={o} />,
      )}
    </>
  );
};
const compte = (T: number, t0: number, t1: number, N: number) => Math.round(N * (1 - (1 - Math.min(1, Math.max(0, (T - t0) / (t1 - t0)))) ** 2));
const fen = (T: number, a: number, b: number, f = 0.25) => k01(T, a, a + f) * (1 - k01(T, b - f, b));

const Cartons: React.FC<{ e: EtatConte; T: number; t: Tps }> = ({ e, T, t }) => {
  const L: React.ReactNode[] = [];
  const date = (k: string, titre: string, a: number, b: number, x = 0, y = 0.34, h = 0.12, sous?: string, cs?: string) => {
    const o = fen(T, a, b);
    if (o > 0.005) {
      const tex = texDate(titre, sous, cs);
      L.push(<Carton key={k} e={e} tex={tex} x={x} y={y} h={sous ? h * 1.46 : h} aspect={tex.image.width / tex.image.height} o={o} echelle={0.94 + 0.06 * k01(T, a, a + 0.4)} />);
    }
  };
  const nombre = (k: string, n: string, a: number, b: number, x = 0, y = 0.24, h = 0.22, coul = OR) => {
    const o = fen(T, a, b, 0.15);
    if (o > 0.005) {
      const tex = texNombre(n, undefined, coul);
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
  const compteur = (k: string, N: number, a: number, b: number, c0: number, c1: number, lib: string, x: number, y = 0.26, h = 0.16) => {
    const o = fen(T, a, b, 0.2);
    if (o < 0.005) return;
    L.push(<Chiffres key={`${k}n`} e={e} texte={String(compte(T, c0, c1, N))} x={x} y={y} h={h} o={o} />);
    libelle(`${k}l`, lib, a, b, x, y - h * 0.62, h * 0.42);
  };
  // 2023 · 8
  date("a23", "2023", t.a2023 - 0.05, t.ville - 0.05, 0, 0.36, 0.11);
  nombre("n8", "8", t.huitieme, t.ville - 0.05, 0.3, 0.26, 0.24);
  // Leagues Cup
  date("lc", "LEAGUES CUP", t.leagues - 0.15, t.shield0 - 0.05);
  // 2024 · Supporters' Shield
  date("ss", "2024", t.an2024, t.copa - 0.05, 0, 0.34, 0.12, T > t.shield - 0.1 ? "SUPPORTERS' SHIELD" : undefined);
  // Copa América 2024
  date("ca", "COPA AMÉRICA 2024", t.copaMot - 0.1, t.mvp - 0.05, 0, 0.34, 0.11, undefined);
  // MVP 2024 · 2025
  date("mvp", "MVP", t.meilleur - 0.1, t.mls - 0.1, 0, 0.34, 0.12, "2024 · 2025");
  // 6 décembre 2025 · 3 – 1 · MLS CUP
  date("d6", "6 DÉCEMBRE 2025", t.d6 - 0.05, t.trois - 0.1, 0, 0.35, 0.1);
  nombre("s31", "3 – 1", t.trois, t.coupe - 0.05, 0, 0.3, 0.2);
  date("mls", "MLS CUP", t.coupeMot - 0.1, t.wc - 0.05);
  // 2026 · 39 ans · 6e Coupe du monde
  date("a26", "2026", t.an2026 - 0.05, t.sixieme - 0.1, 0, 0.34, 0.12, T > t.ans39 - 0.1 ? "39 ANS" : undefined, CIEL);
  date("cdm", "6E COUPE DU MONDE", t.sixieme - 0.05, t.finale - 0.05, 0, 0.34, 0.11);
  // 208 matchs · 126 buts
  compteur("c208", 208, t.cent208 - 0.3, t.suite - 0.05, t.cent208 - 0.2, t.cent208 + 0.75, "MATCHS", -0.2);
  compteur("c126", 126, t.cent126 - 0.25, t.suite - 0.05, t.cent126 - 0.15, t.buts + 0.15, "BUTS", 0.2);
  return <>{L}</>;
};

// ------------------------------------------------------------------ Monde
export const cielMiami = () => "#E07A80";

type Geos = { miami: ReturnType<typeof construireStade>; neutre: ReturnType<typeof construireStade>; villeM: ReturnType<typeof construireVille>; villeN: ReturnType<typeof construireVille> };
let geos: Geos | null = null;
const lesGeos = (): Geos => (geos ??= { miami: construireStade(PAL_MIAMI), neutre: construireStade(PAL_NEUTRE), villeM: construireVille("miami"), villeN: construireVille("nuit") });

export const MondeMiami: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const G = useMemo(lesGeos, []);
  const sc = scenario(data.mot);
  const t = sc.t;
  const h = humeur(T, t, sc);
  const ph = phase(T, t);
  const nt = neutre(ph);
  const z = nt ? G.neutre : G.miami;
  const v = nt ? G.villeN : G.villeM;
  const cam = e.cam.pos;
  const ecran = ecranDe(T, t);
  const texE = texEcran(ecran ?? "");
  const L = h.lampes;
  const tr = h.tribunes;
  const teinteT: Teinte = nt ? [tr * 0.92, tr * 0.95, tr * 1.08] : [tr * 1.08, tr * 0.92, tr * 0.95];
  const pulseFilet = (s: number) => sc.filets.reduce((m, [c, f]) => (c === s ? Math.max(m, T >= f ? Math.exp(-(T - f) / 0.18) * (T - f < 0.9 ? 1 : 0) : 0) : m), 0);
  const ciel = h.ciel === "couchant" ? CIEL_COUCHANT() : h.ciel === "nuit" ? CIEL_NUIT() : CIEL_ADIEUX();

  return (
    <>
      <CielDeg cam={cam} tex={ciel} />
      {h.ciel !== "couchant" && <Etoiles cam={cam} o={h.ciel === "nuit" ? 0.75 : 0.35} />}
      {h.ciel === "couchant" && <Soleil cam={cam} o={1} />}
      {nt ? (
        <>
          <Zone g={v.sol} t={[0.55, 0.6, 0.78]} />
          <Zone g={v.bati} t={[0.55, 0.6, 0.78]} />
          <Zone g={v.fenetres} t={[1.3, 1.1, 0.75]} />
        </>
      ) : (
        <>
          <Zone g={v.sol} t={[0.95, 0.8, 0.85]} />
          <Zone g={v.mer} t={[1.0, 0.9, 1.05]} />
          <Zone g={v.bati} t={[1.02, 0.86, 0.86]} />
          <Zone g={v.palmiers} t={[0.82, 0.72, 0.7]} />
          <Zone g={v.neons} t={[1.5, 1.4, 1.5]} />
          <Zone g={v.fenetres} t={[1.3, 1.1, 0.8]} />
        </>
      )}
      <Zone g={z.pelouse} t={h.pelouse} />
      <Zone g={z.gradins} t={teinteT} />
      <Zone g={z.rebord} t={[tr * 0.95, tr * 0.92, tr * 1.0]} />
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
      {h.foule === 1 && <Zone g={z.foule} t={[tr * 0.95, tr * 0.92, tr]} />}
      {h.foule === 2 && <Zone g={Math.floor(T * 4.4) % 2 ? z.foule : z.foule2} t={[tr * 0.97, tr * 0.95, tr]} />}
      <Zone g={z.lampes} t={[0.25 + 1.0 * L, 0.25 + 0.95 * L, 0.3 + 0.8 * L]} />

      {/* projecteurs : halos, faisceaux, nappes sur la pelouse */}
      {LAMPES.map(([x, zz], i) =>
        L > 0.03 ? (
          <group key={i}>
            <Lueur p={[x, LAMPE_Y + 0.9, zz]} s={13 * (0.7 + 0.3 * L)} c="#FFF4DA" o={0.7 * L} />
            <Lueur p={[x, LAMPE_Y + 0.9, zz]} s={38 * L} c="#FFE6B0" o={(nt ? 0.16 : 0.1) * L} />
            <Faisceau p={[x, LAMPE_Y, zz]} dir={[-x * 0.4, -(LAMPE_Y - 2), -zz * 0.75]} long={Math.hypot(x * 0.4, LAMPE_Y - 2, zz * 0.75)} rayon={14} c="#FFEBC8" o={(nt ? 0.028 : 0.016) * L} />
            <Tache p={[x * 0.45, 0.06, zz * 0.32]} s={[56, 40]} c="#FFF0D0" o={(nt ? 0.12 : 0.07) * L} />
          </group>
        ) : null,
      )}
      {/* lumière rasante du couchant sur la pelouse */}
      {!nt && <Tache p={[-6, 0.07, 4]} s={[120, 70]} c="#FFB070" o={ph === "suite" ? 0.22 : 0.12} />}

      {/* écran géant (est) */}
      <group position={ECRAN.p} rotation={[0, ECRAN.ry, 0]}>
        <mesh>
          <planeGeometry args={[ECRAN_W, ECRAN_H]} />
          <meshBasicMaterial map={texE} color={ecran ? BLANC : ([0.6, 0.6, 0.7] as unknown as THREE.ColorRepresentation)} toneMapped={false} />
        </mesh>
        {ecran && <Lueur p={[0, 0, 3]} s={36} c="#FFB8D8" o={0.12} />}
      </group>

      {h.spot > 0.02 && <Ceremonie T={T} t={t} ph={ph} h={h} />}
      <Trophees T={T} t={t} ph={ph} />

      {/* ballons */}
      {sc.ballons.map((segs, i) => {
        const b = posBallon(data, segs, T);
        if (!b) return null;
        if (Math.hypot(b.p[0] - cam[0], b.p[1] - cam[1], b.p[2] - cam[2]) > 150) return null;
        return <Ballon key={i} p={b.p} T={T} roule={b.roule} lueur={ph === "suite" ? 0.5 : 0} />;
      })}

      {/* effets */}
      {ph === "lcup" && <Confettis T={T} t0={t.remporte + 0.1} t1={t.shield0} couleurs={["#F2A3C2", "#FFFFFF", "#FFD46A"]} c={[0, 0, 0]} R={9} />}
      {ph === "shield" && T > t.gagne && <Confettis T={T} t0={t.gagne + 0.1} t1={t.copa} couleurs={["#F2A3C2", "#1C1A20", "#FFD46A"]} c={[0, 0, -3]} R={10} />}
      {ph === "copa" && <Confettis T={T} t0={t.deuxieme} t1={t.mvp} couleurs={["#86C3EC", "#FFFFFF", "#FFD46A"]} c={[0, 0, 0]} R={9} />}
      {ph === "mlscup" && <Confettis T={T} t0={t.coupe + 0.3} t1={t.wc} couleurs={["#F2A3C2", "#FFD46A", "#FFFFFF"]} c={[0, 0, 0]} R={10} H={17} />}
      {ph === "mlscup" && <Feux T={T} t0={t.coupe + 0.6} t1={t.wc} cols={["#FF6FB0", "#FFD46A", "#FFFFFF", "#FF9A4A"]} />}
      {ph === "adieux" && <Confettis T={T} t0={t.adieux + 1.5} t1={t.suite} couleurs={["#86C3EC", "#FFFFFF"]} c={[0, 0, 0]} R={16} H={20} />}
      {(h.foule === 2 || ph === "mls" || ph === "wc" || ph === "adieux") && L > 0.4 && <Flashs T={T} n={ph === "adieux" ? 130 : 80} actif={h.foule === 2 ? 1 : 0} />}

      {/* personnages */}
      <Persos
        lieu="miami"
        data={data}
        T={T}
        frame={frame}
        cam={cam}
        teinte={() => h.perso}
        retouche={(id, a, tt) => retouche(sc, id, a, tt)}
        portee={110}
      />

      <Cartons e={e} T={T} t={t} />
    </>
  );
};

// ------------------------------------------------------------------ Faisceau de cérémonie (trophées, adieux)
const Ceremonie: React.FC<{ T: number; t: Tps; ph: Phase; h: Humeur }> = ({ T, t, ph, h }) => {
  const centres: Array<[V3, number]> =
    ph === "sph8" ? (T > t.ballon - 0.2 ? [[SPHERES8[7], 4.4], [[0, 0, 0], 20]] : [[[0, 0, 0], 20]]) :
    ph === "mvp" ? [[MVPS[0], 4], [MVPS[1], 4], ...(T > t.meilleur - 0.3 ? [[[0, 0, 2.6] as V3, 4] as [V3, number]] : [])] :
    ph === "copa" ? [[[0, 0, 0], 9]] :
    ph === "shield" ? [[BOUCLIER, 5]] :
    ph === "adieux" ? [[[0, 0, 0], 5]] :
    [[[0, 0, 0], 8]];
  return (
    <>
      {centres.map(([c, R], i) => (
        <group key={i}>
          <Faisceau p={[c[0], 32, c[2] - 4]} dir={[0, -1, 0.12]} long={32} rayon={R} c={h.accent} o={0.07 * h.spot} />
          <Tache p={[c[0], 0.08, c[2]]} s={[R * 2.6, R * 2.6]} c={h.accent} o={0.4 * h.spot} />
        </group>
      ))}
    </>
  );
};

// ------------------------------------------------------------------ Trophées par phase
const Plaque: React.FC<{ p: V3; txt: string; o: number; l?: number }> = ({ p, txt, o, l = 2.0 }) => (
  <mesh position={p}>
    <planeGeometry args={[l, l * 0.375]} />
    <meshBasicMaterial map={texPlaque(txt)} color={BLANC} transparent opacity={Math.min(1, o)} toneMapped={false} />
  </mesh>
);
const Trophees: React.FC<{ T: number; t: Tps; ph: Phase }> = ({ T, t, ph }) => {
  if (ph === "sph8") {
    return (
      <>
        {SPHERES8.map((p, i) => {
          const huit = i === 7;
          const tA = huit ? t.ballon - 0.15 : t.debut + 0.15 + i * 0.2;
          const k = pop(T, tA, huit ? 0.55 : 0.4);
          if (k <= 0.001) return null;
          return <Trophee key={i} p={p} forme="sphere" k={k} allume={huit ? 1 : 0.85} eclat={pulse(T, tA, huit ? 0.9 : 0.35) * (huit ? 1.4 : 0.6) + (huit ? 0.25 * pulse(T, t.record, 0.8) : 0)} echelle={huit ? 1.3 : 1.1} />;
        })}
      </>
    );
  }
  if (ph === "shield") {
    const k = pop(T, t.an2024 + 0.15, 0.6);
    return <Trophee p={BOUCLIER} forme="bouclier" k={k} allume={0.45 + 0.55 * k01(T, t.gagne, t.gagne + 0.4)} eclat={pulse(T, t.gagne, 0.6) + pulse(T, t.shield, 0.6)} echelle={1.6} />;
  }
  if (ph === "copa") {
    return (
      <>
        {COPAS.map((p, i) => {
          const tA = i === 0 ? t.copa + 0.1 : t.deuxieme - 0.1;
          const k = pop(T, tA, 0.5);
          const al = i === 0 ? 0.6 + 0.4 * k01(T, t.deuxieme, t.deuxieme + 0.4) : 1;
          return <Trophee key={i} p={p} forme="coupe" k={k} allume={al} eclat={pulse(T, tA, 0.5) + 0.4 * pulse(T, t.copaMot, 0.6)} echelle={1.25} />;
        })}
      </>
    );
  }
  if (ph === "mvp") {
    return (
      <>
        {MVPS.map((p, i) => {
          const tA = i === 0 ? t.m2024 : t.m2025;
          const k = pop(T, tA - 0.05, 0.5);
          if (k <= 0.001) return null;
          return (
            <group key={i}>
              <Trophee p={p} forme="statuette" k={k} allume={1} eclat={pulse(T, tA, 0.5) + 0.8 * pulse(T, t.deux, 0.7)} echelle={1.5} />
              <Plaque p={[p[0], 0.95, p[2] + 1.47]} txt={ANS_MVP[i]} o={k} l={2.2} />
            </group>
          );
        })}
      </>
    );
  }
  return null;
};
