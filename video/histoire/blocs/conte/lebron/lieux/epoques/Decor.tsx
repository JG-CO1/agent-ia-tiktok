/**
 * Lieu « epoques » — décor dynamique. Un seul des cinq décors est dessiné : celui où se trouve la caméra (voir histoire.ts).
 * Tout (lumières, foule, coupes, ligne du record, porte, balle) est fonction du temps et des instants clés, jamais du plan.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import type { Teinte } from "../../../../avatar";
import { poseDebout, type Pose } from "../../../../avatar";
import { halo } from "../../../../textures";
import { Ciel, Faisceau, Lueur, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import { BALLE_LOCALE, poseDribble, poseJoie } from "../../../../ville/anim";
import { A, COUPES, G, H_PANIER, L, LIGNE, O, PI, PORTE_X, PORTE_Z, POS_BALLE_FIN, Q, Q_HOOP, Q_TROTTOIR, TROPHEES, X_FRANCHIT, Y_MARQUE, Z_LIGNE, balles, decorDe, off, teteLigne, yLigne } from "./histoire";
import { AR, PROJ_LYCEE, arene, gym, lycee, olympique, quartier, OL } from "./monde";
import { Anneau, BalleCube, CielDeg, Coupe, PointsFn, Persos, R_CUBE, TropheeBalle, alea, dans, k01, loc, mel, rebondir, texCielDeg, texture, type Retouche } from "./outils";

type Ev = Record<string, number>;
type P = { e: EtatConte; T: number; frame: number; data: DonneesConte };
const mul = (t: Teinte, k: number): Teinte => [t[0] * k, t[1] * k, t[2] * k];
const mix = (a: Teinte, b: Teinte, k: number): Teinte => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];

// ------------------------------------------------------------------ Ligne du record (décor G)
const Ligne: React.FC<{ T: number; ev: Ev }> = ({ T, ev }) => {
  const xh = teteLigne(T, ev);
  const segs: React.ReactNode[] = [];
  const pts: Array<[number, number]> = [];
  for (const [x, y] of LIGNE) if (x < xh) pts.push([x, y]);
  pts.push([xh, yLigne(xh)]);
  for (let i = 0; i < pts.length - 1; i++) {
    const [xa, ya] = pts[i];
    const [xb, yb] = pts[i + 1];
    const L = Math.hypot(xb - xa, yb - ya);
    if (L < 0.01) continue;
    const ang = Math.atan2(yb - ya, xb - xa);
    segs.push(
      <group key={i} position={[(xa + xb) / 2, (ya + yb) / 2, Z_LIGNE]} rotation={[0, 0, ang]}>
        <mesh scale={[L + 0.3, 0.34, 0.34]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial color="#FFD978" toneMapped={false} />
        </mesh>
        <mesh scale={[L + 0.3, 1.4, 0.2]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial color="#FFB43A" transparent opacity={0.22} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      </group>,
    );
  }
  const franchi = T >= ev.ep_franchit;
  const kf = franchi ? Math.max(0, 1 - (T - ev.ep_franchit) / 0.9) : 0;
  const tirets: React.ReactNode[] = [];
  for (let x = -31; x < 27; x += 2.2) tirets.push(<mesh key={x} position={[x, Y_MARQUE, Z_LIGNE - 0.1]} scale={[1.3, 0.16, 0.16]}><boxGeometry args={[1, 1, 1]} /><meshBasicMaterial color={franchi ? "#8A93B8" : "#DCE6FF"} transparent opacity={franchi ? 0.5 : 0.85} /></mesh>);
  return (
    <>
      {/* quadrillage pâle du graphique */}
      <mesh position={[-3, 12.5, Z_LIGNE - 0.4]}>
        <planeGeometry args={[60, 26]} />
        <meshBasicMaterial map={texGrille()} transparent opacity={0.55} depthWrite={false} color="#6E86D8" />
      </mesh>
      {tirets}
      {segs}
      <Lueur p={[xh, yLigne(xh), Z_LIGNE + 0.4]} s={7} c="#FFC860" o={0.8} />
      <Lueur p={[xh, yLigne(xh), Z_LIGNE + 0.4]} s={2.2} c="#FFFFFF" o={0.95} />
      {kf > 0 && <Lueur p={[X_FRANCHIT, Y_MARQUE, Z_LIGNE + 0.5]} s={26 * (1.2 - kf)} c="#FFD27A" o={0.85 * kf} />}
      {franchi && <Faisceau p={[X_FRANCHIT, Y_MARQUE, Z_LIGNE]} dir={[0, 1, 0]} long={14} rayon={1.2 + 2 * (1 - kf)} c="#FFD27A" o={0.12 * kf + 0.03} />}
    </>
  );
};
const texGrille = () =>
  texture("ep-grille", 512, 256, (c) => {
    c.clearRect(0, 0, 512, 256);
    c.strokeStyle = "rgba(160,190,255,0.35)";
    c.lineWidth = 2;
    for (let x = 0; x <= 512; x += 512 / 30) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, 256);
      c.stroke();
    }
    for (let y = 0; y <= 256; y += 256 / 13) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(512, y);
      c.stroke();
    }
    const g = c.createRadialGradient(256, 128, 40, 256, 128, 300);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(5,7,15,1)");
    c.globalCompositeOperation = "destination-out";
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 256);
  });

