/**
 * Lieu « reconquete » (vidéo Messi, scène 5, mots 0 → 107) — décor dynamique. Le plan choisit son décor par `e.ambiance` = « <décor>:<options> » :
 *   mara (Maracanã 2021, nuit), vide (le grand stade bleu / grenat vide, plein jour ; groupe « quitte »), vest (vestiaire), paris (crépuscule),
 *   wem (Wembley 2022, nuit, grande arche). Seul le décor demandé est dessiné.
 * Le ballon (`commun/ballon`) est dans chaque décor : au point central, passes, lob dans le filet, à côté de Messi à genoux, dans le casier,
 * aux pieds à Paris, dribble et but à Wembley.
 * Textes à l'écran (et SEULEMENT ceux-là) : « MARACANÃ 2021 », « 22' », « 1 – 0 », « 28 ANS », « AOÛT 2021 », « WEMBLEY — JUIN 2022 », « 3 – 0 »,
 * « FINALISSIMA ». Aucun logo, aucun écusson, aucune inscription d'équipe ; la coupe est une coupe dorée générique.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import type { Pose, Teinte } from "../../../../avatar";
import { Ciel, Faisceau, Lueur, Ombre, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import type { Acteur } from "../../../../ville/foule";
import { Ballon, R_BALLON } from "../../commun/ballon";
import { E_LM } from "../../cast";
import { CielDeg, Incrust, PointsFn, Persos, Titre, alea, devant, k01, mul, rr, POLICE, texCielDeg, texture, ryVers, type Retouche } from "../barcelone/outils";
import { construireStade, dessinerFoule, geoFilet, type StyleStade, type ZonesStade } from "../barcelone/stade";
import { STYLE_BARCA } from "../barcelone/monde";
import { poseApplaudit, poseConduite, poseFrappe, poseHanches, poseJoie, poseJongle } from "../barcelone/poses";
import { CARTON, CASIER, PX, PZ, STYLE_MARA, STYLE_WEM, construireArche, construireParis, construirePelouse, construireVestiaire, construireVilleNuit, type ZonesParis, type ZonesPelouse, type ZonesVest } from "./monde";
import { FETE, GENOUX } from "./histoire";

type Ev = Record<string, number>;
const PI = Math.PI;
const LIEU = "reconquete";
const mb = (x = 0, z = 0, pli = 0) => ({ x, z, pli });

// ------------------------------------------------------------------ géométries (construites une fois)
type Stade = ZonesStade & ZonesPelouse & { ville: THREE.BufferGeometry; arche?: THREE.BufferGeometry };
const caches = new Map<string, Stade>();
function stade(cle: "mara" | "vide" | "wem"): Stade {
  let s = caches.get(cle);
  if (!s) {
    const style: StyleStade = cle === "mara" ? STYLE_MARA : cle === "wem" ? STYLE_WEM : STYLE_BARCA;
    const z = construireStade(style);
    const p = construirePelouse(["#3F8F3A", "#4C9E44", "#3A8236"], cle === "wem" ? "#2B5FB4" : "#E8C33A", cle === "vide" ? "#24407F" : "#2A2E3A");
    s = { ...z, ...p, ville: construireVilleNuit(cle === "mara" ? 220 : 210, cle === "mara", cle === "vide"), ...(cle === "wem" ? { arche: construireArche(style) } : {}) };
    caches.set(cle, s);
  }
  return s;
}
let cVest: ZonesVest | null = null;
let cParis: ZonesParis | null = null;
let cParisPel: ZonesPelouse | null = null;

// ------------------------------------------------------------------ textures
/** Foule : `densite` < 1 laisse des sièges vides (finale 2021 à jauge réduite). */
const texFoule = (cle: string, maillots: string[], fond: string, bras: boolean, densite = 1) =>
  texture(
    `foule-rq-${cle}`,
    1024,
    512,
    (c) => {
      if (densite >= 1) return dessinerFoule(c, maillots, fond, bras, cle.length + 3);
      // version clairsemée : on dessine la foule puis on « vide » des blocs de sièges (couleur du fond)
      dessinerFoule(c, maillots, fond, bras, cle.length + 3);
      for (let r = 0; r < 16; r++)
        for (let i = 0; i < 64; i++) {
          if (alea(r * 131 + i * 7.3 + 5) < densite) continue;
          c.fillStyle = fond;
          c.fillRect(i * 16, r * 32 - 6, 16, 36);
        }
    },
    true,
  );
