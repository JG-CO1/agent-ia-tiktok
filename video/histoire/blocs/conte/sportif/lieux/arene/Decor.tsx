/**
 * Lieu « arene » — décor dynamique : l'arène de Chicago (rouge et noir, sans aucune inscription), ses huit projecteurs, sa foule, son tableau
 * d'affichage (28,2 · 63 PTS · chronomètre · pastilles · 72), ses panneaux d'année, ses trophées, le tunnel et sa plaque de date, le vestiaire et
 * le téléphone « I'M BACK », l'ombre du père (une ombre qui s'allonge, rien d'autre), confettis, flashs d'appareils, fumée légère, rayons de soleil,
 * ballons. Toute l'ambiance (lumière, foule, projecteurs) est une fonction du temps et des instants clés (`humeur`), jamais du plan.
 * `e.ambiance` : « toit@k » (le toit coulisse, k de 0 à 1) pour le plan qui s'élève au-dessus de l'arène.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import type { Teinte } from "../../../../avatar";
import { Faisceau, Lueur, Ombre, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import { entre, lisse } from "../../../../maths";
import { CielDeg, PI, Persos, PointsFn, alea, texCielDeg } from "./outils";
import {
  LAMPES, LAMPE_Y, MUR_X, MUR_Z, PANNEAUX, POS_COUPES, POS_MVP, POS_MVP3, POS_ROOKIE, POS_TR88, TABLEAU_Y, TEL, TUNNEL_X0, TUNNEL_X1, VX, VZ, construireArene, tierX, tierZ, tierY, NB_RANGS,
} from "./monde";
import { cleTableau, texManques, texPanneau, texPlaque, texTableau, texTelephone, type SpecTableau } from "./toile";
import { ORDRE_LAMPES, scenarioDe, type Scenario } from "./histoire";
import { Balle, Trophee, hautTrophee } from "./objets";
import { positionBalle, retouche } from "./persos";

type Ev = Record<string, number>;
const mel = (a: number, b: number, k: number) => a + (b - a) * k;
const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));
const BLANC = [1.15, 1.15, 1.15] as unknown as THREE.ColorRepresentation;

export const CIEL_ARENE = texCielDeg("arene-nuit", ["#05070E", "#0B1328", "#1B2A4D", "#3B4A70"]);

// ------------------------------------------------------------------ Humeur : lumière et foule en fonction du temps
export type Humeur = {
  /** teinte globale (multiplicateur de lumière des surfaces) */
  lum: number;
  warm: number;
  lampes: number[];
  foule: 0 | 1 | 2 | 3;
  fenetre: Teinte;
  rayons: number;
  spot: number;
  fumee: number;
  /** éclairage du tunnel */
  tunnel: number;
};

