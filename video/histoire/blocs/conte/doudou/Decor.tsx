/**
 * « Allo doudou » — décor dynamique : ciel (fête au soleil bas, soir, jour, or final, nuit, souvenir), place ronde et ses lampadaires, cadran figé à 17 h 17, cloche qui balance aux sonneries,
 * confettis de la fête, chambre de Théo (nuit, lampe, tiroir, mot), hall (horloge arrêtée, faisceau poussiéreux), bureau (lettre, retournée), cuisine dorée du souvenir, fantôme doré de maman.
 * Ambiance : chaîne « a » ou « a>b@k » (fete, soir, jour, or, nuit, souvenir).
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { halo } from "../../textures";
import type { Teinte } from "../../avatar";
import { Faisceau, Lueur, Tache, Zone, Ciel, type DonneesConte, type EtatConte } from "../lib";
import { entre, lisse, mel } from "../../maths";
import { BU, BUREAU_DESSUS, CADRAN, CH, CLOCHE_P, CU, HA, HORLOGE_HALL, LETTRE_P, TIROIR, bu, ch, construireBureau, construireChambre, construireCuisine, construireHall, construireVille, cu, ha, lieuDe, type Interieur, type Lieu, type Ville } from "./monde";
import { Foule, acteursDe, acteurAff, type ActeurAff } from "./persos";
import { Cloche, Confettis, Horloge, Lettre, NoteTiroir, Tiroir, alea, angleCloche } from "./objets";
import { THEO_BANC9, motsLettre, motsNote } from "./histoire";
import { texCadran, texCiel, texFenetreCiel, texFenetreNuit, type Ambiance } from "./toile";
import { Larmes, PointsFn } from "../village/objets";

const PI = Math.PI;
type Amb = { a: Ambiance; b: Ambiance; k: number };
const AMBS: Ambiance[] = ["fete", "soir", "jour", "or", "nuit", "souvenir"];
export function parseAmb(s?: string): Amb {
  const m = /^([a-z]+)(?:>([a-z]+)@([0-9.]+))?$/.exec(s ?? "fete");
  const a = (AMBS.includes(m?.[1] as Ambiance) ? m![1] : "fete") as Ambiance;
  if (!m || !m[2]) return { a, b: a, k: 0 };
  return { a, b: (AMBS.includes(m[2] as Ambiance) ? m[2] : a) as Ambiance, k: Math.min(1, Math.max(0, Number(m[3]))) };
}
/** [brume d'horizon, fond au zénith] */
export const FOND: Record<Ambiance, [string, string]> = {
  fete: ["#FFB878", "#2F5FD0"],
  soir: ["#E8946A", "#1E2A78"],
  jour: ["#DDEEFF", "#4A9AF0"],
  or: ["#FFD890", "#4F78D8"],
  nuit: ["#26367E", "#050A38"],
  souvenir: ["#DDB27A", "#6E5030"],
};
const mixT = (a: Teinte, b: Teinte, k: number): Teinte => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export function hexMix(a: string, b: string, k: number): string {
  const ca = new THREE.Color(a);
  const cb = new THREE.Color(b);
  return `#${ca.lerp(cb, k).getHexString()}`;
}
export const fondDe = (amb?: string): { brouillard: string; ciel: string } => {
  const m = parseAmb(amb);
  return { brouillard: hexMix(FOND[m.a][0], FOND[m.b][0], m.k), ciel: hexMix(FOND[m.a][1], FOND[m.b][1], m.k) };
};
const sm = (T: number, a: number, b: number) => lisse(entre(T, a, b));
const chaine = (a: Ambiance, b: Ambiance, k: number) => (k <= 0.001 ? a : k >= 0.999 ? b : `${a}>${b}@${k.toFixed(3)}`);