// ------------------------------------------------------------------ Pluie (traits fins autour de la caméra)
const Pluie: React.FC<{ T: number; cam: V3; o: number }> = ({ T, cam, o }) => {
  const n = 380;
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 6), 3));
    return g;
  }, []);
  const pos = geo.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < n; i++) {
    const x = cam[0] + (alea(i * 3 + 1) - 0.5) * 40;
    const z = cam[2] + (alea(i * 3 + 2) - 0.5) * 40;
    const h = 18;
    const y = (((alea(i * 3 + 3) * h - T * (22 + 8 * alea(i + 9))) % h) + h) % h;
    pos.setXYZ(i * 2, x, y, z);
    pos.setXYZ(i * 2 + 1, x - 0.08, y + 1.3, z);
  }
  pos.needsUpdate = true;
  return (
    <lineSegments geometry={geo} frustumCulled={false} renderOrder={8}>
      <lineBasicMaterial color="#AFC4E8" transparent opacity={0.5 * o} depthWrite={false} fog={false} />
    </lineSegments>
  );
};

/** Éclairs d'appareils photo dans les gradins d'une cuvette (points blancs qui clignotent). */
const Flashs: React.FC<{ T: number; n: number; X: number; Z: number; N: number; pas: number; haut: number; densite: number }> = ({ T, n, X, Z, N, pas, haut, densite }) => (
  <PointsFn n={n} T={T} taille={2.4} couleur="#FFFFFF" opacite={0.95} fn={(i, t, o) => {
    const ph = (t * (1.6 + alea(i + 3) * 1.4) + alea(i * 7.1)) % 1;
    if (ph > 0.07 * densite) return false;
    const r = Math.floor(alea(i * 1.3) * N);
    const cote = Math.floor(alea(i * 2.9) * 4);
    const hx = X + r * pas + pas * 0.5;
    const hz = Z + r * pas + pas * 0.5;
    const u = alea(i * 4.7) * 2 - 1;
    o[1] = (r + 1) * haut + 1.6;
    if (cote < 2) {
      o[0] = u * hx;
      o[2] = cote ? hz : -hz;
    } else {
      o[2] = u * hz;
      o[0] = cote === 2 ? hx : -hx;
    }
    return true;
  }} />
);