type Cle = [t: number, lampe: number, warm: number, lum: number, wr: number, wg: number, wb: number, ray: number];
function cles(E: Ev): Cle[] {
  const NUIT: [number, number, number] = [0.24, 0.3, 0.52];
  const noir: [number, number, number] = [0.1, 0.12, 0.2];
  return [
    [E.a3_debut - 1, 1, 0.6, 1.0, ...NUIT, 0],
    [E.a3_fracture - 0.05, 1, 0.6, 1.0, ...NUIT, 0],
    [E.a3_fracture + 0.3, 0.2, 0.05, 1.0, ...noir, 0],
    [E.a3_retour, 0.2, 0.05, 1.0, ...noir, 0],
    [E.a3_retour + 2.6, 1, 0.55, 1.0, ...NUIT, 0],
    [E.a3_tr2 + 3.6, 0.58, 0.1, 1.0, 0.18, 0.14, 0.24, 0],
    [E.a3_p88 + 0.2, 0.5, 0.05, 1.0, 0.15, 0.12, 0.22, 0],
    [E.a3_vide - 0.1, 0.45, 0.05, 1.0, 0.12, 0.12, 0.22, 0],
    [E.a3_vide + 0.7, 0.08, 0.0, 1.0, 0.1, 0.13, 0.26, 0],
    [E.a3_fin - 0.4, 0.08, 0.0, 1.0, 0.1, 0.13, 0.26, 0],
    [E.a3_fin, 1, 0.65, 1.05, 0.2, 0.24, 0.42, 0],
    [E.a4_def - 0.05, 1, 0.65, 1.05, 0.2, 0.24, 0.42, 0],
    [E.a4_def + 0.4, 0.55, 0.1, 1.0, 0.16, 0.2, 0.34, 0],
    [E.a4_pa4 + 0.2, 0.6, 0.15, 1.0, 0.16, 0.2, 0.34, 0],
    [E.a4_fete - 0.1, 1, 0.8, 1.1, 0.2, 0.24, 0.42, 0],
    [E.a4_fin1 + 0.1, 1, 0.8, 1.1, 0.2, 0.24, 0.42, 0],
    [E.a4_93 - 0.9, 0.34, 0.95, 0.95, 1.5, 0.82, 0.4, 0.6],
    [E.a4_pere - 0.2, 0.3, 0.95, 0.95, 1.5, 0.82, 0.4, 0.6],
    [E.a4_pere + 2, 0.1, 0.9, 0.95, 1.1, 0.6, 0.32, 0.4],
    [E.a4_fin2, 0.06, 0.9, 0.95, 0.9, 0.5, 0.3, 0.3],
    [E.a5_0 - 0.6, 0, 0.0, 1.05, 0.75, 0.98, 1.45, 0.8],
    [E.a5_sortie, 0, 0.0, 1.05, 0.75, 0.98, 1.45, 0.8],
    [E.a5_sortie + 2.4, 1, 0.9, 1.1, 1.5, 1.3, 0.85, 0.9],
    [E.a5_fin + 1, 1, 0.9, 1.1, 1.5, 1.3, 0.85, 0.9],
    [E.a6_0 - 0.8, 1, 0.9, 1.0, 1.35, 0.85, 0.42, 0.45],
    [E.a6_off - 0.2, 1, 0.9, 1.0, 1.35, 0.85, 0.42, 0.45],
    [E.a6_off + 3.0, 1, 0.9, 0.5, 0.9, 0.55, 0.3, 0.2],
    [E.a6_fin + 1, 1, 0.9, 0.5, 0.9, 0.55, 0.3, 0.2],
  ];
}
const memoCles = new WeakMap<Ev, Cle[]>();
const clesDe = (E: Ev) => {
  let c = memoCles.get(E);
  if (!c) {
    c = cles(E);
    memoCles.set(E, c);
  }
  return c;
};

function clameurs(E: Ev): Array<[number, number]> {
  return [
    [E.a3_28 + 1.1, E.a3_28 + 3.6], [E.a3_rookie + 5.7, E.a3_rookie + 8.3], [E.a3_63 + 2.2, E.a3_63 + 3.0], [E.a3_371 + 1.3, E.a3_371 + 3.3], [E.a3_371 + 5.1, E.a3_371 + 7.5],
    [E.a3_tr1 - 1.8, E.a3_tr2 + 3.6], [E.a3_fin + 7.5, E.a3_fin + 9.5],
  ];
}
function foule(T: number, E: Ev): 0 | 1 | 2 | 3 {
  if (T < E.a3_fracture + 0.3) return clameurs(E).some(([a, b]) => T >= a && T <= b) ? 2 : 1;
  if (T < E.a3_63 - 2.42) return 3;
  if (T < E.a3_p88 + 1.3) return clameurs(E).some(([a, b]) => T >= a && T <= b) ? 2 : 1;
  if (T < E.a3_fin - 0.001) return 0;
  if (T < E.a4_def) return clameurs(E).some(([a, b]) => T >= a && T <= b) ? 2 : 1;
  if (T < E.a4_pa1) return 1;
  if (T < E.a4_fin1 + 1) return 2;
  if (T < E.a4_93 - 0.9) return 1;
  if (T < E.a5_0 - 0.6) return 3;
  if (T < E.a5_sortie + 2.3) return 0;
  if (T < E.a6_0 - 0.8) return 2;
  return 0;
}