/** Ambiance à l'instant T selon le lieu de la caméra. */
export function ambianceDe(T: number, ev: Record<string, number>, lieu: Lieu): string {
  if (lieu === "chambre") return "nuit";
  if (lieu === "bureau" || lieu === "hall") return "jour";
  if (lieu === "cuisine") return "souvenir";
  // la place : fête (scènes 1-2) -> soir (3) -> jour (5) -> soir (7) -> fête (9) -> or
  if (T < ev.s3 - 0.4) return "fete";
  if (T < ev.s3) return chaine("fete", "soir", sm(T, ev.s3 - 0.4, ev.s3));
  if (T < ev.s5 - 0.4) return "soir";
  if (T < ev.s5) return chaine("soir", "jour", sm(T, ev.s5 - 0.4, ev.s5));
  if (T < ev.s7 - 0.6) return "jour";
  if (T < ev.s7) return chaine("jour", "soir", sm(T, ev.s7 - 0.6, ev.s7));
  if (T < ev.s9) return "soir";
  if (T < ev.toute9 - 0.2) return chaine("soir", "fete", sm(T, ev.heures9 - 0.5, ev.heures9 + 0.3));
  return chaine("fete", "or", sm(T, ev.toute9 - 0.2, ev.toute9 + 1.4));
}

type Jeu = { ext: Teinte; lum: Teinte; ch: Teinte; lampes: number; fete: number };
const TEINTES: Record<Ambiance, Jeu> = {
  fete: { ext: [1.18, 1.0, 0.86], lum: [1.9, 1.55, 1.0], ch: [1.12, 1.0, 0.92], lampes: 0.3, fete: 1 },
  soir: { ext: [1.0, 0.82, 0.9], lum: [1.9, 1.5, 1.0], ch: [1.0, 0.9, 0.92], lampes: 0.5, fete: 0 },
  jour: { ext: [1.06, 1.03, 1.0], lum: [1.5, 1.4, 1.15], ch: [1.02, 1.0, 1.0], lampes: 0.06, fete: 0 },
  or: { ext: [1.3, 1.08, 0.82], lum: [1.9, 1.6, 1.05], ch: [1.2, 1.06, 0.9], lampes: 0.4, fete: 0.6 },
  nuit: { ext: [0.55, 0.62, 0.95], lum: [2.2, 1.7, 1.0], ch: [0.7, 0.76, 1.0], lampes: 0.9, fete: 0 },
  souvenir: { ext: [1.14, 0.96, 0.76], lum: [1.7, 1.4, 0.95], ch: [1.1, 0.95, 0.82], lampes: 0.4, fete: 0 },
};
const tint = (m: Amb, f: "ext" | "lum" | "ch"): Teinte => mixT(TEINTES[m.a][f], TEINTES[m.b][f], m.k);
const num = (m: Amb, f: "lampes" | "fete") => mel(TEINTES[m.a][f], TEINTES[m.b][f], m.k);
const nuitDe = (m: Amb) => mel(m.a === "nuit" ? 1 : m.a === "soir" ? 0.3 : 0, m.b === "nuit" ? 1 : m.b === "soir" ? 0.3 : 0, m.k);

// ------------------------------------------------------------------ États dépendant du temps (exportés pour les plans)
/** Les instants des sonneries de la cloche. */
export const coups = (ev: Record<string, number>): number[] => [ev.heures - 0.35, ev.cloches - 0.1, ev.heures9 - 0.1, ev.dix - 0.1];
/** Ouverture du tiroir (0 → 1). */
export const tiroirK = (T: number, ev: Record<string, number>) => sm(T, ev.tiroir + 0.15, ev.tiroir + 1.1);
/** Retournement de la lettre (0 = recto, 1 = verso) et hauteur de soulèvement. */
export const lettreK = (T: number, ev: Record<string, number>) => ({ flip: sm(T, ev.derriere - 0.05, ev.derriere + 0.9), leve: Math.sin(PI * sm(T, ev.derriere - 0.05, ev.derriere + 0.9)) * 0.9 });

