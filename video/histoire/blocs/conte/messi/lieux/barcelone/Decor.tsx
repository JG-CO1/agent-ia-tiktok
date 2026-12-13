/**
 * Lieu « barcelone » (vidéo Messi, scène 2) — décor dynamique. Le plan choisit son décor par `e.ambiance` = « <décor>:<groupe>:<options> » :
 *   océan (jour / soir), terrain d'entraînement (jour, semaines qui passent, décembre, nuit), salle de restaurant, stade de l'équipe première (nuit).
 * Seul le décor demandé est dessiné (rendu logiciel rapide). Le ballon (`commun/ballon`) apparaît dans chaque décor de terrain : conduite de balle,
 * passes, jongles, tir au but, ballon sous le bras, ballon au pied du lit, ballon qui roule vers les pieds du débutant.
 * Textes à l'écran (et SEULEMENT ceux-là) : « BARCELONE », « DÉCEMBRE 2000 », « 10 MIN », « 14 DÉCEMBRE 2000 » (sur la serviette), « 13 ANS »,
 * « 16 OCTOBRE 2004 », « 82' ».
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import type { Teinte } from "../../../../avatar";
import { Bloc } from "../../../../avatar";
import { Ciel, Faisceau, Lueur, Ombre, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import type { Acteur } from "../../../../ville/foule";
import { Ballon, R_BALLON } from "../../commun/ballon";
import { CielDeg, Incrust, PointsFn, Persos, Titre, alea, dans, devant, k01, melT, mul, rr, POLICE, texCielDeg, texDyn, texture, type Retouche } from "./outils";
import { construireAvion, construireOcean, construireSalle, construireTerrain, ECRAN, FEN_X, FEN_Y0, ETAGE, HX, MASIA, MASIA_D, PX, PZ, SERV, SERV_T, SIEGES, STYLE_BARCA, TABLE_H, type ZonesOcean, type ZonesSalle, type ZonesTerrain } from "./monde";
import { BUT_DL, BUT_H, cages, coins, construireStade, dessinerFoule, geoFilet, terrain, type ZonesStade } from "./stade";
import { Batisseur } from "../../../../geo";
import { possessionsMatch, possessionsStade, type Possession } from "./histoire";
import { avionPos } from "./avion";
import { poseApplaudit, poseAssisInquiet, poseAttable, poseBrasCroises, poseConduite, poseEchauffe, poseEcrit, poseFenetre, poseFrappe, poseHanches, poseMenton, poseValise } from "./poses";

type Ev = Record<string, number>;
const PI = Math.PI;
const LIEU = "barcelone";

// ------------------------------------------------------------------ géométries (construites une fois)
let cOcean: ZonesOcean | null = null;
let cAvion: THREE.BufferGeometry | null = null;
let cTerrain: ZonesTerrain | null = null;
let cSalle: ZonesSalle | null = null;
let cStade: (ZonesStade & { sol: THREE.BufferGeometry; lignes: THREE.BufferGeometry; cages: THREE.BufferGeometry; ville: THREE.BufferGeometry }) | null = null;
const stade = () =>
  (cStade ??= (() => {
    const z = construireStade(STYLE_BARCA);
    const sol = new Batisseur(false);
    const li = new Batisseur(false);
    const st = new Batisseur(false);
    terrain(sol, li, PX, PZ, ["#3F8F3A", "#4C9E44", "#3A8236"], 8, 8);
    cages(st, PX);
    coins(st, PX, PZ, "#E8B83A");
    // bancs de touche (côté −z)
    for (const x of [-14, 14]) {
      st.boite([x, 0.6, -PZ - 7.2], [10, 1.2, 1.2], "#2A2E3A");
      st.boite([x, 3.4, -PZ - 7.4], [10.6, 0.2, 3.2], "#9FB4D8");
      st.boite([x, 1.9, -PZ - 8.9], [10.6, 3.8, 0.2], "#24407F");
    }
    // ville la nuit autour du stade (blocs sombres, fenêtres allumées)
    const vi = new Batisseur(false);
    for (let k = 0; k < 120; k++) {
      const u = (k / 120) * 2 * PI;
      const r = 210 + alea(k * 3.3) * 160;
      const x = Math.cos(u) * r * 1.2;
      const zz = Math.sin(u) * r;
      const h = 8 + alea(k * 1.7) * 30;
      vi.dans([x, 0, zz], -u, () => {
        vi.boite([0, h / 2, 0], [14 + alea(k) * 14, h, 12], "#141827");
        for (let f = 0; f < 6; f++) if (alea(k * 7 + f) > 0.45) vi.boite([(alea(k * 11 + f) - 0.5) * 12, 2 + alea(k * 13 + f) * (h - 3), 6.1], [1.2, 1.0, 0.1], "#FFD58A", undefined, 1.6);
      });
    }
    vi.quad([-900, -0.2, -900], [-900, -0.2, 900], [900, -0.2, 900], [900, -0.2, -900], "#0C0F18");
    return { ...z, sol: sol.construire(), lignes: li.construire(), cages: st.construire(), ville: vi.construire() };
  })());

// ------------------------------------------------------------------ textures
const texFoule = (cle: string, maillots: string[], fond: string, bras: boolean) => texture(`foule-${cle}`, 1024, 512, (c) => dessinerFoule(c, maillots, fond, bras, cle.length), true);
const texMaille = () =>
  texture(
    "maille-barcelone",
    64,
    64,
    (c) => {
      c.clearRect(0, 0, 64, 64);
      c.strokeStyle = "rgba(255,255,255,0.85)";
      c.lineWidth = 5;
      c.strokeRect(0, 0, 64, 64);
    },
    true,
  );
const Filets: React.FC<{ hx: number; T: number; tf: number; sg?: number }> = ({ hx, T, tf }) => {
  const g = useMemo(() => [geoFilet(hx, -1), geoFilet(hx, 1)], [hx]);
  const tau = T - tf;
  const sw = tau > 0 && tau < 1.2 ? Math.sin(tau * 15) * Math.exp(-tau * 3.2) : 0;
  return (
    <>
      {g.map((geo, i) => (
        <group key={i} position={i === 1 ? [hx, 0, 0] : [0, 0, 0]} scale={i === 1 ? [1 + sw * 0.18, 1 + sw * 0.05, 1] : [1, 1, 1]}>
          <mesh geometry={geo} position={i === 1 ? [-hx, 0, 0] : [0, 0, 0]} renderOrder={5}>
            <meshBasicMaterial map={texMaille()} transparent depthWrite={false} side={THREE.DoubleSide} color="#FFFFFF" />
          </mesh>
        </group>
      ))}
    </>
  );
};

// ------------------------------------------------------------------ ballon : possessions, conduite, passes
const piedDevant = (a: Acteur, T: number, conduite = true): V3 => {
  const av = conduite ? 0.85 + 0.35 * Math.abs(Math.sin(T * 6.5)) : 0.85;
  return devant(a, [0.1, R_BALLON / a.echelle, av]);
};
function balleParPossession(T: number, P: Possession[], data: DonneesConte): V3 | null {
  if (!P.length || T < P[0][0]) return null;
  let i = P.length - 1;
  for (let k = 0; k < P.length - 1; k++)
    if (T >= P[k][0] && T < P[k + 1][0]) {
      i = k;
      break;
    }
  const [ta, ida] = P[i];
  const a = data.acteur(ida, T);
  if (i === P.length - 1 || P[i + 1][1] === ida) return a ? piedDevant(a, T) : null;
  const [tb, idb] = P[i + 1];
  const A = data.acteur(ida, ta);
  const B = data.acteur(idb, tb);
  if (!A || !B) return null;
  const pa = piedDevant(A, ta, false);
  const pb = piedDevant(B, tb, false);
  const k = (T - ta) / (tb - ta);
  return [pa[0] + (pb[0] - pa[0]) * k, R_BALLON + Math.sin(PI * k) * 0.6, pa[2] + (pb[2] - pa[2]) * k];
}

// ------------------------------------------------------------------ incrustations : calendrier, chrono, tableau « 82' »
function texPageCal(i: number) {
  return texture(`page-cal-${i}`, 384, 448, (c) => {
    c.fillStyle = "#F6F2EA";
    rr(c, 4, 4, 376, 440, 22);
    c.fill();
    c.fillStyle = i === 99 ? "#7A1E3A" : ["#24407F", "#7A1E3A", "#24407F", "#7A1E3A"][i % 4];
    rr(c, 4, 4, 376, 96, 22);
    c.fill();
    c.fillRect(4, 60, 376, 40);
    c.fillStyle = "#1C1C22";
    for (const x of [90, 290]) {
      c.fillRect(x - 6, -4, 12, 40);
    }
    // grille des jours (sans chiffres lisibles : petits carrés)
    for (let r = 0; r < 5; r++)
      for (let k = 0; k < 7; k++) {
        c.fillStyle = (r * 7 + k + i) % 9 === 0 ? "rgba(122,30,58,0.55)" : "rgba(40,44,60,0.16)";
        c.fillRect(26 + k * 48, 130 + r * 58, 38, 44);
      }
  });
}
const Calendrier: React.FC<{ e: EtatConte; T: number; t0: number; t1: number }> = ({ e, T, t0, t1 }) => {
  const n = 5;
  const d = (t1 - t0) / n;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const a = t0 + i * d;
    const k = k01(T, a + d * 0.45, a + d);
    if (T > a + d + 0.05) continue;
    const o = k01(T, t0 - 0.2, t0 + 0.2) * (1 - k);
    out.push(<Incrust key={i} e={e} tex={texPageCal(i)} x={0.0 + k * 0.18} y={0.24 + k * 0.12} w={0.13} h={0.27} rot={-k * 0.9} o={o} ordre={50 - i} />);
  }
  return <>{out}</>;
};
const texChrono = (ang: number) =>
  texDyn("chrono-bcn", 512, 512, String(Math.round(ang * 60)), (c) => {
    c.clearRect(0, 0, 512, 512);
    c.save();
    c.shadowColor = "rgba(0,0,0,0.6)";
    c.shadowBlur = 24;
    c.fillStyle = "#F4F2EC";
    c.beginPath();
    c.arc(256, 280, 190, 0, PI * 2);
    c.fill();
    c.restore();
    c.fillStyle = "#2A2E3A";
    c.fillRect(226, 52, 60, 46);
    c.fillRect(206, 40, 100, 22);
    c.lineWidth = 16;
    c.strokeStyle = "#2A2E3A";
    c.beginPath();
    c.arc(256, 280, 190, 0, PI * 2);
    c.stroke();
    // secteur balayé (10 minutes = 1/6 du cadran)
    c.fillStyle = "rgba(122,30,58,0.28)";
    c.beginPath();
    c.moveTo(256, 280);
    c.arc(256, 280, 168, -PI / 2, -PI / 2 + ang);
    c.closePath();
    c.fill();
    for (let k = 0; k < 12; k++) {
      const u = (k / 12) * PI * 2;
      c.fillStyle = "#2A2E3A";
      c.save();
      c.translate(256 + Math.sin(u) * 160, 280 - Math.cos(u) * 160);
      c.rotate(u);
      c.fillRect(-4, -12, 8, 24);
      c.restore();
    }
    c.strokeStyle = "#7A1E3A";
    c.lineWidth = 12;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(256, 280);
    c.lineTo(256 + Math.sin(ang) * 150, 280 - Math.cos(ang) * 150);
    c.stroke();
    c.fillStyle = "#7A1E3A";
    c.beginPath();
    c.arc(256, 280, 16, 0, PI * 2);
    c.fill();
  });
const Chrono: React.FC<{ e: EtatConte; T: number; t0: number; t1: number }> = ({ e, T, t0, t1 }) => {
  const o = k01(T, t0, t0 + 0.3) * (1 - k01(T, t1 - 0.3, t1));
  if (o < 0.01) return null;
  const ang = (PI / 3) * k01(T, t0 + 0.2, t0 + 1.8);
  return (
    <>
      <Incrust e={e} tex={texChrono(ang)} x={-0.25} y={0.26} w={0.12} h={0.213} o={o} />
      <Titre e={e} T={T} txt="10 MIN" t0={t0 + 0.4} t1={t1} x={-0.07} y={0.27} w={0.3} accent="#7A1E3A" />
    </>
  );
};
const texMinute = () =>
  texture("minute-82", 512, 256, (c) => {
    c.clearRect(0, 0, 512, 256);
    c.fillStyle = "rgba(10,12,22,0.88)";
    rr(c, 8, 8, 496, 240, 34);
    c.fill();
    c.strokeStyle = "#E8B83A";
    c.lineWidth = 8;
    rr(c, 8, 8, 496, 240, 34);
    c.stroke();
    c.fillStyle = "#FFB52E";
    c.font = `900 170px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("82'", 256, 136);
  });
// écran géant du stade
const texEcran = (txt: string) =>
  texture(`ecran-bcn-${txt}`, 1024, 342, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 342);
    g.addColorStop(0, "#14204A");
    g.addColorStop(1, "#3A1024");
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 342);
    c.fillStyle = "rgba(255,255,255,0.05)";
    for (let y = 0; y < 342; y += 6) c.fillRect(0, y, 1024, 2);
    if (txt) {
      c.font = `900 ${txt.length > 6 ? 118 : 200}px ${POLICE}`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillStyle = txt.length > 6 ? "#FFFFFF" : "#FFB52E";
      c.fillText(txt, 512, 180);
    }
  });

// ------------------------------------------------------------------ serviette (texture dynamique : lignes illisibles puis la date)
type Trait = Array<[number, number]>;
const LIGNES: Trait[] = (() => {
  const out: Trait[] = [];
  for (let l = 0; l < 4; l++) {
    const y = 200 + l * 104;
    const pts: Trait = [];
    const x0 = 120 + (l === 0 ? 40 : 0);
    const x1 = l === 3 ? 640 : 900;
    for (let x = x0; x <= x1; x += 3) {
      const u = x * 0.11 + l * 2;
      pts.push([x + Math.sin(u * 1.7) * 9, y + Math.sin(u) * 16 + Math.sin(u * 2.3 + l) * 9 - Math.abs(Math.sin(u * 0.35 + l)) * 16]);
    }
    out.push(pts);
  }
  return out;
})();
const DATE = "14 DÉCEMBRE 2000";
function dessinerServiette(c: CanvasRenderingContext2D, k: number, kd: number) {
  const W = 1024;
  c.fillStyle = "#FBFAF6";
  c.fillRect(0, 0, W, W);
  // gaufrage du papier : bordure festonnée et motif léger
  c.strokeStyle = "rgba(190,186,176,0.7)";
  c.lineWidth = 6;
  c.strokeRect(36, 36, W - 72, W - 72);
  c.fillStyle = "rgba(200,196,186,0.35)";
  for (let i = 0; i < 40; i++) {
    c.beginPath();
    c.arc(36 + (i * (W - 72)) / 39, 36, 10, 0, PI * 2);
    c.arc(36 + (i * (W - 72)) / 39, W - 36, 10, 0, PI * 2);
    c.fill();
    c.beginPath();
    c.arc(36, 36 + (i * (W - 72)) / 39, 10, 0, PI * 2);
    c.arc(W - 36, 36 + (i * (W - 72)) / 39, 10, 0, PI * 2);
    c.fill();
  }
  c.fillStyle = "rgba(200,196,186,0.12)";
  for (let y = 60; y < W - 60; y += 24) c.fillRect(60, y, W - 120, 2);
  // écriture (illisible) progressive
  c.strokeStyle = "#1E2F6E";
  c.lineWidth = 7;
  c.lineCap = "round";
  c.lineJoin = "round";
  const total = LIGNES.reduce((s, l) => s + l.length, 0);
  let reste = Math.floor(total * k);
  for (const l of LIGNES) {
    if (reste <= 1) break;
    const n = Math.min(l.length, reste);
    c.beginPath();
    c.moveTo(l[0][0], l[0][1]);
    for (let i = 1; i < n; i++) c.lineTo(l[i][0], l[i][1]);
    c.stroke();
    reste -= n;
  }
  // la date (seul texte lisible), écrite de gauche à droite
  if (kd > 0) {
    c.save();
    c.translate(512, 690);
    c.rotate(-0.035);
    c.font = `700 92px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    const w = c.measureText(DATE).width;
    c.beginPath();
    c.rect(-w / 2 - 10, -80, (w + 20) * kd, 160);
    c.clip();
    c.fillStyle = "#1E2F6E";
    c.fillText(DATE, 0, 0);
    c.fillRect(-w / 2, 58, w, 6);
    c.restore();
  }
  // paraphe sous la date (illisible)
  if (kd >= 1) {
    c.beginPath();
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      const x = 620 + u * 220;
      const y = 830 + Math.sin(u * 14) * 24 - u * 20;
      if (i === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.stroke();
  }
}
/** Position (fraction de la texture) de la pointe du stylo pour une progression k (lignes) / kd (date). */
function pointe(k: number, kd: number): [number, number] {
  if (kd > 0) {
    const w = 840;
    return [(512 - w / 2 + w * Math.min(1, kd)) / 1024, (700 + Math.sin(kd * 40) * 14) / 1024];
  }
  const total = LIGNES.reduce((s, l) => s + l.length, 0);
  let n = Math.floor(total * k);
  for (const l of LIGNES) {
    if (n < l.length) {
      const p = l[Math.max(0, n)];
      return [p[0] / 1024, p[1] / 1024];
    }
    n -= l.length;
  }
  const d = LIGNES[LIGNES.length - 1];
  return [d[d.length - 1][0] / 1024, d[d.length - 1][1] / 1024];
}
const Serviette: React.FC<{ T: number; ev: Ev; main: boolean }> = ({ T, ev, main }) => {
  const k = k01(T, ev.bcn_ecrit + 0.2, ev.bcn_date - 0.4);
  const kd = Math.min(1, Math.max(0, (T - (ev.bcn_date - 0.25)) / 1.3));
  const tex = texDyn("serviette-bcn", 1024, 1024, `${Math.round(k * 80)}|${Math.round(kd * 40)}`, (c) => dessinerServiette(c, Math.round(k * 80) / 80, Math.round(kd * 40) / 40));
  const a = SIEGES[0][0];
  const [u, v] = pointe(k, kd);
  const ecrit = main && T > ev.bcn_ecrit && T < ev.bcn_date + 1.25;
  const lx = (u - 0.5) * SERV_T;
  const lz = (v - 0.5) * SERV_T;
  const fr = Math.sin(T * 22) * 0.012;
  return (
    <group position={SERV} rotation={[0, a, 0]}>
      <mesh rotation={[-PI / 2, 0, 0]} renderOrder={3}>
        <planeGeometry args={[SERV_T, SERV_T]} />
        <meshBasicMaterial map={tex} />
      </mesh>
      {ecrit && (
        <group position={[lx + fr, 0, lz]}>
          {/* stylo (corps sombre, pointe), main et manche du costume venant du côté du dirigeant (+z local) */}
          <group rotation={[0.75, 0, 0.25]}>
            <Bloc p={[0, 0.42, 0]} s={[0.06, 0.82, 0.06]} c="#14161C" />
            <Bloc p={[0, 0.03, 0]} s={[0.03, 0.08, 0.03]} c="#C9CCD2" />
          </group>
          <Bloc p={[0.08, 0.22, 0.42]} s={[0.36, 0.26, 0.42]} c="#DDB088" r={[0.2, 0, 0.2]} />
          <Bloc p={[0.12, 0.32, 1.1]} s={[0.46, 0.4, 1.1]} c="#3B3F4A" r={[0.25, 0, 0.1]} />
          <Bloc p={[0.12, 0.27, 0.6]} s={[0.47, 0.42, 0.1]} c="#F2F2F2" r={[0.25, 0, 0.1]} />
        </group>
      )}
    </group>
  );
};

