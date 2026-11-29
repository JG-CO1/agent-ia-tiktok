/**
 * « Tout le monde porte un masque » — décor dynamique : ciel de fin de journée, soleil bas, poussière dorée, faisceaux de lumière,
 * enseignes et bannière, masques de porcelaine qui changent d'expression (morph, tremblement, fissures, larmes), reflets (vitrine de
 * la confiserie, grand miroir de la place) obtenus par symétrie des personnages par rapport au plan du verre.
 * Seul le lieu où se trouve la caméra est dessiné (lieux à plus de 400 unités).
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Avatar, Bloc, HANCHE, teinter, type Pose, type Teinte, type Tenue } from "../../avatar";
import { halo, type Emotion } from "../../textures";
import { Faisceau, Lueur, Ombre, Zone, type DonneesConte, type EtatConte } from "../lib";
import { alea, entre, lisse, mel } from "../../maths";
import type { Acteur } from "../../ville/foule";
import { texAffiche, texBanniere, texEnseigne, texFissures, texMasque, texTraits, texVerre } from "./toile";
import { ENSEIGNES_RUE, ENSEIGNES_VIT, MIROIR, PLACE, RUE, RUELLE, VIT, VITRINE, construireMasques, enOmbre } from "./monde";
import { MASQUES, type ConfMasque, type DonneesMasques, type EtatMasque } from "./histoire";

export const cielMasques = (e?: EtatConte) => e?.ciel ?? "#E58AB0";

export type Lieu = "rue" | "vit" | "place" | "ruelle";
export const lieuDe = (p: V3): Lieu => (p[0] > 250 ? "vit" : p[0] < -250 ? "place" : p[2] > 250 ? "ruelle" : "rue");

const TZ = {
  chaud: [1.3, 1.05, 0.98] as Teinte,
  froid: [0.62, 0.68, 1.05] as Teinte,
  place: [1.2, 1.02, 1.04] as Teinte,
  ruelle: [0.78, 0.74, 1.0] as Teinte,
};
/** Teinte d'un personnage selon l'endroit où il se tient (lumière chaude, ombre violette). */
function teinteActeur(p: V3, lieu: Lieu): Teinte {
  if (lieu === "rue") return enOmbre(p[0], p[2]) || p[0] > 6.5 ? [0.8, 0.82, 1.1] : [1.16, 1.02, 1.0];
  if (lieu === "vit") return p[0] - VITRINE[0] > 1.0 ? [0.8, 0.82, 1.1] : [1.16, 1.02, 1.0];
  if (lieu === "place") return [1.12, 1.02, 1.06];
  return [0.86, 0.84, 1.08];
}

// ------------------------------------------------------------------ Masque
const MasquePlans: React.FC<{ conf: ConfMasque; etat: EtatMasque; t: Teinte; T: number; pop?: number }> = ({ conf, etat, t, T, pop = 1 }) => {
  const col = useMemo(() => new THREE.Color().setRGB(Math.min(1.25, t[0]), Math.min(1.25, t[1]), Math.min(1.25, t[2])), [t[0], t[1], t[2]]);
  const n = etat.suite.length - 1;
  const pos = Math.min(1, Math.max(0, etat.u)) * n;
  const i = Math.min(n - 1, Math.floor(pos + 1e-6));
  const f = Math.min(1, Math.max(0, pos - i));
  const a = etat.suite[i];
  const b = etat.suite[Math.min(n, i + 1)];
  const fiss = Math.min(1, Math.max(0, (etat.u - 0.25) / 0.5)) * 0.8;
  const tremble = f > 0.02 && f < 0.98 ? 4 * f * (1 - f) : 0;
  const seed = conf.couleur.charCodeAt(2) + conf.forme.length;
  const sc = 1 + 0.5 * (1 - pop);
  if (pop <= 0.01) return null;
  const mat = (tex: THREE.Texture, o: number, ordre: number) => (
    <mesh position={[0, 0, 0.004 * ordre]} renderOrder={20 + ordre}>
      <planeGeometry args={[0.86, 0.86]} />
      <meshBasicMaterial map={tex} color={col} transparent opacity={o} depthWrite={false} polygonOffset polygonOffsetFactor={-2 - ordre} polygonOffsetUnits={-2} />
    </mesh>
  );
  return (
    <group position={[Math.sin(T * 47) * 0.012 * tremble, 0.4, 0.43]} rotation={[0, 0, Math.sin(T * 61) * 0.05 * tremble]} scale={sc}>
      {mat(texMasque(conf.couleur, conf.forme), pop, 0)}
      {a !== "sourire" || f < 0.98 ? mat(texTraits(a), (1 - f) * pop, 1) : null}
      {f > 0.02 ? mat(texTraits(b), f * pop, 2) : null}
      {fiss > 0.02 ? mat(texFissures(seed), fiss * pop, 3) : null}
      {[-1, 1].map((s) => (
        <Bloc key={s} p={[s * 0.45, 0.04, -0.3]} s={[0.05, 0.1, 0.62]} c="#3A2A4A" t={t} />
      ))}
    </group>
  );
};

