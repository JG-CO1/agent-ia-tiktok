/**
 * « Règle n°1 : une seule photo par maison » — décor dynamique : la rue pastel (ciel dégradé, soleil bas, lune et étoiles, lampadaires qui s'allument, fenêtres
 * chaudes, pétales de cerisiers, lucioles), les deux maisons creuses (chez nous, chez la voisine), les photos (mur, mains, buffet, fenêtres du quartier, dos
 * manuscrit), les plats, l'échelle, le gâteau, l'appareil à minuteur et son compte à rebours, les cœurs, et tous les personnages.
 * L'ambiance est une chaîne « a », ou « a>b@k » (mélange) : or, matin, dore, crep, nuit, souvenir.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Bloc, type Teinte } from "../../avatar";
import { halo } from "../../textures";
import { Faisceau, Lueur, Tache, Zone, Ciel, type DonneesConte, type EtatConte } from "../lib";
import { mel } from "../../maths";
import { construirePhoto, N, W, RY_N, RY_V, TABLE_N, chaiseLoc, type ZonesPhoto } from "./monde";
import { BANC, ECH_PIED, ECH_TETE, GATEAU, POS_APPAREIL, nR, posAssiette } from "./histoire";
import { Foule, acteurAff, acteursDe, k01, photoMain } from "./persos";
import { Appareil, Cadre, Coeurs, DosCarte, Echelle, Gateau, Nuage, PlatChaud, Poussiere } from "./objets";
import { CIELS, texCiel, texChiffre, texBanniere, texNote, texPhotoFamille, texPhotoQuartier, texPhotoTrois, texPhotoVoisins, texTasse, type Ambiance } from "./toile";

// ------------------------------------------------------------------ Ambiances
type Amb = { a: Ambiance; b: Ambiance; k: number };
const AMBS: Ambiance[] = ["or", "matin", "dore", "crep", "nuit", "souvenir"];
export function parseAmb(s?: string): Amb {
  const m = /^([a-z]+)(?:>([a-z]+)@([0-9.]+))?$/.exec(s ?? "dore");
  const a = (AMBS.includes(m?.[1] as Ambiance) ? m![1] : "dore") as Ambiance;
  if (!m || !m[2]) return { a, b: a, k: 0 };
  return { a, b: (AMBS.includes(m[2] as Ambiance) ? m[2] : a) as Ambiance, k: Math.min(1, Math.max(0, Number(m[3]))) };
}
const EXT: Record<Ambiance, Teinte> = {
  or: [1.1, 0.99, 0.86], matin: [1.06, 1.03, 1.0], dore: [1.14, 0.95, 0.76], crep: [0.84, 0.76, 0.98], nuit: [0.36, 0.44, 0.8], souvenir: [1.12, 1.0, 0.86],
};
const EXTL: Record<Ambiance, Teinte> = {
  or: [1.2, 1.15, 1.0], matin: [1.1, 1.1, 1.1], dore: [1.25, 1.12, 0.9], crep: [1.5, 1.32, 1.1], nuit: [1.9, 1.55, 1.1], souvenir: [1.2, 1.1, 1.0],
};
const INT: Record<Ambiance, Teinte> = {
  or: [1.1, 1.0, 0.9], matin: [1.16, 1.07, 0.96], dore: [1.12, 0.99, 0.82], crep: [0.94, 0.86, 0.88], nuit: [0.66, 0.6, 0.84], souvenir: [1.12, 1.02, 0.9],
};
const INTL: Record<Ambiance, Teinte> = {
  or: [1.2, 1.1, 0.95], matin: [1.2, 1.12, 1.0], dore: [1.25, 1.12, 0.9], crep: [1.45, 1.3, 1.05], nuit: [1.7, 1.45, 1.1], souvenir: [1.2, 1.1, 1.0],
};
/** Part de lumière artificielle (lampes allumées dehors / dedans). */
const LAMPE: Record<Ambiance, number> = { or: 0, matin: 0, dore: 0.05, crep: 0.9, nuit: 1, souvenir: 0 };
const LAMPE_INT: Record<Ambiance, number> = { or: 0.25, matin: 0.1, dore: 0.35, crep: 0.9, nuit: 1, souvenir: 0.2 };
const NUITW: Record<Ambiance, number> = { or: 0, matin: 0, dore: 0, crep: 0.35, nuit: 1, souvenir: 0 };
export const FOND: Record<Ambiance, [string, string]> = {
  or: ["#FFE0B8", "#FFDDB0"], matin: ["#E9F2EE", "#E9F2EE"], dore: ["#FFD39A", "#FFD8A0"], crep: ["#E3A8C4", "#EDB5C4"], nuit: ["#1E2B6E", "#2A3A78"], souvenir: ["#FFE6C4", "#FFE2B8"],
};
const mixT = (a: Teinte, b: Teinte, k: number): Teinte => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const tmix = (T: Record<Ambiance, Teinte>, m: Amb): Teinte => mixT(T[m.a], T[m.b], m.k);
const nmix = (T: Record<Ambiance, number>, m: Amb) => mel(T[m.a], T[m.b], m.k);
export function hexMix(a: string, b: string, k: number): string {
  const ca = new THREE.Color(a);
  const cb = new THREE.Color(b);
  return `#${ca.lerp(cb, k).getHexString()}`;
}
export const fondDe = (amb?: string): { brouillard: string; ciel: string } => {
  const m = parseAmb(amb);
  return { brouillard: hexMix(FOND[m.a][0], FOND[m.b][0], m.k), ciel: hexMix(FOND[m.a][1], FOND[m.b][1], m.k) };
};
/** Ambiance à l'instant T (chaîne « a » ou « a>b@k »), pilotée par les mots. */
export function ambianceDe(T: number, ev: Record<string, number>): string {
  const K: Array<[number, Ambiance, number]> = [
    [-10, "dore", 0.01],
    [ev.nuit - 0.05, "nuit", 0.5],
    [ev.matin - 0.1, "matin", 0.5],
    [ev.rue - 0.3, "or", 0.8],
    [ev.noir, "crep", 3.5],
    [ev.s6 - 0.05, "dore", 0.2],
    [ev.avait - 0.15, "souvenir", 0.35],
    [ev.douze - 0.1, "dore", 0.5],
    [ev.rue7 - 0.6, "crep", 1.4],
    [ev.s8 - 0.05, "nuit", 0.15],
    [ev.s9 - 0.05, "matin", 0.25],
    [ev.s10 + 0.8, "dore", 1.8],
    [ev.prend - 0.5, "crep", 2.4],
  ];
  let i = 0;
  for (let j = 0; j < K.length; j++) if (T >= K[j][0]) i = j;
  const cur = K[i];
  const prev = K[Math.max(0, i - 1)][1];
  const k = Math.min(1, Math.max(0, (T - cur[0]) / cur[2]));
  const kk = k * k * (3 - 2 * k);
  return k >= 1 || prev === cur[1] ? cur[1] : `${prev}>${cur[1]}@${kk.toFixed(3)}`;
}
export const cielPhoto = (e?: EtatConte) => e?.ciel ?? "#FFD8A0";