// ------------------------------------------------------------------ valise
const Valise: React.FC<{ c: string }> = ({ c }) => (
  <>
    <Bloc p={[0, -0.06, 0]} s={[0.1, 0.12, 0.4]} c="#1C1C1E" />
    <Bloc p={[0, -0.6, 0]} s={[0.42, 1.0, 1.3]} c={c} />
    <Bloc p={[0, -0.6, 0]} s={[0.44, 0.08, 1.32]} c="#2A2420" />
  </>
);
const BallonMain: React.FC<{ T: number }> = ({ T }) => (
  <group position={[0, -0.18, 0.12]}>
    <Ballon p={[0, 0, 0]} T={T} roule={0} r={R_BALLON * 0.95} />
  </group>
);

// ====================================================================== OCÉAN
const DecorOcean: React.FC<{ e: EtatConte; T: number; ev: Ev; soir: boolean }> = ({ e, T, ev, soir }) => {
  const z = (cOcean ??= construireOcean());
  const av = (cAvion ??= construireAvion());
  const ciel = soir ? texCielDeg("oc-soir", ["#2B2A5A", "#B05A6A", "#F2A35A", "#FFD08A"]) : texCielDeg("oc-jour", ["#3D78C4", "#7FB2E2", "#BFDDF2", "#E6F2FA"]);
  const tm: Teinte = soir ? [1.2, 0.82, 0.72] : [1.0, 1.0, 1.04];
  const p = avionPos(T, ev, soir);
  return (
    <>
      <CielDeg cam={e.cam.pos} tex={ciel} dy={-60} />
      <Zone g={z.mer} t={tm} />
      <Zone g={z.nuages} t={soir ? [1.25, 0.9, 0.82] : [1.02, 1.02, 1.04]} />
      {soir && <Zone g={z.cote} t={[1.0, 0.75, 0.68]} />}
      {soir && <Lueur p={[1400, 60, 220]} s={420} c="#FFC070" o={0.65} />}
      {soir && <Tache p={[700, 1.4, 110]} s={[1400, 120]} c="#FFC070" o={0.35} />}
      {/* ombre de l'avion sur la mer */}
      <Ombre x={p[0] - 20} z={p[2] + 8} r={12} o={0.16} y={1.2} etire={0.6} angle={PI / 2} />
      <group position={p} rotation={[0, soir ? 0.08 : 0, soir ? -0.05 : 0.03 * Math.sin(T * 0.7)]}>
        <Zone g={av} t={soir ? [1.15, 0.92, 0.86] : [1.02, 1.02, 1.04]} />
        {/* feux de navigation */}
        <Lueur p={[-1.5, -0.6, 17]} s={3.4} c="#58FF8A" o={0.5 + 0.4 * (Math.sin(T * 9) > 0 ? 1 : 0)} />
        <Lueur p={[-1.5, -0.6, -17]} s={3.4} c="#FF4A4A" o={0.5 + 0.4 * (Math.sin(T * 9) > 0 ? 1 : 0)} />
      </group>
      <PointsFn n={120} T={T} taille={1.6} couleur="#FFFFFF" opacite={0.35} additif={false} fog fn={(i, t, o) => {
        // traînées de vapeur légères derrière les réacteurs
        const s = (i % 60) / 60;
        const cote = i < 60 ? 1 : -1;
        const q = avionPos(t - s * 2.2, ev, soir);
        o[0] = q[0] + 1.6 - 4;
        o[1] = q[1] - 1.8;
        o[2] = q[2] + cote * 6.5;
        return s > 0.05;
      }} />
    </>
  );
};
// ====================================================================== TERRAIN D'ENTRAÎNEMENT / LA MASIA
type Var = "jour" | "semaines" | "decembre" | "nuit";
const DecorTerrain: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte; ev: Ev; groupe: string; v: Var; opts: string[] }> = ({ e, T, frame, data, ev, groupe, v, opts }) => {
  const z = (cTerrain ??= construireTerrain());
  // semaines qui passent : jours et nuits qui défilent (teinte et ciel), puis la lumière froide de décembre
  let tz: Teinte = [1.04, 1.0, 0.94];
  let ciel = texCielDeg("t-jour", ["#3E86D0", "#7DB6E6", "#C8E2F4", "#F2EEDC"]);
  if (v === "decembre") {
    tz = [1.1, 0.95, 0.82];
    ciel = texCielDeg("t-dec", ["#3B5E9A", "#8EA8C8", "#E8C9A0", "#F6D7A8"]);
  } else if (v === "nuit") {
    tz = [0.42, 0.5, 0.78];
    ciel = texCielDeg("t-nuit", ["#04070F", "#0A1328", "#16264A", "#2A3A62"]);
  } else if (v === "semaines") {
    const ph = k01(T, ev.bcn_semaines, ev.bcn_decembre);
    const cyc = 0.5 + 0.5 * Math.cos(ph * PI * 8);
    tz = melT(melT([0.5, 0.56, 0.82], [1.04, 1.0, 0.94], cyc), [1.1, 0.95, 0.82], k01(T, ev.bcn_decembre - 0.6, ev.bcn_decembre));
    ciel = cyc > 0.5 ? texCielDeg("t-jour", ["#3E86D0", "#7DB6E6", "#C8E2F4", "#F2EEDC"]) : texCielDeg("t-nuit", ["#04070F", "#0A1328", "#16264A", "#2A3A62"]);
    if (T > ev.bcn_decembre - 0.3) ciel = texCielDeg("t-dec", ["#3B5E9A", "#8EA8C8", "#E8C9A0", "#F6D7A8"]);
  }
  const nuit = v === "nuit";
  const zp = MASIA[2] + MASIA_D / 2;
  const prefixe = `${LIEU}.${groupe}.`;
  // ballon selon le groupe
  let balle: V3 | null = null;
  let roule = 1;
  if (groupe === "essai") {
    const lm = data.acteur("barcelone.essai.lm", T);
    if (lm) {
      if (T < ev.bcn_semaines) balle = piedDevant(lm, T);
      else {
        // jongles
        const th = T * 3.4;
        balle = devant(lm, [0, (R_BALLON + 0.55 + Math.abs(Math.sin(th)) * 2.6) / lm.echelle, 0.75]);
        roule = 0.4;
      }
    }
  } else if (groupe === "match") {
    if (T < ev.bcn_tir) balle = balleParPossession(T, possessionsMatch(ev), data);
    else {
      const lm = data.acteur("barcelone.match.lm", ev.bcn_tir);
      const a: V3 = lm ? piedDevant(lm, ev.bcn_tir, false) : [43, R_BALLON, -3];
      const b: V3 = [HX + 1.7, 1.9, -2.6];
      const k = Math.min(1, (T - ev.bcn_tir) / (ev.bcn_but - ev.bcn_tir));
      balle = T < ev.bcn_but ? [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + Math.sin(PI * k) * 0.9, a[2] + (b[2] - a[2]) * k] : [b[0] + 0.5, Math.max(R_BALLON, b[1] - (T - ev.bcn_but) * 3.5), b[2]];
    }
  } else if (groupe === "prog") {
    const lm = data.acteur("barcelone.prog.lm", T);
    if (lm) balle = piedDevant(lm, T);
  } else if (groupe === "nuit") {
    balle = [FEN_X + 1.6, ETAGE + R_BALLON, zp - 3.2];
    roule = 0;
  }
  const ech = (id: string) => (id === "barcelone.prog.lm" ? 0.78 + 0.08 * k01(T, ev.bcn_prog, ev.bcn_oct - 0.4) : undefined);
  const retouche = (id: string, a: Acteur, tt: number): Retouche => {
    const r: Retouche = {};
    const qui = id.slice(prefixe.length);
    const av = data.acteur(id, tt - 0.05);
    const bouge = !!av && Math.hypot(av.p[0] - a.p[0], av.p[2] - a.p[2]) > 0.06;
    const e2 = ech(id);
    if (e2) r.echelle = e2;
    if (groupe === "essai") {
      if (qui === "lm" && bouge) r.pose = poseConduite(tt * 9);
      if (qui === "lm" && !bouge && tt >= ev.bcn_semaines) {
        const s = Math.pow(Math.max(0, Math.cos(tt * 3.4)), 10);
        r.pose = { y: -0.04, torse: 0.18, tete: [0, 0.35], jambeG: { x: -0.05, z: 0.06, pli: 0.1 }, jambeD: { x: -1.1 * s, z: 0, pli: 1.2 * s }, brasG: { x: -0.2, z: 0.55, pli: -0.4 }, brasD: { x: -0.2, z: 0.55, pli: -0.4 } };
        r.emotion = "resolu";
      }
      if (qui.startsWith("c")) {
        const i = Number(qui.slice(1));
        r.pose = i === 1 ? poseMenton(tt, i) : poseBrasCroises(tt, i, tt > ev.bcn_coachs + 0.4 && tt < ev.bcn_coachs + 3.6 && i !== 1 ? 1 : 0);
        r.emotion = i === 2 ? "curieux" : "attente";
      }
      if (qui === "pere" && !bouge) {
        r.pose = tt > ev.bcn_decembre + 2.6 ? poseHanches(tt) : poseBrasCroises(tt, 2);
        r.emotion = "inquiet";
      }
    }
    if (groupe === "match") {
      if (qui === "lm") {
        if (tt >= ev.bcn_tir - 0.05 && tt < ev.bcn_tir + 0.6) r.pose = poseFrappe((tt - (ev.bcn_tir - 0.25)) / 0.8);
        else if (bouge) r.pose = poseConduite(tt * 9);
        if (tt > ev.bcn_but + 0.2) r.emotion = "sourire";
      }
      if (qui === "dir" && !bouge && tt < ev.bcn_part) r.pose = poseBrasCroises(tt, 1);
      if (qui === "pere" || qui === "mere") {
        r.pose = poseAssisInquiet(tt, 1.35, qui === "pere" ? 0 : 2);
        r.emotion = tt > ev.bcn_part - 0.4 ? "inquiet" : "attente";
        const d = data.acteur("barcelone.match.dir", tt);
        if (d && tt > ev.bcn_part - 0.6) r.pose = { ...r.pose, tete: [Math.max(-1, Math.min(1, Math.atan2(d.p[0] - a.p[0], d.p[2] - a.p[2]) - a.ry)), 0.05] };
      }
      if (qui === "ga" && tt > ev.bcn_tir) r.pose = { y: -0.1, torse: 0.1, tete: [0, 0], jambeG: { x: -0.2, z: 0.6, pli: 0.3 }, jambeD: { x: 0, z: -0.2 }, brasG: { x: -2.6, z: 0.9 }, brasD: { x: -2.4, z: -0.6 } };
    }
    if (groupe === "masia") {
      if (qui === "pere") r.mainD = <Valise c="#7A3A2A" />;
      if (qui === "mere") r.mainD = <Valise c="#24407F" />;
      if (qui === "lm") {
        r.mainG = <BallonMain T={tt} />;
        if (a.p[2] < zp - 0.2) r.cache = true;
        if (!bouge) r.pose = poseValise(tt);
        r.emotion = "curieux";
      }
      if ((qui === "pere" || qui === "mere") && !bouge) {
        r.pose = poseValise(tt, qui === "pere" ? 0 : 1);
        r.emotion = "apaise";
      }
    }
    if (groupe === "nuit" && qui === "lm") {
      r.pose = poseFenetre(tt);
      r.emotion = "triste";
    }
    if (groupe === "prog" && qui === "lm" && bouge) r.pose = poseConduite(tt * 10);
    return r;
  };
  const teinte = (p: V3, id: string): Teinte => (nuit && id.endsWith(".lm") ? [1.25, 0.98, 0.78] : nuit ? tz : mul(tz, 1.0));
  const fenetre = groupe === "nuit" || nuit;
  return (
    <>
      <CielDeg cam={e.cam.pos} tex={ciel} />
      {nuit && <Ciel lune={[MASIA[0] - 60, 95, MASIA[2] - 160]} rayonLune={9} />}
      {nuit && <Lueur p={[MASIA[0] - 60, 95, MASIA[2] - 158]} s={60} c="#BFD4FF" o={0.35} />}
      {v === "decembre" && <Lueur p={[-600, 40, -400]} s={260} c="#FFD9A0" o={0.5} />}
      <Zone g={z.sol} t={tz} />
      <Zone g={z.lignes} t={mul(tz, nuit ? 0.7 : 1)} />
      <Zone g={z.struct} t={tz} />
      <Zone g={z.vege} t={tz} />
      <Zone g={z.mer} t={nuit ? [0.35, 0.42, 0.7] : tz} />
      <Zone g={z.masia} t={nuit ? [0.5, 0.55, 0.82] : tz} />
      <Zone g={z.chambre} t={nuit ? [1.2, 0.92, 0.7] : [0.9, 0.85, 0.8]} />
      <Zone g={z.lum} t={[1.2, 1.1, 1]} />
      <Filets hx={HX} T={T} tf={groupe === "match" ? ev.bcn_but : 9999} />
      {fenetre && (
        <>
          <Lueur p={[FEN_X + 2.9, ETAGE + 1.9, zp - 5.7]} s={5} c="#FFC870" o={0.75} />
          <Lueur p={[FEN_X, FEN_Y0 + 1.1, zp + 0.3]} s={7} c="#FFC870" o={0.3} />
          <Tache p={[FEN_X, 0.08, zp + 4]} s={[5, 7]} c="#FFC870" o={0.25} />
          {/* photo de famille encadrée sur l'appui (image floue, générique) */}
          <group position={[FEN_X + 1.35, FEN_Y0 + 0.36, zp - 0.82]} rotation={[-0.15, -0.35, 0]}>
            <Bloc s={[0.62, 0.52, 0.06]} c="#5A3A22" />
            <mesh position={[0, 0, 0.035]}>
              <planeGeometry args={[0.5, 0.4]} />
              <meshBasicMaterial map={texPhoto()} />
            </mesh>
          </group>
        </>
      )}
      {balle && (
        <>
          <Ballon p={balle} T={T} roule={roule} />
          {!nuit && <Ombre x={balle[0]} z={balle[2]} r={0.32} o={0.35} y={0.06} />}
        </>
      )}
      <Persos lieu={LIEU} prefixe={prefixe} data={data} T={T} frame={frame} cam={e.cam.pos} teinte={teinte} retouche={retouche} nbDetail={18} />
      {opts.includes("titre") && <Titre e={e} T={T} txt="BARCELONE" t0={ev.bcn_essai + 0.5} t1={ev.bcn_coachs - 0.1} y={0.3} w={0.5} accent="#7A1E3A" />}
      {v === "semaines" && (
        <>
          <Calendrier e={e} T={T} t0={ev.bcn_semaines + 0.1} t1={ev.bcn_decembre} />
          <Titre e={e} T={T} txt="DÉCEMBRE 2000" t0={ev.bcn_decembre - 0.1} t1={ev.bcn_match + 0.5} y={0.3} w={0.58} accent="#7A1E3A" />
        </>
      )}
      {opts.includes("chrono") && <Chrono e={e} T={T} t0={ev.bcn_dix - 0.05} t1={ev.bcn_inquiete + 1.2} />}
    </>
  );
};
const texPhoto = () =>
  texture("photo-famille-floue", 128, 104, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 104);
    g.addColorStop(0, "#C9D8E8");
    g.addColorStop(1, "#E9D9B8");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 104);
    c.filter = "blur(6px)";
    for (const [x, h, col] of [[30, 60, "#7A5A3E"], [58, 66, "#7E9C7A"], [86, 44, "#E9CF6A"], [104, 50, "#B5332E"]] as Array<[number, number, string]>) {
      c.fillStyle = col;
      c.fillRect(x - 9, 104 - h, 18, h);
      c.fillStyle = "#E3B38C";
      c.beginPath();
      c.arc(x, 104 - h - 8, 8, 0, PI * 2);
      c.fill();
    }
    c.filter = "none";
  });