// =============================================================================== G : gymnase immense et sombre
const DecorG: React.FC<P> = ({ e, T, frame, data }) => {
  const z = gym();
  const ev = data.ev as Ev;
  const B = balles(ev);
  const cam = e.cam.pos;
  const avantTrophees = T < ev.ep_avant;
  const voirCoupes = T >= ev.ep_coupes - 0.25;
  const voirTrophees = T >= ev.ep_trophees - 0.25;
  const ouvre = k01(T, ev.ep_nom - 0.5, ev.ep_nom + 1.1);
  const voici = k01(T, ev.ep_voici, ev.ep_akron + 1.4);
  const lumBase: Teinte = [0.5, 0.55, 0.82];
  const tSol = mix(lumBase, [0.6, 0.55, 0.62], ouvre * 0.4);
  // balle
  let balle: { p: V3; rot: V3 } | null = null;
  let lueur = 0;
  if (T < ev.ep_coupes) balle = rebondir(T, B.ouverture);
  else if (T < ev.ep_trophees) balle = rebondir(T, B.coupes);
  else if (T < ev.ep_record) balle = rebondir(T, B.trophees);
  else if (T < ev.ep_avant) {
    const xh = teteLigne(T, ev);
    balle = { p: [xh, yLigne(xh) + R_CUBE + 0.25, Z_LIGNE + 0.2], rot: [T * 4, T * 2, 0] };
    lueur = 0.9;
  } else {
    const r = Math.sin(T * 1.3) * 0.04;
    balle = { p: [POS_BALLE_FIN[0], R_CUBE, POS_BALLE_FIN[2]], rot: [0, 0.6 + T * 0.05 * voici, r * (1 - voici)] };
    lueur = 0.15 + voici * 1.4;
  }
  const retouche = (id: string, _a: unknown, t: number): Retouche => {
    if (id !== "epoques.lbj") return { cache: true };
    if (t < ev.ep_nom - 0.6) return { cache: true };
    const a = data.acteur(id, t);
    const x = a ? a.p[0] : PORTE_X;
    const dPorte = Math.abs(x - PORTE_X);
    const dBeam = a ? Math.hypot(a.p[0], a.p[2]) : 99;
    const contre: Teinte = [0.08, 0.08, 0.12];
    const sousFaisceau: Teinte = [0.85, 0.7, 0.58];
    const k = Math.max(0, 1 - dBeam / 7);
    const op = t < ev.ep_difficultes ? k01(t, ev.ep_nom - 0.4, ev.ep_nom + 1.6) : 1;
    return { teinte: mix(dPorte < 30 ? contre : [0.16, 0.17, 0.26], sousFaisceau, k), opacite: op < 0.99 ? op : undefined, ombre: false, emotion: "resolu" };
  };
  return (
    <>
      <Zone g={z.sol} t={tSol} />
      <Zone g={z.mur} t={mul(lumBase, 0.9)} />
      <Zone g={z.bois} t={mul(lumBase, 0.9)} />
      <Zone g={z.struct} t={lumBase} />
      <Zone g={z.fen} t={[1.05, 1.15, 1.35]} />
      {/* faisceau central (projecteur suspendu) */}
      <Lueur p={[0, 23.0, 0]} s={5} c="#FFE6B0" o={0.9} />
      <Faisceau p={[0, 23.0, 0]} dir={[0, -1, 0]} long={23} rayon={6.2} c="#FFDFA4" o={0.075} />
      <Faisceau p={[0, 23.0, 0]} dir={[0, -1, 0]} long={23} rayon={3.4} c="#FFE9C4" o={0.06} />
      <Tache p={[0, 0.06, 0]} s={[17, 17]} c="#FFD69A" o={0.5} />
      {/* rais de lune des hautes fenêtres */}
      {[-40, -30, -20, -10, 0, 10, 20, 30, 40].map((x, i) => (
        <group key={i}>
          <Faisceau p={[x, 19, -29.6]} dir={[0.12, -0.72, 1]} long={34} rayon={3.6} c="#7FA2F0" o={0.03} />
          <Tache p={[x + 3.2, 0.05, -2.5]} s={[6.4, 9]} c="#7FA2F0" o={0.13} />
        </group>
      ))}
      {/* poussière dans la lumière */}
      <PointsFn n={260} T={T} taille={0.16} couleur="#FFE8C0" opacite={0.75} fn={(i, t, o) => {
        const a = alea(i) * PI * 2;
        const r = Math.sqrt(alea(i + 40)) * 5.8;
        o[0] = Math.cos(a + t * 0.03) * r;
        o[2] = Math.sin(a + t * 0.03) * r;
        o[1] = (((alea(i + 90) * 22 + t * (0.18 + alea(i + 7) * 0.2)) % 22) + 22) % 22;
        return true;
      }} />
      {/* paniers */}
      <Anneau p={[26.6, H_PANIER, 0]} t={lumBase} />
      <Anneau p={[-26.6, H_PANIER, 0]} t={lumBase} />
      {/* coupes et trophées : s'allument un à un, disparaissent à « Mais avant les trophées » */}
      {avantTrophees && voirCoupes &&
        COUPES.map((p, i) => {
          const a = k01(T, ev[`ep_c${i}`], ev[`ep_c${i}`] + 0.18);
          return (
            <group key={`c${i}`}>
              <Coupe p={p} allume={a} t={[0.7, 0.75, 1]} echelle={1.15} />
              {a > 0.05 && <Faisceau p={[p[0], 20, p[2]]} dir={[0, -1, 0]} long={19.5} rayon={2.2} c="#FFD27A" o={0.09 * a} />}
              {a > 0.05 && <Tache p={[p[0], 0.07, p[2]]} s={[7, 7]} c="#FFCC66" o={0.45 * a} />}
            </group>
          );
        })}
      {avantTrophees && voirTrophees &&
        TROPHEES.map((p, i) => {
          const a = k01(T, ev[`ep_t${i}`], ev[`ep_t${i}`] + 0.18);
          return (
            <group key={`t${i}`}>
              <TropheeBalle p={p} allume={a} t={[0.7, 0.75, 1]} echelle={1.15} />
              {a > 0.05 && <Faisceau p={[p[0], 20, p[2]]} dir={[0, -1, 0]} long={19.5} rayon={2.0} c="#FFD27A" o={0.09 * a} />}
              {a > 0.05 && <Tache p={[p[0], 0.07, p[2]]} s={[6.5, 6.5]} c="#FFCC66" o={0.45 * a} />}
            </group>
          );
        })}
      {T >= ev.ep_record - 0.1 && T < ev.ep_avant && <Ligne T={T} ev={ev} />}
      {/* la grande porte de l'ouest : fermée, puis ouverte sur une lumière dorée (contre-jour) */}
      {[-1, 1].map((s) => (
        <group key={s} position={[PORTE_X - 0.1, 0, PORTE_Z + s * 5.3]} rotation={[0, -s * ouvre * 1.35, 0]}>
          <mesh position={[0, 5.75, -s * 2.65]}>
            <boxGeometry args={[0.35, 11.5, 5.3]} />
            <meshBasicMaterial color={new THREE.Color("#2A2F44").multiplyScalar(0.8)} />
          </mesh>
        </group>
      ))}
      {ouvre > 0.01 && (
        <>
          <mesh position={[PORTE_X - 1.6, 5.8, PORTE_Z]} rotation={[0, PI / 2, 0]}>
            <planeGeometry args={[10.8, 11.6]} />
            <meshBasicMaterial color="#FFE9C2" transparent opacity={ouvre} toneMapped={false} fog={false} />
          </mesh>
          <Lueur p={[PORTE_X - 0.5, 5.5, PORTE_Z]} s={30 * ouvre} c="#FFD9A0" o={0.6 * ouvre} />
          <Faisceau p={[PORTE_X - 0.5, 6.2, PORTE_Z]} dir={[1, -0.16, -0.18]} long={46} rayon={8} c="#FFDCA8" o={0.07 * ouvre} />
          <Tache p={[PORTE_X + 18, 0.05, PORTE_Z - 3]} s={[38, 11]} c="#FFDCA8" o={0.32 * ouvre} />
        </>
      )}
      <Persos lieu="epoques" data={data} T={T} frame={frame} cam={cam} teinte={() => lumBase} retouche={retouche} />
      {balle && <BalleCube p={balle.p} rot={balle.rot} lueur={lueur} />}
      {balle && T < ev.ep_record && <Tache p={[balle.p[0], 0.08, balle.p[2]]} s={[1.6, 1.6]} c="#000000" o={0.5 * Math.max(0, 1 - (balle.p[1] - R_CUBE) / 4)} />}
      {voici > 0 && <Lueur p={[POS_BALLE_FIN[0], R_CUBE, POS_BALLE_FIN[2]]} s={3 + 5 * voici} c="#FF9A3A" o={0.35 * voici} />}
    </>
  );
};