type Props = { zones: ZonesPhoto; T: number; frame: number; e: EtatConte; data: DonneesConte };
const PIX = Math.PI;
const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const sm = (x: number) => {
  const k = Math.max(0, Math.min(1, x));
  return k * k * (3 - 2 * k);
};
const vec = (f: (x: number, y: number, z: number) => V3, dx: number, dy: number, dz: number): V3 => {
  const o = f(0, 0, 0);
  const p = f(dx, dy, dz);
  return [p[0] - o[0], p[1] - o[1], p[2] - o[2]];
};
export const dansN = (p: V3) => p[0] < -19.6 && Math.abs(p[2]) < 7.2 && p[1] < 8;
export const dansV = (p: V3) => p[0] < -19.6 && p[2] > 10.8 && p[2] < 25.2 && p[1] < 8;

// ------------------------------------------------------------------ Ciel
const Cylindre: React.FC<{ a: Ambiance; o: number; ordre: number }> = ({ a, o, ordre }) => {
  const tex = texCiel(a);
  return (
    <mesh position={[0, 120, 0]} renderOrder={ordre}>
      <cylinderGeometry args={[400, 400, 520, 24, 1, true]} />
      <meshBasicMaterial map={tex} side={THREE.BackSide} fog={false} depthWrite={false} transparent={o < 0.999} opacity={o} toneMapped={false} />
    </mesh>
  );
};
const CielMonde: React.FC<{ m: Amb; cam: V3 }> = ({ m, cam }) => {
  const nuit = nmix(NUITW, m);
  const jour = 1 - nuit;
  const soleil = m.a === "souvenir" || m.b === "souvenir" ? 0.7 : 1;
  return (
    <group position={cam}>
      <Cylindre a={m.a} o={1} ordre={-30} />
      {m.k > 0.001 && <Cylindre a={m.b} o={m.k} ordre={-29} />}
      {/* soleil bas (heure dorée) */}
      <sprite position={[-110, 62, -330]} scale={[230, 230, 1]} renderOrder={-24}>
        <spriteMaterial map={halo()} color="#FFCF86" transparent opacity={0.8 * jour * soleil} depthWrite={false} fog={false} />
      </sprite>
      <sprite position={[-110, 62, -330]} scale={[80, 80, 1]} renderOrder={-23}>
        <spriteMaterial map={halo()} color="#FFF4D0" transparent opacity={0.95 * jour * soleil} depthWrite={false} fog={false} />
      </sprite>
      {/* petits nuages pastel */}
      {Array.from({ length: 10 }, (_, i) => (
        <sprite key={i} position={[Math.sin(i * 0.9 + 0.5) * 300, 70 + alea(i) * 90, -260 - alea(i + 3) * 100]} scale={[150 + alea(i + 5) * 120, 30 + alea(i + 7) * 24, 1]} renderOrder={-26}>
          <spriteMaterial map={halo()} color={nuit > 0.5 ? "#4C5CA6" : "#FFE9E0"} transparent opacity={0.42} depthWrite={false} fog={false} />
        </sprite>
      ))}
      {nuit > 0.55 && (
        <>
          <Ciel etoiles lune={[110, 150, -330]} rayonLune={26} couleurLune="#FFF8E0" />
          <sprite position={[110, 150, -329]} scale={[150, 150, 1]} renderOrder={-22}>
            <spriteMaterial map={halo()} color="#BFD0FF" transparent opacity={0.55 * nuit} depthWrite={false} fog={false} />
          </sprite>
        </>
      )}
    </group>
  );
};

