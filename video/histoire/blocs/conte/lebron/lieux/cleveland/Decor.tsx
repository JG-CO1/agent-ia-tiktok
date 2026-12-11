/**
 * Lieu « cleveland » (vidéo LeBron) — décor dynamique.
 *   Intérieur (caméra près de l'origine) : l'arène bordeaux / or / acier, rampes de lumière, ruban doré, tableau octogonal, foule (assise, debout,
 *   clairsemée), photographes et leurs flashs, projecteurs de suivi, trophées sur socles, coupe fantôme, ballons, personnages.
 *   Ville (caméra à z > 500) : lac, ponts d'acier, tours, arène vue de dehors, neige ou été selon l'époque, foules, bus du défilé, confettis,
 *   trophée qui s'élève en lumière.
 * Cartons (dates, lieux, scores) : incrustations collées à la caméra (toujours lisibles, au-dessus de la zone des sous-titres).
 * Tout est fonction du temps et des instants clés (scénario), jamais du plan : un plan ne règle que la caméra, le brouillard, le ciel et les fondus.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import type { Teinte } from "../../../../avatar";
import { Faisceau, Lueur, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import { entre, lisse } from "../../../../maths";
import { CielDeg, Incrust, PI, Persos, PointsFn, alea, texCielDeg } from "./outils";
import { NB_BAS, NB_HAUT, PHOTOGRAPHES, POS_MVP, POS_ROOKIE, POS_VIDE, RAMPES, RAMPE_Y, TABLEAU_R, TABLEAU_Y, construireArene, hautX, hautY, hautZ, tierX, tierY, tierZ } from "./monde";
import { ARENE_EXT, BUS_PONT_Y, PORTE_X, RUE_Z, VZ, construireBus, construireVille } from "./ville";
import { texCarte, texEcran, texPlaqueAn, texSerie, texStat, type SpecEcran } from "./toile";
import { BUS_Z, ORDRE_RAMPES, busX, scenarioDe, type Scenario } from "./histoire";
import { Balle, SOCLE_H, Socle, Trophee } from "./objets";
import { ancrePos, positionBalle, retouche } from "./persos";

type Ev = Record<string, number>;
const mel = (a: number, b: number, k: number) => a + (b - a) * k;
const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));
const dans = (T: number, a: number, b: number) => T >= a && T < b;
const BLANC = [1.12, 1.12, 1.12] as unknown as THREE.ColorRepresentation;
const pop = (T: number, t0: number, d = 0.5) => (T < t0 ? 0 : Math.min(1, (T - t0) / d));
const pulse = (T: number, t0: number) => (T < t0 ? 0 : Math.exp(-(T - t0) * 2.2));

const CIELS = {
  crepuscule: texCielDeg("cle-crep", ["#1B2A4A", "#3D5478", "#9AA6C0", "#E7B9A0"]),
  nuit: texCielDeg("cle-nuit", ["#04060D", "#0A1226", "#17233F", "#2A3658"]),
  soir: texCielDeg("cle-soir", ["#2A3C78", "#7A6EA8", "#F0A070", "#FFD08A"]),
  jour: texCielDeg("cle-jour", ["#3A74C4", "#6A9ADA", "#B4D0EC", "#F4E8CC"]),
};

// ====================================================================== Humeur de l'arène (lumière, foule) en fonction du temps
type HumeurArene = { lum: number; rampes: number[]; foule: 0 | 1 | 2 | 3; froid: number; ruban: number; flashs: number; spots: Array<[V3, number]>; presse: boolean };
function humeurArene(T: number, E: Ev, sc: Scenario, data: DonneesConte): HumeurArene {
  const lbj = data.acteur("cleveland.lbj", T);
  const pL: V3 = lbj ? lbj.p : [0, 0, 0];
  let h: HumeurArene = { lum: 1, rampes: RAMPES.map(() => 1), foule: 1, froid: 0.15, ruban: 1, flashs: 0.4, spots: [], presse: false };
  const R = (v: number) => RAMPES.map(() => v);
  const acclame = (a: number, b: number) => (dans(T, a, b) ? 2 : 1);
  const d25 = E.cle_25 - 0.85;
  const d48 = E.cle_48plan + 1.3;
  const f0 = E.cle_25d + 0.3;
  if (T < E.cle_repond) h = { ...h, lum: 0.78, rampes: R(0.5), flashs: 1, spots: [[pL, 1]], presse: true, froid: 0.25 };
  else if (T < E.cle_rookie) h = { ...h, foule: acclame(d25 + 0.6, E.cle_rookie) as 1 | 2, flashs: 0.5, ruban: 1 + 0.4 * pulse(T, d25 + 0.6) };
  else if (T < E.cle_leve) h = { ...h, lum: 0.8, rampes: R(0.5), spots: [[[POS_ROOKIE[0], 0, POS_ROOKIE[2]], k01(T, E.cle_rookie + 0.2, E.cle_rookie + 0.8)]], foule: acclame(E.cle_rookie_txt, E.cle_rookie_txt + 2.4) as 1 | 2, froid: 0.05, flashs: 0.5 };
  else if (T < E.cle_annees) h = { ...h, foule: 2, flashs: 1, froid: 0.0, ruban: 1.3 };
  else if (T < E.cle_2007) h = { ...h, foule: (dans(T, E.cle_annees + 3.4, E.cle_passe) || dans(T, E.cle_distribue + 1.2, E.cle_rebond + 0.4) ? 2 : 1) as 1 | 2, flashs: 0.45 };
  else if (T < E.cle_detroit) h = { ...h, lum: 1.06, foule: 2, flashs: 1, froid: 0.05, ruban: 1.2 + 0.25 * Math.sin(T * 6) };
  else if (T < E.cle_finale) h = { ...h, lum: 0.96, foule: (dans(T, d48 + 0.6, E.cle_25d) || T > f0 + 1.1 ? 2 : 1) as 1 | 2, flashs: 0.6, froid: 0.2, ruban: 1 + 0.4 * pulse(T, d48 + 0.6) + 0.4 * pulse(T, f0 + 1.1) };
  else if (T < E.cle_defaite) h = { ...h, lum: 0.86, rampes: R(0.85), foule: 1, froid: 0.65, flashs: 0.15, ruban: 0.75 };
  else if (T < E.cle_mvp) {
    const k = k01(T, E.cle_defaite + 0.1, E.cle_defaite + 1.4);
    h = { ...h, lum: mel(0.8, 0.55, k), rampes: R(mel(0.7, 0.4, k)), foule: T < E.cle_defaite + 0.35 ? 1 : 3, froid: 0.8, flashs: 0, ruban: 0.45, spots: [[pL, k01(T, E.cle_defaite + 0.6, E.cle_defaite + 1.6) * 0.8]] };
  } else if (T < E.cle_echappe) {
    const s1 = pop(T, E.cle_2009, 0.4);
    const s2 = pop(T, E.cle_2010, 0.4);
    h = { ...h, lum: 0.6, rampes: R(0.32), foule: (T > E.cle_2009 + 0.3 && T < E.cle_2010 + 3.0 ? 2 : 1) as 1 | 2, froid: 0.0, flashs: 0.7, ruban: 0.8, spots: [[[POS_MVP[0][0], 0, POS_MVP[0][2]], s1], [[POS_MVP[1][0], 0, POS_MVP[1][2]], s2]] };
  } else if (T < E.cle_sombre) h = { ...h, lum: 0.42, rampes: R(0.2), foule: 3, froid: 0.55, flashs: 0, ruban: 0.25, spots: [[[POS_VIDE[0], 0, POS_VIDE[2]], 1], [pL, 0.35]] };
  else if (T < E.cle_s5) {
    const r = RAMPES.map((_, j) => 1 - k01(T, E.cle_sombre + 0.25 + ORDRE_RAMPES.indexOf(j) * 0.22, E.cle_sombre + 0.4 + ORDRE_RAMPES.indexOf(j) * 0.22));
    const m = r.reduce((s, x) => s + x, 0) / r.length;
    h = { ...h, lum: 0.5 + 0.45 * m, rampes: r, foule: 3, froid: 0.6, flashs: 0, ruban: 0.2 + 0.55 * m, spots: [[pL, 0.95 * (1 - m)]] };
  } else if (T < E.cle_perd) h = { ...h, foule: 2, flashs: 0.6, froid: 0.15 };
  else h = { ...h, lum: 0.82, rampes: R(0.8), foule: 1, froid: 0.7, flashs: 0.15, ruban: 0.6 };
  return h;
}
const tn = (h: HumeurArene, k = 1, extra: Teinte = [1, 1, 1]): Teinte => {
  const m = h.rampes.reduce((s, x) => s + x, 0) / h.rampes.length;
  const L = h.lum * k * (0.35 + 0.65 * Math.max(m, 0.15));
  return [L * (1.02 - 0.12 * h.froid) * extra[0], L * (1.0 - 0.02 * h.froid) * extra[1], L * (0.96 + 0.16 * h.froid) * extra[2]];
};

function specEcran(T: number, E: Ev): SpecEcran {
  const d25 = E.cle_25 - 0.85;
  if (dans(T, d25 + 0.6, E.cle_rookie + 0.5)) return { k: "nombre", main: "25", sub: "PTS" };
  if (dans(T, E.cle_2007, E.cle_detroit)) return { k: "an", main: "2007" };
  if (dans(T, E.cle_48, E.cle_finale)) return { k: "nombre", main: "48", sub: "PTS" };
  if (dans(T, E.cle_p1, E.cle_defaite + 0.4)) {
    const n = T >= E.cle_p4 ? 4 : T >= E.cle_p3 ? 3 : T >= E.cle_p2 ? 2 : 1;
    return { k: "serie", a: 0, b: n, col: "#3A3F4A" };
  }
  if (dans(T, E.cle_2015, E.cle_fin5a)) return { k: "an", main: "2015" };
  return { k: "vide" };
}

// ====================================================================== Cartons (incrustations)
type Carte = { t0: number; t1: number; tex: THREE.Texture; x?: number; y: number; w: number; h: number };
const ECR = 1920 / 1080;
function cartes(T: number, E: Ev): Carte[] {
  const d25 = E.cle_25 - 0.85;
  const C = (titre: string, t0: number, t1: number, y: number, w: number, ratio = 5.2, sous = ""): Carte => ({ t0, t1, tex: texCarte(titre, sous, ratio), y, w, h: (w * ECR) / ratio });
  const serie = T >= E.cle_p4 ? 4 : T >= E.cle_p3 ? 3 : T >= E.cle_p2 ? 2 : 1;
  return [
    C("29 OCTOBRE 2003", E.cle_date1, E.cle_match + 1.3, 0.3, 0.56),
    { t0: d25 + 0.6, t1: E.cle_rookie + 0.35, tex: texStat("25", "PTS"), y: 0.27, w: 0.3, h: (0.3 * ECR) / 2 },
    C("ROOKIE OF THE YEAR", E.cle_rookie_txt, E.cle_leve + 0.7, 0.3, 0.6),
    C("2007 — FINALES NBA", E.cle_2007 + 0.05, E.cle_franchise + 0.9, 0.3, 0.6),
    { t0: E.cle_48, t1: E.cle_25d + 0.3, tex: texStat("48", "PTS"), y: 0.27, w: 0.3, h: (0.3 * ECR) / 2 },
    { t0: E.cle_p1 - 0.25, t1: E.cle_defaite + 0.35, tex: texSerie(0, serie), y: 0.29, w: 0.28, h: (0.28 * ECR) / (1024 / 384) },
    C("2014 — CLEVELAND", E.cle_2014, E.cle_accueil - 0.3, 0.12, 0.6),
    C("2015 — FINALES NBA", E.cle_2015, E.cle_fin5a - 0.25, 0.3, 0.6),
    C("52 ANS", E.cle_52, E.cle_bus - 0.3, 0.2, 0.42, 3),
    C("2016 — RETOUR À LA MAISON", E.cle_maison + 0.1, E.cle_fin + 0.2, 0.3, 0.76, 7),
  ];
}
const Cartons: React.FC<{ e: EtatConte; T: number; E: Ev }> = ({ e, T, E }) => (
  <>
    {cartes(T, E).map((c, i) => {
      if (T < c.t0 - 0.01 || T > c.t1) return null;
      const o = k01(T, c.t0, c.t0 + 0.35) * (1 - k01(T, c.t1 - 0.35, c.t1));
      const s = 0.94 + 0.06 * k01(T, c.t0, c.t0 + 0.5);
      return <Incrust key={i} e={e} tex={c.tex} x={c.x ?? 0} y={c.y} w={c.w * s} h={c.h * s} o={o} />;
    })}
  </>
);

// ====================================================================== Particules
/** Étincelles d'appareils photo dans les gradins (deux anneaux). */
function FlashsGradins({ T, n, rythme }: { T: number; n: number; rythme: number }) {
  if (rythme <= 0.01) return null;
  return (
    <PointsFn n={n} T={T} taille={1.5} couleur="#FFFFFF" opacite={0.9} fn={(i, t, o) => {
      const cad = 0.4 + alea(i * 3.1) * 1.4 * rythme;
      const ph = (((t * cad + alea(i * 7.7)) % 1) + 1) % 1;
      if (ph > 0.06) return false;
      const haut = alea(i * 9.1) < 0.45;
      const r = Math.floor(alea(i * 5.3) * (haut ? NB_HAUT : NB_BAS));
      const hx = (haut ? hautX(r) : tierX(r)) + 0.5;
      const hz = (haut ? hautZ(r) : tierZ(r)) + 0.5;
      const y = (haut ? hautY(r) : tierY(r)) + 2.0;
      const u = alea(i * 11.9) * 2 - 1;
      const cote = i % 4;
      if (cote === 0) { o[0] = u * hx; o[1] = y; o[2] = -hz; }
      else if (cote === 1) { o[0] = u * hx; o[1] = y; o[2] = hz; }
      else if (cote === 2) { o[0] = hx; o[1] = y; o[2] = u * hz; }
      else { o[0] = -hx; o[1] = y; o[2] = u * hz; }
      return true;
    }} />
  );
}
/** Neige qui tombe autour de la caméra. */
const Neige: React.FC<{ T: number; cam: V3; o: number }> = ({ T, cam, o }) => (
  <PointsFn n={420} T={T} taille={0.55} couleur="#F4F8FF" opacite={o} additif={false} fn={(i, t, out) => {
    const R = 70;
    const x0 = (alea(i * 1.37) * 2 - 1) * R;
    const z0 = (alea(i * 2.91) * 2 - 1) * R;
    const v = 1.6 + alea(i * 4.3) * 1.4;
    const H = 60;
    const y = H - ((((alea(i * 5.7) * H + t * v) % H) + H) % H);
    out[0] = cam[0] + x0 + Math.sin(t * 0.7 + i) * 1.2;
    out[1] = cam[1] - 22 + y;
    out[2] = cam[2] + z0 + Math.cos(t * 0.5 + i * 1.3) * 1.2;
    return true;
  }} />
);
/** Confettis bordeaux, or et blancs qui tombent en boucle dans une boîte. */
const Confettis: React.FC<{ T: number; c: V3; R: [number, number, number]; o: number; n?: number; vitesse?: number }> = ({ T, c, R, o, n = 160, vitesse = 3.2 }) => {
  if (o < 0.01) return null;
  const f = (col: string, gr: number, taille: number) => (
    <PointsFn n={n} T={T} taille={taille} couleur={col} opacite={0.95 * o} additif={false} fn={(i, t, out) => {
      const H = R[1];
      const v = vitesse * (0.7 + alea(i + gr) * 0.6);
      const y = H - ((((alea(i * 3.3 + gr) * H + t * v) % H) + H) % H);
      out[0] = c[0] + (alea(i * 1.7 + gr) * 2 - 1) * R[0] + Math.sin(t * 2.3 + i) * 1.0;
      out[1] = c[1] + y;
      out[2] = c[2] + (alea(i * 2.9 + gr) * 2 - 1) * R[2] + Math.cos(t * 1.9 + i) * 1.0;
      return true;
    }} />
  );
  return (
    <>
      {f("#8A1F35", 1, 0.55)}
      {f("#F2C450", 2, 0.5)}
      {f("#FFFFFF", 3, 0.42)}
    </>
  );
};

