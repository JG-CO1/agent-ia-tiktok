/**
 * « Règle n°6 » — décor dynamique : une ville coupée en deux par une ligne lumineuse (bande au sol, halos orange et bleu, rideau de lumière) qui bat comme un cœur, recule vers le bleu,
 * puis s'embrase en aurore. Ciel mi-rouge mi-bleu (ouest / est), sols (cendre / neige) qui suivent la ligne, flammes, fumées, braises et neige, brume bleue, porte-horloge (17 h 59 → 18 h),
 * panneau de la règle, lanterne et fenêtre de grand-mère qui s'éteignent, souvenir (incendie, vague de givre), jumelles (masque), aurore finale et neige qui fond en lumière.
 * Ambiance : chaîne « a » ou « a>b@k » parmi jour, nuit, feu, aurore (voir `ambianceDe`).
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import type { Teinte } from "../../avatar";
import { halo } from "../../textures";
import { Lueur, Zone, Ciel, type DonneesConte, type EtatConte } from "../lib";
import { entre, lisse, mel } from "../../maths";
import { PANNEAU, PORCHE, PORTE, construireMonde, type Monde } from "./monde";
import { Foule, acteursDe, type ActeurAff } from "./persos";
import { Aiguilles, Cristal, Feu, LigneLumiere, alea } from "./objets";
import { aurore, enSouvenir, fbDebut, fonte, front, naissance, pulsation, vigueur, xLigne } from "./histoire";
import { fondCote, texCadran, texCiel, texPanneau, texJumelle, texAurore, texRideau, texFlocon, type Ambiance } from "./toile";
import { PointsFn } from "../village/objets";

const PI = Math.PI;
type Amb = { a: Ambiance; b: Ambiance; k: number };
const AMBS: Ambiance[] = ["jour", "nuit", "feu", "aurore"];
export function parseAmb(s?: string): Amb {
  const m = /^([a-z]+)(?:>([a-z]+)@([0-9.]+))?$/.exec(s ?? "jour");
  const a = (AMBS.includes(m?.[1] as Ambiance) ? m![1] : "jour") as Ambiance;
  if (!m || !m[2]) return { a, b: a, k: 0 };
  return { a, b: (AMBS.includes(m[2] as Ambiance) ? m[2] : a) as Ambiance, k: Math.min(1, Math.max(0, Number(m[3]))) };
}
const mixT = (a: Teinte, b: Teinte, k: number): Teinte => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export function hexMix(a: string, b: string, k: number): string {
  const ca = new THREE.Color(a);
  const cb = new THREE.Color(b);
  return `#${ca.lerp(cb, k).getHexString()}`;
}
/** Brume (horizon) et fond selon l'ambiance et le côté regardé (`cote` : 0 = rouge, 1 = bleu). */
export function fondDe(amb: string | undefined, cote: number): { brouillard: string; ciel: string } {
  const m = parseAmb(amb);
  const a = fondCote(m.a, cote);
  const b = fondCote(m.b, cote);
  return { brouillard: hexMix(a[0], b[0], m.k), ciel: hexMix(a[1], b[1], m.k) };
}
const sm = (T: number, a: number, b: number) => lisse(entre(T, a, b));
const chaine = (a: Ambiance, b: Ambiance, k: number) => (k <= 0.001 ? a : k >= 0.999 ? b : `${a}>${b}@${k.toFixed(3)}`);

/** Ambiance à l'instant T : jour (ciel rouge à l'ouest, bleu à l'est) ; nuit de la ligne qui recule (scène 4) ; feu du souvenir (puis ciel qui se partage) ; aurore finale. */
export function ambianceDe(T: number, ev: Record<string, number>): string {
  if (enSouvenir(T, ev)) {
    const f = front(T, ev);
    return chaine("feu", "jour", Math.min(1, f / 260) * 0.85);
  }
  if (T >= ev.chaleur9 - 0.3) return chaine("jour", "aurore", sm(T, ev.chaleur9 - 0.2, ev.aurore + 0.6));
  if (T >= ev.s3 - 0.3 && T < ev.voisins) {
    const entree = sm(T, ev.s3 - 0.3, ev.s3 + 0.2);
    const aube = sm(T, ev.recule + 1.2, ev.voisins - 0.2);
    return chaine("jour", "nuit", Math.min(entree, 1 - aube));
  }
  return "jour";
}