// ------------------------------------------------------------------ Personnage
export type Lite = { id: string; a: Acteur; masque: EtatMasque | null; pop?: number; copie?: boolean; opacite?: number };

const Perso: React.FC<{ l: Lite; frame: number; T: number; t: Teinte }> = ({ l, frame, T, t }) => {
  const { a } = l;
  const conf = MASQUES[l.id];
  const [lacet, tang] = a.pose.tete ?? [0, 0];
  const lea = l.id === "lea";
  const cote = l.copie ? -1 : 1;
  return (
    <Avatar p={a.p} ry={a.ry} pose={a.pose} tenue={a.tenue} emotion={a.emotion} frame={frame} graine={a.graine} teinte={t} echelle={a.echelle} sansClin={a.sansClin} rx={a.rx} opacite={l.opacite ?? 1}>
      <group position={[0, HANCHE + (a.pose.y ?? 0), 0]} rotation={[a.pose.torse ?? 0, 0, 0]}>
        <group position={[0, 1.0, 0]} rotation={[tang, lacet, 0, "YXZ"]}>
          {lea && (
            <>
              <Bloc p={[cote * 0.2, 0.12, -0.52]} s={[0.2, 0.2, 0.2]} c="#C4501D" t={t} />
              <Bloc p={[cote * 0.2, -0.28, -0.54]} s={[0.22, 0.62, 0.2]} c="#C4501D" t={t} />
              <Bloc p={[cote * 0.2, -0.7, -0.54]} s={[0.2, 0.3, 0.18]} c="#B54616" t={t} />
              <Bloc p={[cote * 0.2, -0.88, -0.54]} s={[0.26, 0.1, 0.24]} c="#FFFFFF" t={t} />
            </>
          )}
          {conf && l.masque && <MasquePlans conf={conf} etat={l.masque} t={t} T={T} pop={l.pop} />}
        </group>
      </group>
    </Avatar>
  );
};

/** Personnage lointain : quelques blocs et la pastille colorée du masque. */
const Sil: React.FC<{ l: Lite; t: Teinte }> = ({ l, t }) => {
  const a = l.a;
  const dy = a.pose.y ?? 0;
  const conf = MASQUES[l.id];
  return (
    <group position={a.p} rotation={[a.rx, a.ry, 0, "YXZ"]} scale={a.echelle}>
      <Bloc p={[0, 0.5, 0]} s={[0.7, 1.0, 0.4]} c={a.tenue.bas} t={t} />
      <Bloc p={[0, 1.45 + dy, 0]} s={[0.92, 1.0, 0.46]} c={a.tenue.haut} t={t} />
      <Bloc p={[0, 2.35 + dy, 0]} s={[0.8, 0.8, 0.8]} c={a.tenue.peau} t={t} />
      <Bloc p={[0, 2.8 + dy, -0.02]} s={[0.88, 0.22, 0.88]} c={a.tenue.cheveux} t={t} />
      {conf && (l.pop ?? 1) > 0.5 && <Bloc p={[0, 2.38 + dy, 0.42]} s={[0.74, 0.84, 0.05]} c={conf.couleur} t={t} />}
    </group>
  );
};