export function humeur(T: number, E: Ev): Humeur {
  const K = clesDe(E);
  let i = 0;
  while (i < K.length - 2 && T >= K[i + 1][0]) i++;
  const a = K[i];
  const b = K[i + 1];
  const u = lisse(entre(T, a[0], b[0]));
  const v = (j: number) => mel(a[j], b[j], u);
  let lampe = v(1);
  const lampes = LAMPES.map(() => lampe);
  // cérémonie 1988 : seuls les deux projecteurs centraux
  if (T >= E.a3_tr1 - 1.8 && T < E.a3_tr2 + 3.6) {
    const k = k01(T, E.a3_tr1 - 1.8, E.a3_tr1 - 1.3) * (1 - k01(T, E.a3_tr2 + 3.2, E.a3_tr2 + 3.6));
    for (let j = 0; j < 8; j++) lampes[j] = mel(lampe, j === 1 || j === 6 ? 1 : 0.12, k);
  }
  // salle vide qui se rallume, projecteur après projecteur
  if (T >= E.a3_vide && T < E.a3_fin) {
    for (let j = 0; j < 8; j++) lampes[j] = k01(T, E.a3_vide + 0.5 + ORDRE_LAMPES.indexOf(j) * 0.78, E.a3_vide + 0.85 + ORDRE_LAMPES.indexOf(j) * 0.78);
  }
  // janvier 1999 : les lumières s'éteignent une à une
  if (T >= E.a6_off - 0.2) {
    for (let j = 0; j < 8; j++) lampes[j] = 1 - k01(T, E.a6_off + ORDRE_LAMPES.indexOf(j) * 0.36, E.a6_off + 0.25 + ORDRE_LAMPES.indexOf(j) * 0.36);
  }
  // 1995 : l'arène se rallume pour le retour
  if (T >= E.a5_sortie + 1.0 && T < E.a5_sortie + 2.4) {
    const q = k01(T, E.a5_sortie + 1.0, E.a5_sortie + 2.4);
    for (let j = 0; j < 8; j++) lampes[j] = q;
  }
  lampe = lampes.reduce((s, x) => s + x, 0) / lampes.length;
  const lum = v(3) * (0.3 + 0.7 * lampe);
  let spot = 0;
  if (T >= E.a3_tr1 - 1.8 && T < E.a3_tr2 + 3.6) spot = 0.9;
  else if (T >= E.a3_p88 - 5.0 && T < E.a3_vide + 0.8) spot = 0.55;
  else if (T >= E.a4_93 - 0.6 && T < E.a4_pere) spot = 0.6;
  else if (T >= E.a6_0 - 0.4 && T < E.a6_off + 3) spot = 0.8 * Math.max(0.1, lampe);
  const tunnel = T >= E.a4_pere - 0.2 && T < E.a5_0 - 0.6 ? 1.6 : 1;
  return { lum, warm: v(2), lampes, foule: foule(T, E), fenetre: [v(4), v(5), v(6)], rayons: v(7) * 0.8, spot, fumee: spot > 0 || lampe < 0.4 ? 0.3 : 0.16, tunnel };
}

/** Teinte d'une surface : lumière globale légèrement chaude (warm → 1) ou froide (warm → 0). */
const tn = (h: Humeur, k = 1, extra: Teinte = [1, 1, 1]): Teinte => [h.lum * k * (0.86 + 0.28 * h.warm) * extra[0], h.lum * k * extra[1], h.lum * k * (1.14 - 0.28 * h.warm) * extra[2]];

// ------------------------------------------------------------------ Tableau d'affichage
function horloge(u: number, periodes: number): SpecTableau {
  const s = Math.max(0, Math.round((300 * (1 - u)) / 15) * 15);
  return { k: "horloge", main: `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`, periodes };
}
export function specTableau(T: number, E: Ev): SpecTableau {
  if (T < E.a3_28) return { k: "vide" };
  if (T < E.a3_fracture) return { k: "nombre", main: "28,2", sub: "PTS / MATCH" };
  if (T < E.a3_63) return { k: "vide" };
  const fin63 = E.a3_63 + 2.55;
  if (T < fin63) return { k: "nombre", main: "63 PTS" };
  if (T < E.a3_ot) return horloge(entre(T, fin63, E.a3_ot), 1);
  if (T < E.a3_ot + 1.0) return horloge(entre(T, E.a3_ot, E.a3_ot + 1.0), 2);
  if (T < E.a3_ot + 3.0) return { k: "nombre", main: "63 PTS" };
  if (T < E.a3_ot + 6.0) return { k: "nombre", main: "63 PTS", sub: "RECORD" };
  if (T < E.a3_371) return { k: "vide" };
  if (T < E.a3_371 + 7.5) return { k: "nombre", main: "37,1", sub: "PTS / MATCH" };
  if (T < E.a3_fin) return { k: "vide" };
  if (T < E.a4_pa0) return { k: "date", main: "1991" };
  const pas: Array<[number, number, number]> = [[E.a4_pa4, 4, 1], [E.a4_pa3, 3, 1], [E.a4_pa2, 2, 1], [E.a4_pa1, 1, 1], [E.a4_pa0, 0, 1]];
  const p = pas.find(([t]) => T >= t);
  if (T < E.a4_fin1 + 0.5 && p) return { k: "pastilles", a: p[1], b: p[2] };
  if (T < E.a5_96) return { k: "vide" };
  if (T < E.a5_72) return { k: "date", main: "1996" };
  if (T < E.a5_fin + 1) return { k: "nombre", main: "72", sub: "VICTOIRES" };
  return { k: "vide" };
}