// ====================================================================== SALLE DE RESTAURANT
const texBaie = () =>
  texture("baie-soir", 512, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#2A2E5E");
    g.addColorStop(0.45, "#C0607A");
    g.addColorStop(0.62, "#F0A464");
    g.addColorStop(0.64, "#2D5A8A");
    g.addColorStop(1, "#173052");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 256);
    c.fillStyle = "#FFD08A";
    c.beginPath();
    c.arc(330, 160, 18, 0, PI * 2);
    c.fill();
    for (let i = 0; i < 60; i++) {
      c.fillStyle = `rgba(255,214,150,${0.2 + alea(i) * 0.6})`;
      c.fillRect(alea(i * 3.1) * 512, 166 + alea(i * 2.2) * 6, 3, 2);
    }
    c.fillStyle = "rgba(255,200,140,0.35)";
    c.fillRect(300, 166, 60, 90);
  });
const DecorSalle: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte; ev: Ev; opts: string[] }> = ({ e, T, frame, data, ev, opts }) => {
  const z = (cSalle ??= construireSalle());
  const chaud: Teinte = [1.12, 0.94, 0.78];
  const retouche = (id: string, _a: Acteur, tt: number): Retouche => {
    if (id.endsWith(".dir")) return { pose: tt > ev.bcn_ecrit - 0.4 ? poseEcrit(tt, 1.3) : poseAttable(tt, 1.3, 1), emotion: tt > ev.bcn_ecrit ? "resolu" : "neutre" };
    if (id.endsWith(".pere")) return { pose: poseAttable(tt, 1.3, 2), emotion: tt > ev.bcn_date ? "sourire" : "attente" };
    return { pose: poseAttable(tt, 1.3, id.length), emotion: "neutre" };
  };
  return (
    <>
      <mesh position={[0, 4.6, -22]}>
        <planeGeometry args={[60, 22]} />
        <meshBasicMaterial map={texBaie()} fog={false} />
      </mesh>
      <Zone g={z.salle} t={chaud} />
      <Zone g={z.mobilier} t={chaud} />
      <Zone g={z.lum} t={[1.3, 1.2, 1.0]} />
      {[[0, 0], [-10, 6], [10, 7]].map(([x, zz], i) => (
        <group key={i}>
          <Lueur p={[x, 5.2, zz]} s={7} c="#FFC97A" o={0.55} />
          <Tache p={[x, TABLE_H + 0.05, zz]} s={[6, 6]} c="#FFD08A" o={0.35} />
        </group>
      ))}
      <Lueur p={[-0.4, TABLE_H + 0.62 + Math.sin(T * 9) * 0.02, 0.3]} s={1.3} c="#FFC060" o={0.8} />
      <Serviette T={T} ev={ev} main={opts.includes("main")} />
      <Persos lieu={LIEU} prefixe={`${LIEU}.salle.`} data={data} T={T} frame={frame} cam={e.cam.pos} teinte={() => chaud} retouche={retouche} ombres={false} />
    </>
  );
};