const texMaille = () =>
  texture(
    "maille-rq",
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
/** Panneau d'affichage (minute ou score), texte factuel uniquement. */
const texPanneau = (txt: string, accent: string) =>
  texture(`panneau-rq-${txt}`, 640, 256, (c) => {
    c.clearRect(0, 0, 640, 256);
    c.fillStyle = "rgba(10,12,22,0.88)";
    rr(c, 8, 8, 624, 240, 34);
    c.fill();
    c.strokeStyle = accent;
    c.lineWidth = 8;
    rr(c, 8, 8, 624, 240, 34);
    c.stroke();
    c.fillStyle = "#FFFFFF";
    c.font = `900 ${txt.length > 4 ? 150 : 170}px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(txt, 320, 136);
  });
const Panneau: React.FC<{ e: EtatConte; T: number; txt: string; t0: number; t1: number; accent: string; x?: number; y?: number }> = ({ e, T, txt, t0, t1, accent, x = 0.36, y = 0.34 }) => {
  const o = k01(T, t0, t0 + 0.25) * (1 - k01(T, t1 - 0.25, t1));
  if (o < 0.01) return null;
  const s = 0.92 + 0.08 * k01(T, t0, t0 + 0.4);
  return <Incrust e={e} tex={texPanneau(txt, accent)} x={x} y={y} w={0.13 * s} h={0.13 * s * (16 / 9) * 0.4} o={o} />;
};

// ------------------------------------------------------------------ filets (le but +x ondule quand le ballon y entre)
const Filets: React.FC<{ T: number; tf: number }> = ({ T, tf }) => {
  const g = useMemo(() => [geoFilet(PX, -1), geoFilet(PX, 1)], []);
  const tau = T - tf;
  const sw = tau > 0 && tau < 1.2 ? Math.sin(tau * 15) * Math.exp(-tau * 3.2) : 0;
  return (
    <>
      {g.map((geo, i) => (
        <group key={i} position={i === 1 ? [PX, 0, 0] : [0, 0, 0]} scale={i === 1 ? [1 + sw * 0.18, 1 + sw * 0.05, 1] : [1, 1, 1]}>
          <mesh geometry={geo} position={i === 1 ? [-PX, 0, 0] : [0, 0, 0]} renderOrder={5}>
            <meshBasicMaterial map={texMaille()} transparent depthWrite={false} side={THREE.DoubleSide} color="#FFFFFF" />
          </mesh>
        </group>
      ))}
    </>
  );
};

// ------------------------------------------------------------------ coupe dorée générique (aucun trophée officiel)
const Coupe: React.FC<{ p: V3; s?: number; ry?: number }> = ({ p, s = 1, ry = 0 }) => (
  <group position={p} scale={[s, s, s]} rotation={[0, ry, 0]}>
    <mesh position={[0, 0.12, 0]}>
      <cylinderGeometry args={[0.34, 0.4, 0.24, 8]} />
      <meshBasicMaterial color="#2A2A30" />
    </mesh>
    <mesh position={[0, 0.42, 0]}>
      <cylinderGeometry args={[0.12, 0.26, 0.36, 8]} />
      <meshBasicMaterial color="#C99A2E" />
    </mesh>
    <mesh position={[0, 0.95, 0]}>
      <cylinderGeometry args={[0.46, 0.14, 0.72, 10]} />
      <meshBasicMaterial color="#F0C548" />
    </mesh>
    <mesh position={[0, 1.33, 0]}>
      <cylinderGeometry args={[0.5, 0.46, 0.08, 10]} />
      <meshBasicMaterial color="#FFE08A" />
    </mesh>
    {[-1, 1].map((sx) => (
      <mesh key={sx} position={[sx * 0.55, 1.0, 0]} rotation={[0, 0, (sx * PI) / 2]}>
        <torusGeometry args={[0.2, 0.05, 6, 10, PI]} />
        <meshBasicMaterial color="#E8B83A" />
      </mesh>
    ))}
    <Lueur p={[0, 1.0, 0]} s={2.4} c="#FFD27A" o={0.45} />
  </group>
);

// ------------------------------------------------------------------ ballon
type Possession = [t: number, id: string];
const piedDevant = (a: Acteur, T: number, conduite = true): V3 => devant(a, [0.1, R_BALLON / a.echelle, conduite ? 0.85 + 0.35 * Math.abs(Math.sin(T * 6.5)) : 0.85]);
/** Ballon entre possessions ; `hauts` : indices de transitions jouées en longue passe aérienne (hauteur de la cloche). */
function balle(T: number, P: Possession[], data: DonneesConte, hauts: Record<number, number> = {}): V3 | null {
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
  return [pa[0] + (pb[0] - pa[0]) * k, R_BALLON + Math.sin(PI * k) * (hauts[i] ?? 0.6), pa[2] + (pb[2] - pa[2]) * k];
}
const enCloche = (a: V3, b: V3, k: number, h: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + Math.sin(PI * Math.min(1, k)) * h, a[2] + (b[2] - a[2]) * k];

// ------------------------------------------------------------------ poses propres
/** À genoux, bras levés vers le ciel, tête en arrière (émotion) */
function poseGenoux(T: number, k: number): Pose {
  const r = Math.sin(T * 3) * 0.05;
  return {
    y: -0.46 * k,
    torse: -0.12 * k,
    tete: [0, -0.45 * k],
    jambeG: mb(0, 0.12, 1.55 * k),
    jambeD: mb(0, 0.12, 1.55 * k),
    brasG: mb(-2.75 * k + r, 0.35, -0.25),
    brasD: mb(-2.75 * k - r, 0.35, -0.25),
  };
}
/** Porté en triomphe : jambes en avant (assis sur les épaules), les deux bras levés qui tiennent la coupe */
function posePorte(T: number): Pose {
  const r = Math.sin(T * 4) * 0.06;
  return { y: -0.25, torse: -0.05, tete: [0, -0.3], jambeG: mb(-1.3, 0.25, 1.1), jambeD: mb(-1.3, 0.25, 1.1), brasG: mb(-2.95 + r, 0.12, -0.15), brasD: mb(-2.95 - r, 0.12, -0.15) };
}
/** Porteur : bras levés qui soutiennent */
function posePorteur(T: number, g: number): Pose {
  const r = Math.sin(T * 5 + g) * 0.05;
  return { y: -0.06, torse: 0.05, tete: [0, -0.2], jambeG: mb(-0.1, 0.12, 0.3), jambeD: mb(-0.1, 0.12, 0.3), brasG: mb(-2.6 + r, 0.2, -0.6), brasD: mb(-2.6 - r, 0.2, -0.6) };
}
/** Abattu : mains sur la tête */
function poseAbattu(T: number, g: number): Pose {
  return { y: 0, torse: 0.12, tete: [Math.sin(T * 0.6 + g) * 0.1, 0.35], jambeG: mb(-0.03, 0.1), jambeD: mb(0.03, 0.1), brasG: mb(-2.5, 0.75, -2.0), brasD: mb(-2.5, 0.75, -2.0) };
}

// ------------------------------------------------------------------ confettis et flashs
const Confettis: React.FC<{ T: number; t0: number; centre: V3; cols?: string[] }> = ({ T, t0, centre, cols = ["#86C3EC", "#FFFFFF", "#F0C548"] }) => {
  if (T < t0) return null;
  return (
    <>
      {cols.map((col, j) => (
        <PointsFn key={col} n={140} T={T} taille={0.42} couleur={col} opacite={0.95} additif={false} fog fn={(i, t, o) => {
          const s = i * 3 + j * 997;
          const dt = t - t0 - alea(s) * 1.2;
          if (dt < 0) return false;
          const y = 26 - ((dt * (2.2 + alea(s * 1.3) * 1.4)) % 26);
          o[0] = centre[0] + (alea(s * 2.7) - 0.5) * 36 + Math.sin(t * 2 + s) * 0.8;
          o[1] = y;
          o[2] = centre[2] + (alea(s * 4.1) - 0.5) * 30 + Math.cos(t * 1.7 + s) * 0.8;
          return true;
        }} />
      ))}
    </>
  );
};
const Flashs: React.FC<{ T: number; s: StyleStade; n?: number }> = ({ T, s, n = 80 }) => (
  <PointsFn n={n} T={T} taille={1.8} couleur="#FFFFFF" opacite={0.9} fn={(i, t, o) => {
    if (Math.sin(t * (5 + alea(i) * 7) + alea(i * 3.3) * 40) < 0.94) return false;
    const u = alea(i * 1.7) * PI * 2;
    const d = 4 + alea(i * 9.1) * 44;
    o[0] = Math.cos(u) * (s.ea + d);
    o[2] = Math.sin(u) * (s.eb + d);
    o[1] = 2 + d * 0.7;
    return true;
  }} />
);

// ------------------------------------------------------------------ socle commun des stades
const Arene: React.FC<{ e: EtatConte; T: number; cle: "mara" | "vide" | "wem"; style: StyleStade; foule: THREE.Texture | null; tz: Teinte; tf: number; nuit: boolean }> = ({ e, T, cle, style, foule, tz, tf, nuit }) => {
  const z = stade(cle);
  const spots: V3[] = [];
  if (nuit)
    for (let k = 0; k < 8; k++) {
      const u = (k / 8) * 2 * PI + 0.2;
      const d = (style.toit?.d0 ?? 40) + 2;
      spots.push([Math.cos(u) * (style.ea + d), (style.toit?.h ?? 45) - 1, Math.sin(u) * (style.eb + d)]);
    }
  return (
    <>
      <CielDeg cam={e.cam.pos} tex={nuit ? texCielDeg(`rq-nuit-${cle}`, ["#03050C", "#070C1C", "#0E1630", "#1A2446"]) : texCielDeg("rq-jour", ["#2F78C8", "#6FAEE4", "#BFDDF2", "#EEF2E8"])} />
      {nuit && <Ciel etoiles />}
      <Zone g={z.ville} t={nuit ? [1, 1, 1] : tz} />
      <Zone g={z.abords} t={tz} />
      <Zone g={z.sol} t={tz} />
      <Zone g={z.lignes} t={tz} />
      <Zone g={z.cages} t={tz} />
      <Zone g={z.gradins} t={mul(tz, nuit ? 0.9 : 1)} />
      <Zone g={z.coque} t={tz} />
      <Zone g={z.lumineux} t={nuit ? [1.15, 1.15, 1.15] : [0.85, 0.85, 0.85]} />
      {z.arche && <Zone g={z.arche} t={[1.1, 1.1, 1.12]} />}
      {foule &&
        z.foule.map((g, i) => (
          <mesh key={i} geometry={g} renderOrder={1}>
            <meshBasicMaterial map={foule} color={new THREE.Color(0.95, 0.95, 1.0)} />
          </mesh>
        ))}
      <Filets T={T} tf={tf} />
      {nuit && [-40, 0, 40].flatMap((x) => [-22, 22].map((zz) => <Tache key={`${x}${zz}`} p={[x, 0.05, zz]} s={[70, 48]} c="#EAF2FF" o={0.12} />))}
      {spots.map((p, i) => (
        <group key={i}>
          <Lueur p={p} s={22} c="#EAF2FF" o={0.75} />
          <Faisceau p={p} dir={[-p[0] * 0.012, -1, -p[2] * 0.012]} long={60} rayon={20} c="#CFE0FF" o={0.03} />
        </group>
      ))}
    </>
  );
};
const BalleOmbre: React.FC<{ p: V3 | null; T: number; roule?: number }> = ({ p, T, roule = 1 }) =>
  p ? (
    <>
      <Ballon p={p} T={T} roule={roule} />
      <Ombre x={p[0]} z={p[2]} r={0.32} o={0.35} y={0.06} />
    </>
  ) : null;

// ====================================================================== MARACANÃ 2021
const FOULE_MARA = ["#F2D23A", "#2E8B4E", "#86C3EC", "#FFFFFF", "#F2D23A", "#2E6DB4", "#1C2236"];
function possMara(ev: Ev): Possession[] {
  const m = ev.rq_mara;
  return [
    [m + 0.3, "reconquete.mara.a5"],
    [m + 1.6, "reconquete.mara.a5"],
    [m + 2.4, "reconquete.mara.a8"],
    [m + 3.4, "reconquete.mara.a8"],
    [ev.rq_passe - 1.3, "reconquete.mara.a6"],
    [ev.rq_passe - 0.6, "reconquete.mara.a6"],
    [ev.rq_passe + 0.4, "reconquete.mara.a9"],
    [ev.rq_but - 0.55, "reconquete.mara.a9"],
  ];
}
const DecorMara: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte; ev: Ev }> = ({ e, T, frame, data, ev }) => {
  const tz: Teinte = [0.98, 0.98, 1.06];
  const fete = T > ev.rq_sifflet;
  const tf = texFoule(fete ? "mara-bras" : "mara", FOULE_MARA, "#1A1E2C", fete, 0.42);
  tf.offset.y = Math.abs(Math.sin(T * (fete ? 7 : 2))) * (fete ? 0.012 : 0.003);
  // ballon : point central → passes → longue passe → lob dans le filet → à côté de Messi
  const P = possMara(ev);
  const but: V3 = [PX + 1.2, 1.1, 4.2];
  let b: V3 | null;
  if (T < P[0][0]) b = [0, R_BALLON, 0];
  else if (T < ev.rq_but - 0.55) b = balle(T, P, data, { 5: 5.5 });
  else if (T < ev.rq_but) {
    const a = data.acteur("reconquete.mara.a9", ev.rq_but - 0.55);
    const d = a ? piedDevant(a, ev.rq_but - 0.55, false) : ([50, R_BALLON, 6] as V3);
    b = enCloche(d, but, (T - (ev.rq_but - 0.55)) / 0.55, 4.6);
  } else if (T < ev.rq_sifflet) b = [PX + 1.8 - Math.exp(-(T - ev.rq_but) * 3) * 0.6, R_BALLON, 4.4];
  else b = [GENOUX[0] + 1.5, R_BALLON, GENOUX[1] + 1.4];
  const porte = k01(T, ev.rq_cap - 0.3, ev.rq_cap + 0.8);
  const retouche = (id: string, a: Acteur, tt: number): Retouche => {
    const r: Retouche = {};
    if (id === "reconquete.mara.lm") {
      if (tt > ev.rq_sifflet) {
        if (porte > 0.02) {
          r.pose = posePorte(tt);
          r.dy = 1.85 * porte;
          r.emotion = "sourire";
        } else {
          r.pose = poseGenoux(tt, k01(tt, ev.rq_sifflet, ev.rq_sifflet + 0.6));
          r.emotion = "larmes";
        }
      }
    } else if (id.startsWith("reconquete.mara.a")) {
      const i = Number(id.slice(-1));
      if (tt > ev.rq_sifflet + 2.3) r.pose = porte > 0.02 && i < 2 ? posePorteur(tt, i) : poseJoie(tt, i * 0.37);
      if (tt > ev.rq_sifflet) r.emotion = "sourire";
      if (i === 9 && tt > ev.rq_but && tt < ev.rq_but + 1.6) r.pose = poseJoie(tt, 1);
      if (i === 9 && tt > ev.rq_but - 0.75 && tt < ev.rq_but - 0.3) r.pose = poseFrappe(k01(tt, ev.rq_but - 0.75, ev.rq_but - 0.3));
      if (i === 6 && tt > ev.rq_passe - 0.75 && tt < ev.rq_passe - 0.35) r.pose = poseFrappe(k01(tt, ev.rq_passe - 0.75, ev.rq_passe - 0.35));
    } else if (id.startsWith("reconquete.mara.b") && tt > ev.rq_sifflet) {
      r.pose = id.endsWith("b0") || Number(id.slice(-1)) % 2 ? poseAbattu(tt, id.length) : poseHanches(tt, id.length);
      r.emotion = "triste";
    }
    // porteur du ballon (avant le but)
    for (let k = 0; k < P.length - 1; k++) if (tt >= P[k][0] && tt < P[k + 1][0] && P[k][1] === P[k + 1][1] && P[k][1] === id) r.pose = poseConduite(tt * 9);
    void a;
    return r;
  };
  const lm = data.acteur("reconquete.mara.lm", T);
  const coupe: V3 | null = lm && porte > 0.02 ? [lm.p[0] + 0.05, 1.85 * porte + 3.05 * E_LM, lm.p[2] + 0.1] : null;
  return (
    <>
      <Arene e={e} T={T} cle="mara" style={STYLE_MARA} foule={tf} tz={tz} tf={ev.rq_but} nuit />
      <Flashs T={T} s={STYLE_MARA} n={fete ? 120 : 50} />
      <BalleOmbre p={b} T={T} roule={T < ev.rq_sifflet ? 1 : 0} />
      <Persos lieu={LIEU} prefixe={`${LIEU}.mara.`} data={data} T={T} frame={frame} cam={e.cam.pos} teinte={() => tz} retouche={retouche} nbDetail={16} portee={260} />
      {coupe && <Coupe p={coupe} s={0.95 * porte} />}
      <Confettis T={T} t0={ev.rq_cap - 0.2} centre={[GENOUX[0], 0, GENOUX[1]]} />
      <Titre e={e} T={T} txt="MARACANÃ 2021" t0={ev.rq_mara + 0.1} t1={ev.rq_22 - 0.1} y={0.3} w={0.6} accent="#86C3EC" />
      <Panneau e={e} T={T} txt="22'" t0={ev.rq_22 + 0.2} t1={ev.rq_10 - 0.05} accent="#86C3EC" />
      <Panneau e={e} T={T} txt="1 – 0" t0={ev.rq_10} t1={ev.rq_sifflet + 0.3} accent="#86C3EC" />
      <Titre e={e} T={T} txt="28 ANS" t0={ev.rq_28 + 0.3} t1={ev.rq_cap - 0.1} y={0.3} w={0.36} accent="#86C3EC" />
    </>
  );
};

// ====================================================================== STADE VIDE (août 2021) : vide, puis il traverse la pelouse
const DecorVide: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte; ev: Ev }> = ({ e, T, frame, data, ev }) => {
  const tz: Teinte = [1.04, 1.02, 0.98];
  const retouche = (id: string, _a: Acteur, tt: number): Retouche => (id.endsWith(".lm") ? { emotion: tt > ev.rq_saisons ? "triste" : "vide" } : {});
  return (
    <>
      <Arene e={e} T={T} cle="vide" style={STYLE_BARCA} foule={null} tz={tz} tf={9999} nuit={false} />
      <BalleOmbre p={[0, R_BALLON, 0]} T={T} roule={0} />
      <Persos lieu={LIEU} prefixe={`${LIEU}.quitte.`} data={data} T={T} frame={frame} cam={e.cam.pos} teinte={() => tz} retouche={retouche} />
      <Titre e={e} T={T} txt="AOÛT 2021" t0={ev.rq_aout - 0.1} t1={ev.rq_annonce + 0.05} y={0.3} w={0.44} accent="#7A1E3A" />
    </>
  );
};

// ====================================================================== VESTIAIRE : le casier qui se vide
type Objet = { nom: string; p: V3; s: V3; c: string; dans: V3 };
const OBJETS: Objet[] = [
  { nom: "maillot", p: [CASIER[0], 3.0, CASIER[2] - 0.95], s: [1.0, 1.7, 0.12], c: "#1F4AA8", dans: [CARTON[0] - 0.2, CARTON[1] + 0.55, CARTON[2]] },
  { nom: "plie", p: [CASIER[0], 1.3, CASIER[2] - 0.6], s: [1.3, 0.42, 0.9], c: "#7A1E3A", dans: [CARTON[0], CARTON[1] + 0.75, CARTON[2] + 0.05] },
  { nom: "cadre", p: [CASIER[0] + 0.45, 4.75, CASIER[2] - 1.05], s: [0.7, 0.55, 0.08], c: "#C9A46A", dans: [CARTON[0] + 0.3, CARTON[1] + 0.95, CARTON[2] - 0.2] },
  { nom: "chaussures", p: [CASIER[0], 0.32, CASIER[2] - 0.4], s: [1.0, 0.4, 0.6], c: "#F2F2F2", dans: [CARTON[0] - 0.1, CARTON[1] + 1.1, CARTON[2] + 0.2] },
];
const DecorVest: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte; ev: Ev }> = ({ e, T, frame, data, ev }) => {
  const z = (cVest ??= construireVestiaire());
  const tz: Teinte = [1.02, 1.0, 0.98];
  const t0 = ev.rq_annonce + 0.2;
  const per = Math.max(1.2, (ev.rq_apres - 0.6 - t0) / (OBJETS.length + 1));
  const lmP = data.acteur("reconquete.vest.lm", T)?.p ?? ([CASIER[0] + 0.4, 0, CASIER[2] + 2.2] as V3);
  const vC = ryVers(lmP, CARTON);
  // phase de l'objet en cours : 0 → 0,45 il prend, 0,45 → 0,8 il se tourne et pose, 0,8 → 1 revient
  const n = Math.floor((T - t0) / per);
  const ph = (T - t0) / per - n;
  const enCours = T > t0 && n < OBJETS.length + 1;
  const retouche = (id: string, _a: Acteur, tt: number): Retouche => {
    if (!id.endsWith(".lm")) return {};
    if (!enCours) return { emotion: "vide", ry: PI };
    const tour = k01(ph, 0.4, 0.62) * (1 - k01(ph, 0.85, 1));
    const ry = PI + (vC - PI) * tour * 0.85;
    const bras = n === OBJETS.length ? -0.3 : ph < 0.45 ? -1.5 + 0.2 * Math.sin(tt * 3) : -1.1;
    const pose: Pose = { y: 0, torse: ph < 0.45 ? 0.15 : 0.32 * tour, tete: [0, n === OBJETS.length ? -0.15 : 0.15], jambeG: mb(-0.03, 0.08), jambeD: mb(0.03, 0.08), brasG: mb(bras, 0.1, -0.4), brasD: mb(bras, -0.05, -0.4) };
    return { pose, ry, emotion: n === OBJETS.length ? "triste" : "vide" };
  };
  // objets : dans le casier, dans la main, puis dans le carton
  const lmA = data.acteur("reconquete.vest.lm", T);
  const main: V3 | null = lmA ? devant({ ...lmA, ry: PI + (vC - PI) * k01(ph, 0.4, 0.62) * 0.85 }, [0, 1.85, 0.9]) : null;
  const objets = OBJETS.map((o, i) => {
    let p = o.p;
    if (T > t0 + i * per + per * 0.8 || n > i) p = o.dans;
    else if (n === i && ph > 0.35 && main) p = main;
    return (
      <mesh key={o.nom} position={p}>
        <boxGeometry args={o.s} />
        <meshBasicMaterial color={o.c} />
      </mesh>
    );
  });
  return (
    <>
      <Zone g={z.piece} t={tz} />
      <Zone g={z.mobilier} t={tz} />
      <Zone g={z.lum} t={[1.2, 1.2, 1.2]} />
      {[-10, 0, 10].map((x) => (
        <group key={x}>
          <Lueur p={[x, 7.3, -1.3]} s={6} c="#E8F0FF" o={0.4} />
          <Tache p={[x, 0.03, -1.3]} s={[7, 5]} c="#E8F0FF" o={0.12} />
        </group>
      ))}
      {/* carton posé sur le banc */}
      <group position={CARTON}>
        <mesh position={[0, 0.45, 0]}>
          <boxGeometry args={[1.8, 0.9, 1.3]} />
          <meshBasicMaterial color="#B08A5A" />
        </mesh>
        <mesh position={[0, 0.91, 0]}>
          <boxGeometry args={[1.6, 0.04, 1.1]} />
          <meshBasicMaterial color="#4A3824" />
        </mesh>
      </group>
      {objets}
      {/* le ballon, dernier objet du casier : il le garde sous le bras (étagère du haut jusque-là) */}
      <BalleOmbre p={n >= OBJETS.length && main ? main : [CASIER[0] - 0.4, 4.4 + R_BALLON, CASIER[2] - 0.5]} T={T} roule={0} />
      <Persos lieu={LIEU} prefixe={`${LIEU}.vest.`} data={data} T={T} frame={frame} cam={e.cam.pos} teinte={() => tz} retouche={retouche} ombres />
    </>
  );
};

// ====================================================================== PARIS (crépuscule)
const DecorParis: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte; ev: Ev }> = ({ e, T, frame, data, ev }) => {
  const z = (cParis ??= construireParis());
  const tz: Teinte = [1.06, 0.95, 0.92];
  const lm = data.acteur("reconquete.paris.lm", T);
  const jongle = T > ev.rq_paris - 0.2;
  const b: V3 | null = lm ? (jongle ? devant(lm, [0.1, (R_BALLON + 0.3 + Math.abs(Math.sin(T * 4.6)) * 1.3) / lm.echelle, 0.75]) : piedDevant(lm, T)) : null;
  const retouche = (id: string, _a: Acteur, tt: number): Retouche => (id.endsWith(".lm") ? { pose: jongle ? poseJongle(tt * 9.2) : poseConduite(tt * 9), emotion: "resolu" } : {});
  void cParisPel;
  return (
    <>
      <CielDeg cam={e.cam.pos} tex={texCielDeg("rq-paris", ["#2C2E62", "#7A5A92", "#E89A7A", "#F6C68A"])} dy={-30} />
      <Zone g={z.ville} t={tz} />
      <Zone g={z.tour} t={[0.9, 0.82, 0.86]} />
      <Zone g={z.lum} t={[1.2, 1.2, 1.2]} />
      <Zone g={z.sol} t={tz} />
      <Zone g={z.lignes} t={tz} />
      <Lueur p={[260, 30, -700]} s={120} c="#FFC48A" o={0.35} />
      <BalleOmbre p={b} T={T} />
      <Persos lieu={LIEU} prefixe={`${LIEU}.paris.`} data={data} T={T} frame={frame} cam={e.cam.pos} teinte={() => tz} retouche={retouche} />
    </>
  );
};

// ====================================================================== WEMBLEY (juin 2022)
const FOULE_WEM = ["#86C3EC", "#FFFFFF", "#86C3EC", "#2B5FB4", "#FFFFFF", "#1C2236", "#2B5FB4", "#E8E8E8"];
function possWem(ev: Ev): Possession[] {
  return [
    [ev.rq_juin - 1, "reconquete.wem.lm"],
    [ev.rq_bat + 0.3, "reconquete.wem.lm"],
    [ev.rq_bat + 0.95, "reconquete.wem.a9"],
    [ev.rq_3 - 0.55, "reconquete.wem.a9"],
  ];
}
const DecorWem: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte; ev: Ev }> = ({ e, T, frame, data, ev }) => {
  const tz: Teinte = [0.98, 0.98, 1.06];
  const fete = T > ev.rq_3 - 0.1;
  const tf = texFoule(fete ? "wem-bras" : "wem", FOULE_WEM, "#141826", fete);
  tf.offset.y = Math.abs(Math.sin(T * (fete ? 7 : 2))) * (fete ? 0.012 : 0.003);
  const P = possWem(ev);
  const but: V3 = [PX + 1.2, 1.3, -2.0];
  let b: V3 | null;
  if (T < ev.rq_3 - 0.55) b = balle(T, P, data);
  else if (T < ev.rq_3 - 0.1) {
    const a = data.acteur("reconquete.wem.a9", ev.rq_3 - 0.55);
    const d = a ? piedDevant(a, ev.rq_3 - 0.55, false) : ([46, R_BALLON, -3] as V3);
    b = enCloche(d, but, (T - (ev.rq_3 - 0.55)) / 0.45, 0.8);
  } else b = [PX + 1.8, R_BALLON, -2.2];
  const leve = k01(T, ev.rq_remp - 0.3, ev.rq_remp + 0.4);
  const retouche = (id: string, _a: Acteur, tt: number): Retouche => {
    const r: Retouche = {};
    if (id === "reconquete.wem.lm") {
      if (tt < ev.rq_bat + 0.3) r.pose = poseConduite(tt * 9);
      if (tt > ev.rq_3 + 0.4) {
        r.pose = leve > 0.02 ? posePorte(tt) : poseJoie(tt, 0.2);
        if (leve > 0.02) r.pose = { ...r.pose, y: 0, jambeG: mb(-0.05, 0.1), jambeD: mb(0.05, 0.1) };
        r.emotion = "sourire";
      }
    } else if (id.startsWith("reconquete.wem.a")) {
      const i = Number(id.slice(-1));
      if (i === 9 && tt > ev.rq_3 - 0.75 && tt < ev.rq_3 - 0.35) r.pose = poseFrappe(k01(tt, ev.rq_3 - 0.75, ev.rq_3 - 0.35));
      if (i === 9 && tt > ev.rq_bat + 0.95 && tt < ev.rq_3 - 0.75) r.pose = poseConduite(tt * 9);
      if (tt > ev.rq_3 + 0.9 + (i % 3) * 0.3) {
        r.pose = leve > 0.02 && i % 2 ? poseApplaudit(tt, i) : poseJoie(tt, i * 0.37);
        r.emotion = "sourire";
      }
    } else if (id.startsWith("reconquete.wem.b") && tt > ev.rq_3) {
      r.pose = poseHanches(tt, id.length);
      r.emotion = "triste";
    }
    return r;
  };
  const lm = data.acteur("reconquete.wem.lm", T);
  const coupe: V3 | null = lm && leve > 0.02 ? [lm.p[0] + 0.05, 3.05 * E_LM - 0.2 + leve * 0.2, lm.p[2] + 0.1] : null;
  return (
    <>
      <Arene e={e} T={T} cle="wem" style={STYLE_WEM} foule={tf} tz={tz} tf={ev.rq_3 - 0.1} nuit />
      <Lueur p={[0, 112, STYLE_WEM.eb * 0.55 + 42]} s={60} c="#FFFFFF" o={0.12} />
      <Flashs T={T} s={STYLE_WEM} n={fete ? 130 : 60} />
      <BalleOmbre p={b} T={T} roule={T < ev.rq_3 ? 1 : 0} />
      <Persos lieu={LIEU} prefixe={`${LIEU}.wem.`} data={data} T={T} frame={frame} cam={e.cam.pos} teinte={() => tz} retouche={retouche} nbDetail={16} portee={260} />
      {coupe && <Coupe p={coupe} s={0.95} />}
      <Confettis T={T} t0={ev.rq_remp - 0.2} centre={[FETE[0], 0, FETE[1]]} />
      <Titre e={e} T={T} txt="WEMBLEY — JUIN 2022" t0={ev.rq_juin + 0.1} t1={ev.rq_3 - 0.05} y={0.3} w={0.7} accent="#86C3EC" />
      <Panneau e={e} T={T} txt="3 – 0" t0={ev.rq_3 + 0.05} t1={ev.rq_fin + 1} accent="#86C3EC" />
      <Titre e={e} T={T} txt="FINALISSIMA" t0={ev.rq_remp - 0.1} t1={ev.rq_fin + 1} y={0.3} w={0.52} accent="#86C3EC" />
    </>
  );
};

// ====================================================================== monde
export const MondeReconquete: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const ev = data.ev as Ev;
  const [decor] = (e.ambiance ?? "mara").split(":");
  if (decor === "vide") return <DecorVide e={e} T={T} frame={frame} data={data} ev={ev} />;
  if (decor === "vest") return <DecorVest e={e} T={T} frame={frame} data={data} ev={ev} />;
  if (decor === "paris") return <DecorParis e={e} T={T} frame={frame} data={data} ev={ev} />;
  if (decor === "wem") return <DecorWem e={e} T={T} frame={frame} data={data} ev={ev} />;
  return <DecorMara e={e} T={T} frame={frame} data={data} ev={ev} />;
};
export const cielReconquete = (e?: EtatConte) => e?.ciel ?? "#0A1022";
void PZ;