// ------------------------------------------------------------------ Géométries (construites à la demande, gardées)
let villeC: Ville | null = null;
const intC: Partial<Record<Lieu, Interieur>> = {};
const geoVille = () => (villeC ??= construireVille());
const geoInt = (l: Exclude<Lieu, "place">) =>
  (intC[l] ??= l === "chambre" ? construireChambre() : l === "bureau" ? construireBureau() : l === "hall" ? construireHall() : construireCuisine());

// ------------------------------------------------------------------ Ciel
const Cylindre: React.FC<{ a: Ambiance; o: number; ordre: number }> = ({ a, o, ordre }) => (
  <mesh position={[0, 120, 0]} renderOrder={ordre}>
    <cylinderGeometry args={[400, 400, 520, 24, 1, true]} />
    <meshBasicMaterial map={texCiel(a)} side={THREE.BackSide} fog={false} depthWrite={false} transparent={o < 0.999} opacity={o} toneMapped={false} />
  </mesh>
);
const CielMonde: React.FC<{ m: Amb; cam: V3 }> = ({ m, cam }) => {
  const nuit = nuitDe(m);
  const w = (x: Ambiance) => mel(m.a === x ? 1 : 0, m.b === x ? 1 : 0, m.k);
  const soleil = Math.max(w("fete"), w("soir"), w("or") * 0.8);
  return (
    <group position={cam}>
      <Cylindre a={m.a} o={1} ordre={-30} />
      {m.k > 0.001 && m.b !== m.a && <Cylindre a={m.b} o={m.k} ordre={-29} />}
      {nuit > 0.2 && <Ciel etoiles lune={[-70, 150, -330]} rayonLune={30} couleurLune="#EEF2FF" />}
      {soleil > 0.05 && (
        <>
          <mesh position={[-210, 46, -250]} renderOrder={-24}>
            <circleGeometry args={[30, 40]} />
            <meshBasicMaterial color="#FFE2A0" transparent opacity={soleil} depthWrite={false} fog={false} />
          </mesh>
          <sprite position={[-210, 46, -249]} scale={[300, 300, 1]} renderOrder={-25}>
            <spriteMaterial map={halo()} color="#FFA860" transparent opacity={0.75 * soleil} depthWrite={false} fog={false} />
          </sprite>
        </>
      )}
      {w("or") > 0.05 && (
        <sprite position={[0, 70, -330]} scale={[460, 320, 1]} renderOrder={-25}>
          <spriteMaterial map={halo()} color="#FFE2A0" transparent opacity={0.5 * w("or")} depthWrite={false} fog={false} />
        </sprite>
      )}
      {Array.from({ length: 8 }, (_, i) => (
        <sprite key={i} position={[Math.sin(i * 1.3 + 0.5) * 300, 70 + alea(i) * 90, -250 - alea(i + 3) * 100]} scale={[150 + alea(i + 5) * 120, 24 + alea(i + 7) * 18, 1]} renderOrder={-26}>
          <spriteMaterial map={halo()} color={nuit > 0.5 ? "#36408E" : w("jour") > 0.5 ? "#FFFFFF" : w("or") > 0.4 ? "#FFF0D0" : "#FF9A7A"} transparent opacity={0.4} depthWrite={false} fog={false} />
        </sprite>
      ))}
    </group>
  );
};

// ------------------------------------------------------------------ Fenêtres (ciel dessiné derrière les cadres)
const Fenetre: React.FC<{ p: V3; ry: number; w: number; h: number; tex: THREE.Texture }> = ({ p, ry, w, h, tex }) => (
  <mesh position={p} rotation={[0, ry, 0]}>
    <planeGeometry args={[w, h]} />
    <meshBasicMaterial map={tex} toneMapped={false} />
  </mesh>
);

