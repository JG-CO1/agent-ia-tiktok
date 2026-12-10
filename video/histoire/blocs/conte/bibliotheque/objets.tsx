/**
 * « Dans cette bibliothèque, chaque livre te vole un mot » — objets dessinés : livres qui s'ouvrent (charnière au dos, pages, feuille qui tourne), page qui s'envole, mots lumineux qui sortent de la poitrine
 * et se défont lettre par lettre (plaqués sur la caméra : toujours lisibles), titre de l'accroche, panneaux, nappes de lumière, poussière, lettres d'or et silhouettes des histoires du final.
 */
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Bloc, teinter, type Teinte } from "../../avatar";
import { halo } from "../../textures";
import { entre, lisse, mel } from "../../maths";
import { PointsFn, alea } from "../village/objets";
import { PHRASES_OR, auPoint, baseCam, ecran, histoires, pointContour, type CamL, type Ev, type MotPerdu, type PageVol } from "./histoire";
import { PAGE_AR, avance, texEtincelle, texHistoire, texLettre, texPageTexte, texPanneau, texRayon, texTitre, type Seg } from "./toile";

export const PI = Math.PI;
export { alea, PointsFn };
const BLANC: Teinte = [1, 1, 1];
const sm = (T: number, a: number, b: number) => lisse(entre(T, a, b));

// ------------------------------------------------------------------ Halo additif
export const Lueur: React.FC<{ p: V3; s: number; c: string; o: number; ordre?: number; test?: boolean }> = ({ p, s, c, o, ordre = 6, test = true }) => {
  if (o < 0.01) return null;
  return (
    <sprite position={p} scale={[s, s, 1]} renderOrder={ordre}>
      <spriteMaterial map={halo()} color={c} transparent opacity={Math.min(1, o)} depthWrite={false} depthTest={test} blending={THREE.AdditiveBlending} fog={false} />
    </sprite>
  );
};

