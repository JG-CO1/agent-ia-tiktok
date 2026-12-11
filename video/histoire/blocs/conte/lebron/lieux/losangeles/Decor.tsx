/**
 * Lieu « losangeles » — décor dynamique : ville au couchant, intérieur de l'arène (2020 : gradins dans l'ombre ; 2023 : foule bleu nuit
 * et or), vide du record (ligne dorée, marques « 38 387 » et « 40 000 »), cartons de dates. Tout est fonction du temps et des instants clés.
 */
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import { poseDebout, type Pose, type Teinte } from "../../../../avatar";
import { halo } from "../../../../textures";
import { Faisceau, Lueur, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import { BALLE_LOCALE, poseDribble, poseJoie, poseTir } from "../../../../ville/anim";
import { AR, H_PANIER, HOOP_D, MAILLOTS, PI, R, TROPHEES_LA, X_4000, X_DEBUT, Y_3838, Y_4000, balleTir, decorDe, etatLbj, off, tLache, tPivot, teteRec, yRec } from "./histoire";

const Bloc: React.FC<{ p: V3; s: V3; c: string; t: Teinte; brut?: boolean }> = ({ p, s, c, t, brut }) => {
  const k = brut ? 1 : 1;
  const col = new THREE.Color(c);
  col.setRGB(Math.min(1, col.r * t[0] * k), Math.min(1, col.g * t[1] * k), Math.min(1, col.b * t[2] * k));
  return (
    <mesh position={p} scale={s}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial color={col} />
    </mesh>
  );
};
import { ARENE_EXT, CU, arene, record, ville } from "./monde";
import { Anneau, BalleCube, CielDeg, Incrust, PointsFn, Persos, R_CUBE, TropheeBalle, alea, dans, k01, loc, mel, texCielDeg, texture, type Retouche } from "./outils";
import { CARTONS, texMarque } from "./toile";
import { E_LBJ_ADULTE } from "../../cast";

type Ev = Record<string, number>;
type P = { e: EtatConte; T: number; frame: number; data: DonneesConte };
const mul = (t: Teinte, k: number): Teinte => [t[0] * k, t[1] * k, t[2] * k];
const mix = (a: Teinte, b: Teinte, k: number): Teinte => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const mb = (x = 0, z = 0, pli = 0) => ({ x, z, pli });
const poseDefense = (T: number, g: number, bras = 0): Pose => {
  const s = Math.sin(T * 4.6 + g);
  return { y: -0.22, torse: 0.18, tete: [0, 0.08], jambeG: mb(-0.55 + s * 0.12, 0.32, 0.7), jambeD: mb(-0.55 - s * 0.12, 0.32, 0.7), brasG: mb(mel(-0.9, -2.8, bras), 0.9 - 0.7 * bras, -0.5), brasD: mb(mel(-0.9, -2.8, bras), -0.9 + 0.7 * bras, -0.5) };
};
const poseTeteBasse = (T: number, g: number): Pose => ({ ...poseDebout(T, g), torse: 0.2, tete: [0.2 * Math.sin(g), 0.55], brasG: mb(0.05, 0.1, -0.2), brasD: mb(0.05, 0.1, -0.2) });

// =============================================================================== état de LeBron (pose, balle) — repère monde
type EtatL = { cache: boolean; p: V3; ry: number; pose: Pose; balle: V3 | null; emotion: "resolu" | "sourire" | "neutre" | "curieux" };
function lbj(T: number, ev: Ev): EtatL {
  const s = etatLbj(T, ev);
  const e = E_LBJ_ADULTE;
  const p = off(AR, s.p);
  const dribble = (pas: number, g: number) => {
    const u = ((T / pas) % 1 + 1) % 1;
    const d = poseDribble(T, u, g);
    const q = loc(p, s.ry, e, [BALLE_LOCALE.x, 0, BALLE_LOCALE.z]);
    return { pose: d.pose, balle: [q[0], Math.max(R_CUBE, d.yBalle * e), q[2]] as V3 };
  };
  switch (s.phase) {
    case "dribble20": {
      const d = dribble(0.5, 1);
      return { cache: false, p, ry: s.ry, pose: d.pose, balle: d.balle, emotion: "resolu" };
    }
    case "joie20": {
      // la balle lancée très haut au coup de sifflet final
      const dt = T - ev.la_remporte;
      const b: V3 | null = dt < 2.6 ? [p[0] + 0.8 + dt * 0.6, Math.max(R_CUBE, 3.8 + 12 * dt - 6.2 * dt * dt), p[2] - 0.6 - dt * 0.4] : null;
      return { cache: false, p, ry: s.ry, pose: poseJoie(T, s.k), balle: b, emotion: "sourire" };
    }
    case "maillots":
      return { cache: false, p, ry: s.ry, pose: { ...poseDebout(T, 0.7), tete: [Math.sin((T - ev.la_m0) * 1.4) * 0.35 * k01(T, ev.la_m0 - 0.4, ev.la_m0), -0.05] }, balle: null, emotion: "resolu" };
    case "dribble23": {
      const d = dribble(0.42, 2);
      return { cache: false, p, ry: s.ry, pose: d.pose, balle: d.balle, emotion: "resolu" };
    }
    case "dos": {
      const d = dribble(0.62, 3);
      return { cache: false, p, ry: s.ry, pose: d.pose, balle: d.balle, emotion: "resolu" };
    }
    case "pivot": {
      const t = poseTir(0);
      return { cache: false, p, ry: s.ry, pose: t.pose, balle: loc(p, s.ry, e, t.balle ?? [0, 1.35, 0.62]), emotion: "resolu" };
    }
    case "tir": {
      const t = poseTir(s.k);
      const pp: V3 = [p[0], t.saut * e, p[2]];
      let b: V3 | null = t.balle ? loc(pp, s.ry, e, t.balle) : null;
      if (!b) b = vol(T, ev);
      return { cache: false, p: pp, ry: s.ry, pose: t.pose, balle: b, emotion: "resolu" };
    }
    case "joie23":
      return { cache: false, p, ry: s.ry, pose: poseJoie(T * 0.8, s.k), balle: null, emotion: "sourire" };
  }
  return { cache: true, p, ry: 0, pose: poseDebout(T, 0), balle: null, emotion: "neutre" };
}
/** vol de la balle après le lâcher (repère monde) */
function vol(T: number, ev: Ev): V3 | null {
  const tl = tLache(ev);
  const s = etatLbj(tl - 0.001, ev);
  const t = poseTir(0.6199);
  const pp: V3 = [AR[0] + s.p[0], t.saut * E_LBJ_ADULTE, s.p[2]];
  const dep = loc(pp, s.ry, E_LBJ_ADULTE, t.balle ?? [0, 4.05, 0.45]);
  const b = balleTir(T, ev, [dep[0] - AR[0], dep[1], dep[2]]);
  return b ? off(AR, b) : null;
}

// =============================================================================== cartons (incrustés, au-dessus des sous-titres)
function cartons(T: number, ev: Ev): Array<{ tex: THREE.Texture; o: number }> {
  const f = (a: number, b: number) => Math.min(k01(T, a, a + 0.35), 1 - k01(T, b - 0.25, b));
  const out = [
    { tex: CARTONS.la2018(), o: f(ev.la_2018, ev.la_2020 - 0.1) },
    { tex: CARTONS.la2020(), o: f(ev.la_remporte, ev.la_mvp - 0.1) },
    { tex: CARTONS.equipes(), o: f(ev.la_m0, ev.la_m2 + 3) },
    { tex: CARTONS.fev2023(), o: f(ev.la_date, ev.la_ses - 0.1) },
    { tex: CARTONS.histoire(), o: f(ev.la_lebron + 0.1, ev.la_puis - 0.1) },
    { tex: CARTONS.mars2024(), o: f(ev.la_mars - 0.15, ev.la_il + 0.3) }, // s'efface avant que la marque « 40 000 » ne monte sous le carton
  ];
  return out.filter((c) => c.o > 0.01);
}

// =============================================================================== V : la ville au couchant
const COUCHANT = () => texCielDeg("la-couchant", ["#2A1452", "#6A2A78", "#E27A4A", "#FFD27A"]);
const DecorV: React.FC<P> = ({ e }) => {
  const z = ville();
  const cam = e.cam.pos;
  const chaud: Teinte = [1.05, 0.86, 0.86];
  const soleil: V3 = [cam[0] + 10, cam[1] + 26, cam[2] - 400];
  return (
    <>
      <CielDeg cam={cam} tex={COUCHANT()} />
      <sprite position={soleil} scale={[90, 90, 1]} renderOrder={-25}>
        <spriteMaterial map={halo()} color="#FFE6A0" transparent opacity={0.95} depthWrite={false} fog={false} />
      </sprite>
      <sprite position={soleil} scale={[520, 260, 1]} renderOrder={-26}>
        <spriteMaterial map={halo()} color="#FF8A4A" transparent opacity={0.55} depthWrite={false} fog={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <Zone g={z.sol} t={mul(chaud, 0.92)} />
      <Zone g={z.bat} t={chaud} />
      <Zone g={z.collines} t={[0.95, 0.8, 0.95]} />
      <Zone g={z.troncs} t={mul(chaud, 0.85)} />
      <Zone g={z.palmes} t={[0.75, 0.7, 0.8]} />
      <Zone g={z.fen} t={[1.3, 1.15, 1.0]} />
      <Zone g={z.arene} t={[0.95, 0.85, 1.05]} />
      <Zone g={z.led} t={[1.4, 1.25, 1.1]} />
      <Lueur p={[ARENE_EXT.x, ARENE_EXT.h + 3, ARENE_EXT.z]} s={110} c="#B07AE0" o={0.25} />
      <Lueur p={[ARENE_EXT.x, 11, ARENE_EXT.z + ARENE_EXT.r]} s={40} c="#FFD27A" o={0.3} />
    </>
  );
};

// =============================================================================== AR : l'intérieur de l'arène
const Maillot: React.FC<{ p: V3; c: string; lis: string; allume: number; t: Teinte }> = ({ p, c, lis, allume, t }) => (
  <group position={p}>
    <Bloc p={[0, 0.08, 0]} s={[1.4, 0.16, 1.0]} c="#1A1424" t={t} />
    <Bloc p={[0, 2.4, 0]} s={[0.12, 4.6, 0.12]} c="#2A2236" t={t} />
    <Bloc p={[0, 4.75, 0]} s={[2.0, 0.1, 0.1]} c="#2A2236" t={t} />
    {/* maillot sans manches générique : corps, bretelles, encolure, liserés ; aucun numéro, aucune inscription */}
    <Bloc p={[0, 3.2, 0.12]} s={[1.9, 2.3, 0.22]} c={c} t={t} brut={allume > 0.5} />
    <Bloc p={[-0.6, 4.5, 0.12]} s={[0.5, 0.45, 0.2]} c={c} t={t} brut={allume > 0.5} />
    <Bloc p={[0.6, 4.5, 0.12]} s={[0.5, 0.45, 0.2]} c={c} t={t} brut={allume > 0.5} />
    <Bloc p={[0, 4.28, 0.24]} s={[0.62, 0.22, 0.02]} c={lis} t={t} brut={allume > 0.5} />
    <Bloc p={[0, 2.08, 0.24]} s={[1.9, 0.08, 0.02]} c={lis} t={t} brut={allume > 0.5} />
    <Bloc p={[-0.96, 3.75, 0.24]} s={[0.06, 0.9, 0.02]} c={lis} t={t} brut={allume > 0.5} />
    <Bloc p={[0.96, 3.75, 0.24]} s={[0.06, 0.9, 0.02]} c={lis} t={t} brut={allume > 0.5} />
    {allume > 0.02 && <Lueur p={[0, 3.3, 0.6]} s={6 * allume} c="#FFE2A8" o={0.35 * allume} />}
  </group>
);
/** Ambiance de l'arène : 2020 (gradins dans l'ombre, spots) ou 2023 (foule bleu nuit, or). */
const DecorAR: React.FC<P> = ({ e, T, frame, data }) => {
  const z = arene();
  const ev = data.ev as Ev;
  const cam = e.cam.pos;
  const an2023 = T > 430;
  const L = lbj(T, ev);
  const ralenti = an2023 && T >= ev.la_date - 0.2 && T < ev.la_lebron - 0.3;
  const fete23 = an2023 && T >= ev.la_lebron - 0.3;
  const fete20 = !an2023 && T >= ev.la_remporte;
  const tSol: Teinte = an2023 ? (ralenti ? [0.62, 0.64, 0.86] : [0.85, 0.86, 1.0]) : [0.92, 0.82, 0.86];
  const tGr: Teinte = an2023 ? (ralenti ? [0.3, 0.3, 0.55] : [0.5, 0.52, 0.85]) : [0.22, 0.18, 0.32];
  const tFoule: Teinte = ralenti ? [0.24, 0.24, 0.44] : [0.6, 0.6, 0.9];
  const saute = fete23 && Math.floor(T * 4.2) % 2 === 1;
  const trophees = dans(T, ev.la_mvp - 0.05, ev.la_trois - 0.05);
  const maillots = dans(T, ev.la_trois - 0.05, 430);
  const centreSpot: V3 = maillots ? [0, 0, -1] : trophees ? [0, 0, -3.5] : an2023 ? [L.p[0] - AR[0], 0, L.p[2]] : [L.p[0] - AR[0], 0, L.p[2]];
  const retouche = (id: string, _a: unknown, t: number): Retouche => {
    if (id === "losangeles.lbj") {
      if (L.cache || trophees) return { cache: true };
      return { p: L.p, ry: L.ry, pose: L.pose, emotion: L.emotion, teinte: ralenti ? [0.3, 0.28, 0.42] : undefined, halo: ralenti ? ["#FFD27A", 7, 0.35] : fete23 || fete20 ? ["#FFD27A", 8, 0.22] : undefined };
    }
    const vis20 = !an2023 && T >= ev.la_2020 - 0.5 && T < ev.la_mvp - 0.1;
    const vis23 = an2023 && T >= ev.la_terrain - 0.6 && T < ev.la_lebron - 0.3;
    if (id.startsWith("losangeles.coeq")) {
      if (!vis20) return { cache: true };
      const g = id.endsWith("0") ? 1 : 2;
      return fete20 ? { pose: poseJoie(t + g, k01(t, ev.la_remporte + 0.1, ev.la_remporte + 0.5)), emotion: "sourire", ry: 0.4 * g - 0.4 } : { emotion: "resolu" };
    }
    if (id.startsWith("losangeles.adv")) {
      if (!vis20) return { cache: true };
      const g = Number(id.slice(-1));
      return fete20 ? { pose: poseTeteBasse(t, g), emotion: "triste", ry: -PI / 2 + 0.6 * (g - 1) } : { pose: poseDefense(t, g), emotion: "resolu" };
    }
    if (id.startsWith("losangeles.def")) {
      if (!vis23) return { cache: true };
      const g = Number(id.slice(-1));
      const contre = g === 0 ? k01(t, tPivot(ev) + 0.7, tPivot(ev) + 1.5) : 0;
      return { pose: poseDefense(t * (ralenti ? 0.35 : 1), g, contre), emotion: "resolu", ry: Math.atan2(L.p[0] - (AR[0] + (g === 0 ? 15.5 : 8.5)), L.p[2] - (g === 0 ? -2.2 : -6.8)), teinte: ralenti ? [0.28, 0.28, 0.42] : undefined };
    }
    return { cache: true };
  };
  return (
    <>
      <group position={AR}>
        <Zone g={z.sol} t={tSol} />
        <Zone g={z.gradins} t={tGr} />
        {an2023 && <Zone g={saute ? z.foule2 : z.foule} t={tFoule} />}
        <Zone g={z.mur} t={an2023 ? [0.55, 0.55, 0.8] : [0.35, 0.3, 0.45]} />
        <Zone g={z.led} t={an2023 ? [1.25, 1.15, 1.05] : [0.9, 0.8, 1.0]} />
        <Zone g={z.struct} t={[0.6, 0.55, 0.8]} />
        <Zone g={z.ecran} t={[1.2, 1.1, 1.2]} />
        <Anneau p={HOOP_D} swish={T - (tLache(ev) + 1.7)} />
        <Anneau p={[-HOOP_D[0], H_PANIER, 0]} />
        {/* lumière : 2020 = spots sur le terrain ; 2023 = parquet éclairé, couronne de projecteurs */}
        <Tache p={[0, 0.06, 0]} s={[52, 30]} c={an2023 ? "#C8D4FF" : "#B88AE0"} o={an2023 ? 0.2 : 0.12} />
        <Tache p={[centreSpot[0], 0.07, centreSpot[2]]} s={[16, 16]} c="#FFE6B8" o={an2023 ? 0.25 : 0.45} />
        {!an2023 && <Faisceau p={[centreSpot[0], 26, centreSpot[2]]} dir={[0, -1, 0]} long={26} rayon={6} c="#FFE6C0" o={0.07} />}
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * PI * 2;
          const p: V3 = [Math.cos(a) * 24, CU.N * CU.HAUT + 9.4, Math.sin(a) * 12];
          return (
            <group key={i}>
              <Lueur p={p} s={4.2} c={i % 2 ? "#FFE8C0" : "#C8A8FF"} o={an2023 ? 0.85 : 0.5} />
              {an2023 && <Faisceau p={p} dir={[-Math.cos(a) * 0.9, -1, -Math.sin(a) * 0.5]} long={26} rayon={3.4} c={i % 2 ? "#FFE2A8" : "#A8B8FF"} o={0.035} />}
            </group>
          );
        })}
        {/* contre-jour du tir au ralenti */}
        {ralenti && (
          <>
            <Lueur p={[24, 8, -16]} s={46} c="#FFD9A0" o={0.75} />
            <Faisceau p={[24, 9, -16]} dir={[-0.6, -0.35, 0.7]} long={30} rayon={8} c="#FFDCA8" o={0.06} />
          </>
        )}
        {/* quatre trophées de meilleur joueur des finales : trois allumés, le quatrième s'allume */}
        {trophees &&
          TROPHEES_LA.map((p, i) => {
            const a = i < 3 ? 0.75 : k01(T, ev.la_t4, ev.la_t4 + 0.2);
            return (
              <group key={i}>
                <TropheeBalle p={p} allume={a} t={[0.9, 0.85, 1]} echelle={1.1} />
                {a > 0.05 && <Faisceau p={[p[0], 18, p[2]]} dir={[0, -1, 0]} long={17.5} rayon={1.9} c="#FFD27A" o={(i < 3 ? 0.05 : 0.12) * a} />}
                {a > 0.05 && <Tache p={[p[0], 0.08, p[2]]} s={[6, 6]} c="#FFCC66" o={(i < 3 ? 0.3 : 0.55) * a} />}
              </group>
            );
          })}
        {trophees && T >= ev.la_t4 && <Lueur p={[TROPHEES_LA[3][0], 4, TROPHEES_LA[3][2]]} s={18 * (1 - k01(T, ev.la_t4, ev.la_t4 + 1.2)) + 4} c="#FFD27A" o={0.6} />}
        {/* trois maillots génériques (bordeaux, noir, or) */}
        {maillots &&
          MAILLOTS.map((m, i) => {
            const a = k01(T, ev[`la_m${i}`], ev[`la_m${i}`] + 0.2);
            return (
              <group key={i}>
                <Maillot p={m.p} c={m.c} lis={m.liseré} allume={a} t={a > 0.5 ? [1, 1, 1] : [0.45, 0.42, 0.55]} />
                {a > 0.05 && <Faisceau p={[m.p[0], 18, m.p[2] + 1]} dir={[0, -1, -0.05]} long={17.5} rayon={2.2} c="#FFE2B0" o={0.09 * a} />}
                {a > 0.05 && <Tache p={[m.p[0], 0.08, m.p[2] + 0.5]} s={[5.5, 5.5]} c="#FFE2B0" o={0.45 * a} />}
              </group>
            );
          })}
        {/* confettis (2020 : or et violet ; 2023 : or) */}
        {(fete20 || fete23) &&
          ["#F2C14E", "#8A5AD0", "#FFFFFF"].map((col, j) => (
            <PointsFn key={j} n={170} T={T} taille={0.34} couleur={col} opacite={0.95} additif={false} fn={(i, t, o) => {
              const t0 = fete20 ? ev.la_remporte : ev.la_lebron - 0.3;
              const dt = t - t0 + alea(i * 3 + j) * 0.8;
              if (dt < 0 || (fete23 && j === 1)) return false;
              o[0] = (alea(i + j * 300) - 0.5) * 44 + Math.sin(dt * 2 + i) * 0.6;
              o[2] = (alea(i * 2 + j * 500) - 0.5) * 26;
              o[1] = 24 - ((dt * (2.2 + alea(i + 9) * 1.4) + alea(i * 7 + j) * 22) % 24);
              return true;
            }} />
          ))}
        {an2023 && <PointsFn n={120} T={T} taille={2.2} couleur="#FFFFFF" opacite={0.9} fn={(i, t, o) => {
          const ph = (t * (1.4 + alea(i + 3)) + alea(i * 7.1)) % 1;
          if (ph > (fete23 ? 0.1 : 0.03)) return false;
          const r = Math.floor(alea(i * 1.3) * CU.N);
          const hz = CU.Z + r * CU.PAS + 0.8;
          o[0] = (alea(i * 4.7) * 2 - 1) * (CU.X + r * CU.PAS);
          o[1] = (r + 1) * CU.HAUT + 1.6;
          o[2] = alea(i * 2.9) < 0.5 ? -hz : hz;
          return true;
        }} />}
      </group>
      <Persos lieu="losangeles" data={data} T={T} frame={frame} cam={cam} teinte={() => (an2023 ? [0.95, 0.95, 1.05] : [1.0, 0.92, 0.95])} retouche={retouche} />
      {L.balle && !L.cache && !trophees && <BalleCube p={L.balle} rot={[T * 3, T * 1.3, 0]} />}
      {ralenti && L.balle && T > tLache(ev) && (
        <>
          {[0.08, 0.16, 0.24, 0.32, 0.4].map((d, i) => {
            const q = vol(T - d, ev);
            return q ? <Lueur key={i} p={q} s={1.8 - i * 0.25} c="#FFC860" o={0.6 - i * 0.1} /> : null;
          })}
          <Lueur p={L.balle} s={2.6} c="#FFD27A" o={0.6} />
        </>
      )}
    </>
  );
};