// ====================================================================== Monde
export const MondeCleveland: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const sc: Scenario = scenarioDe(data.mot);
  const E = sc.ev;
  const ville = e.cam.pos[2] > 500;
  return (
    <>
      {ville ? <Ville e={e} T={T} frame={frame} data={data} sc={sc} /> : <Arene e={e} T={T} frame={frame} data={data} sc={sc} />}
      <Cartons e={e} T={T} E={E} />
    </>
  );
};

// ---------------------------------------------------------------------- Intérieur
const Arene: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte; sc: Scenario }> = ({ e, T, frame, data, sc }) => {
  const z = useMemo(() => construireArene(), []);
  const E = sc.ev;
  const h = humeurArene(T, E, sc, data);
  const cam = e.cam.pos;
  const spec = specEcran(T, E);
  const texE = texEcran(spec);
  const oui = (x: number) => x > 0.02;
  const ap = TABLEAU_R * Math.cos(PI / 8) + 0.03;
  const cote = 2 * TABLEAU_R * Math.sin(PI / 8);
  return (
    <>
      <Zone g={z.sol} t={tn(h, 1.0)} />
      <Zone g={z.gradins} t={tn(h, 0.85)} />
      <Zone g={z.mur} t={tn(h, 0.8)} />
      <Zone g={z.acier} t={tn(h, 0.9)} />
      <Zone g={z.tableau} t={tn(h, 1.0)} />
      <Zone g={z.tableauL} t={[1.25 * h.ruban, 1.08 * h.ruban, 0.75 * h.ruban]} />
      <Zone g={z.ruban} t={[1.3 * h.ruban, 1.12 * h.ruban, 0.8 * h.ruban]} />
      {h.presse && <Zone g={z.presse} t={tn(h, 1.1)} />}
      {h.foule === 1 && <Zone g={z.foule} t={tn(h, 0.92)} />}
      {h.foule === 2 && <Zone g={Math.floor(T * 4.4) % 2 ? z.foule : z.foule2} t={tn(h, 0.95)} />}
      {h.foule === 3 && <Zone g={z.foule3} t={tn(h, 0.92)} />}
      {z.rampes.map((g, i) => (
        <Zone key={i} g={g} t={[0.16 + 1.15 * h.rampes[i], 0.18 + 1.18 * h.rampes[i], 0.22 + 1.25 * h.rampes[i]]} />
      ))}
      {/* rampes : halos et nappes de lumière froide sur le parquet */}
      {RAMPES.map(([x0, x1, z0, z1], i) => {
        const L = h.rampes[i];
        if (!oui(L)) return null;
        const cx = (x0 + x1) / 2;
        const cz = (z0 + z1) / 2;
        const long = Math.max(x1 - x0, z1 - z0);
        return (
          <group key={i}>
            <Lueur p={[cx, RAMPE_Y - 0.3, cz]} s={long * 0.9} c="#EAF2FF" o={0.32 * L} />
            <Faisceau p={[cx, RAMPE_Y - 0.2, cz]} dir={[-cx * 0.012, -1, -cz * 0.02]} long={27} rayon={long * 0.32} c="#E4EEFF" o={0.035 * L} />
            <Tache p={[cx * 0.75, 0.12, cz * 0.75]} s={[long * 1.3, 18]} c="#EEF4FF" o={0.16 * L} />
          </group>
        );
      })}
      {/* ruban : lueur dorée */}
      {h.ruban > 0.3 && [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([sx, sz], i) => (
        <Lueur key={i} p={[sx * 36, 10, sz * 25]} s={30} c="#F2C450" o={0.07 * h.ruban} />
      ))}
      {/* tableau octogonal : huit écrans */}
      {Array.from({ length: 8 }, (_, k) => {
        const phi = ((k + 0.5) * PI) / 4;
        return (
          <mesh key={k} position={[Math.cos(phi) * ap, TABLEAU_Y, Math.sin(phi) * ap]} rotation={[0, Math.atan2(Math.cos(phi), Math.sin(phi)), 0]}>
            <planeGeometry args={[cote * 0.96, 6.3]} />
            <meshBasicMaterial map={texE} color={BLANC} toneMapped={false} />
          </mesh>
        );
      })}
      {spec.k !== "vide" && <Lueur p={[0, TABLEAU_Y, 0]} s={22} c="#F2C450" o={0.12} />}
      {/* poussière lumineuse */}
      <PointsFn n={80} T={T} taille={0.2} couleur="#F4F6FF" opacite={0.45 * Math.min(1, h.lum)} fn={(i, t, o) => {
        o[0] = (alea(i * 3.7) * 2 - 1) * 24 + Math.sin(t * 0.3 + i) * 0.6;
        o[1] = 2 + (((alea(i * 5.9) * 22 + t * 0.35) % 22) + 22) % 22;
        o[2] = (alea(i * 8.3) * 2 - 1) * 12 + Math.cos(t * 0.27 + i) * 0.6;
        return true;
      }} />
      {h.foule !== 3 && h.lum > 0.45 && <FlashsGradins T={T} n={90} rythme={h.flashs} />}
      {/* flashs des photographes (pression) */}
      {h.presse && PHOTOGRAPHES.map((p, i) => {
        const ph = ((T * (1.3 + alea(i * 2.1) * 1.6) + alea(i * 5.5)) % 1 + 1) % 1;
        const o = ph < 0.08 ? 1 - ph / 0.08 : 0;
        return o > 0.02 ? <Lueur key={i} p={[p[0] * 0.92, p[1] + 0.1, p[2] * 0.92 + 0.0]} s={3.6} c="#FFFFFF" o={0.95 * o} /> : null;
      })}
      {/* projecteurs de suivi */}
      {h.spots.map(([p, o], i) =>
        o > 0.02 ? (
          <group key={i}>
            <Faisceau p={[p[0], 27.2, p[2]]} dir={[0, -1, 0]} long={27.2} rayon={3.8} c="#FFF2D8" o={0.1 * o} />
            <Tache p={[p[0], 0.13, p[2]]} s={[8, 8]} c="#FFEBC4" o={0.55 * o} />
          </group>
        ) : null,
      )}
      <TropheesArene T={T} E={E} />
      {/* ballons */}
      {sc.balles.map((segs, i) => {
        const p = positionBalle(sc, data, segs, T);
        return p ? <Balle key={i} p={p} ry={T * 2} /> : null;
      })}
      <Persos lieu="cleveland" data={data} T={T} frame={frame} cam={cam} teinte={() => { const t = tn(h, 1.08); return [Math.max(0.3, t[0]), Math.max(0.3, t[1]), Math.max(0.32, t[2])]; }} retouche={(id, a, tt) => retouche(sc, data, id, a, tt)} portee={110} />
    </>
  );
};