// ------------------------------------------------------------------ Foule : étincelles d'appareils photo
function PointFlash({ T, n, actif }: { T: number; n: number; actif: number }) {
  return (
    <PointsFn n={n} T={T} taille={1.6} couleur="#FFFFFF" opacite={0.9} fn={(i, t, o) => {
      const cad = 0.5 + alea(i * 3.1) * 1.1 * (0.5 + actif);
      const ph = (((t * cad + alea(i * 7.7)) % 1) + 1) % 1;
      if (ph > 0.06) return false;
      const rang = 1 + Math.floor(alea(i * 5.3) * (NB_RANGS - 1));
      const cote = i % 4;
      const u = alea(i * 11.9) * 2 - 1;
      const y = tierY(rang) + 2.0;
      if (cote === 0) { o[0] = u * (tierX(rang) + 0.5); o[1] = y; o[2] = -tierZ(rang) - 0.4; }
      else if (cote === 1) { o[0] = u * (tierX(rang) + 0.5); o[1] = y; o[2] = tierZ(rang) + 0.4; }
      else if (cote === 2) { o[0] = tierX(rang) + 0.4; o[1] = y; o[2] = u * tierZ(rang); }
      else { o[0] = -tierX(rang) - 0.4; o[1] = y; o[2] = (Math.abs(u) * 0.5 + 0.5) * Math.sign(u || 1) * tierZ(rang); }
      return true;
    }} />
  );
}

/** Confettis rouges, dorés et blancs qui tombent sur le parquet entre `t0` et `t1`. */
const Confettis: React.FC<{ T: number; t0: number; t1: number }> = ({ T, t0, t1 }) => {
  if (T < t0 - 0.1 || T > t1 + 6) return null;
  const f = (couleur: string, graine: number, taille: number) => (
    <PointsFn n={110} T={T} taille={taille} couleur={couleur} opacite={0.95} additif={false} fn={(i, t, o) => {
      const dt = t - t0 - alea(i * 3.3 + graine) * 3.0;
      if (dt < 0 || t > t1 + 5) return false;
      const chute = 4.2 + alea(i + graine) * 2.6;
      const y = 27 - dt * chute;
      if (y < 0.2) return false;
      o[0] = (alea(i * 1.7 + graine) * 2 - 1) * 24 + Math.sin(dt * 2.3 + i) * 1.2;
      o[1] = y;
      o[2] = (alea(i * 2.9 + graine) * 2 - 1) * 12 + Math.cos(dt * 1.9 + i) * 1.2;
      return true;
    }} />
  );
  return (
    <>
      {f("#E0242E", 1, 0.55)}
      {f("#F4C842", 2, 0.5)}
      {f("#FFFFFF", 3, 0.42)}
    </>
  );
};

// ------------------------------------------------------------------ Pastille « pop » d'un trophée
const apparition = (T: number, t0: number, d = 0.5) => (T < t0 ? 0 : Math.min(1, (T - t0) / d));
const pulse = (T: number, t0: number) => (T < t0 ? 0 : Math.exp(-(T - t0) * 2.2));