const lisseMembre = (m: Pose["brasG"]) => m;
/** Reflet d'un acteur par rapport à un plan vertical : `axe` x ou z, coordonnée du plan. */
function miroir(a: Acteur, axe: "x" | "z", c: number): Acteur {
  const p: V3 = axe === "x" ? [2 * c - a.p[0], a.p[1], a.p[2]] : [a.p[0], a.p[1], 2 * c - a.p[2]];
  const ry = axe === "x" ? -a.ry : Math.PI - a.ry;
  const po = a.pose;
  const pose: Pose = { ...po, brasG: lisseMembre(po.brasD), brasD: lisseMembre(po.brasG), jambeG: po.jambeD, jambeD: po.jambeG, tete: [-(po.tete?.[0] ?? 0), po.tete?.[1] ?? 0] };
  return { ...a, p, ry, pose };
}

const Gens: React.FC<{ liste: Lite[]; cam: V3; frame: number; T: number; lieu: Lieu; nbDetail?: number; ombres?: boolean; fond?: Teinte }> = ({ liste, cam, frame, T, lieu, nbDetail = 16, ombres = true, fond }) => {
  const tri = liste
    .map((l) => ({ l, d: Math.hypot(l.a.p[0] - cam[0], l.a.p[1] - cam[1], l.a.p[2] - cam[2]) }))
    .sort((u, v) => u.d - v.d);
  return (
    <>
      {tri.map(({ l, d }, i) => {
        const base = teinteActeur(l.a.p, lieu);
        const t: Teinte = fond ? [base[0] * fond[0], base[1] * fond[1], base[2] * fond[2]] : base;
        const ombre = ombres && !l.copie && d < 60 && l.a.rx === 0 && t[2] < 1.05;
        const e = l.a.echelle;
        const L = 2.9 * e;
        return (
          <group key={`${l.copie ? "c" : "r"}-${l.id}`}>
            {i < nbDetail ? <Perso l={l} frame={frame} T={T} t={t} /> : <Sil l={l} t={t} />}
            {ombre && <Ombre x={l.a.p[0] - 0.55 * L * 0.5} z={l.a.p[2] - 0.83 * L * 0.5} y={l.a.p[1] + 0.07} r={0.62 * e} o={0.5} etire={L / (0.62 * e)} angle={0.585} />}
          </group>
        );
      })}
    </>
  );
};