const TropheesArene: React.FC<{ T: number; E: Ev }> = ({ T, E }) => {
  const out: React.ReactNode[] = [];
  // meilleur débutant
  if (dans(T, E.cle_rookie, E.cle_leve)) {
    const k = pop(T, E.cle_rookie + 0.5, 0.55);
    out.push(<Socle key="sr" p={POS_ROOKIE} />);
    out.push(<Trophee key="tr" p={[POS_ROOKIE[0], SOCLE_H + 0.08, POS_ROOKIE[2]]} sorte="debutant" k={k} echelle={1.25} pulse={pulse(T, E.cle_rookie + 0.5) + 0.6 * pulse(T, E.cle_rookie_txt)} ry={T * 0.4} />);
    if (k > 0.01) out.push(<Lueur key="lr" p={[POS_ROOKIE[0], SOCLE_H + 2.2, POS_ROOKIE[2]]} s={5 + 3 * pulse(T, E.cle_rookie_txt)} c="#FFD27A" o={0.45 * k} />);
  }
  // meilleur joueur 2009 et 2010
  if (dans(T, E.cle_mvp, E.cle_echappe)) {
    [E.cle_2009, E.cle_2010].forEach((t0, i) => {
      const k = pop(T, t0, 0.5);
      const p = POS_MVP[i];
      out.push(<Socle key={`sm${i}`} p={p} plaque={texPlaqueAn(i ? "2010" : "2009")} o={0.35 + 0.65 * Math.max(k, 0.3)} />);
      out.push(<Trophee key={`tm${i}`} p={[p[0], SOCLE_H + 0.08, p[2]]} sorte="joueur" k={k} echelle={1.25} pulse={pulse(T, t0)} ry={0.3 * (i ? -1 : 1)} />);
      if (k > 0.01) out.push(<Lueur key={`lm${i}`} p={[p[0], SOCLE_H + 2.5, p[2]]} s={6 + 6 * pulse(T, t0)} c="#FFD27A" o={0.5 * k} />);
    });
  }
  // le titre qui échappe : socle vide, coupe fantôme qui s'efface
  if (dans(T, E.cle_echappe, E.cle_sombre + 0.4)) {
    const o = 0.42 * (1 - k01(T, E.cle_fantome - 0.4, E.cle_fantome + 0.6)) * (0.85 + 0.15 * Math.sin(T * 5));
    out.push(<Socle key="sv" p={POS_VIDE} />);
    out.push(<Trophee key="tv" p={[POS_VIDE[0], SOCLE_H + 0.08, POS_VIDE[2]]} sorte="coupe" echelle={1.15} opacite={o} teinte={1.3} />);
    if (o > 0.02) out.push(<Lueur key="lv" p={[POS_VIDE[0], SOCLE_H + 1.8, POS_VIDE[2]]} s={5} c="#FFE6A8" o={o * 0.6} />);
  }
  return <>{out}</>;
};