type Jeu = { R: Teinte; B: Teinte; lR: Teinte; lB: Teinte; ch: Teinte };
const TEINTES: Record<Ambiance, Jeu> = {
  jour: { R: [1.12, 0.92, 0.84], B: [0.94, 1.03, 1.16], lR: [1.7, 1.25, 0.8], lB: [1.5, 1.45, 1.2], ch: [1.0, 1.0, 1.0] },
  nuit: { R: [0.46, 0.36, 0.46], B: [0.36, 0.5, 0.92], lR: [2.1, 1.4, 0.9], lB: [2.0, 1.9, 1.3], ch: [0.55, 0.62, 0.95] },
  feu: { R: [1.35, 0.82, 0.62], B: [1.3, 0.8, 0.62], lR: [1.9, 1.3, 0.8], lB: [1.9, 1.3, 0.8], ch: [1.25, 0.9, 0.76] },
  aurore: { R: [1.05, 0.85, 1.0], B: [0.85, 1.0, 1.25], lR: [1.8, 1.3, 1.1], lB: [1.6, 1.6, 1.5], ch: [1.05, 0.98, 1.1] },
};
const tint = (m: Amb, f: keyof Jeu): Teinte => mixT(TEINTES[m.a][f], TEINTES[m.b][f], m.k);

let monde: Monde | null = null;
const geoMonde = () => (monde ??= construireMonde());
const REV = [26, 48, 90];

// ------------------------------------------------------------------ Ciel
const Cylindre: React.FC<{ a: Ambiance; o: number; ordre: number }> = ({ a, o, ordre }) => (
  <mesh position={[0, 500, 0]} renderOrder={ordre}>
    <cylinderGeometry args={[400, 400, 1200, 32, 1, true]} />
    <meshBasicMaterial map={texCiel(a)} side={THREE.BackSide} fog={false} depthWrite={false} transparent={o < 0.999} opacity={o} toneMapped={false} />
  </mesh>
);
const CielMonde: React.FC<{ m: Amb; cam: V3 }> = ({ m, cam }) => {
  const nuit = (m.a === "nuit" ? 1 - m.k : 0) + (m.b === "nuit" ? m.k : 0) + (m.a === "aurore" ? 1 - m.k : 0) * 0.7 + (m.b === "aurore" ? m.k : 0) * 0.7;
  return (
    <group position={cam}>
      <Cylindre a={m.a} o={1} ordre={-30} />
      {m.k > 0.001 && m.b !== m.a && <Cylindre a={m.b} o={m.k} ordre={-29} />}
      {nuit > 0.25 && <Ciel etoiles lune={[-70, 150, -330]} rayonLune={22} couleurLune="#EEF2FF" />}
    </group>
  );
};

// ------------------------------------------------------------------ Le monde
const teint = (hex: string, t: Teinte, extra = 1): string => {
  const c = new THREE.Color(hex);
  return `#${new THREE.Color(Math.min(1, c.r * t[0] * extra), Math.min(1, c.g * t[1] * extra), Math.min(1, c.b * t[2] * extra)).getHexString()}`;
};
const heureDe = (T: number, ev: Record<string, number>): number => {
  if (T < ev.s1) return mel(17.9, 18.0, sm(T, ev.apres, ev.dixhuit + 0.5));
  if (T < ev.s5) return 15.2;
  if (T < ev.h18) return 17 + 59 / 60 + 0.016 * ((T - ev.s5) / (ev.h18 - ev.s5));
  return 18.0;
};
const Brume: React.FC<{ T: number; o: number }> = ({ T, o }) => (
  <>
    {Array.from({ length: 22 }, (_, i) => (
      <sprite key={i} position={[4 + alea(i) * 140 + Math.sin(T * 0.1 + i) * 4, 2.5 + alea(i + 3) * 6, -150 + alea(i * 3) * 300]} scale={[40 + alea(i + 5) * 40, 10 + alea(i + 7) * 8, 1]} renderOrder={4}>
        <spriteMaterial map={halo()} color="#EAF4FF" transparent opacity={o * (0.28 + 0.1 * Math.sin(T * 0.3 + i))} depthWrite={false} fog={false} />
      </sprite>
    ))}
  </>
);