export const MondeArene: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const z = useMemo(() => construireArene(), []);
  const sc: Scenario = scenarioDe(data.mot);
  const E = sc.ev;
  const cam = e.cam.pos;
  const h = humeur(T, E);
  const dehors = cam[2] < -120;
  const toit = /^toit@([\d.]+)$/.exec(e.ambiance ?? "");
  const kToit = toit ? Number(toit[1]) : 0;
  const hautCam = cam[1] > 24 || kToit > 0;
  const spec = specTableau(T, E);
  const texTab = texTableau(spec);
  const mj = data.acteur("arene.mj", T);

  // zones
  const tSol = tn(h, 1.0);
  const tGr = tn(h, 0.82);
  const tMur = tn(h, 0.92);
  const tFoule = tn(h, 0.9);
  const oui = (x: number) => x > 0.02;

  return (
    <>
      {hautCam && <CielDeg cam={cam} tex={CIEL_ARENE} />}
      {!dehors && (
        <>
          <Zone g={z.sol} t={tSol} />
          <Zone g={z.gradins} t={tGr} />
          <Zone g={z.mur} t={tMur} />
          <group position={[kToit * 100, 0, 0]}>
            <Zone g={z.toit} t={tn(h, 0.5)} />
          </group>
          <Zone g={z.vitres} t={h.fenetre} />
          <Zone g={z.bannieres} t={tn(h, 0.9)} />
          <Zone g={z.tunnelL} t={[1.25 * h.tunnel, 1.15 * h.tunnel, 0.95 * h.tunnel]} />
          {h.foule === 1 && <Zone g={z.foule} t={tFoule} />}
          {h.foule === 2 && <Zone g={Math.floor(T * 4.2) % 2 ? z.foule : z.foule2} t={tFoule} />}
          {h.foule === 3 && <Zone g={z.foule3} t={tFoule} />}
          {z.lampes.map((g, i) => (
            <Zone key={i} g={g} t={[0.18 + 1.2 * h.lampes[i], 0.18 + 1.12 * h.lampes[i], 0.2 + 0.95 * h.lampes[i]]} />
          ))}
          <Zone g={z.ext} t={[0.5, 0.56, 0.78]} />
          <Zone g={z.extL} t={[1.3, 1.1, 0.7]} />

          {/* ---------- projecteurs : halos, cônes de lumière, nappes sur le parquet */}
          {LAMPES.map(([x, zz], i) => {
            const L = h.lampes[i];
            if (!oui(L)) return null;
            return (
              <group key={i}>
                <Lueur p={[x, LAMPE_Y - 0.4, zz]} s={9 * (0.8 + 0.2 * L)} c="#FFF1D2" o={0.75 * L} />
                <Lueur p={[x, LAMPE_Y - 0.4, zz]} s={26 * L} c="#FFE2A8" o={0.22 * L} />
                <Faisceau p={[x, LAMPE_Y - 0.3, zz]} dir={[-x * 0.012, -1, -zz * 0.012]} long={27.5} rayon={6.2} c="#FFE9C0" o={0.05 * L} />
                <Tache p={[x * 0.85, 0.13, zz * 0.85]} s={[22, 20]} c="#FFE4B0" o={0.2 * L} />
              </group>
            );
          })}
          {/* poussière lumineuse et fumée légère */}
          <PointsFn n={60} T={T} taille={7} couleur="#C9CCD8" opacite={0.05 + 0.1 * h.fumee} additif={false} fog fn={(i, t, o) => {
            o[0] = (alea(i * 3.3) * 2 - 1) * 26 + Math.sin(t * 0.12 + i) * 3;
            o[1] = 2 + alea(i * 5.1) * 9 + Math.sin(t * 0.2 + i * 2) * 0.8;
            o[2] = (alea(i * 7.9) * 2 - 1) * 13 + Math.cos(t * 0.1 + i) * 2;
            return true;
          }} />
          {oui(h.lum) && (
            <PointsFn n={80} T={T} taille={0.2} couleur="#FFF4D6" opacite={0.5 * Math.min(1, h.lum)} fn={(i, t, o) => {
              o[0] = (alea(i * 3.7) * 2 - 1) * 24 + Math.sin(t * 0.3 + i) * 0.6;
              o[1] = 2 + (((alea(i * 5.9) * 22 + t * 0.35) % 22) + 22) % 22;
              o[2] = (alea(i * 8.3) * 2 - 1) * 12 + Math.cos(t * 0.27 + i) * 0.6;
              return true;
            }} />
          )}
          {/* appareils photo dans les gradins */}
          {h.foule > 0 && h.foule !== 3 && h.lum > 0.5 && <PointFlash T={T} n={70} actif={h.foule === 2 ? 1 : 0} />}

          {/* ---------- rayons de lumière par les verrières (aube, soleil, crépuscule) */}
          {h.rayons > 0.05 &&
            [-34.5, -23, -11.5, 0, 11.5, 23, 34.5].map((x, i) => (
              <Faisceau key={i} p={[x, 21.5, -MUR_Z + 0.4]} dir={[0.18 - i * 0.012, -0.5, 0.82]} long={46} rayon={3.4} c={`rgb(${Math.min(255, Math.round(h.fenetre[0] * 190))},${Math.min(255, Math.round(h.fenetre[1] * 190))},${Math.min(255, Math.round(h.fenetre[2] * 190))})`} o={0.05 * h.rayons} />
            ))}

          {/* ---------- tableau d'affichage suspendu : quatre faces */}
          {[0, 1, 2, 3].map((q) => {
            const ry = (q * PI) / 2;
            const dx = Math.sin(ry) * 5.43;
            const dz = Math.cos(ry) * 5.43;
            return (
              <mesh key={q} position={[dx, TABLEAU_Y, dz]} rotation={[0, ry, 0]}>
                <planeGeometry args={[10.4, 5.2]} />
                <meshBasicMaterial map={texTab} color={BLANC} toneMapped={false} />
              </mesh>
            );
          })}
          {spec.k !== "vide" && <Lueur p={[0, TABLEAU_Y, 0]} s={20} c="#FFB02E" o={0.1} />}

          {/* ---------- panneaux d'année */}
          <Panneaux T={T} E={E} />

          {/* ---------- compteur de matchs manqués au-dessus du banc */}
          {T >= E.a3_64 && T < E.a3_64 + 5.8 && (
            <group>
              <mesh position={[-7.5, 7.2, 15.47]} rotation={[0, PI, 0]}>
                <planeGeometry args={[3.7, 2.78]} />
                <meshBasicMaterial map={texManques()} color={BLANC} transparent opacity={k01(T, E.a3_64, E.a3_64 + 0.4) * (1 - k01(T, E.a3_64 + 5.1, E.a3_64 + 5.7))} toneMapped={false} />
              </mesh>
              <Lueur p={[-7.5, 7.2, 14.9]} s={7} c="#FF6A4A" o={0.2 * k01(T, E.a3_64, E.a3_64 + 0.6)} />
            </group>
          )}

          {/* ---------- plaque de date au-dessus du tunnel */}
          {T >= E.a4_plaque - 0.1 && T < E.a5_0 && (
            <group>
              <mesh position={[TUNNEL_X0 + 0.2, 8.5, 0]} rotation={[0, PI / 2, 0]}>
                <planeGeometry args={[7.4, 1.85]} />
                <meshBasicMaterial map={texPlaque("6 OCTOBRE 1993")} color={BLANC} transparent opacity={k01(T, E.a4_plaque, E.a4_plaque + 0.6)} toneMapped={false} />
              </mesh>
              <Lueur p={[TUNNEL_X0 + 1.5, 8.5, 0]} s={14} c="#FFC866" o={0.28 * k01(T, E.a4_plaque, E.a4_plaque + 0.8)} />
            </group>
          )}

          {/* ---------- lueur du tunnel, ombre du père */}
          <TunnelEtPere T={T} E={E} tunnel={h.tunnel} />

          {/* ---------- projecteur de suivi sur le héros */}
          {h.spot > 0.02 && mj && (
            <group>
              <Faisceau p={[mj.p[0], 27.8, mj.p[2]]} dir={[0, -1, 0]} long={27.8} rayon={4.2} c="#FFEBC0" o={0.09 * h.spot} />
              <Tache p={[mj.p[0], 0.14, mj.p[2]]} s={[9, 9]} c="#FFE2A0" o={0.5 * h.spot} />
            </group>
          )}

          {/* ---------- trophées */}
          <Trophees T={T} E={E} />

          {/* ---------- confettis */}
          <Confettis T={T} t0={E.a4_fete} t1={E.a4_fete + 6} />
          <Confettis T={T} t0={E.a4_c1 - 0.2} t1={E.a4_c1 + 1.5} />
          <Confettis T={T} t0={E.a5_72 - 1.5} t1={E.a5_72 + 3} />
          <Confettis T={T} t0={E.a5_v1 - 0.5} t1={E.a5_v3 + 1.2} />

          {/* ---------- ballons */}
          {sc.balles.map((segs, i) => {
            const p = positionBalle(sc, data, segs, T);
            return p ? <Balle key={i} p={p} ry={T * 2} /> : null;
          })}

        </>
      )}

      {/* ---------- personnages (arène et vestiaire) */}
      <Persos
        lieu="arene"
        data={data}
        T={T}
        frame={frame}
        cam={cam}
        teinte={(p) => teintePerso(h, p)}
        retouche={(id, a, tt) => retouche(sc, data, id, a, tt)}
        portee={120}
      />

      {/* ---------- vestiaire (salle séparée) */}
      {cam[2] < -150 && <Vestiaire T={T} E={E} z={z} />}
    </>
  );
};