// ---------------------------------------------------------------------- Ville
type Moment = "crepuscule" | "nuit" | "soir" | "jour";
const Ville: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte; sc: Scenario }> = ({ e, T, frame, data, sc }) => {
  const z = useMemo(() => construireVille(), []);
  const bus = useMemo(() => construireBus(), []);
  const E = sc.ev;
  const cam = e.cam.pos;
  const m: Moment = T < E.cle_sud ? "crepuscule" : T < E.cle_s5 ? "nuit" : T < E.cle_52plan ? "soir" : "jour";
  const hiver = m === "crepuscule" || m === "nuit";
  // lumière générale des surfaces
  const L: Record<Moment, Teinte> = { crepuscule: [0.86, 0.88, 1.0], nuit: [0.36, 0.4, 0.56], soir: [1.08, 0.9, 0.82], jour: [1.06, 1.04, 1.0] };
  const base = L[m];
  const t = (k: number, x: Teinte = [1, 1, 1]): Teinte => [base[0] * k * x[0], base[1] * k * x[1], base[2] * k * x[2]];
  const sol: Teinte = hiver ? t(1.12, [1, 1.02, 1.06]) : t(0.62, [1, 1, 0.97]);
  const eau: Teinte = hiver ? t(0.78, [0.92, 0.98, 1.08]) : m === "soir" ? t(0.95, [1.2, 0.95, 0.88]) : t(0.9, [0.85, 1.0, 1.12]);
  const fen = m === "jour" ? 0 : m === "soir" ? 0.75 : m === "crepuscule" ? 1.0 : 1.25;
  const lamp = m === "jour" ? 0.15 : m === "soir" ? 0.9 : 1.2;
  // façade de l'arène : allumée au crépuscule, s'éteint dans la nuit, se rallume en 2014
  let arL = 1;
  if (m === "nuit") arL = 1 - k01(T, E.cle_sud + 0.5, E.cle_sud + 2.4) * 0.94;
  if (m === "soir") arL = 0.12 + 1.0 * k01(T, E.cle_rallume, E.cle_rallume + 0.8);
  if (m === "jour") arL = 0.7;
  const ciel = CIELS[m];
  const placeOn = m === "soir";
  const rueOn = m === "jour";
  const anim = Math.floor(T * 4.2) % 2 === 1;
  const bx = busX(E, T);
  const acier: Teinte = t(1.0);
  return (
    <>
      <CielDeg cam={cam} tex={ciel} y={150} />
      <Zone g={z.sol} t={sol} />
      <Zone g={z.eau} t={eau} />
      {hiver && <Zone g={z.glace} t={t(1.05)} />}
      {hiver && <Zone g={z.neige} t={t(1.12)} />}
      {!hiver && <Zone g={z.parcs} t={t(m === "soir" ? 0.85 : 0.95)} />}
      <Zone g={z.bati} t={t(hiver ? 0.92 : 0.95)} />
      {fen > 0.01 && <Zone g={z.fenetres} t={[1.2 * fen, 1.05 * fen, 0.75 * fen]} />}
      <Zone g={z.acier} t={acier} />
      <Zone g={z.rouille} t={t(1.0)} />
      <Zone g={z.arene} t={t(0.95)} />
      <Zone g={z.areneL} t={[0.25 + 1.1 * arL, 0.22 + 0.95 * arL, 0.2 + 0.6 * arL]} />
      <Zone g={z.lampes} t={[0.3 + 1.0 * lamp, 0.28 + 0.9 * lamp, 0.25 + 0.6 * lamp]} />
      {placeOn && <Zone g={T > E.cle_accueil + 0.3 && anim ? z.placeB : z.placeA} t={t(0.95)} />}
      {rueOn && <Zone g={T > E.cle_rue - 0.3 && anim ? z.rueB : z.rueA} t={t(0.95)} />}
      {/* lueurs de l'arène (bandeau or) */}
      {arL > 0.05 && (
        <>
          <Lueur p={[(ARENE_EXT.x0 + ARENE_EXT.x1) / 2, ARENE_EXT.h - 3.8, ARENE_EXT.z0 - 3]} s={70} c="#F2C450" o={0.16 * arL} />
          <Lueur p={[PORTE_X, 4, ARENE_EXT.z0 - 6]} s={26} c="#FFE2A8" o={0.25 * arL} />
          {m !== "jour" && <Tache p={[PORTE_X, 0.1, ARENE_EXT.z0 - 14]} s={[80, 30]} c="#FFD890" o={0.22 * arL} />}
        </>
      )}
      {/* lampadaires : halos la nuit */}
      {lamp > 0.6 && m !== "jour" && <Lampions T={T} cam={cam} o={lamp} />}
      {hiver && <Neige T={T} cam={cam} o={m === "nuit" ? 0.7 : 0.85} />}
      {/* défilé : bus, confettis, trophée qui s'élève */}
      {m === "jour" && (
        <>
          <mesh geometry={bus} position={[bx, 0, BUS_Z]}>
            <meshBasicMaterial vertexColors color={new THREE.Color(base[0], base[1], base[2])} />
          </mesh>
          <Confettis T={T} c={[cam[0] + 10, 0, RUE_Z]} R={[45, 34, 18]} o={k01(T, E.cle_rue - 0.4, E.cle_rue + 0.4)} n={200} />
          <Envol T={T} E={E} data={data} sc={sc} />
        </>
      )}
      <Persos lieu="cleveland" data={data} T={T} frame={frame} cam={cam} teinte={() => (m === "nuit" ? [0.55, 0.58, 0.72] : t(1.05))} retouche={(id, a, tt) => retouche(sc, data, id, a, tt)} portee={150} />
    </>
  );
};