// ------------------------------------------------------------------ Photos : aides
const Fantome: React.FC<{ p: V3; ry: number; s?: number; children: React.ReactNode }> = ({ p, ry, s = 1, children }) => (
  <group position={p} rotation={[0, ry, 0]} scale={s}>
    {children}
  </group>
);

/** Mugs de la voisine : le prénom du père s'efface. */
const Tasses: React.FC<{ T: number; ev: Record<string, number>; t: Teinte }> = ({ T, ev, t }) => {
  const noms = ["MAMAN", "PAPA", "LILI"];
  const cols = ["#F4A6B8", "#9CCBF0", "#C9B2EA"];
  const kEff = sm((T - (ev.tasse + 0.3)) / 0.7);
  return (
    <>
      {noms.map((nom, i) => {
        const lz = -7.4 + i * 1.0;
        const p = W(5.6, 3.85, lz);
        return (
          <group key={nom} position={p} rotation={[0, RY_V, 0]}>
            <Bloc p={[0, 0.34, 0]} s={[0.72, 0.68, 0.72]} c={cols[i]} t={t} />
            <Bloc p={[0.0, 0.7, 0]} s={[0.6, 0.06, 0.6]} c="#FFFFFF" t={t} />
            <Bloc p={[0.46, 0.36, 0]} s={[0.2, 0.34, 0.1]} c={cols[i]} t={t} />
            {/* étiquette tournée vers la pièce (vers -x local) */}
            <group rotation={[0, -PIX / 2, 0]}>
              <mesh position={[0, 0.34, 0.375]} renderOrder={3}>
                <planeGeometry args={[0.84, 0.42]} />
                <meshBasicMaterial map={texTasse(nom, false)} transparent opacity={nom === "PAPA" ? 1 - kEff : 1} depthWrite={false} toneMapped={false} />
              </mesh>
            </group>
          </group>
        );
      })}
    </>
  );
};