// ------------------------------------------------------------------ Le monde
export const MondeDoudou: React.FC<{ e: EtatConte; frame: number; data: DonneesConte }> = ({ e, frame, data }) => {
  const T = frame / 30;
  const ev = data.ev;
  const cam = e.cam.pos;
  const lieu = lieuDe(cam);
  const m = parseAmb(e.ambiance ?? ambianceDe(T, ev, lieu));
  const place = lieu === "place";
  const nuit = nuitDe(m);
  const fete = num(m, "fete") * (place ? 1 : 0);
  const liste = acteursDe(data, T, cam, place ? 160 : 40);
  const cadran = useMemo(() => texCadran(), []);
  const tChar = (_p: V3, _a: ActeurAff): Teinte =>
    lieu === "chambre" ? [0.96, 0.94, 1.0] : lieu === "bureau" ? [1.06, 1.0, 0.94] : lieu === "hall" ? [1.0, 0.98, 0.96] : lieu === "cuisine" ? [1.14, 1.0, 0.84] : mixT(tint(m, "ch"), [1, 1, 1], 0.2);
  const ville = place ? geoVille() : null;
  const inter = place ? null : geoInt(lieu as Exclude<Lieu, "place">);
  const flick = (i: number) => 0.9 + 0.1 * Math.sin(T * 7 + i * 2.3) * Math.sin(T * 4.1 + i);

  // ---- cloche
  const ang = angleCloche(T, coups(ev));

  // ---- la lettre et le mot
  const motsL = useMemo(() => motsLettre(data.mot), [data]);
  const motsN = useMemo(() => motsNote(data.mot), [data]);
  const { flip, leve } = lettreK(T, ev);
  const tk = tiroirK(T, ev);

  // ---- fantôme de maman et larmes
  const mamanO = place ? acteurAff(data, "mamanO", T) : null;
  const theo = place || lieu !== "cuisine" ? acteurAff(data, "theo", T) : null;
  const pleureListe = liste.filter((v) => ["d3", "d5", "lopez", "d9", "d12", "d2"].includes(v.id) && T >= ev.pleure + 0.2 + (v.id.length % 3) * 0.2);
  const or = T >= ev.toute9 - 0.2 ? sm(T, ev.toute9 - 0.2, ev.toute9 + 1.4) : 0;

  return (
    <>
      <CielMonde m={m} cam={cam} />

      {ville && (
        <>
          <Zone g={ville.ext} t={tint(m, "ext")} />
          <Zone g={ville.lum} t={tint(m, "lum")} />
        </>
      )}
      {inter && <Zone g={inter.sol} t={lieu === "chambre" ? [0.82, 0.82, 1.0] : lieu === "bureau" ? [1.1, 1.02, 0.9] : lieu === "hall" ? [1.04, 1.0, 0.94] : [1.16, 1.0, 0.8]} />}
      {inter && <Zone g={inter.lum} t={[1.8, 1.5, 1.0]} />}

      {/* ---------- la place : cadran figé, cloche, lampadaires, soleil bas */}
      {place && (
        <>
          <Horloge p={[CADRAN.p[0], CADRAN.p[1], CADRAN.p[2] + 0.08]} r={CADRAN.r} tex={cadran} />
          <Cloche p={CLOCHE_P} ang={ang} />
          <Lueur p={[0, CADRAN.p[1], CADRAN.p[2] + 1.2]} s={9} c="#FFE2A0" o={0.18 + 0.18 * (1 - nuit)} />
          {geoVille().lampes.map((l, i) => (
            <group key={i}>
              <Lueur p={[l[0], l[1] + 0.1, l[2]]} s={4.8} c="#FFE2A0" o={Math.min(0.9, 0.2 + num(m, "lampes") * 0.9) * flick(i)} />
              {num(m, "lampes") > 0.3 && <Tache p={[l[0], 0.14, l[2]]} s={[12, 12]} c="#FFD890" o={0.22 * num(m, "lampes") * flick(i)} />}
            </group>
          ))}
          <Tache p={[0, 0.2, -2]} s={[34, 28]} c={nuit > 0.5 ? "#FFD890" : "#FFE2B0"} o={0.2 + 0.18 * fete} />
          {fete > 0.05 && <Confettis T={T} centre={[cam[0], 0, cam[2]]} densite={1} o={fete} />}
          <PointsFn n={50} T={T} taille={0.22} couleur="#FFE9B0" opacite={0.25 + 0.4 * (1 - nuit * 0.5)} fn={(i, t, o) => {
            o[0] = cam[0] + (alea(i * 3) - 0.5) * 40 + Math.sin(t * 0.5 + i * 1.7) * 1.4;
            o[1] = 0.8 + alea(i * 5) * 7 + Math.sin(t * 0.8 + i) * 0.5;
            o[2] = cam[2] + (alea(i * 7) - 0.5) * 40 + Math.cos(t * 0.45 + i * 1.3) * 1.4;
            return true;
          }} />
          {/* finale : lumière d'or sur la place, pétales dorés, rayon sur le banc */}
          {or > 0.01 && (
            <>
              <Faisceau p={[THEO_BANC9[0] + 1, 24, THEO_BANC9[2]]} dir={[0, -1, 0]} long={24} rayon={6} c="#FFE2A0" o={0.12 * or} />
              <Tache p={[THEO_BANC9[0] + 1, 0.22, THEO_BANC9[2]]} s={[26, 22]} c="#FFE2A0" o={0.3 * or} />
              <Lueur p={[THEO_BANC9[0] + 1, 3.2, THEO_BANC9[2]]} s={9} c="#FFE2A0" o={0.08 * or} />
              <PointsFn n={110} T={T} taille={0.26} couleur="#FFE29A" opacite={0.85 * or} fn={(i, t, o) => {
                const f = (t * (0.25 + alea(i) * 0.3) + alea(i * 5) * 9) % 9;
                o[0] = THEO_BANC9[0] + (alea(i * 3) - 0.5) * 30 + Math.sin(t * 0.7 + i) * 1.2;
                o[1] = 11 - f * 1.1 + Math.sin(t * 1.3 + i) * 0.3;
                o[2] = THEO_BANC9[2] + (alea(i * 7) - 0.5) * 22 + Math.cos(t * 0.6 + i) * 1.2;
                return o[1] > 0.4;
              }} />
            </>
          )}
          {mamanO && mamanO.p[2] > -300 && (
            <>
              <Lueur p={[mamanO.p[0], 2.4, mamanO.p[2]]} s={4.5} c="#FFD36A" o={0.3 * sm(T, ev.voix - 0.58, ev.voix + 0.8)} />
              <Faisceau p={[mamanO.p[0], 9, mamanO.p[2]]} dir={[0, -1, 0]} long={9} rayon={1.7} c="#FFE2A0" o={0.12 * sm(T, ev.voix - 0.58, ev.voix + 0.8)} />
            </>
          )}
        </>
      )}

      {/* ---------- la chambre de Théo : nuit, lampe de chevet, tiroir et mot */}
      {lieu === "chambre" && (
        <>
          <Fenetre p={ch(-5.97, 4.0, 0.6)} ry={PI / 2} w={3.5} h={3.3} tex={texFenetreNuit()} />
          <Lueur p={ch(-0.9, 2.0, -4.2)} s={8} c="#FFD08A" o={0.6} />
          <Lueur p={ch(-0.9, 2.0, -4.2)} s={3} c="#FFF0C8" o={0.8} />
          <Lueur p={ch(5.6, 2.1, -0.7)} s={4} c="#FFD890" o={0.35} />
          <Tache p={ch(-1.0, 0.1, 0.6)} s={[12, 10]} c="#FFC070" o={0.3} />
          <Tache p={ch(-4.2, 0.1, 0.6)} s={[5, 6]} c="#9AB0FF" o={0.3} />
          <Faisceau p={ch(-5.8, 4.0, 0.6)} dir={[1, -0.55, 0]} long={9} rayon={2.4} c="#9AB0FF" o={0.05} />
          <Tiroir p={[TIROIR.p[0], TIROIR.p[1], TIROIR.p[2]]} ouv={tk} ouvMax={TIROIR.ouvertureMax} tel={T < ev.telephone + 0.1} />
          <group position={[TIROIR.p[0] - tk * TIROIR.ouvertureMax + 0.5, TIROIR.p[1] - 0.12, TIROIR.p[2] - 0.05]} scale={0.88}>
            <NoteTiroir p={[0, 0.24, 0]} ry={0} mots={motsN} T={T} visible={tk > 0.6 && T < ev.maman4 + 99} />
          </group>
          <PointsFn n={30} T={T} taille={0.1} couleur="#FFE9B8" opacite={0.4} fn={(i, t, o) => {
            o[0] = CH[0] + (alea(i * 3) - 0.5) * 10 + Math.sin(t * 0.3 + i) * 0.3;
            o[1] = 0.8 + ((alea(i * 5) * 5 + t * 0.1) % 5);
            o[2] = CH[2] + (alea(i * 7) - 0.5) * 8;
            return true;
          }} />
        </>
      )}

      {/* ---------- le hall : horloge arrêtée, faisceau poussiéreux */}
      {lieu === "hall" && (
        <>
          <Horloge p={[HORLOGE_HALL.p[0], HORLOGE_HALL.p[1], HORLOGE_HALL.p[2] + 0.12]} r={HORLOGE_HALL.r} tex={cadran} />
          {[-2.2, 2.2].map((z) => (
            <Fenetre key={z} p={ha(6.99, 4.4, z)} ry={-PI / 2} w={1.9} h={3.4} tex={texFenetreCiel("jour")} />
          ))}
          {[-2.2, 2.2].map((z) => (
            <Faisceau key={z} p={ha(6.8, 5.2, z)} dir={[-1, -0.62, 0]} long={11} rayon={1.8} c="#FFE8B8" o={0.1} />
          ))}
          <Tache p={ha(3.0, 0.1, -2.2)} s={[6, 5]} c="#FFE8B8" o={0.35} />
          <Tache p={ha(3.0, 0.1, 2.2)} s={[6, 5]} c="#FFE8B8" o={0.35} />
          <Lueur p={ha(0, 5.0, -4.6)} s={7} c="#FFE2A0" o={0.18} />
          <Lueur p={ha(0, 6.5, 0)} s={16} c="#FFF0D0" o={0.18} />
          <PointsFn n={90} T={T} taille={0.12} couleur="#FFEBC0" opacite={0.7} fn={(i, t, o) => {
            o[0] = HA[0] + 6 - alea(i * 3) * 8 + Math.sin(t * 0.5 + i) * 0.3;
            o[1] = 5.0 - (6 - (o[0] - HA[0])) * 0.45 + (alea(i * 5) - 0.5) * 2.4 + Math.sin(t * 0.7 + i * 2.1) * 0.15 - (((t * 0.06 + alea(i)) % 1) * 0.6);
            o[2] = HA[2] + (alea(i * 7) - 0.5) * 6 + Math.cos(t * 0.4 + i) * 0.3;
            return o[1] > 0.3;
          }} />
        </>
      )}

      {/* ---------- le bureau du maire : jour, lampe verte, la lettre */}
      {lieu === "bureau" && (
        <>
          <Fenetre p={bu(4.98, 3.65, 0.4)} ry={-PI / 2} w={3.3} h={3.3} tex={texFenetreCiel("jour")} />
          <Faisceau p={bu(4.8, 4.8, 0.4)} dir={[-1, -0.5, 0.05]} long={10} rayon={2.3} c="#FFE8B8" o={0.085} />
          <Tache p={bu(2.0, 0.1, 0.8)} s={[7, 8]} c="#FFE8B8" o={0.3} />
          <Lueur p={bu(2.1, BUREAU_DESSUS + 0.65, -0.5)} s={4} c="#FFE2A0" o={0.5} />
          <Lueur p={bu(0, 4.5, 0)} s={16} c="#FFF0D0" o={0.16} />
          {T >= ev.maire5 + 0.1 && T < ev.s9 && <Lettre p={LETTRE_P} ry={0} mots={motsL} T={T} flip={flip} leve={leve} />}
          {T >= ev.maire5 + 0.1 && T < ev.s9 && flip > 0.5 && <Lueur p={[LETTRE_P[0], LETTRE_P[1] + 0.6, LETTRE_P[2]]} s={4.5} c="#FFE2A0" o={0.18 * flip} />}
          <PointsFn n={60} T={T} taille={0.11} couleur="#FFEBC0" opacite={0.6} fn={(i, t, o) => {
            o[0] = BU[0] + 4 - alea(i * 3) * 7 + Math.sin(t * 0.5 + i) * 0.3;
            o[1] = 4.6 - (4 - (o[0] - BU[0])) * 0.3 + (alea(i * 5) - 0.5) * 2.0 + Math.sin(t * 0.7 + i * 2.1) * 0.15;
            o[2] = BU[2] + (alea(i * 7) - 0.5) * 6 + Math.cos(t * 0.4 + i) * 0.3;
            return o[1] > 0.4;
          }} />
        </>
      )}

      {/* ---------- la cuisine du souvenir : or, fenêtre, poussière chaude */}
      {lieu === "cuisine" && (
        <>
          <Fenetre p={cu(5.98, 3.5, 0)} ry={-PI / 2} w={3.7} h={3.1} tex={texFenetreCiel("or")} />
          <Faisceau p={cu(5.8, 4.4, 0)} dir={[-1, -0.55, 0]} long={11} rayon={2.8} c="#FFD890" o={0.1} />
          <Tache p={cu(1.5, 0.1, 1.4)} s={[12, 10]} c="#FFD890" o={0.4} />
          <Lueur p={cu(0, 5.2, 1.2)} s={12} c="#FFE2A0" o={0.5} />
          <Lueur p={cu(-1.0, 2.8, 1.6)} s={9} c="#FFD36A" o={0.25} />
          <Lueur p={cu(0, 3.0, 1.4)} s={20} c="#FFE2A0" o={0.18} />
          <PointsFn n={120} T={T} taille={0.12} couleur="#FFE6A0" opacite={0.85} fn={(i, t, o) => {
            o[0] = CU[0] + 5 - alea(i * 3) * 10 + Math.sin(t * 0.5 + i) * 0.3;
            o[1] = 0.8 + ((alea(i * 5) * 5 + t * 0.12 * (0.4 + alea(i))) % 5);
            o[2] = CU[2] + (alea(i * 7) - 0.5) * 8 + Math.cos(t * 0.4 + i) * 0.3;
            return true;
          }} />
        </>
      )}

      {/* ---------- tout le monde */}
      <Foule liste={liste} frame={frame} T={T} teinte={tChar} nbDetail={place ? 24 : 8} />
      {pleureListe.map((v) => (
        <Larmes key={v.id} T={T} p={v.a.p} ry={v.a.ry} echelle={v.a.echelle} debit={0.8} opacite={sm(T, ev.pleure + 0.2, ev.pleure + 0.8)} />
      ))}
      {theo && theo.p[2] > -300 && T >= ev.pleure && lieu === "place" && <Larmes T={T} p={theo.p} ry={theo.ry} echelle={theo.echelle} debit={1.1} opacite={sm(T, ev.pleure, ev.pleure + 0.6)} />}
    </>
  );
};

export const cielDoudou = (e?: EtatConte) => e?.ciel ?? "#2F5FD0";
void [CH, HA, CU, BU, lieuDe];