function teintePerso(h: Humeur, p: V3): Teinte {
  if (p[2] < -150) return [1.12, 1.06, 0.98]; // vestiaire : éclairage de salle blanc chaud
  const base = tn(h, 1.05);
  // dans le tunnel : silhouette de plus en plus sombre
  if (p[0] < -27 && Math.abs(p[2]) < 6) {
    const k = Math.max(0.1, 1 - (-27 - p[0]) / 9);
    return [base[0] * k, base[1] * k, base[2] * k];
  }
  return [Math.max(0.28, base[0]), Math.max(0.28, base[1]), Math.max(0.3, base[2])];
}

// ------------------------------------------------------------------ Panneaux d'année
const Panneaux: React.FC<{ T: number; E: Ev }> = ({ T, E }) => {
  type P = { an: string; pos: V3; allume: number; vis: number };
  const A: P[] = ["1988", "1989", "1990"].map((an, i) => {
    const tOff = [E.a3_p88, E.a3_p89, E.a3_p90][i];
    const vis = k01(T, E.a3_p88 - 2.2 + i * 0.12, E.a3_p88 - 1.9 + i * 0.12) * (1 - k01(T, E.a3_fin - 0.3, E.a3_fin));
    return { an, pos: PANNEAUX[i], allume: 1 - k01(T, tOff, tOff + 0.12), vis };
  });
  const B: P[] = ["1996", "1997", "1998"].map((an, i) => {
    const tOn = [E.a5_p96, E.a5_p97, E.a5_p98][i];
    return { an, pos: PANNEAUX[i], allume: 1, vis: apparition(T, tOn, 0.35) };
  });
  const rendu = (p: P, k: string, ab: number) => {
    if (p.vis < 0.01) return null;
    const s = p.vis < 1 ? 0.7 + 0.3 * p.vis + 0.1 * Math.sin(p.vis * PI) : 1;
    return (
      <group key={k} position={p.pos} scale={[s, s, 1]}>
        <mesh>
          <planeGeometry args={[8.6, 4.3]} />
          <meshBasicMaterial map={texPanneau(p.an, false)} color={BLANC} transparent opacity={p.vis} toneMapped={false} />
        </mesh>
        {p.allume > 0.01 && (
          <mesh position={[0, 0, 0.04]}>
            <planeGeometry args={[8.6, 4.3]} />
            <meshBasicMaterial map={texPanneau(p.an, true)} color={BLANC} transparent opacity={p.vis * p.allume} toneMapped={false} />
          </mesh>
        )}
        {p.allume > 0.01 && <Lueur p={[0, 0, 1.2]} s={14} c="#FFB030" o={0.3 * p.allume * p.vis * ab} />}
      </group>
    );
  };
  return (
    <>
      {A.map((p) => rendu(p, `a${p.an}`, 1))}
      {T > E.a5_0 - 1 && B.map((p) => rendu(p, `b${p.an}`, 1))}
    </>
  );
};