// =============================================================================== R : le vide bleu nuit du record
const texGrille = () =>
  texture("la-grille", 512, 256, (c) => {
    c.clearRect(0, 0, 512, 256);
    c.strokeStyle = "rgba(140,170,255,0.5)";
    c.lineWidth = 2;
    for (let x = 0; x <= 512; x += 512 / 40) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, 256);
      c.stroke();
    }
    for (let y = 0; y <= 256; y += 256 / 20) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(512, y);
      c.stroke();
    }
  });
const Seg: React.FC<{ a: [number, number]; b: [number, number]; z: number; c: string; ep: number; o?: number }> = ({ a, b, z, c, ep, o = 1 }) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (L < 0.01) return null;
  return (
    <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z]} rotation={[0, 0, Math.atan2(b[1] - a[1], b[0] - a[0])]} scale={[L + ep, ep, ep]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial color={c} transparent={o < 1} opacity={o} toneMapped={false} />
    </mesh>
  );
};
const Marque: React.FC<{ y: number; x0: number; x1: number; o: number; c: string }> = ({ y, x0, x1, o, c }) => {
  const out: React.ReactNode[] = [];
  for (let x = x0; x < x1; x += 2.4) out.push(<Seg key={x} a={[x, y]} b={[x + 1.4, y]} z={-0.1} c={c} ep={0.16} o={o} />);
  return <>{out}</>;
};
const DecorR: React.FC<P> = ({ e, T, data }) => {
  const z = record();
  const ev = data.ev as Ev;
  const cam = e.cam.pos;
  const xh = teteRec(T, ev);
  const yh = yRec(xh);
  const pts: Array<[number, number]> = [];
  for (let x = X_DEBUT; x < xh; x += 1.2) pts.push([x, yRec(x)]);
  pts.push([xh, yh]);
  const franchi = T >= ev.la_franchit;
  const kf = franchi ? Math.max(0, 1 - (T - ev.la_franchit) / 1.0) : 0;
  const k4 = T >= ev.la_4000 ? Math.max(0, 1 - (T - ev.la_4000) / 1.1) : 0;
  const o3838 = k01(T, ev.la_3838 - 0.1, ev.la_3838 + 0.25);
  const m4000 = k01(T, ev.la_puis - 0.2, ev.la_puis + 0.6);
  const atteint = T >= ev.la_4000;
  return (
    <group position={R}>
      <Zone g={z.sol} t={[0.9, 0.95, 1.2]} />
      <mesh position={[0, 18, -9]}>
        <planeGeometry args={[220, 44]} />
        <meshBasicMaterial map={texGrille()} transparent opacity={0.22} depthWrite={false} color="#4A64C8" />
      </mesh>
      <PointsFn n={200} T={T} taille={0.3} couleur="#9FB8FF" opacite={0.6} fn={(i, t, o) => {
        o[0] = cam[0] - R[0] + (alea(i) - 0.5) * 90;
        o[1] = (((alea(i + 40) * 40 + t * 0.4) % 40) + 40) % 40;
        o[2] = -20 + alea(i + 80) * 34;
        return true;
      }} />
      {/* l'ancienne marque, qui s'étire loin dans le passé, à gauche */}
      <Marque y={Y_3838} x0={-260} x1={40} o={franchi ? 0.45 : 0.9} c={franchi ? "#7A86B8" : "#DCE6FF"} />
      {o3838 > 0.01 && (
        <mesh position={[-6.5, Y_3838 + 1.7, 0.3]}>
          <planeGeometry args={[9, 2.25]} />
          <meshBasicMaterial map={texMarque("38 387", "#DCE6FF")} transparent opacity={o3838 * (franchi ? 0.75 : 1)} depthWrite={false} toneMapped={false} />
        </mesh>
      )}
      {m4000 > 0.01 && <Marque y={Y_4000} x0={-40} x1={46} o={0.9 * m4000} c={atteint ? "#FFE6A0" : "#DCE6FF"} />}
      {m4000 > 0.01 && (
        <mesh position={[X_4000 - 6.5, Y_4000 + 1.7, 0.3]}>
          <planeGeometry args={[9, 2.25]} />
          <meshBasicMaterial map={texMarque("40 000", atteint ? "#FFD978" : "#DCE6FF")} transparent opacity={m4000} depthWrite={false} toneMapped={false} />
        </mesh>
      )}
      {/* la ligne de progression dorée */}
      {pts.slice(0, -1).map((a, i) => (
        <group key={i}>
          <Seg a={a} b={pts[i + 1]} z={0} c="#FFD978" ep={0.36} />
          <Seg a={a} b={pts[i + 1]} z={-0.05} c="#FFB43A" ep={1.2} o={0.18} />
        </group>
      ))}
      <Tache p={[xh, 0.05, 0]} s={[10, 10]} c="#FFC860" o={0.25} />
      <Lueur p={[xh, yh, 0.4]} s={8} c="#FFC860" o={0.8} />
      <Lueur p={[xh, yh, 0.4]} s={2.4} c="#FFFFFF" o={0.95} />
      {kf > 0 && <Lueur p={[0, Y_3838, 0.5]} s={30 * (1.2 - kf)} c="#FFD27A" o={0.85 * kf} />}
      {kf > 0 && <Faisceau p={[0, Y_3838, 0]} dir={[0, 1, 0]} long={22} rayon={1 + 2.5 * (1 - kf)} c="#FFD27A" o={0.14 * kf} />}
      {k4 > 0 && <Lueur p={[X_4000, Y_4000, 0.5]} s={34 * (1.2 - k4)} c="#FFE6A0" o={0.9 * k4} />}
      {(kf > 0 || k4 > 0) && (
        <PointsFn n={160} T={T} taille={0.45} couleur="#FFD27A" opacite={0.95} fn={(i, t, o) => {
          const t0 = k4 > 0 ? ev.la_4000 : ev.la_franchit;
          const c: V3 = k4 > 0 ? [X_4000, Y_4000, 0] : [0, Y_3838, 0];
          const dt = t - t0;
          const a = alea(i) * PI * 2;
          const b = (alea(i + 7) - 0.5) * PI;
          const v = 5 + alea(i + 3) * 9;
          o[0] = c[0] + Math.cos(a) * Math.cos(b) * v * dt;
          o[1] = c[1] + Math.sin(b) * v * dt - 2 * dt * dt;
          o[2] = c[2] + Math.sin(a) * Math.cos(b) * v * dt;
          return dt >= 0 && dt < 1.4;
        }} />
      )}
      <BalleCube p={[xh, yh + R_CUBE + 0.25, 0.2]} rot={[T * 4, T * 2, 0]} lueur={0.9} />
    </group>
  );
};

export const MondeLosAngeles: React.FC<P> = (props) => {
  const d = decorDe(props.e.cam.pos[0]);
  const ev = props.data.ev as Ev;
  return (
    <>
      {d === "V" ? <DecorV {...props} /> : d === "AR" ? <DecorAR {...props} /> : <DecorR {...props} />}
      {cartons(props.T, ev).map((c, i) => (
        <Incrust key={i} e={props.e} tex={c.tex} y={0.25} w={0.56} h={0.56 * 0.444} o={c.o} />
      ))}
    </>
  );
};
export const cielLosAngeles = (e: EtatConte): string => {
  const d = decorDe(e.cam.pos[0]);
  return d === "V" ? "#6A2A78" : d === "AR" ? "#0A0614" : "#040714";
};
void mix;