// =============================================================================== Q : terrain de quartier la nuit
const NUIT = () => texCielDeg("ep-nuit", ["#02040C", "#060B1E", "#0E1A3A", "#24315A"]);
const DecorQ: React.FC<P> = ({ e, T, frame, data }) => {
  const z = quartier();
  const ev = data.ev as Ev;
  const cam = e.cam.pos;
  const pluie = T >= ev.ep_difficultes - 0.2;
  const clig = pluie ? (Math.sin(T * 23) > 0.7 && Math.sin(T * 5.1) > 0.2 ? 0.45 : 1) : 1 + 0.03 * Math.sin(T * 11);
  const nuit: Teinte = pluie ? [0.42, 0.48, 0.72] : [0.5, 0.56, 0.86];
  const lampe: V3 = [Q[0] + 4.8, 9.6, -5.2];
  const enfant = data.acteur("epoques.enfant", T);
  // dribble de l'enfant (balle cubique)
  let balle: { p: V3; rot: V3 } | null = null;
  let poseE: Pose | undefined;
  if (enfant && !pluie) {
    const u = (((T - ev.ep_enfant) / 0.62) % 1 + 1) % 1;
    const d = poseDribble(T, u, 1.2);
    poseE = d.pose;
    const q = loc(enfant.p, enfant.ry, enfant.echelle, [BALLE_LOCALE.x, 0, BALLE_LOCALE.z]);
    balle = { p: [q[0], Math.max(R_CUBE * 0.8, d.yBalle * enfant.echelle), q[2]], rot: [T * 2, 0.3, 0] };
  } else if (pluie) {
    balle = { p: [Q[0] + Q_TROTTOIR[0] + 1.1, R_CUBE * 0.8, Q_TROTTOIR[2] + 1.3], rot: [0, 0.4, 0] };
  }
  const chaud = (p: V3): Teinte => {
    const d = Math.hypot(p[0] - (Q[0] + 2), p[2] + 8);
    const k = Math.max(0, 1 - d / 10) * clig;
    return [nuit[0] + 0.75 * k, nuit[1] + 0.38 * k, nuit[2] - 0.12 * k];
  };
  const retouche = (id: string, _a: unknown, t: number): Retouche => {
    if (id === "epoques.enfant") return pluie ? { cache: true } : { pose: poseE, emotion: "resolu" };
    if (id === "epoques.enfant_assis") return pluie ? { emotion: "triste", pose: { ...poseDebout(t, 1), y: -0.95 + 0.0, torse: 0.35, tete: [0.1, 0.35], jambeG: { x: -1.5, z: 0.08, pli: 1.6 }, jambeD: { x: -1.5, z: -0.08, pli: 1.6 }, brasG: { x: -0.9, z: 0.15, pli: -0.9 }, brasD: { x: -0.9, z: -0.15, pli: -0.9 } } } : { cache: true };
    return { cache: true };
  };
  return (
    <>
      <CielDeg cam={cam} tex={NUIT()} />
      <Ciel etoiles />
      <sprite position={[cam[0] + 20, 40, cam[2] - 330]} scale={[520, 120, 1]} renderOrder={-26}>
        <spriteMaterial map={halo()} color="#3A4A7A" transparent opacity={0.45} depthWrite={false} fog={false} />
      </sprite>
      <group position={Q}>
        <Zone g={z.sol} t={nuit} />
        <Zone g={z.maison} t={mul(nuit, 0.95)} />
        <Zone g={z.bois} t={nuit} />
        <Zone g={z.veg} t={mul(nuit, 0.9)} />
        <Zone g={z.loin} t={[0.7, 0.75, 1.0]} />
        <Zone g={z.fen} t={[1.3, 1.2, 1.05]} />
        <Anneau p={Q_HOOP} t={chaud([Q[0], 0, -12])} couleur="#C8502A" />
        {/* lampadaire au sodium */}
        <Tache p={[2, 0.08, -9]} s={[17, 17]} c="#FFA24A" o={0.42 * clig} />
        <Tache p={[-1.5, 0.08, -8]} s={[3, 3]} c="#FFC27A" o={0.5 * clig} />
        <Tache p={[-3, 0.08, -1.5]} s={[4, 4]} c="#FFB060" o={0.3 * clig} />
        <Faisceau p={[4.8, 9.6, -5.2]} dir={[-0.3, -1, -0.35]} long={11} rayon={5.5} c="#FFAA55" o={0.07 * clig} />
      </group>
      <Lueur p={lampe} s={9 * clig} c="#FFA84A" o={0.65} />
      <Lueur p={lampe} s={2.4} c="#FFE2B0" o={0.95 * clig} />
      {pluie && <Pluie T={T} cam={cam} o={k01(T, ev.ep_difficultes - 0.2, ev.ep_difficultes + 0.6)} />}
      <Persos lieu="epoques" data={data} T={T} frame={frame} cam={cam} teinte={(p) => chaud(p)} retouche={retouche} />
      {balle && <BalleCube p={balle.p} rot={balle.rot} s={0.82} />}
    </>
  );
};