// ------------------------------------------------------------------ Livre (repère local : x en travers, y vers le haut de la page, z vers le lecteur ; le dos est en x = 0)
export const Livre: React.FC<{
  p: V3;
  rot?: V3;
  w: number;
  h: number;
  /** 0 = fermé, 1 = ouvert à plat */
  ouv: number;
  couleur: string;
  t?: Teinte;
  pageD?: THREE.Texture;
  pageG?: THREE.Texture;
  /** phase (0 → 1) d'une feuille qui tourne de droite à gauche */
  feuille?: number;
  /** coins et fermoir de laiton (le vieux livre) */
  laiton?: boolean;
  echelle?: number;
  /** dessiné dans le repère de la page de droite (origine = son centre) */
  children?: React.ReactNode;
}> = ({ p, rot, w, h, ouv, couleur, t = BLANC, pageD, pageG, feuille = 0, laiton, echelle = 1, children }) => {
  const tp = 0.085 * w;
  const pw = w / 2 - 0.05 * (w / 1.1);
  const ph = h - 0.07 * (w / 1.1);
  const blanc = teinter("#FFFFFF", t);
  const d = pageD ?? texPageTexte(1);
  const g = pageG ?? texPageTexte(2, true);
  const visible = ouv > 0.03;
  const coins = (sx: number) =>
    laiton ? (
      <>
        {[-1, 1].map((sy) => (
          <Bloc key={sy} p={[sx * (w / 2 - 0.09 * w * 0.5), sy * (h / 2 - 0.05 * w), -tp - 0.045]} s={[0.1 * w, 0.1 * w, 0.02]} c="#C9A24A" t={t} />
        ))}
      </>
    ) : null;
  return (
    <group position={p} rotation={rot} scale={echelle}>
      <group position={[-(w / 4) * (1 - ouv), 0, 0]}>
        {/* moitié droite */}
        <Bloc p={[w / 4, 0, -tp - 0.02]} s={[w / 2, h, 0.04]} c={couleur} t={t} />
        <Bloc p={[w / 4 - 0.01, 0, -tp / 2]} s={[pw, ph, tp]} c="#E6D9B8" t={t} />
        {coins(1)}
        {visible && (
          <mesh position={[w / 4 - 0.01, 0, 0.004]}>
            <planeGeometry args={[pw, ph]} />
            <meshBasicMaterial map={d} color={blanc} />
          </mesh>
        )}
        {visible && <group position={[w / 4 - 0.01, 0, 0.008]}>{children}</group>}
        {/* dos */}
        <Bloc p={[0, 0, -tp - 0.02]} s={[0.07 * w, h, 0.05]} c={couleur} t={t} />
        {/* moitié gauche, articulée au dos */}
        <group rotation={[0, PI * (1 - ouv), 0]}>
          <Bloc p={[-w / 4, 0, -tp - 0.02]} s={[w / 2, h, 0.04]} c={couleur} t={t} />
          <Bloc p={[-w / 4 + 0.01, 0, -tp / 2]} s={[pw, ph, tp]} c="#E6D9B8" t={t} />
          {coins(-1)}
          {laiton && <Bloc p={[-w / 2 + 0.02, 0, -tp - 0.045]} s={[0.12 * w, 0.14 * w, 0.02]} c="#C9A24A" t={t} />}
          {visible && (
            <mesh position={[-w / 4 + 0.01, 0, 0.004]}>
              <planeGeometry args={[pw, ph]} />
              <meshBasicMaterial map={g} color={blanc} />
            </mesh>
          )}
        </group>
        {/* une feuille qui tourne */}
        {feuille > 0.001 && feuille < 0.999 && (
          <group rotation={[0, -PI * feuille, 0]}>
            <mesh position={[w / 4 - 0.01, 0, 0.012]}>
              <planeGeometry args={[pw, ph]} />
              <meshBasicMaterial map={d} color={blanc} side={THREE.DoubleSide} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
};

// ------------------------------------------------------------------ La page qui s'envole
export const PageVolante: React.FC<{ pv: PageVol; h: number; tex: THREE.Texture; t?: Teinte }> = ({ pv, h, tex, t = BLANC }) => {
  if (pv.o < 0.01) return null;
  return (
    <group position={pv.p}>
      <mesh rotation={pv.rot} renderOrder={5}>
        <planeGeometry args={[h * PAGE_AR, h]} />
        <meshBasicMaterial map={tex} color={teinter("#FFFFFF", t)} side={THREE.DoubleSide} transparent opacity={pv.o} depthWrite={false} fog={false} />
      </mesh>
      <Lueur p={[0, 0, 0]} s={h * 3.4} c="#FFF0C8" o={0.42 * pv.o} />
    </group>
  );
};

// ------------------------------------------------------------------ Plan plaqué sur la caméra (cadre 9:16) : centre en fractions d'écran, largeur en fraction de la largeur d'écran
function quatCam(cam: CamL): THREE.Quaternion {
  const m = new THREE.Matrix4().lookAt(new THREE.Vector3(...cam.pos), new THREE.Vector3(...cam.look), new THREE.Vector3(0, 1, 0));
  return new THREE.Quaternion().setFromRotationMatrix(m);
}
const D_ECRAN = 2.2;
export const PlanEcran: React.FC<{ cam: CamL; sx: number; sy: number; large: number; hw: number; tex: THREE.Texture; o?: number; couleur?: string; rz?: number; ordre?: number; additif?: boolean; q?: THREE.Quaternion }> = ({ cam, sx, sy, large, hw, tex, o = 1, couleur = "#FFFFFF", rz = 0, ordre = 90, additif, q }) => {
  if (o < 0.01 || large < 0.0005) return null;
  const qc = q ?? quatCam(cam);
  const qq = rz ? qc.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), rz)) : qc;
  const Ws = 2 * D_ECRAN * baseCam(cam).tf * (9 / 16);
  const w = Ws * large;
  return (
    <mesh position={auPoint(cam, sx, sy, D_ECRAN)} quaternion={qq} renderOrder={ordre}>
      <planeGeometry args={[w, w * hw]} />
      <meshBasicMaterial map={tex} color={couleur} transparent opacity={Math.min(1, o)} depthTest={false} depthWrite={false} toneMapped={false} fog={false} blending={additif ? THREE.AdditiveBlending : THREE.NormalBlending} />
    </mesh>
  );
};

/** Titre de l'accroche : grandes lettres épaisses, 86 % de la largeur, apparition en « pop ». */
export const TitreEcran: React.FC<{ cam: CamL; cle: string; lignes: Seg[][]; sy: number; o: number; pop?: number }> = ({ cam, cle, lignes, sy, o, pop = 1 }) => {
  const { tex, hw } = texTitre(cle, lignes);
  return <PlanEcran cam={cam} sx={0.5} sy={sy} large={0.86 * pop} hw={hw} tex={tex} o={o} ordre={95} />;
};