export const MondeFrontiere: React.FC<{ e: EtatConte & { jumelle?: number }; frame: number; data: DonneesConte }> = ({ e, frame, data }) => {
  const T = frame / 30;
  const ev = data.ev;
  const cam = e.cam.pos;
  const M = geoMonde();
  const m = parseAmb(e.ambiance ?? ambianceDe(T, ev));
  const souv = enSouvenir(T, ev);
  const f = front(T, ev);
  const xl = souv ? 0 : xLigne(T, ev);
  const nais = naissance(T, ev);
  const pul = pulsation(T, ev);
  const vig = souv ? 1 : vigueur(T, ev);
  const au = souv ? 0 : aurore(T, ev);
  const fo = souv ? 0 : fonte(T, ev);
  const liste = useMemoListe(data, T, cam);
  const tR = tint(m, "R");
  const tB = tint(m, "B");
  const flick = 1 + 0.035 * Math.sin(T * 11) + 0.02 * Math.sin(T * 17.3);
  const tRf: Teinte = [tR[0] * flick, tR[1] * flick, tR[2] * flick];
  const lR = tint(m, "lR");
  const lB = tint(m, "lB");
  const chT = tint(m, "ch");
  const tChar = (p: V3, _a: ActeurAff): Teinte => {
    const k = lisse(entre(p[0] - xl, -6, 6));
    const w = mixT([1.1, 0.95, 0.88], [0.92, 1.0, 1.14], k);
    return [w[0] * chT[0], w[1] * chT[1], w[2] * chT[2]];
  };
  const cadran = useMemo(() => texCadran(), []);
  const panneau = useMemo(() => texPanneau(), []);
  const jum = useMemo(() => texJumelle(), []);
  const aur = useMemo(() => texAurore(), []);
  const rid = useMemo(() => texRideau(), []);
  const flocon = useMemo(() => texFlocon(), []);
  const lum = 1 - lisse(entre(T, ev.eteint - 0.1, ev.eteint + 0.9)) + lisse(entre(T, ev.embrase + 0.8, ev.embrase + 2.2));
  const lumiere = souv ? 0 : Math.max(0, Math.min(1, lum));
  const heure = heureDe(T, ev);
  const nbFlamm = (ev as Record<string, number>).feu;
  void nbFlamm;

  // ---- sols (suivent la ligne)
  const rouge = teint("#2A1612", tRf);
  const neigeBase = hexMix("#EAF4FF", "#FFE9B8", fo);
  const bleu = teint(neigeBase, tB, 1 + 0.25 * fo);
  const xRouge = souv ? 700 : xl + 0.05;
  const xB0 = xl;
  const xB1 = souv ? Math.min(700, f) : 700;
  const bleuVisible = xB1 - xB0 > 0.5;

  // ---- flammes : maisons (présent : côté rouge ; souvenir : partout jusqu'au passage du givre) + mur de feu qui avance dans la rue
  const feuK = (au > 0 ? 1 - 0.92 * au : 1) * (fo > 0 ? 1 - fo : 1);
  const flammes: Array<{ p: V3; s: number; k: number; key: string }> = [];
  for (const fl of M.flammes) {
    const d = Math.hypot(fl.p[0] - cam[0], fl.p[2] - cam[2]);
    if (d > 150) continue;
    if (souv) {
      flammes.push({ p: fl.p, s: fl.s * 1.5, k: 1.15 + 0.2 * Math.sin(T * 5 + fl.id), key: `s${fl.id}${fl.cote}${fl.rang}${fl.p[2]}` });
      // la maison jumelle, à l'est, brûle tant que le givre ne l'a pas atteinte
      if (f < -fl.p[0] - 4) flammes.push({ p: [-fl.p[0], fl.p[1], fl.p[2]], s: fl.s * 1.5, k: 1.15 + 0.2 * Math.sin(T * 5 + fl.id + 2), key: `e${fl.id}${fl.rang}${fl.p[2]}` });
    } else if (fl.cote === -1) {
      const allume = fl.id % 2 === 0 || fl.id >= 1000 ? 1 : sm(T, ev.feu, ev.rue + 1.0);
      if (allume < 0.05) continue;
      flammes.push({ p: fl.p, s: fl.s, k: allume * feuK * (0.7 + 0.35 * sm(T, ev.feu, ev.rue + 1.2)), key: `p${fl.id}${fl.rang}${fl.p[2]}` });
    }
  }
  // le mur de feu de la rue (scène 6) : arrive de l'ouest, derrière le narrateur
  if (!souv && T >= ev.feu - 0.1) {
    const xm = mel(-40, -11.5, sm(T, ev.feu, ev.cote6 + 0.2)) + mel(0, 4.5, sm(T, ev.cours, ev.s7 + 4));
    for (let k = 0; k < 15; k++) {
      const z = -42 + k * 6 + Math.sin(k * 3.1) * 1.5;
      const x = xm - 3 + Math.sin(T * 1.7 + k) * 1.5 + alea(k) * 5;
      flammes.push({ p: [x, 0, z], s: 5.5 + alea(k + 4) * 3, k: feuK * (0.9 + 0.2 * Math.sin(T * 6 + k)), key: `m${k}` });
    }
  }
  // l'incendie du souvenir : brasiers dans la rue
  if (souv) {
    for (let k = 0; k < 26; k++) {
      const x = -34 + k * 2.6 + alea(k) * 3;
      if (x > f - 3 && x > 0) continue;
      const z = -40 + alea(k * 3) * 56;
      flammes.push({ p: [x, 0, z], s: 6 + alea(k + 2) * 5, k: 1.1, key: `b${k}` });
    }
  }

  const fumees = M.fumees.filter((p) => Math.hypot(p[0] - cam[0], p[2] - cam[2]) < 110).slice(0, 18);
  const fumeeK = (1 - 0.9 * au) * (1 - fo);
  const bPlus = (x: number) => !souv || f > x;
  void bPlus;

  // ---- masque de jumelles (placé devant la caméra)
  const jumK = e.jumelle ?? 0;
  const qCam = useMemoQuat(e.cam.pos, e.cam.look);
  const hv = 2 * 0.6 * Math.tan((e.cam.fov * PI) / 360);

  // ---- grand-mère : particules, souffles
  const mamie = liste.find((v) => v.id === "mamie");
  const moi = liste.find((v) => v.id === "moi");
  const souffles = [moi, mamie].filter((v): v is NonNullable<typeof v> => !!v && !!v.a.souffle);

  // ---- fissures dans la zone brûlée (apparaissent quand la ligne a reculé)
  const fiss = M.fissures.filter((c) => c.p[0] < xl - 0.4 && c.p[0] > -0.1 && Math.abs(c.p[2] - cam[2]) < 120);
  const crist = M.cristaux.filter((c) => !souv && c.p[0] > xl + 0.6 && Math.abs(c.p[2] - cam[2]) < 100 && c.p[0] < 14 + xl);

  const emb = souv ? 1 : 1 - au * 0.4;

  return (
    <>
      <CielMonde m={m} cam={cam} />
      {/* sols : cendre à l'ouest (jusqu'à la ligne), neige à l'est */}
      <mesh position={[(-700 + xRouge) / 2, -0.5, 0]}>
        <boxGeometry args={[xRouge + 700, 1, 900]} />
        <meshBasicMaterial color={rouge} />
      </mesh>
      {bleuVisible && (
        <mesh position={[(xB0 + xB1) / 2, -0.47, 0]}>
          <boxGeometry args={[xB1 - xB0, 1, 900]} />
          <meshBasicMaterial color={bleu} />
        </mesh>
      )}
      {/* la zone brûlée laissée par la ligne : fissures de braise */}
      {fiss.map((c, i) => (
        <mesh key={i} position={[c.p[0], 0.06, c.p[2]]} rotation={[0, c.r, 0]}>
          <boxGeometry args={c.s} />
          <meshBasicMaterial color="#FF7A28" />
        </mesh>
      ))}
      {!souv && xl > 0.3 && (
        <mesh position={[xl / 2, 0.04, 0]} rotation={[-PI / 2, 0, 0]}>
          <planeGeometry args={[xl, 600]} />
          <meshBasicMaterial color={teint("#140A08", tRf)} transparent opacity={0.8} depthWrite={false} />
        </mesh>
      )}
      {crist.map((c, i) => (
        <Cristal key={i} p={[c.p[0], 0, c.p[2]]} h={c.h * (0.6 + 0.4 * lisse(entre(c.p[0] - xl, 0.6, 3)))} r={c.r} o={0.85 * (1 - fo)} />
      ))}

      {/* les maisons */}
      {M.rouge.map((g, r) => (souv || true) && (
        <React.Fragment key={`r${r}`}>
          <Zone g={g.ext} t={tRf} />
          <Zone g={g.lum} t={lR} />
        </React.Fragment>
      ))}
      {souv &&
        M.miroir.map((g, r) =>
          f < REV[r] ? (
            <React.Fragment key={`m${r}`}>
              <Zone g={g.ext} t={tRf} />
              <Zone g={g.lum} t={lR} />
            </React.Fragment>
          ) : null,
        )}
      {M.bleu.map((g, r) =>
        !souv || f >= REV[r] ? (
          <React.Fragment key={`b${r}`}>
            <Zone g={g.ext} t={tB} />
            <Zone g={g.lum} t={lB} />
          </React.Fragment>
        ) : null,
      )}
      <Zone g={M.commun.ext} t={tR} />
      <Zone g={M.commun.lum} t={lR} />

      {/* panneau de la règle (côté rouge, face au sud) et horloge de la porte */}
      <mesh position={[PANNEAU.x, PANNEAU.y, PANNEAU.z]}>
        <planeGeometry args={[PANNEAU.w, PANNEAU.h]} />
        <meshBasicMaterial map={panneau} toneMapped={false} />
      </mesh>
      <mesh position={[PORTE.cadran[0], PORTE.cadran[1], PORTE.cadran[2]]}>
        <circleGeometry args={[PORTE.r, 40]} />
        <meshBasicMaterial map={cadran} toneMapped={false} />
      </mesh>
      <Aiguilles h={heure} />
      {T >= ev.h18 - 0.05 && T < ev.h18 + 1.6 && <Lueur p={[PORTE.cadran[0], PORTE.cadran[1], PORTE.cadran[2] + 1]} s={26 * (1 - lisse(entre(T, ev.h18, ev.h18 + 1.6)))} c="#FFD890" o={0.9} />}

      {/* la ligne */}
      <LigneLumiere ech={1 + Math.max(0, cam[1] - 10) / 22} rid={0.2 + 0.8 * lisse(entre(Math.abs(cam[0] - xl), 1.5, 10))} x={xl} k={souv ? vig * nais : vig} pulse={pul} aurore={au} T={T} ouest={au > 0.01 ? hexMix("#FF6A2A", "#FF4A8A", au) : "#FF6A2A"} est={au > 0.01 ? hexMix("#4FB8FF", "#6AD8FF", au) : "#4FB8FF"} coeur={hexMix("#BFEFFF", "#FFFFFF", Math.min(1, pul))} />

      {/* aurore : rubans de lumière dressés sur la ligne */}
      {au > 0.01 &&
        [-9, -3.5, 2, 7.5, 14].map((dx, i) => (
          <mesh key={i} position={[xl + dx + Math.sin(T * 0.4 + i) * 1.5, 46 + 6 * i * 0.2, Math.sin(T * 0.25 + i) * 8]} rotation={[0, PI / 2 + Math.sin(T * 0.3 + i * 1.7) * 0.12, 0]} renderOrder={8}>
            <planeGeometry args={[520, 50 + 14 * Math.sin(T * 0.7 + i)]} />
            <meshBasicMaterial map={aur} color={i < 2 ? "#FF5A8A" : i === 2 ? "#FFC890" : "#5AB8FF"} transparent opacity={0.34 * au} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} fog={false} />
          </mesh>
        ))}

      {/* la vague de givre (souvenir) */}
      {souv && f > 0.5 && f < 250 && (
        <>
          <mesh position={[f, 7, -10]} rotation={[0, PI / 2, 0]} renderOrder={6}>
            <planeGeometry args={[320, 16]} />
            <meshBasicMaterial map={rid} color="#DFF6FF" transparent opacity={0.65} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} fog={false} />
          </mesh>
          <mesh position={[f - 1.2, 0.2, -10]} rotation={[-PI / 2, 0, 0]} renderOrder={5}>
            <planeGeometry args={[7, 320]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
          </mesh>
          <PointsFn n={160} T={T} taille={0.5} couleur="#EAF8FF" opacite={0.9} tex={flocon} fn={(i, t, o) => {
            const u = (((t * (0.7 + alea(i) * 0.5) + alea(i * 3) * 4) % 1) + 1) % 1;
            o[0] = f - alea(i * 5) * 5 + Math.sin(i) * 1.5;
            o[1] = 0.4 + u * 10;
            o[2] = cam[2] - 40 + alea(i * 7) * 70;
            return true;
          }} />
        </>
      )}

      {/* grand-mère : fenêtre et lanterne du porche */}
      {!souv && (
        <>
          {[-2.8, 2.8].map((z) => (
            <mesh key={z} position={[16.88, 3.0, z]}>
              <boxGeometry args={[0.16, 1.9, 1.7]} />
              <meshBasicMaterial color={hexMix("#16203A", "#FFE2A0", lumiere)} />
            </mesh>
          ))}
          <mesh position={[PORCHE.x - 1.7, 3.1, 3.9]}>
            <boxGeometry args={[0.45, 0.6, 0.45]} />
            <meshBasicMaterial color={hexMix("#1A2236", "#FFD890", lumiere)} />
          </mesh>
          {lumiere > 0.02 && (
            <>
              <Lueur p={[PORCHE.x - 1.2, 3.0, 3.6]} s={7 * lumiere} c="#FFD890" o={0.55} />
              <Lueur p={[16.5, 3.2, 2.8]} s={9 * lumiere} c="#FFE2A0" o={0.45} />
              <Lueur p={[16.5, 3.2, -2.8]} s={9 * lumiere} c="#FFE2A0" o={0.45} />
            </>
          )}
        </>
      )}

      {/* flammes, fumées */}
      {flammes.map((fl) => (
        <Feu key={fl.key} p={fl.p} s={fl.s} T={T} k={fl.k * emb} n={3} graine={alea(fl.p[0] * 3 + fl.p[2]) * 9} />
      ))}
      {fumees.map((p, i) => (
        <PointsFn key={`f${i}`} n={16} T={T} taille={6.5} couleur="#4A3834" opacite={0.34 * fumeeK} additif={false} fn={(j, t, o) => {
          const u = (((t * 0.18 + j / 16 + alea(i) * 3) % 1) + 1) % 1;
          o[0] = p[0] + u * 9 + Math.sin(t + j) * 0.8;
          o[1] = p[1] + u * 15;
          o[2] = p[2] + Math.cos(t * 0.8 + j) * (0.6 + u * 3);
          return true;
        }} />
      ))}
      {souv && (
        <PointsFn n={70} T={T} taille={12} couleur="#2A1C18" opacite={0.22} additif={false} fn={(i, t, o) => {
          const u = (((t * 0.15 + alea(i) * 3) % 1) + 1) % 1;
          o[0] = cam[0] + (alea(i * 3) - 0.5) * 120;
          o[1] = 14 + u * 28;
          o[2] = cam[2] - 20 - alea(i * 7) * 70;
          return o[0] < (Number.isFinite(f) ? f : 700);
        }} />
      )}

      {/* braises qui montent (côté rouge), neige qui tombe (côté bleu), lumières qui montent quand la neige fond */}
      <PointsFn n={170} T={T} taille={0.26} couleur="#FF9A3A" opacite={0.9 * emb} fn={(i, t, o) => {
        const R = 26;
        const u = (((t * (0.25 + alea(i) * 0.25) + alea(i * 3) * 5) % 1) + 1) % 1;
        o[0] = cam[0] + (alea(i * 5) - 0.5) * 2 * R + Math.sin(t * 0.8 + i) * 1.2;
        o[1] = 0.3 + u * 13;
        o[2] = cam[2] + (alea(i * 7) - 0.5) * 2 * R;
        return souv ? o[0] < (Number.isFinite(f) ? f : 700) : o[0] < xl - 0.5;
      }} />
      <PointsFn n={210} T={T} taille={0.34} couleur="#FFFFFF" opacite={0.95 * (1 - fo)} tex={flocon} fn={(i, t, o) => {
        const R = 26;
        const u = (((-t * (0.12 + alea(i) * 0.12) + alea(i * 3) * 5) % 1) + 1) % 1;
        o[0] = cam[0] + (alea(i * 5) - 0.5) * 2 * R + Math.sin(t * 0.6 + i * 1.3) * 1.4;
        o[1] = 0.2 + u * 14;
        o[2] = cam[2] + (alea(i * 7) - 0.5) * 2 * R;
        return !souv && o[0] > xl + 0.5;
      }} />
      {fo > 0.01 && (
        <PointsFn n={200} T={T} taille={0.5} couleur="#FFE2A0" opacite={0.95 * fo} fn={(i, t, o) => {
          const u = (((t * (0.12 + alea(i) * 0.14) + alea(i * 3) * 5) % 1) + 1) % 1;
          o[0] = xl + 1 + alea(i * 5) * 50;
          o[1] = 0.3 + u * 24;
          o[2] = cam[2] + (alea(i * 7) - 0.5) * 70;
          return true;
        }} />
      )}
      {/* braises de la foule qui filent vers la ligne : la chaleur rejoint le froid */}
      {!souv && T > ev.braises && T < ev.aurore + 3 && (
        <PointsFn n={120} T={T} taille={0.5} couleur="#FFB04A" opacite={0.95} fn={(i, t, o) => {
          const c = data.acteur(`c${1 + (i % 26)}`, t);
          if (!c || c.p[0] < -50) return false;
          const per = 1.3;
          const u = (((t / per + alea(i) * 3) % 1) + 1) % 1;
          const dz = (alea(i + 9) - 0.5) * 2.5;
          o[0] = mel(c.p[0], xl, lisse(u));
          o[1] = mel(2.2, 0.4, u) + Math.sin(u * PI) * 3;
          o[2] = mel(c.p[2], c.p[2] + dz, u);
          return true;
        }} />
      )}
      {/* étincelles qui montent le long de la ligne (aurore) */}
      {au > 0.02 && (
        <PointsFn n={200} T={T} taille={0.5} couleur="#BFEFFF" opacite={0.9 * au} fn={(i, t, o) => {
          const u = (((t * (0.2 + alea(i) * 0.2) + alea(i * 3) * 5) % 1) + 1) % 1;
          o[0] = xl + (alea(i * 5) - 0.5) * 5;
          o[1] = 0.3 + u * 26;
          o[2] = cam[2] - 40 + alea(i * 7) * 90;
          return true;
        }} />
      )}
      {/* brume bleue sur la neige */}
      {!souv && <Brume T={T} o={1 - fo} />}

      {/* souffles de froid */}
      {souffles.map((v) => (
        <PointsFn key={v.id} n={7} T={T} taille={0.55} couleur="#EAF4FF" opacite={0.5} additif={false} fn={(i, t, o) => {
          const u = (((t * 0.7 + i / 7) % 1) + 1) % 1;
          const e = v.a.echelle;
          const lx = Math.sin(u * 3) * 0.2;
          const lz = 0.55 + u * 1.3;
          o[0] = v.a.p[0] + (lx * Math.cos(v.a.ry) + lz * Math.sin(v.a.ry)) * e;
          o[1] = v.a.p[1] + (2.3 - (v.a.pose.y ? -v.a.pose.y : 0) * 0 + (v.a.pose.y ?? 0) + u * 0.5) * e;
          o[2] = v.a.p[2] + (-lx * Math.sin(v.a.ry) + lz * Math.cos(v.a.ry)) * e;
          return u < 0.95;
        }} />
      ))}

      {/* tout le monde */}
      <Foule liste={liste} frame={frame} T={T} teinte={tChar} nbDetail={souv ? 16 : 28} />

      {/* jumelles : masque noir devant la caméra */}
      {jumK > 0.01 && (
        <group position={e.cam.pos} quaternion={qCam}>
          <mesh position={[0, 0, -0.6]} renderOrder={200}>
            <planeGeometry args={[hv * (9 / 16), hv]} />
            <meshBasicMaterial map={jum} transparent opacity={jumK} depthTest={false} depthWrite={false} fog={false} toneMapped={false} />
          </mesh>
        </group>
      )}
    </>
  );
};

function useMemoListe(data: DonneesConte, T: number, cam: V3) {
  return acteursDe(data, T, cam, 190);
}
function useMemoQuat(pos: V3, look: V3): THREE.Quaternion {
  const m = new THREE.Matrix4().lookAt(new THREE.Vector3(...pos), new THREE.Vector3(...look), new THREE.Vector3(0, 1, 0));
  return new THREE.Quaternion().setFromRotationMatrix(m);
}

export const cielFrontiere = (e?: EtatConte) => e?.ciel ?? "#A9CBF0";
void fbDebut;