/** Compte à rebours : « 10 » → « 1 », puis « 0 » au flash. Renvoie null avant le minuteur. */
export function chiffreMinuteur(T: number, ev: Record<string, number>): string | null {
  const t0 = ev.minuteur + 0.2;
  if (T < t0) return null;
  if (T >= ev.flash) return "0";
  const n = 10 - Math.floor((T - t0) / ((ev.flash - t0) / 10));
  return String(Math.max(1, Math.min(10, n)));
}

// ------------------------------------------------------------------ Incrustations (collées à la caméra)
function useBase(e: EtatConte) {
  return useMemo(() => {
    const pos = new THREE.Vector3(...e.cam.pos);
    const look = new THREE.Vector3(...e.cam.look);
    const f = look.clone().sub(pos).normalize();
    const r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize();
    const u = new THREE.Vector3().crossVectors(r, f).normalize();
    const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(r, u, f.clone().negate()));
    return { pos, f, r, u, q, H: 2 * Math.tan((e.cam.fov * Math.PI) / 360) };
  }, [e.cam.pos[0], e.cam.pos[1], e.cam.pos[2], e.cam.look[0], e.cam.look[1], e.cam.look[2], e.cam.fov]);
}
/** x, y : position du centre en fraction de l'écran (0 = centre, ±0,5 = bords) ; w : largeur en fraction de la largeur de l'écran. */
const Incrustation: React.FC<{ e: EtatConte; tex: THREE.Texture; x: number; y: number; w: number; ratio: number; o: number; rot?: number; couleur?: string }> = ({ e, tex, x, y, w, ratio, o, rot = 0, couleur = "#FFFFFF" }) => {
  const b = useBase(e);
  if (o < 0.005) return null;
  const d = 1.0;
  const Hs = b.H * d;
  const Ws = Hs * (9 / 16);
  const p = b.pos.clone().add(b.f.clone().multiplyScalar(d)).add(b.r.clone().multiplyScalar(x * Ws)).add(b.u.clone().multiplyScalar(y * Hs));
  return (
    <group position={p} quaternion={b.q}>
      <mesh rotation={[0, 0, rot]} renderOrder={40}>
        <planeGeometry args={[w * Ws, (w * Ws) / ratio]} />
        <meshBasicMaterial map={tex} color={couleur} transparent opacity={o} depthTest={false} depthWrite={false} toneMapped={false} fog={false} />
      </mesh>
    </group>
  );
};

const Notes: React.FC<{ T: number; t0: number; t1: number; depart: V3; vers: V3 }> = ({ T, t0, t1, depart, vers }) => {
  if (T < t0 || T > t1 + 2.5) return null;
  const tex = texNote();
  return (
    <>
      {Array.from({ length: 7 }, (_, i) => {
        const u = (((T - t0) * 0.42 + i / 7) % 1 + 1) % 1;
        const vie = Math.min(1, sm((T - t0) / 0.5)) * (1 - sm((T - t1) / 2.0));
        return (
          <sprite
            key={i}
            position={[mel(depart[0], vers[0], u) + Math.sin(u * 9 + i) * 0.7, mel(depart[1], vers[1], u) + Math.sin(u * 6 + i * 2) * 0.5, mel(depart[2], vers[2], u) + Math.sin(i * 2 + u * 3) * 1.2]}
            scale={[1.1, 1.1, 1]}
            renderOrder={8}
          >
            <spriteMaterial map={tex} transparent opacity={Math.sin(Math.PI * u) * 0.95 * vie} depthWrite={false} />
          </sprite>
        );
      })}
    </>
  );
};