// =============================================================================== A : la grande arène illuminée
/** Humeur de l'arène : 0 = éclatante ; pendant « attentes » : spots + flashs ; « échecs » : rouge sourd ; « retours » : flambée dorée. */
function humeurArene(T: number, ev: Ev) {
  if (T < ev.ep_attentes - 1) return { lum: 1, rouge: 0, flash: 0.5, foule: 1, surge: 0 };
  const att = T < ev.ep_echecs ? 1 : 0;
  const ech = T >= ev.ep_echecs && T < ev.ep_retours ? k01(T, ev.ep_echecs, ev.ep_echecs + 0.25) : 0;
  const ret = T >= ev.ep_retours ? k01(T, ev.ep_retours, ev.ep_retours + 0.35) : 0;
  return { lum: att ? 0.62 : ech ? mel(0.62, 0.35, ech) : mel(0.35, 1.08, ret), rouge: ech, flash: att ? 1.6 : 0, foule: ret > 0.3 ? 1 : 0, surge: ret * Math.max(0, 1 - (T - ev.ep_retours) / 1.2) };
}
const DecorA: React.FC<P> = ({ e, T, frame, data }) => {
  const z = arene();
  const ev = data.ev as Ev;
  const B = balles(ev);
  const cam = e.cam.pos;
  const h = humeurArene(T, ev);
  const tint = (t: Teinte): Teinte => mix(mul(t, h.lum), [0.7 * h.lum + 0.25, 0.22, 0.2], h.rouge * 0.6);
  const balle = dans(T, ev.ep_arenes - 0.3, ev.ep_projecteurs + 0.2) ? rebondir(T, B.arene) : null;
  const saute = h.foule && Math.floor(T * 4.4) % 2 === 1;
  const retouche = (id: string, _a: unknown, t: number): Retouche => {
    if (id !== "epoques.lbj_arene" || t < ev.ep_attentes - 0.5) return { cache: true };
    let pose: Pose = { ...poseDebout(t, 2), tete: [0, 0.22] };
    if (t >= ev.ep_echecs && t < ev.ep_retours) pose = { ...poseDebout(t, 2), torse: 0.45, tete: [0, 0.6], brasG: { x: -0.4, z: 0.1, pli: -0.5 }, brasD: { x: -0.4, z: -0.1, pli: -0.5 }, jambeG: { x: -0.3, z: 0.1, pli: 0.5 }, jambeD: { x: -0.3, z: -0.1, pli: 0.5 }, y: -0.18 };
    if (t >= ev.ep_retours) pose = poseJoie(t, k01(t, ev.ep_retours, ev.ep_retours + 0.4));
    return { pose, emotion: t >= ev.ep_retours ? "sourire" : t >= ev.ep_echecs ? "triste" : "resolu", teinte: tint([0.95, 0.88, 0.85]), halo: ["#FFD27A", 9, 0.25 + 0.4 * h.surge] };
  };
  return (
    <group>
      <group position={A}>
        <Zone g={z.sol} t={tint([1.0, 0.95, 0.88])} />
        <Zone g={z.gradins} t={tint([0.55, 0.6, 0.85])} />
        <Zone g={saute ? z.foule2 : z.foule} t={tint([0.72, 0.7, 0.82])} />
        <Zone g={z.mur} t={tint([0.6, 0.62, 0.8])} />
        <Zone g={z.led} t={mul([1.25, 1.15, 1.0], 0.5 + 0.5 * h.lum)} />
        <Zone g={z.struct} t={tint([0.7, 0.72, 0.9])} />
        <Anneau p={[20.6, H_PANIER, 0]} />
        <Anneau p={[-20.6, H_PANIER, 0]} />
        <Tache p={[0, 0.06, 0]} s={[52, 30]} c="#FFE2B0" o={0.22 * h.lum} />
        {/* couronne de projecteurs */}
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * PI * 2;
          const p: V3 = [Math.cos(a) * 24, AR.N * AR.HAUT + 9.4, Math.sin(a) * 12];
          return (
            <group key={i}>
              <Lueur p={p} s={4.5} c="#FFF0D0" o={0.85 * h.lum} />
              <Faisceau p={p} dir={[-Math.cos(a) * 0.9, -1, -Math.sin(a) * 0.5]} long={26} rayon={3.6} c={h.rouge > 0.3 ? "#FF6A4A" : "#FFE8C0"} o={0.035 * h.lum + 0.06 * h.surge} />
            </group>
          );
        })}
        {h.lum < 0.8 && <Faisceau p={[0, 24, 0.6]} dir={[0, -1, 0]} long={24} rayon={3.2} c={h.rouge > 0.3 ? "#FF8A6A" : "#FFE6B8"} o={0.09} />}
        {h.lum < 0.8 && <Tache p={[0, 0.07, 0.6]} s={[8, 8]} c="#FFE6B8" o={0.45} />}
        {h.flash > 0 && <Flashs T={T} n={160} X={AR.X} Z={AR.Z} N={AR.N} pas={AR.PAS} haut={AR.HAUT} densite={h.flash} />}
        {h.surge > 0 && <PointsFn n={160} T={T} taille={0.5} couleur="#FFD27A" opacite={0.9} fn={(i, t, o) => {
          const dt = t - ev.ep_retours;
          if (dt < 0) return false;
          const a = alea(i) * PI * 2;
          const v = 6 + alea(i + 5) * 10;
          o[0] = Math.cos(a) * v * dt;
          o[2] = 0.6 + Math.sin(a) * v * dt * 0.6;
          o[1] = 2 + (4 + alea(i + 9) * 6) * dt - 4 * dt * dt;
          return o[1] > 0;
        }} />}
      </group>
      <Persos lieu="epoques" data={data} T={T} frame={frame} cam={cam} teinte={() => tint([0.9, 0.85, 0.85])} retouche={retouche} />
      {balle && <BalleCube p={off(A, balle.p)} rot={balle.rot} />}
    </group>
  );
};