// ------------------------------------------------------------------ Trophées
const Trophees: React.FC<{ T: number; E: Ev }> = ({ T, E }) => {
  const or: Teinte = [1.1, 1.05, 0.9];
  const k = (t0: number) => apparition(T, t0, 0.55);
  const halo = (p: V3, t0: number, t1: number, haut: number, taille = 8) => {
    const o = Math.min(1, k(t0)) * (t1 > 0 ? 1 - k01(T, t1, t1 + 0.6) : 1);
    return o > 0.01 ? <Lueur p={[p[0], haut, p[2]]} s={taille} c="#FFD27A" o={0.5 * o + 0.3 * pulse(T, t0)} /> : null;
  };
  const rookie = T >= E.a3_rookie - 0.1 && T < E.a3_rookie + 3.4;
  const t88 = T >= E.a3_tr1 - 0.1 && T < E.a3_p88 - 6;
  return (
    <>
      {rookie && (
        <>
          <Trophee p={POS_ROOKIE} sorte="boule" k={k(E.a3_rookie) * (1 - k01(T, E.a3_rookie + 3.0, E.a3_rookie + 3.35))} echelle={1.0} teinte={or} pulse={pulse(T, E.a3_rookie)} />
          {halo(POS_ROOKIE, E.a3_rookie, E.a3_rookie + 3.0, hautTrophee(1.0) * 0.72, 6)}
        </>
      )}
      {t88 && [E.a3_tr1, E.a3_tr2].map((t0, i) => (
        <React.Fragment key={i}>
          <Trophee p={POS_TR88[i]} sorte={i ? "boule" : "coupe"} k={k(t0)} echelle={1.1} teinte={or} pulse={pulse(T, t0)} />
          {halo(POS_TR88[i], t0, 0, hautTrophee(1.1) * 0.72, 7)}
        </React.Fragment>
      ))}
      {/* 1991-1993 : trois coupes alignées, puis trois trophées de MVP des Finales */}
      {T >= E.a4_c1 - 0.1 && T < E.a4_fin1 + 1 && [E.a4_c1, E.a4_c2, E.a4_c3].map((t0, i) => (
        <React.Fragment key={i}>
          <Trophee p={POS_COUPES[i]} sorte="coupe" k={k(t0)} echelle={1.25} teinte={or} pulse={pulse(T, t0)} />
          {halo(POS_COUPES[i], t0, 0, hautTrophee(1.25) * 0.72, 8)}
        </React.Fragment>
      ))}
      {T >= E.a4_m1 - 0.1 && T < E.a4_fin1 + 1 && [E.a4_m1, E.a4_m2, E.a4_m3].map((t0, i) => {
        const t1 = [E.a4_b1, E.a4_b2, E.a4_b3][i];
        return (
          <React.Fragment key={i}>
            <Trophee p={POS_MVP[i]} sorte="boule" k={k(t0)} echelle={1.15} teinte={or} pulse={Math.max(pulse(T, t0), pulse(T, t1))} />
            {halo(POS_MVP[i], t0, 0, hautTrophee(1.15) * 0.72, 7 + 5 * pulse(T, t1))}
          </React.Fragment>
        );
      })}
      {/* 1996-1998 : trois trophées de MVP des Finales devant le héros */}
      {T >= E.a5_v1 - 0.1 && T < E.a5_fin + 1 && [E.a5_v1, E.a5_v2, E.a5_v3].map((t0, i) => (
        <React.Fragment key={i}>
          <Trophee p={POS_MVP3[i]} sorte="boule" k={k(t0)} echelle={1.15} teinte={or} pulse={pulse(T, t0)} />
          {halo(POS_MVP3[i], t0, 0, hautTrophee(1.15) * 0.72, 7)}
        </React.Fragment>
      ))}
    </>
  );
};