// ------------------------------------------------------------------ Le monde
export const MondePhoto: React.FC<{ e: EtatConte; frame: number; data: DonneesConte }> = ({ e, frame, data }) => {
  const zones = useMemo(() => construirePhoto(), []);
  const T = frame / 30;
  return <Scene zones={zones} T={T} frame={frame} e={e} data={data} />;
};

const Scene: React.FC<Props> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const d = zones.donnees;
  const m = parseAmb(e.ambiance ?? ambianceDe(T, ev));
  const tExt = tmix(EXT, m);
  const tExtL = tmix(EXTL, m);
  const tInt = tmix(INT, m);
  const tIntL = tmix(INTL, m);
  const lampeE = nmix(LAMPE, m);
  const lampeI = nmix(LAMPE_INT, m);
  const nuit = nmix(NUITW, m);
  const jour = 1 - nuit;
  const teinteDe = (p: V3): Teinte => (dansN(p) || dansV(p) ? mixT(tInt, [tInt[0] * 1.04, tInt[1] * 1.0, tInt[2] * 0.96], 0.5) : tExt);
  const liste = acteursDe(data, T, cam, 170);
  const lampes = d.lampes.filter((l) => Math.hypot(l[0] - cam[0], l[2] - cam[2]) < 150);
  const fen = d.fenetres.filter((w) => Math.hypot(w.p[0] - cam[0], w.p[2] - cam[2]) < 100);
  const cadres = d.cadres.filter((c) => !c.creuse && Math.hypot(c.p[0] - cam[0], c.p[2] - cam[2]) < 140);
  const cerisiers = d.cerisiers.filter((c) => Math.hypot(c[0] - cam[0], c[2] - cam[2]) < 60);
  const camN = dansN(cam);
  const camV = dansV(cam);

  // ---------------- photos
  const poseMurN = N(0, 4.95, -11.14);
  const poseMurV = W(0, 4.95, -11.14);
  const decroche = ev.decroche + 0.15;
  const aMur = T < decroche;
  const main = photoMain(data, T);
  const sursBuffet = T >= ev.rue7 - 1.6 + 0.3 && T < ev.s8;
  const nouvelle = T >= ev.accroche8;
  const pop = 1 + 0.28 * Math.max(0, 1 - (T - ev.accroche8) / 0.35) * (T >= ev.accroche8 ? 1 : 0);
  const patch = T >= decroche && !nouvelle;
  // lignes manuscrites : une par bout de phrase, qui apparaît au mot qui la commence
  const ecrit = [ev.prise, ev.celui, ev.nest, ev.jetaime, ev.papa].map((t0) => sm((T - t0 + 0.1) / 0.45));
  const dosVisible = main && T >= ev.dos - 0.5;

  // ---------------- compte à rebours
  const chiffre = chiffreMinuteur(T, ev);
  const rapide = chiffre !== null && T < ev.flash && Number(chiffre) <= 3;
  const ledOn = chiffre === null ? 0 : T >= ev.flash ? 0 : Math.sin(T * (rapide ? 26 : 9)) > -0.2 ? 1 : 0.12;
  const appareilVisible = T >= ev.muret + 0.1 && T < ev.s8 + 100;
  const ledFinale = T >= ev.dur ? (Math.sin(T * 4.2) > 0 ? 0.9 : 0.12) : T >= ev.flash + 0.3 ? 0.0 : ledOn;
  const flashAmp = Math.max(0, 1 - Math.abs(T - ev.flash - 0.04) * 3.2) * (T > ev.flash - 0.05 ? 1 : 0);
  // plats
  const plats = [ev.pl1, ev.pl2, ev.pl3];
  const lampSun = jour > 0.5 && (m.a !== "souvenir" || m.k > 0.5);
  const lampesN = d.lampesN;
  const lampesV = d.lampesV;
  const chaise0 = chaiseLoc(TABLE_N.lx, TABLE_N.lz, 0);
  const posEchelle = T >= ev.s4 - 0.1 && T < ev.demande + 0.9;

  return (
    <>
      <CielMonde m={m} cam={cam} />
      <Zone g={zones.ext} t={tExt} />
      <Zone g={zones.extL} t={tExtL} />
      <Zone g={zones.intN} t={tInt} />
      <Zone g={zones.intNL} t={tIntL} />
      <Zone g={zones.intV} t={tInt} />
      <Zone g={zones.intVL} t={tIntL} />

      {/* lampadaires et fenêtres éclairées */}
      {lampes.map((l, i) => {
        const on = Math.min(1, Math.max(0, lampeE * 1.25 - (i % 5) * 0.06));
        return (
          <group key={i}>
            <Lueur p={l} s={9} c="#FFD088" o={0.85 * on} />
            <Tache p={[l[0] + (l[0] > 0 ? -1.2 : 1.2), 0.1, l[2]]} s={[14, 14]} c="#FFCB78" o={0.3 * on} />
          </group>
        );
      })}
      {fen.map((w, i) => (
        <Lueur key={i} p={w.p} s={7} c="#FFC870" o={Math.min(0.8, 0.12 + 0.62 * lampeE)} />
      ))}
      {/* cadres photo dans les fenêtres des maisons du quartier */}
      {cadres.map((c, i) => (
        <group key={i} position={[c.p[0], c.p[1] + 1.05, c.p[2]]} rotation={[-0.06, c.ry, Math.sin(T * 38 + i * 2.1) * 0.05 * sm((T - ev.tremble) / 0.3) * (T < ev.tremble + 2.5 ? 1 : 0)]}>
          <Cadre tex={texPhotoQuartier(c.v)} l={1.3} h={1.62} t={tExt} cadre={["#F2C98F", "#FFFFFF", "#F4A6B8", "#9CCBF0"][c.v % 4]} />
          {lampeE > 0.2 && <Lueur p={[0, 0, 0.2]} s={3.2} c="#FFD79A" o={0.18 * lampeE} />}
        </group>
      ))}

      {/* intérieurs : lampes, halos, rais de soleil */}
      {[...lampesN, ...lampesV].map((l, i) => (
        <Lueur key={`li${i}`} p={l} s={camN || camV ? 11 : 9} c="#FFD79A" o={0.55 * lampeI} />
      ))}
      <Tache p={N(TABLE_N.lx, 0.14, TABLE_N.lz)} s={[12, 12]} c="#FFD79A" o={0.28 * lampeI} />
      <Tache p={W(-3.6, 0.14, -6.6)} s={[12, 12]} c="#FFD79A" o={0.28 * lampeI} />
      <Tache p={N(0, 0.14, -5)} s={[14, 12]} c="#FFE2B0" o={0.2 * jour} />
      <Tache p={W(0, 0.14, -5)} s={[14, 12]} c="#FFE2B0" o={0.2 * jour} />
      {lampSun && (
        <>
          <Faisceau p={N(-4.4, 5.6, -0.4)} dir={vec(N, 0.5, -0.8, -1.3)} long={13} rayon={2.8} c="#FFDCA0" o={0.06 * jour} />
          <Faisceau p={N(4.4, 5.6, -0.4)} dir={vec(N, -0.5, -0.8, -1.3)} long={13} rayon={2.8} c="#FFDCA0" o={0.06 * jour} />
          <Faisceau p={W(-4.4, 5.6, -0.4)} dir={vec(W, 0.5, -0.8, -1.3)} long={13} rayon={2.8} c="#FFDCA0" o={0.06 * jour} />
          <Faisceau p={W(4.4, 5.6, -0.4)} dir={vec(W, -0.5, -0.8, -1.3)} long={13} rayon={2.8} c="#FFDCA0" o={0.06 * jour} />
        </>
      )}

      {/* photo accrochée chez nous : l'ancienne, puis la nouvelle */}
      {patch && (
        <mesh position={N(0, 4.95, -11.26)} rotation={[0, RY_N, 0]}>
          <planeGeometry args={[2.9, 3.5]} />
          <meshBasicMaterial color={new THREE.Color(tInt[0] * 1.0, tInt[1] * 0.98, tInt[2] * 0.93)} toneMapped={false} />
        </mesh>
      )}
      {aMur && (
        <Fantome p={poseMurN} ry={RY_N}>
          <Cadre tex={texPhotoFamille()} l={2.4} h={3.0} t={tInt} />
        </Fantome>
      )}
      {main && (
        <Fantome p={main.p} ry={main.ry} s={main.echelle}>
          <Cadre tex={texPhotoFamille()} l={2.4} h={3.0} t={tInt} />
          <group rotation={[0, PIX, 0]} position={[0, 0, -0.12]}>
            <DosCarte l={2.4} h={3.0} ecrit={dosVisible ? ecrit : [0, 0, 0, 0, 0]} t={tInt} />
          </group>
        </Fantome>
      )}
      {sursBuffet && (
        <Fantome p={N(0.2, 4.26, -10.7)} ry={RY_N} s={0.72}>
          <group rotation={[-0.12, 0, 0]}>
            <Cadre tex={texPhotoFamille()} l={2.4} h={3.0} t={tInt} />
          </group>
        </Fantome>
      )}
      {nouvelle && (
        <Fantome p={poseMurN} ry={RY_N} s={pop}>
          <Cadre tex={texPhotoTrois()} l={2.4} h={3.0} t={tInt} />
          <Lueur p={[0, 0, 0.5]} s={7} c="#FFE9B0" o={0.28 + 0.4 * Math.max(0, 1 - (T - ev.accroche8) / 0.9)} />
        </Fantome>
      )}
      {/* photo chez la voisine + tasses */}
      {T >= ev.accroche + 0.36 && (
        <Fantome p={poseMurV} ry={RY_V} s={1 + 0.2 * Math.max(0, 1 - (T - ev.accroche - 0.36) / 0.3)}>
          <Cadre tex={texPhotoVoisins()} l={2.4} h={3.0} t={tInt} />
          <Lueur p={[0, 0, 0.5]} s={6} c="#FFE9B0" o={0.2 * (1 + lampeI)} />
        </Fantome>
      )}
      <Tasses T={T} ev={ev} t={tInt} />

      {/* plats, chaise vide */}
      {plats.map((tp, k) => {
        if (T < tp) return null;
        const u = Math.min(1, (T - tp) / 0.25);
        const idx = [1, 2, 0][k];
        return (
          <group key={k} position={posAssiette(idx)} scale={0.7 + 0.3 * u}>
            <PlatChaud T={T} t={tInt} vapeur={k < 2} gamelle={k < 2} idx={k} />
          </group>
        );
      })}
      {T >= ev.sans && T < ev.s6 && (
        <>
          <Faisceau p={N(chaise0.lx, 6.2, chaise0.lz)} dir={[0, -1, 0]} long={5.6} rayon={1.5} c="#FFE2B0" o={0.07 + 0.06 * sm((T - ev.troisieme) / 1.5)} />
          <Poussiere T={T} centre={N(chaise0.lx, 3.4, chaise0.lz)} demi={[1.2, 2.4, 1.2]} n={36} opacite={0.7} couleur="#FFF1D2" taille={0.1} />
        </>
      )}

      {/* échelle, gâteau, notes, cœurs */}
      {posEchelle && <Echelle a={ECH_PIED} b={ECH_TETE} t={tExt} />}
      {T >= ev.seuil && T < ev.s8 && (
        <group position={GATEAU} rotation={[0, nR(0), 0]} scale={0.9 + 0.4 * Math.max(0, 1 - (T - ev.seuil) / 0.3)}>
          <Gateau T={T} t={tExt} />
        </group>
      )}
      <Notes T={T} t0={ev.chanson - 0.2} t1={ev.noir + 0.5} depart={[BANC[0] - 0.8, 3.4, BANC[2]]} vers={[BANC[0] - 14, 7.2, BANC[2] + 0.6]} />
      <Coeurs T={T} t0={ev.bras + 0.5} centre={N(0, 0.3, -0.2)} n={10} rayon={1.8} />
      {T >= ev.coeur && T < ev.coeur + 2.4 && (
        <Coeurs T={T} t0={ev.coeur} centre={acteurAff(data, "gar", T)?.p ?? [0, 0, 0]} n={3} rayon={0.5} />
      )}

      {/* appareil à minuteur sur le poteau du muret */}
      {appareilVisible && (
        <group position={[POS_APPAREIL[0], POS_APPAREIL[1], POS_APPAREIL[2]]} rotation={[0, -PIX / 2, 0]} scale={1.15}>
          <Appareil T={T} led={ledFinale} chiffre={chiffre ?? undefined} t={tExt} />
        </group>
      )}
      {/* flash blanc de l'appareil */}
      {flashAmp > 0.01 && (
        <>
          <Lueur p={[POS_APPAREIL[0] - 0.8, POS_APPAREIL[1] + 0.4, POS_APPAREIL[2]]} s={34} c="#FFFFFF" o={Math.min(1, flashAmp * 1.1)} />
          <Tache p={[-14.5, 0.12, -0.4]} s={[24, 24]} c="#FFFFFF" o={0.8 * flashAmp} />
        </>
      )}

      {/* ambiance : pétales, lucioles, poussière dorée */}
      {jour > 0.2 && (
        <Nuage
          n={50}
          T={T}
          taille={0.2}
          couleur="#F9B9CF"
          opacite={0.8 * jour}
          additif={false}
          fn={(i, t, o) => {
            const f = (t * (0.5 + alea(i) * 0.5) + alea(i * 5) * 9) % 9;
            o[0] = cam[0] + (alea(i * 3) - 0.5) * 36 + Math.sin(t * 0.8 + i) * 1.4 + f * 0.5;
            o[1] = 9 - f;
            o[2] = cam[2] + (alea(i * 7) - 0.5) * 36 + Math.cos(t * 0.6 + i) * 1.2;
            return true;
          }}
        />
      )}
      {nuit > 0.25 && (
        <Nuage
          n={64}
          T={T}
          taille={0.26}
          couleur="#FFF3A0"
          opacite={0.95 * nuit}
          fn={(i, t, o) => {
            o[0] = cam[0] + (alea(i * 3) - 0.5) * 44 + Math.sin(t * 0.5 + i * 1.7) * 1.8;
            o[1] = 0.6 + alea(i * 5) * 4.2 + Math.sin(t * 0.9 + i) * 0.5;
            o[2] = cam[2] + (alea(i * 7) - 0.5) * 44 + Math.cos(t * 0.45 + i * 1.3) * 1.8;
            return true;
          }}
        />
      )}
      {(camN || camV) && <Poussiere T={T} centre={camN ? N(0, 3.6, -5.5) : W(0, 3.6, -5.5)} demi={[6, 3.4, 5.5]} n={70} opacite={0.6 * (0.4 + jour)} couleur="#FFE9BE" taille={0.09} />}
      {!camN && !camV && <Poussiere T={T} centre={[cam[0], 4, cam[2]]} demi={[16, 4, 16]} n={50} opacite={0.5 * jour} couleur="#FFE9BE" taille={0.12} />}
      {cerisiers.map((c, i) => (
        <Lueur key={i} p={[c[0], c[1] - 1, c[2]]} s={10} c="#FFC6DA" o={0.14 * jour} />
      ))}

      <Foule liste={liste} frame={frame} T={T} ev={ev} teinte={teinteDe} />

      {/* incrustations : bannière de la règle (accroche), compte à rebours du minuteur */}
      <Incrustation e={e} tex={texBanniere()} x={0} y={0.3} w={0.82} ratio={2} o={sm(T / 0.35) * (1 - sm((T - 3.3) / 0.4))} rot={0} />
      {chiffre !== null && T < ev.flash + 0.05 && (
        <>
          <Incrustation e={e} tex={texChiffre(chiffre)} x={0.13} y={0.43} w={0.22} ratio={2} o={1} />
          <Incrustation e={e} tex={halo()} x={-0.1} y={0.43} w={0.09} ratio={1} o={ledOn} couleur="#FF3A2A" />
        </>
      )}
    </>
  );
};

void [CIELS];