// ------------------------------------------------------------------ Ciel et atmosphère
let domeGeo: THREE.BufferGeometry | null = null;
function dome(): THREE.BufferGeometry {
  if (domeGeo) return domeGeo;
  const g = new THREE.SphereGeometry(700, 24, 16);
  const pos = g.getAttribute("position");
  const col = new Float32Array(pos.count * 3);
  const stops: Array<[number, string]> = [[-1, "#6A3C92"], [-0.05, "#C86AA6"], [0.0, "#FF9F7E"], [0.12, "#F0709F"], [0.4, "#B24AA8"], [0.75, "#4A3A9E"], [1, "#2A2A78"]];
  const c1 = new THREE.Color();
  const c2 = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 700;
    let k = 0;
    while (k < stops.length - 2 && y > stops[k + 1][0]) k++;
    const u = Math.min(1, Math.max(0, (y - stops[k][0]) / (stops[k + 1][0] - stops[k][0])));
    c1.set(stops[k][1]);
    c2.set(stops[k + 1][1]);
    c1.lerp(c2, u);
    col.set([c1.r, c1.g, c1.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  domeGeo = g;
  return g;
}
const Ciel: React.FC<{ cam: V3 }> = ({ cam }) => (
  <group position={cam}>
    <mesh geometry={dome()} renderOrder={-20}>
      <meshBasicMaterial vertexColors side={THREE.BackSide} depthWrite={false} fog={false} />
    </mesh>
    {/* soleil bas, côté +x +z */}
    <sprite position={[330, 55, 560]} scale={[900, 900, 1]} renderOrder={-19}>
      <spriteMaterial map={halo()} color="#FF9A6A" transparent opacity={0.85} depthWrite={false} fog={false} />
    </sprite>
    <sprite position={[330, 55, 560]} scale={[210, 210, 1]} renderOrder={-18}>
      <spriteMaterial map={halo()} color="#FFE7B0" transparent opacity={1} depthWrite={false} fog={false} />
    </sprite>
  </group>
);

/** Poussière dorée qui flotte dans la lumière (brouillard volumétrique simulé) : fixe dans le monde, autour de la caméra. */
const Poussiere: React.FC<{ cam: V3; T: number; n?: number; c?: string; o?: number }> = ({ cam, T, n = 34, c = "#FFD9B0", o = 0.55 }) => {
  const L: V3 = [24, 8, 30];
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const b: V3 = [alea(i) * L[0], alea(i + 50) * L[1], alea(i + 100) * L[2]];
        const v: V3 = [(alea(i + 150) - 0.5) * 0.5, 0.12 + alea(i + 200) * 0.15, (alea(i + 250) - 0.5) * 0.4];
        const p: V3 = [0, 0, 0];
        for (let k = 0; k < 3; k++) {
          const r = (((b[k] + v[k] * T - cam[k]) % L[k]) + L[k]) % L[k] - L[k] / 2;
          p[k] = cam[k] + r;
        }
        p[1] = Math.max(0.6, 0.3 + (((b[1] + v[1] * T) % L[1]) + L[1]) % L[1]);
        const s = 0.14 + alea(i + 300) * 0.26;
        return <Lueur key={i} p={p} s={s * 2.2} c={c} o={o * (0.5 + 0.5 * Math.sin(T * 1.7 + i))} />;
      })}
    </>
  );
};

// ------------------------------------------------------------------ Décors par lieu
const Plan: React.FC<{ p: V3; w: number; h: number; tex: THREE.Texture; ry?: number; o?: number; co?: string }> = ({ p, w, h, tex, ry = 0, o = 1, co = "#FFFFFF" }) => (
  <mesh position={p} rotation={[0, ry, 0]} renderOrder={2}>
    <planeGeometry args={[w, h]} />
    <meshBasicMaterial map={tex} transparent={o < 1} opacity={o} toneMapped={false} color={co} />
  </mesh>
);

/** Ombre portée au sol : voile violet translucide posé sur les pavés (le pavage reste visible). */
const OmbreSol: React.FC<{ g: THREE.BufferGeometry }> = ({ g }) => (
  <mesh geometry={g} renderOrder={1}>
    <meshBasicMaterial vertexColors color="#5A3A9A" transparent opacity={0.5} depthWrite={false} />
  </mesh>
);

const Verre: React.FC<{ p: V3; w: number; h: number; ry: number; o: number; teinte?: string }> = ({ p, w, h, ry, o, teinte = "#BFE6F0" }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <mesh renderOrder={30}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial color={teinte} transparent opacity={o} depthWrite={false} />
    </mesh>
    <mesh position={[0, 0, 0.01]} renderOrder={31}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={texVerre()} transparent opacity={0.9} depthWrite={false} />
    </mesh>
  </group>
);