// ------------------------------------------------------------------ Mot lumineux : sort d'un point du monde, se pose en haut de l'écran, puis se défait lettre par lettre
type Glyphe = { ch: string; x: number; ligne: number; i: number };
function miseEnLigne(lignes: string[]): { glyphes: Glyphe[]; larg: number[]; max: number } {
  const glyphes: Glyphe[] = [];
  const larg: number[] = [];
  let i = 0;
  lignes.forEach((l, li) => {
    let x = 0;
    for (const ch of l) {
      const a = avance(ch);
      if (ch !== " ") glyphes.push({ ch, x: x + a / 2, ligne: li, i: i++ });
      x += a;
    }
    larg.push(x);
  });
  return { glyphes, larg, max: Math.max(...larg) };
}
export const MotLumineux: React.FC<{ cam: CamL; T: number; mot: MotPerdu; origine: V3 }> = ({ cam, T, mot, origine }) => {
  const fin = Math.max(...mot.tDis, mot.points ? mot.points[1] : 0) + 1.0;
  if (T < mot.t0 || T > fin) return null;
  const { glyphes, larg, max } = miseEnLigne(mot.lignes);
  const E = Math.min(0.2, mot.large / max); // taille d'une lettre, en fraction de la largeur d'écran
  const q = quatCam(cam);
  const [ox, oy] = ecran(cam, origine);
  const pasLigne = E * 1.22 * (9 / 16);
  const n = glyphes.length;
  const slot = (g: Glyphe): [number, number] => [0.5 + (g.x - larg[g.ligne] / 2) * E, mot.sy + (g.ligne - (mot.lignes.length - 1) / 2) * pasLigne];
  // points de suspension : après la dernière lettre encore lisible
  let pts: React.ReactNode = null;
  if (mot.points && T >= mot.points[0] && T < mot.points[1] + 0.6) {
    let dernier = glyphes[0];
    for (const g of glyphes) if (T < mot.tDis[g.i] + 0.25) dernier = g;
    const [sx, sy] = slot(dernier);
    const L = texLettre("…");
    const o = sm(T, mot.points[0], mot.points[0] + 0.25) * (1 - sm(T, mot.points[1], mot.points[1] + 0.5));
    pts = <PlanEcran cam={cam} q={q} sx={sx + (avance(dernier.ch) / 2 + avance("…") / 2 + 0.06) * E} sy={sy} large={E * L.hRel * L.ar} hw={1 / L.ar} tex={L.tex} o={o} ordre={92} />;
  }
  return (
    <>
      {glyphes.map((g) => {
        const te = mot.t0 + (g.i / n) * 0.42;
        const ke = sm(T, te, te + 0.6);
        if (ke <= 0) return null;
        const kd = entre(T, mot.tDis[g.i], mot.tDis[g.i] + (mot.dDis ?? 0.85));
        if (kd >= 1) return null;
        const [sx1, sy1] = slot(g);
        const a = alea(g.i * 7.3 + mot.cle.length);
        const b = alea(g.i * 3.1 + 5);
        // montée en arc depuis la poitrine
        let sx = mel(ox, sx1, ke) + Math.sin(ke * PI) * (a - 0.5) * 0.1;
        let sy = mel(oy, sy1, ke * ke * (3 - 2 * ke));
        // la lettre se défait : elle tremble, s'élève, pâlit, tombe en poussière
        const kd2 = kd * kd;
        sx += (a - 0.5) * 0.16 * kd2 + Math.sin(T * 40 + g.i) * 0.004 * (kd > 0 ? 1 : 0);
        sy += -0.05 * kd2 + (b - 0.5) * 0.03 * kd;
        const L = texLettre(g.ch);
        const taille = E * (0.2 + 0.8 * ke) * (1 - 0.45 * kd2);
        const o = ke * (1 - kd) * (kd > 0 ? 0.75 + 0.25 * Math.sin(T * 50 + g.i * 2) : 1);
        return <PlanEcran key={g.i} cam={cam} q={q} sx={sx} sy={sy} large={taille * L.hRel * L.ar} hw={1 / L.ar} tex={L.tex} o={o} couleur={kd > 0.02 ? "#B9C8F2" : "#FFFFFF"} rz={(a - 0.5) * 1.5 * kd2} ordre={91} />;
      })}
      {pts}
    </>
  );
};