// =============================================================================== L : le gymnase de lycée (projecteurs qui s'éteignent)
const DecorL: React.FC<P> = ({ e, T, data }) => {
  const z = lycee();
  const ev = data.ev as Ev;
  const B = balles(ev);
  void e;
  const off_ = PROJ_LYCEE.map((_, i) => T >= ev.ep_proj_off + [0, 4, 1, 5, 2, 6, 3, 7][i] * 0.075);
  const nOn = off_.filter((x) => !x).length;
  const lum = 0.18 + 0.82 * (nOn / PROJ_LYCEE.length);
  const t: Teinte = [0.98 * lum, 0.9 * lum, 0.82 * lum];
  const balle = rebondir(T, B.lycee);
  return (
    <group position={L}>
      <Zone g={z.sol} t={t} />
      <Zone g={z.mur} t={t} />
      <Zone g={z.bois} t={t} />
      <Zone g={z.foule} t={mul(t, 0.95)} />
      <Zone g={z.ban} t={t} />
      <Anneau p={[18.6, H_PANIER, 0]} t={t} />
      <Anneau p={[-18.6, H_PANIER, 0]} t={t} />
      {PROJ_LYCEE.map(([x, zz], i) => (
        <group key={i}>
          <mesh position={[x, 14.4, zz]}>
            <boxGeometry args={[2.2, 0.5, 2.2]} />
            <meshBasicMaterial color={off_[i] ? "#202024" : "#FFF6DA"} />
          </mesh>
          {!off_[i] && (
            <>
              <Lueur p={[x, 14.0, zz]} s={6} c="#FFEFC8" o={0.75} />
              <Faisceau p={[x, 14.0, zz]} dir={[0, -1, 0]} long={14} rayon={4.2} c="#FFEFC8" o={0.05} />
              <Tache p={[x, 0.06, zz]} s={[12, 12]} c="#FFEFC8" o={0.2} />
            </>
          )}
        </group>
      ))}
      <BalleCube p={balle.p} rot={balle.rot} />
    </group>
  );
};