export const MondeMasques: React.FC<{ e: EtatConte; frame: number; data: DonneesConte & DonneesMasques }> = ({ e, frame, data }) => {
  const zones = useMemo(() => construireMasques(), []);
  const T = frame / 30;
  const cam = e.cam.pos;
  const lieu = lieuDe(cam);
  const ev = data.ev;

  // personnages du lieu
  const gens: Lite[] = [];
  const copies: Lite[] = [];
  for (const h of data.habitants) {
    const a = data.acteur(h.id, T);
    if (!a) continue;
    if (lieuDe(a.p) !== lieu) continue;
    if (Math.hypot(a.p[0] - cam[0], a.p[2] - cam[2]) > 160) continue;
    const conf = MASQUES[h.id];
    let pop = 1;
    if (h.id === "a3") pop = lisse(entre(T, ev.pose, ev.pose + 0.18));
    gens.push({ id: h.id, a, masque: conf ? data.masque(h.id, T) : null, pop });
    if (lieu === "vit" && a.p[0] > VIT.x + 0.2) copies.push({ id: h.id, a: miroir(a, "x", VIT.x), masque: conf ? data.reflet(h.id, T) : null, copie: true });
    if (lieu === "place" && a.p[2] > PLACE[2] + 0.2) copies.push({ id: h.id, a: miroir(a, "z", PLACE[2]), masque: conf ? data.reflet(h.id, T) : null, copie: true });
  }

  const lueurs: V3[] = [];
  if (lieu === "rue") for (let z = 80; z > -90; z -= 16) lueurs.push([-5.2, 6.5, z], [5.2, 6.5, z - 8]);
  if (lieu === "vit") for (const z of [-40, -20, 20, 40]) lueurs.push([VITRINE[0] - 5.2, 6.5, z], [VITRINE[0] + 5.2, 6.5, z + 10]);

  return (
    <>
      <Ciel cam={cam} />

      {lieu === "rue" && (
        <>
          <Zone g={zones.rue.chaud} t={TZ.chaud} />
          <Zone g={zones.rue.froid} t={TZ.froid} />
          <OmbreSol g={zones.rue.ombre} />
          {ENSEIGNES_RUE.map((s, i) => (
            <Plan key={i} p={s.p} w={s.w} h={s.h} ry={s.ry} tex={texEnseigne(s.texte, s.fond, s.encre, 768, Math.round(768 * (s.h / s.w)))} />
          ))}
          {/* bannière de la règle, tendue en travers de la rue */}
          {[[45, Math.PI]].map(([z, ry]) => (
            <group key={z}>
              <Plan p={[0, 12.0, z]} w={11.6} h={2.9} ry={ry} tex={texBanniere()} />
              {[-1, 1].map((s) => (
                <Bloc key={s} p={[s * 6.0, 12.0, z]} s={[0.3, 3.2, 0.3]} c="#4A3566" />
              ))}
              <Bloc p={[0, 13.6, z]} s={[12.2, 0.12, 0.12]} c="#4A3566" />
              <Bloc p={[-7.5, 12.9, z]} s={[3.2, 0.1, 0.1]} c="#4A3566" r={[0, 0, 0.55]} />
              <Bloc p={[7.5, 12.9, z]} s={[3.2, 0.1, 0.1]} c="#4A3566" r={[0, 0, -0.55]} />
            </group>
          ))}
          <Plan p={[-8.9, 3.3, 41.2]} w={1.5} h={2.0} ry={Math.PI / 2} tex={texAffiche("SOURIEZ", "toujours")} />
          {/* encadrement sombre de la porte d'où sort le premier habitant (lot de gauche, z ≈ 29) */}
          <mesh position={[-8.76, 1.75, 29]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[1.7, 3.4]} />
            <meshBasicMaterial color="#2A1A3A" />
          </mesh>
          <Lueur p={[-8.5, 1.8, 29]} s={5} c="#FFB259" o={0.35} />
          {/* intérieur chaud de la boulangerie */}
          <Lueur p={[-10.2, 2.8, 6]} s={13} c="#FFB259" o={0.5} />
          <Lueur p={[-8.0, 1.6, 6]} s={5} c="#FFC987" o={0.35} />
          <Lueur p={[-7.5, 4.4, 6]} s={8} c="#FF9AC0" o={0.18} />
          {lueurs.map((p, i) => (
            <Lueur key={i} p={p} s={4.2} c="#FFD9A0" o={0.5} />
          ))}
          <Faisceau p={[26, 28, 90]} dir={[-0.35, -0.3, -0.89]} long={120} rayon={13} c="#FF8FB8" o={0.05} />
          <Faisceau p={[14, 22, 70]} dir={[-0.5, -0.28, -0.82]} long={90} rayon={8} c="#FFB36B" o={0.045} />
          <Poussiere cam={cam} T={T} />
        </>
      )}

      {lieu === "vit" && (
        <>
          <Zone g={zones.vit.chaud} t={TZ.chaud} />
          <Zone g={zones.vit.froid} t={TZ.froid} />
          <OmbreSol g={zones.vit.ombre} />
          {ENSEIGNES_VIT.map((s, i) => (
            <Plan key={i} p={s.p} w={s.w} h={s.h} ry={s.ry} tex={texEnseigne(s.texte, s.fond, s.encre, 768, Math.round(768 * (s.h / s.w)))} />
          ))}
          {/* la vitrine : verre légèrement teinté, reflets en bandes */}
          <Verre p={[VIT.x + 0.03, (VIT.y0 + VIT.y1) / 2, 0]} w={VIT.z1 - VIT.z0} h={VIT.y1 - VIT.y0} ry={Math.PI / 2} o={0.3} />
          <Lueur p={[VITRINE[0] - 13, 3.4, 0]} s={22} c="#FF7EC0" o={0.22} />
          <Lueur p={[VITRINE[0] - 14, 3.6, -5]} s={9} c="#FFB259" o={0.2} />
          <Lueur p={[VITRINE[0] - 14, 3.6, 5]} s={9} c="#FFB259" o={0.2} />
          {lueurs.map((p, i) => (
            <Lueur key={i} p={p} s={4.2} c="#FFD9A0" o={0.5} />
          ))}
          <Faisceau p={[VITRINE[0] + 26, 28, 60]} dir={[-0.5, -0.3, -0.8]} long={110} rayon={12} c="#FF8FB8" o={0.05} />
          <Poussiere cam={cam} T={T} n={22} />
        </>
      )}

      {lieu === "place" && (
        <>
          <Zone g={zones.place} t={TZ.place} />
          {/* glace du miroir : léger voile, reflets */}
          <Verre p={[MIROIR.x, (MIROIR.y0 + MIROIR.y1) / 2, MIROIR.z + 0.02]} w={MIROIR.l} h={MIROIR.y1 - MIROIR.y0} ry={0} o={0.12} teinte="#C9E8F2" />
          <Lueur p={[MIROIR.x, 6, MIROIR.z - 6]} s={16} c="#FF9AD0" o={0.22} />
          <Lueur p={[MIROIR.x, 9.5, MIROIR.z - 3]} s={9} c="#FFE0B8" o={0.25} />
          <Faisceau p={[MIROIR.x + 30, 30, MIROIR.z + 60]} dir={[-0.4, -0.35, -0.85]} long={100} rayon={12} c="#FF8FB8" o={0.05} />
          <Poussiere cam={cam} T={T} n={30} />
        </>
      )}

      {lieu === "ruelle" && (
        <>
          <Zone g={zones.ruelle} t={TZ.ruelle} />
          <Lueur p={[RUELLE[0], 3.6, RUELLE[2] - 45]} s={30} c="#FF8CBA" o={0.8} />
          <Lueur p={[RUELLE[0], 3.6, RUELLE[2] - 45]} s={12} c="#FFE9C8" o={0.9} />
          {[-1, 1].flatMap((s) => [40, 28, 16, 4, -8, -20, -32].map((z) => <Lueur key={`${s}${z}`} p={[RUELLE[0] + s * 4.2, 4.4, RUELLE[2] + z]} s={4.6} c="#FFD9A0" o={0.5} />))}
          <Poussiere cam={cam} T={T} n={26} c="#FFC8D8" />
        </>
      )}

      <Gens liste={gens} cam={cam} frame={frame} T={T} lieu={lieu} nbDetail={lieu === "rue" ? 22 : 18} />
      {copies.length > 0 && <Gens liste={copies} cam={cam} frame={frame} T={T} lieu={lieu} nbDetail={14} ombres={false} fond={[0.76, 0.84, 0.96]} />}
      {void mel}
      {void RUE}
      {void teinter}
    </>
  );
};
export type { Tenue, Emotion };