// ------------------------------------------------------------------ Les lettres d'or du final : les trois mots reviennent, puis dessinent la silhouette du narrateur
export const LettresOr: React.FC<{ cam: CamL; T: number; ev: Ev; pied: V3; e: number }> = ({ cam, T, ev, pied, e }) => {
  if (T < ev.ces - 0.2) return null;
  const q = quatCam(cam);
  const SY = [0.085, 0.15, 0.215];
  const tous: Array<Glyphe & { phrase: number; E: number; larg: number }> = [];
  PHRASES_OR.forEach((ph, pi) => {
    const m = miseEnLigne([ph]);
    const E = Math.min(0.105, 0.84 / m.max);
    for (const g of m.glyphes) tous.push({ ...g, phrase: pi, E, larg: m.larg[0] });
  });
  const n = tous.length;
  const fin = 1 - 0.35 * sm(T, ev.voudrais, ev.voudrais + 2);
  return (
    <>
      {tous.map((g, j) => {
        const tIn = ev.ces - 0.15 + g.phrase * 0.28 + g.i * 0.03;
        const kIn = sm(T, tIn, tIn + 0.55);
        if (kIn <= 0) return null;
        const tGo = ev.ils - 0.1 + j * 0.02;
        const kGo = sm(T, tGo, tGo + 0.95);
        const a = alea(j * 5.7 + 1);
        const b = alea(j * 2.3 + 9);
        // phase A : la phrase, en haut de l'écran
        const ax = 0.5 + (g.x - g.larg / 2) * g.E;
        const ay = SY[g.phrase];
        // départ : d'un livre ouvert, quelque part autour
        const dx = 0.1 + a * 0.8;
        const dy = 0.3 + b * 0.3;
        // phase B : sur le contour du narrateur
        const [cx, cy] = pointContour(j, n);
        const [bx, by] = ecran(cam, [pied[0] + cx * e, pied[1] + cy * e, pied[2] + 0.3]);
        let sx = mel(dx, ax, kIn);
        let sy = mel(dy, ay, kIn);
        sx = mel(sx, bx + Math.sin(T * 1.7 + j) * 0.004, kGo) + Math.sin(kGo * PI) * (a - 0.5) * 0.12;
        sy = mel(sy, by + Math.cos(T * 1.3 + j * 2) * 0.003, kGo);
        const L = texLettre(g.ch);
        const taille = mel(g.E * (0.3 + 0.7 * kIn), 0.05, kGo);
        const o = kIn * fin * (0.85 + 0.15 * Math.sin(T * 5 + j));
        return <PlanEcran key={j} cam={cam} q={q} sx={sx} sy={sy} large={taille * L.hRel * L.ar} hw={1 / L.ar} tex={L.tex} o={o} rz={(a - 0.5) * 0.5 * kGo} ordre={91} />;
      })}
    </>
  );
};

// ------------------------------------------------------------------ Les histoires qui prennent vie
export const Histoires: React.FC<{ T: number; ev: Ev }> = ({ T, ev }) => (
  <>
    {histoires(T, ev).map((h) =>
      h.o > 0.01 ? (
        <group key={h.type}>
          <sprite position={h.p} scale={[h.s, h.s, 1]} renderOrder={12}>
            <spriteMaterial map={texHistoire(h.type)} rotation={h.roulis} transparent opacity={0.92 * h.o} depthWrite={false} fog={false} />
          </sprite>
          <Lueur p={h.p} s={h.s * 1.9} c="#FFC860" o={0.3 * h.o} />
        </group>
      ) : null,
    )}
  </>
);
/** Étoiles qui montent des livres ouverts. */
export const Etoiles: React.FC<{ T: number; centre: V3; k: number; n?: number }> = ({ T, centre, k, n = 46 }) => {
  if (k < 0.02) return null;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const ph = (((T * (0.1 + alea(i) * 0.08) + alea(i * 3 + 1)) % 1) + 1) % 1;
        const a = i * 2.399;
        const r = 2.2 + alea(i * 7) * 7.5;
        const s = (0.22 + alea(i * 11) * 0.5) * (0.5 + 0.5 * Math.sin(T * (2 + alea(i) * 3) + i)) * k;
        return (
          <sprite key={i} position={[centre[0] + Math.cos(a) * r * 0.75, 1.2 + ph * 11, centre[2] - 1.5 - Math.abs(Math.sin(a)) * r]} scale={[s, s, 1]} renderOrder={11}>
            <spriteMaterial map={texEtincelle()} color="#FFE2A0" transparent opacity={0.9 * Math.sin(ph * PI) * k} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
          </sprite>
        );
      })}
    </>
  );
};