/** Halos des lampadaires proches de la caméra (avenue et route du sud). */
const Lampions: React.FC<{ T: number; cam: V3; o: number }> = ({ cam, o }) => {
  const pts: V3[] = [];
  for (let x = -50; x <= 220; x += 16) {
    pts.push([x + 1.35, 7.0, RUE_Z - 11.2]);
    pts.push([x + 9.35, 7.0, RUE_Z + 11.2]);
  }
  for (let zz = VZ + 50; zz <= VZ + 900; zz += 22) {
    pts.push([150 - 8 + 1.35, 7.0, zz]);
    pts.push([150 + 7 + 1.35, 7.0, zz + 11]);
  }
  return (
    <>
      {pts
        .filter((p) => Math.hypot(p[0] - cam[0], p[2] - cam[2]) < 260)
        .map((p, i) => (
          <Lueur key={i} p={p} s={6} c="#FFD890" o={0.5 * Math.min(1, o)} />
        ))}
    </>
  );
};

/** Le trophée quitte les mains de LeBron, s'élève et devient une lumière. */
const Envol: React.FC<{ T: number; E: Ev; data: DonneesConte; sc: Scenario }> = ({ T, E, data }) => {
  if (T < E.cle_envol) return null;
  const a = data.acteur("cleveland.lbj", E.cle_envol);
  if (!a) return null;
  const h0 = ancrePos(a, "haut", E.cle_envol, 2.6, 0);
  const u = T - E.cle_envol;
  const y = h0[1] - 0.2 + 2.4 * Math.pow(u, 1.45);
  const x = h0[0] + 0.25 * u;
  const zz = h0[2];
  const ech = 0.66 + 0.09 * u;
  const lum = k01(T, E.cle_envol + 0.6, E.cle_fin);
  return (
    <>
      <Trophee p={[x, y, zz]} sorte="coupe" echelle={ech} teinte={1 + 0.9 * lum} ry={u * 0.8} opacite={1 - 0.6 * k01(T, E.cle_fin - 1.2, E.cle_fin)} />
      <Lueur p={[x, y + 1.9 * ech, zz]} s={3 + 46 * lum * lum} c="#FFF0C8" o={0.35 + 0.6 * lum} />
      <Lueur p={[x, y + 1.9 * ech, zz]} s={1.5 + 10 * lum} c="#FFFFFF" o={0.5 + 0.5 * lum} />
      {lum > 0.15 && [0, 1, 2, 3, 4, 5].map((i) => (
        <Faisceau key={i} p={[x, y + 1.9 * ech, zz]} dir={[Math.cos((i * PI) / 3 + u * 0.3), -0.25, Math.sin((i * PI) / 3 + u * 0.3)]} long={14 + 20 * lum} rayon={1.2 + 2 * lum} c="#FFE9B8" o={0.06 * lum} />
      ))}
    </>
  );
};

export { BUS_PONT_Y };