// ------------------------------------------------------------------ Tunnel : lueur du fond, ombre du père
const TunnelEtPere: React.FC<{ T: number; E: Ev; tunnel: number }> = ({ T, E, tunnel }) => {
  const L = Math.max(0, Math.min(1, (T - E.a4_pere) / 7.5)) * (T < E.a5_0 - 0.6 ? 1 : 0);
  const long = 24 * lisse(L);
  return (
    <>
      <Lueur p={[TUNNEL_X1 + 3, 3.4, 0]} s={20} c="#FFE9C0" o={0.5 * Math.min(1.4, tunnel)} />
      <Lueur p={[TUNNEL_X0 - 8, 3.8, 0]} s={18} c="#FFD590" o={0.2 * tunnel} />
      {L > 0.01 && (
        <group>
          {/* nappe de lumière chaude qui sort du tunnel et l'ombre d'un homme debout dans l'encadrement */}
          <Tache p={[TUNNEL_X0 + 12, 0.15, 0]} s={[26, 8]} c="#FFC878" o={0.38 * Math.min(1, L * 2)} />
          <Ombre x={TUNNEL_X0 + long / 2 - 0.4} z={0} y={0.17} r={0.62} o={0.62} etire={Math.max(0.1, long / 1.24)} angle={PI / 2} />
          <Ombre x={TUNNEL_X0 + long + 0.2} z={0} y={0.17} r={0.62} o={0.62} />
        </group>
      )}
    </>
  );
};

// ------------------------------------------------------------------ Vestiaire
const Vestiaire: React.FC<{ T: number; E: Ev; z: ReturnType<typeof construireArene> }> = ({ T, E, z }) => {
  const n = Math.round(8 * k01(T, E.a5_texte, E.a5_texte + 0.5)) / 8;
  const on = T >= E.a5_vest - 0.1;
  const clign = 0.55 + 0.45 * Math.sin(T * 5);
  return (
    <>
      <Zone g={z.vest} t={[1.0, 0.97, 0.92]} />
      <Zone g={z.vestL} t={[1.3, 1.25, 1.1]} />
      {[-9, 0, 9].map((x) => (
        <Lueur key={x} p={[VX + x, 7.8, VZ]} s={13} c="#FFEBC4" o={0.3} />
      ))}
      <Tache p={[VX, 0.05, VZ]} s={[36, 22]} c="#FFE9C8" o={0.22} />
      {/* plaque de date derrière les casiers */}
      {on && (
        <mesh position={[VX, 7.4, VZ - 9.78]}>
          <planeGeometry args={[9.6, 2.4]} />
          <meshBasicMaterial map={texPlaque("MARS 1995")} color={BLANC} transparent opacity={k01(T, E.a5_vest, E.a5_vest + 0.5)} toneMapped={false} />
        </mesh>
      )}
      {/* téléphone appuyé sur la table basse, écran tourné vers le fond de la salle */}
      <group position={[TEL[0], TEL[1] + 1.3, TEL[2]]} rotation={[-0.32, PI, 0]}>
        <mesh position={[0, 0, 0.05]}>
          <boxGeometry args={[1.3, 2.5, 0.1]} />
          <meshBasicMaterial color="#0A0A0E" />
        </mesh>
        <mesh position={[0, 0, -0.005]} rotation={[0, PI, 0]}>
          <planeGeometry args={[1.2, 2.34]} />
          <meshBasicMaterial map={texTelephone(n)} color={BLANC} toneMapped={false} />
        </mesh>
      </group>
      <Lueur p={[TEL[0], TEL[1] + 1.3, TEL[2] + 0.6]} s={4.2} c="#CFE0FF" o={0.35 * (n > 0 ? 1 : clign)} />
    </>
  );
};