// ------------------------------------------------------------------ Panneau (face au sud)
export const Panneau: React.FC<{ p: V3; w: number; h: number; lignes: string[]; lum?: number }> = ({ p, w, h, lignes, lum = 1 }) => (
  <mesh position={p} renderOrder={2}>
    <planeGeometry args={[w, h]} />
    <meshBasicMaterial map={texPanneau(lignes, w / h)} color={new THREE.Color(lum, lum, lum)} toneMapped={false} />
  </mesh>
);

// ------------------------------------------------------------------ Nappe de lumière : un ruban qui va de la fenêtre au sol, tourné vers la caméra autour de son axe
export const Rayon: React.FC<{ de: V3; vers: V3; l: number; c: string; o: number; cam: V3 }> = ({ de, vers, l, c, o, cam }) => {
  if (o < 0.01) return null;
  const a = new THREE.Vector3(...de);
  const b = new THREE.Vector3(...vers);
  const Y = a.clone().sub(b);
  const L = Y.length();
  Y.normalize();
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const vc = new THREE.Vector3(...cam).sub(mid);
  const Z = vc.sub(Y.clone().multiplyScalar(vc.dot(Y)));
  if (Z.lengthSq() < 1e-6) Z.set(0, 0, 1);
  Z.normalize();
  const X = Y.clone().cross(Z);
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
  return (
    <mesh position={mid} quaternion={q} renderOrder={4}>
      <planeGeometry args={[l, L]} />
      <meshBasicMaterial map={texRayon()} color={c} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} fog={false} />
    </mesh>
  );
};

// ------------------------------------------------------------------ Poussière en suspension (dans une boîte, dérive lente)
export const Poussiere: React.FC<{ centre: V3; demi: V3; T: number; n: number; couleur: string; o: number; taille: number; monte?: number }> = ({ centre, demi, T, n, couleur, o, taille, monte = 0 }) => {
  if (o < 0.01) return null;
  return (
    <PointsFn
      n={n}
      T={T}
      taille={taille}
      couleur={couleur}
      opacite={o}
      fn={(i, t, out) => {
        const u = (((alea(i * 3 + 2) + t * monte * (0.5 + alea(i))) % 1) + 1) % 1;
        out[0] = centre[0] + (alea(i) * 2 - 1) * demi[0] + Math.sin(t * 0.31 + i) * 0.5;
        out[1] = centre[1] + (u * 2 - 1) * demi[1] + Math.sin(t * 0.23 + i * 1.7) * 0.3;
        out[2] = centre[2] + (alea(i * 7 + 4) * 2 - 1) * demi[2] + Math.cos(t * 0.27 + i * 0.6) * 0.5;
        return true;
      }}
    />
  );
};
/** Poussière le long d'un rayon de lumière. */
export const PoussiereRayon: React.FC<{ rayons: Array<[V3, V3, number]>; T: number; par?: number; o: number }> = ({ rayons, T, par = 30, o }) => {
  if (o < 0.01) return null;
  const n = rayons.length * par;
  return (
    <PointsFn
      n={n}
      T={T}
      taille={0.16}
      couleur="#FFE6B0"
      opacite={o}
      fn={(i, t, out) => {
        const [a, b, l] = rayons[Math.floor(i / par)];
        const u = (((alea(i) + t * 0.012 * (0.4 + alea(i * 5))) % 1) + 1) % 1;
        out[0] = mel(a[0], b[0], u) + (alea(i * 3 + 1) - 0.5) * l + Math.sin(t * 0.4 + i) * 0.25;
        out[1] = mel(a[1], b[1], u) + (alea(i * 9 + 2) - 0.5) * l * 0.5;
        out[2] = mel(a[2], b[2], u) + (alea(i * 7 + 3) - 0.5) * l + Math.cos(t * 0.33 + i) * 0.25;
        return true;
      }}
    />
  );
};

// ------------------------------------------------------------------ Bougie (origine = haut de la bougie)
export const Bougie: React.FC<{ p: V3; T: number; k?: number }> = ({ p, T, k = 1 }) => (
  <group position={p}>
    <Bloc p={[0, 0.1 + Math.sin(T * 13) * 0.01, 0]} s={[0.07, 0.2 + Math.sin(T * 17) * 0.03, 0.07]} c="#FFD27A" brut />
    <Lueur p={[0, 0.14, 0]} s={3.2 + Math.sin(T * 9) * 0.25} c="#FFB648" o={0.55 * k} />
  </group>
);