// ====================================================================== STADE (nuit, 16 octobre 2004)
const FOULE_BCN = ["#1F4AA8", "#7A1E3A", "#1F4AA8", "#E8B83A", "#FFFFFF", "#2A5FC8", "#A4284E", "#1C2236"];
const DecorStade: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte; ev: Ev }> = ({ e, T, frame, data, ev }) => {
  const z = stade();
  const tz: Teinte = [0.98, 0.98, 1.06];
  const bras = T > ev.bcn_pose - 0.3;
  const tf = texFoule(bras ? "bcn-bras" : "bcn", FOULE_BCN, "#121628", bras);
  tf.offset.y = Math.abs(Math.sin(T * (bras ? 7 : 2))) * (bras ? 0.012 : 0.003);
  const balle = balleParPossession(T, possessionsStade(ev), data);
  // à la fin, un ballon roule jusqu'aux pieds du débutant (raccord)
  let balle2: V3 | null = null;
  if (T > ev.bcn_pied - 0.4) {
    const k = k01(T, ev.bcn_pied - 0.4, ev.bcn_pose + 0.2);
    balle2 = [1.6 + (1 - k) * 9, R_BALLON, -PZ + 1.2 + (1 - k) * 2.5];
  }
  const ecran = T < ev.bcn_derby ? "16 OCTOBRE 2004" : T > ev.bcn_82 ? "82'" : "";
  const retouche = (id: string, a: Acteur, tt: number): Retouche => {
    const r: Retouche = {};
    if (id === "barcelone.stade.lm") {
      if (tt < ev.bcn_pied + 0.7) r.pose = poseEchauffe(tt);
      r.emotion = tt > ev.bcn_pose ? "sourire" : "resolu";
    }
    if (id.startsWith("barcelone.stade.r")) r.pose = poseApplaudit(tt, id.length);
    if (id === "barcelone.stade.q") r.pose = { y: 0, torse: 0, tete: [0, 0], jambeG: { x: 0, z: 0.06 }, jambeD: { x: 0, z: 0.06 }, brasG: { x: -0.1, z: 0.1 }, brasD: { x: -1.5, z: -0.3, pli: -0.4 } };
    const P = possessionsStade(ev);
    let porteur = "";
    for (let k = 0; k < P.length - 1; k++) if (tt >= P[k][0] && tt < P[k + 1][0] && P[k][1] === P[k + 1][1]) porteur = P[k][1];
    const av = data.acteur(id, tt - 0.05);
    if (porteur === id && av && Math.hypot(av.p[0] - a.p[0], av.p[2] - a.p[2]) > 0.06) r.pose = poseConduite(tt * 9);
    return r;
  };
  const spots: V3[] = [];
  for (let k = 0; k < 8; k++) {
    const u = (k / 8) * 2 * PI + 0.2;
    spots.push([Math.cos(u) * (STYLE_BARCA.ea + 44), 50, Math.sin(u) * (STYLE_BARCA.eb + 44)]);
  }
  return (
    <>
      <CielDeg cam={e.cam.pos} tex={texCielDeg("stade-nuit", ["#03050C", "#070C1C", "#0E1630", "#1A2446"])} />
      <Ciel etoiles />
      <Zone g={z.ville} t={[1, 1, 1]} />
      <Zone g={z.abords} t={tz} />
      <Zone g={z.sol} t={tz} />
      <Zone g={z.lignes} t={tz} />
      <Zone g={z.cages} t={tz} />
      <Zone g={z.gradins} t={mul(tz, 0.9)} />
      <Zone g={z.coque} t={tz} />
      <Zone g={z.lumineux} t={[1.15, 1.15, 1.15]} />
      {z.foule.map((g, i) => (
        <mesh key={i} geometry={g} renderOrder={1}>
          <meshBasicMaterial map={tf} color={new THREE.Color(0.95, 0.95, 1.0)} />
        </mesh>
      ))}
      <Filets hx={PX} T={T} tf={9999} />
      {/* écran géant */}
      <group position={ECRAN} rotation={[0, PI / 2, 0]}>
        <mesh position={[0, 0, -0.4]}>
          <boxGeometry args={[40, 15, 0.6]} />
          <meshBasicMaterial color="#0A0C14" />
        </mesh>
        <mesh>
          <planeGeometry args={[38, 12.7]} />
          <meshBasicMaterial map={texEcran(ecran)} toneMapped={false} fog={false} />
        </mesh>
      </group>
      {[-40, 0, 40].flatMap((x) => [-22, 22].map((zz) => <Tache key={`${x}${zz}`} p={[x, 0.05, zz]} s={[70, 48]} c="#EAF2FF" o={0.12} />))}
      {spots.map((p, i) => (
        <group key={i}>
          <Lueur p={p} s={24} c="#EAF2FF" o={0.75} />
          <Faisceau p={p} dir={[-p[0] * 0.012, -1, -p[2] * 0.012]} long={70} rayon={22} c="#CFE0FF" o={0.03} />
        </group>
      ))}
      <PointsFn n={80} T={T} taille={1.8} couleur="#FFFFFF" opacite={0.9} fn={(i, t, o) => {
        if (Math.sin(t * (5 + alea(i) * 7) + alea(i * 3.3) * 40) < 0.94) return false;
        const u = alea(i * 1.7) * PI * 2;
        const d = 4 + alea(i * 9.1) * 50;
        o[0] = Math.cos(u) * (STYLE_BARCA.ea + d);
        o[2] = Math.sin(u) * (STYLE_BARCA.eb + d);
        o[1] = 2 + d * 0.7;
        return true;
      }} />
      {balle && (
        <>
          <Ballon p={balle} T={T} />
          <Ombre x={balle[0]} z={balle[2]} r={0.32} o={0.35} y={0.06} />
        </>
      )}
      {balle2 && (
        <>
          <Ballon p={balle2} T={T} roule={T < ev.bcn_pose + 0.2 ? 1 : 0} />
          <Ombre x={balle2[0]} z={balle2[2]} r={0.32} o={0.35} y={0.06} />
        </>
      )}
      <Persos lieu={LIEU} prefixe={`${LIEU}.stade.`} data={data} T={T} frame={frame} cam={e.cam.pos} teinte={() => tz} retouche={retouche} nbDetail={14} portee={260} />
      <Titre e={e} T={T} txt="16 OCTOBRE 2004" t0={ev.bcn_oct + 0.2} t1={ev.bcn_derby - 0.1} y={0.3} w={0.6} accent="#7A1E3A" />
      <Incrust e={e} tex={texMinute()} x={0.36} y={0.34} w={0.1} h={0.089} o={k01(T, ev.bcn_82, ev.bcn_82 + 0.3) * (1 - k01(T, ev.bcn_pied - 0.3, ev.bcn_pied))} />
    </>
  );
};

// ====================================================================== monde
export const MondeBarcelone: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const ev = data.ev as Ev;
  const [decor, groupe = "", ...opts] = (e.ambiance ?? "ocean").split(":");
  if (decor === "ocean") return <DecorOcean e={e} T={T} ev={ev} soir={groupe === "soir"} />;
  if (decor === "salle") return <DecorSalle e={e} T={T} frame={frame} data={data} ev={ev} opts={opts} />;
  if (decor === "stade") return <DecorStade e={e} T={T} frame={frame} data={data} ev={ev} />;
  const v = (opts.find((o) => o === "semaines" || o === "decembre" || o === "nuit" || o === "jour") ?? "jour") as Var;
  return <DecorTerrain e={e} T={T} frame={frame} data={data} ev={ev} groupe={groupe} v={v} opts={opts} />;
};
export const cielBarcelone = (e?: EtatConte) => e?.ciel ?? "#0A1022";
export { dans };