// =============================================================================== O : le terrain olympique
const DecorO: React.FC<P> = ({ T, data }) => {
  const z = olympique();
  const ev = data.ev as Ev;
  const B = balles(ev);
  const balle = rebondir(T, B.olympique);
  const t: Teinte = [1.05, 1.05, 1.1];
  return (
    <group position={O}>
      <Zone g={z.sol} t={t} />
      <Zone g={z.gradins} t={[0.85, 0.88, 0.95]} />
      <Zone g={z.foule} t={[0.9, 0.9, 0.95]} />
      <Zone g={z.mur} t={[0.9, 0.92, 1.0]} />
      <Zone g={z.ban} t={[1.15, 1.15, 1.15]} />
      <Anneau p={[20.6, H_PANIER, 0]} />
      <Anneau p={[-20.6, H_PANIER, 0]} />
      <Tache p={[0, 0.06, 0]} s={[52, 30]} c="#FFFFFF" o={0.18} />
      <Flashs T={T} n={90} X={OL.X} Z={OL.Z} N={OL.N} pas={OL.PAS} haut={OL.HAUT} densite={0.7} />
      <BalleCube p={balle.p} rot={balle.rot} />
    </group>
  );
};

export const MondeEpoques: React.FC<P> = (props) => {
  const d = decorDe(props.e.cam.pos[0]);
  void G;
  return d === "G" ? <DecorG {...props} /> : d === "Q" ? <DecorQ {...props} /> : d === "A" ? <DecorA {...props} /> : d === "L" ? <DecorL {...props} /> : <DecorO {...props} />;
};
/** Couleur de fond selon le décor. */
export const cielEpoques = (e: EtatConte): string => {
  const d = decorDe(e.cam.pos[0]);
  return d === "G" ? "#04060E" : d === "Q" ? "#050A1C" : d === "A" ? "#060912" : d === "L" ? "#120C08" : "#DDE4EE";
};
