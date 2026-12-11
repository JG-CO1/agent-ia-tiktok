/**
 * Lieu « akron » — décor dynamique : ciel et lumière selon l'ambiance du plan (« nom » ou « a|b|k » pour un fondu entre deux ambiances),
 * fenêtres qui s'allument, lampadaires, neige / pluie / poussière / lumières dorées, bus, cartons de déménagement, porte de l'appartement et clé,
 * tableau de la classe (« 83 JOURS »), portes du gymnase, école I PROMISE (lettres, portes vitrées, cour pleine), paniers et ballons,
 * ballon ovale, balle cubique du début, cartons typographiques à l'écran (dates, lieux, titre final) et personnages.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import { Bloc, type Pose, type Teinte } from "../../../../avatar";
import { halo } from "../../../../textures";
import { Faisceau, Lueur, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import type { Acteur } from "../../../../ville/foule";
import { BUREAU_VIDE, CLASSE, COULOIR, COULOIR_L, ENTREE_ECOLE, HOOP_E, HOOP_JOUET, HOOP_O, LAMPES, LUMIERES_VILLE, PORTE_APPART, construireAkron } from "./monde";
import { Anneau, Balle, CielDeg, Persos, PointsFn, POLICE, rr, texCielDeg, texture, type Retouche } from "./outils";
import { AMBS, ambDe, melAmb, type Amb } from "./ambiances";
import { COTE_CUBE, DEFILE_X, R_MOUSSE, balleFinale, busX, defile, eclatCle, etatBebe, etatCopains, etatFoot, etatTerrain, plages, porteAppart, porteEcole, porteGym } from "./histoire";
import { PI, alea, entre, k01, lisse, loc, mel, poseDebout, poseDefense, poseLente, poseAdmire } from "./pure";

type Ev = Record<string, number>;

// ------------------------------------------------------------------ Ambiance du plan (éventuellement un fondu « a|b|k »)
export function lireAmb(nom?: string): { a: Amb; cielA: string; cielB?: string; k: number } {
  const [x, y, k] = (nom ?? "jour").split("|");
  const a = ambDe(x);
  if (!y) return { a, cielA: x, k: 0 };
  const kk = Math.max(0, Math.min(1, Number(k) || 0));
  return { a: melAmb(a, ambDe(y), kk), cielA: x, cielB: y, k: kk };
}
const cielTex = (nom: string) => texCielDeg(`akron-${nom}`, ambDe(nom).ciel);

// ------------------------------------------------------------------ Typographie
/** Carton typographique (dates, lieux, titre) : grandes capitales blanches, filet orange, ombre douce. */
function texCarton(cle: string, lignes: Array<{ t: string; taille: number; coul?: string }>, w: number, h: number): THREE.CanvasTexture {
  return texture(`akron-carton-${cle}`, w, h, (c) => {
    c.clearRect(0, 0, w, h);
    c.textAlign = "center";
    c.textBaseline = "middle";
    const tot = lignes.reduce((s, l) => s + l.taille * 1.18, 0);
    let y = h / 2 - tot / 2;
    lignes.forEach((l, i) => {
      const yc = y + (l.taille * 1.18) / 2;
      c.font = `900 ${l.taille}px ${POLICE}`;
      c.shadowColor = "rgba(0,0,0,0.55)";
      c.shadowBlur = l.taille * 0.35;
      c.shadowOffsetY = l.taille * 0.06;
      c.fillStyle = l.coul ?? "#FFFFFF";
      c.fillText(l.t, w / 2, yc);
      c.shadowBlur = 0;
      c.shadowOffsetY = 0;
      if (i === 0 && lignes.length > 1) {
        const lw = Math.min(w * 0.5, c.measureText(l.t).width * 0.55);
        c.fillStyle = "#F2A23A";
        rr(c, w / 2 - lw / 2, yc + l.taille * 0.62, lw, Math.max(6, l.taille * 0.07), 4);
        c.fill();
      }
      y += l.taille * 1.18;
    });
  });
}
/** Plan fixé à l'écran : centre en coordonnées normalisées (nx, ny ∈ [-1, 1]), hauteur en pixels de l'image 1080p. */
const Ecran: React.FC<{ cam: EtatConte["cam"]; tex: THREE.Texture; nx: number; ny: number; wPx: number; hPx: number; o: number; d?: number }> = ({ cam, tex, nx, ny, wPx, hPx, o, d = 3 }) => {
  if (o <= 0.002) return null;
  const P = new THREE.Vector3(...cam.pos);
  const f = new THREE.Vector3(...cam.look).sub(P).normalize();
  const r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize();
  const u = new THREE.Vector3().crossVectors(r, f).normalize();
  const hh = d * Math.tan((cam.fov * PI) / 360);
  const hw = (hh * 16) / 9;
  const c = P.clone().addScaledVector(f, d).addScaledVector(r, nx * hw).addScaledVector(u, ny * hh);
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(r, u, f.clone().negate()));
  const k = (2 * hh) / 1080;
  return (
    <mesh position={[c.x, c.y, c.z]} quaternion={q} renderOrder={60}>
      <planeGeometry args={[wPx * k, hPx * k]} />
      <meshBasicMaterial map={tex} transparent opacity={o} depthTest={false} depthWrite={false} fog={false} toneMapped={false} />
    </mesh>
  );
};
/** Opacité d'un carton visible de a à b (fondus de 0,35 s). */
const fen = (T: number, a: number, b: number, f = 0.35) => Math.max(0, Math.min(1, (T - a) / f, (b - T) / f));

/** Texte peint sur une surface du décor (tableau de la classe, lettres de l'école). */
function texSurface(cle: string, texte: string, w: number, h: number, taille: number, coul: string, fond?: string, graisse = 900): THREE.CanvasTexture {
  return texture(`akron-surf-${cle}`, w, h, (c) => {
    c.clearRect(0, 0, w, h);
    if (fond) {
      c.fillStyle = fond;
      c.fillRect(0, 0, w, h);
    }
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `${graisse} ${taille}px ${POLICE}`;
    c.fillStyle = coul;
    c.fillText(texte, w / 2, h / 2 + taille * 0.04);
  });
}
function texGrille(): THREE.CanvasTexture {
  const t = texture("akron-grille", 128, 128, (c) => {
    c.clearRect(0, 0, 128, 128);
    c.strokeStyle = "rgba(200,206,214,0.85)";
    c.lineWidth = 2.2;
    for (let i = -128; i < 256; i += 32) {
      c.beginPath();
      c.moveTo(i, 0);
      c.lineTo(i + 128, 128);
      c.moveTo(i + 128, 0);
      c.lineTo(i, 128);
      c.stroke();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const Grille: React.FC<{ p: V3; ry?: number; w: number; h: number; t: Teinte }> = ({ p, ry = 0, w, h, t }) => {
  const tex = useMemo(() => {
    const x = texGrille().clone();
    x.wrapS = x.wrapT = THREE.RepeatWrapping;
    x.repeat.set(w / 1.3, h / 1.3);
    x.needsUpdate = true;
    return x;
  }, [w, h]);
  return (
    <mesh position={p} rotation={[0, ry, 0]} renderOrder={6}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} transparent color={new THREE.Color(t[0] * 0.9, t[1] * 0.9, t[2] * 0.9)} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  );
};

// ------------------------------------------------------------------ Objets
const Carton: React.FC<{ p: V3; ry?: number; s?: number; t: Teinte; o?: number }> = ({ p, ry = 0, s = 1, t, o }) => (
  <group position={p} rotation={[0, ry, 0]} scale={s}>
    <Bloc p={[0, 0.45, 0]} s={[1.1, 0.9, 0.8]} c="#B8905A" t={t} opacite={o} />
    <Bloc p={[0, 0.905, 0]} s={[1.12, 0.02, 0.2]} c="#D8C08A" t={t} opacite={o} />
    <Bloc p={[0, 0.6, 0.405]} s={[0.5, 0.18, 0.02]} c="#8A6A3E" t={t} opacite={o} />
  </group>
);
/** Pile de cartons de déménagement. */
const Pile: React.FC<{ p: V3; ry?: number; t: Teinte; o?: number }> = ({ p, ry = 0, t, o }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Carton p={[0, 0, 0]} t={t} o={o} />
    <Carton p={[1.2, 0, 0.1]} ry={0.2} s={0.9} t={t} o={o} />
    <Carton p={[0.4, 0.9, 0]} ry={-0.15} s={0.85} t={t} o={o} />
  </group>
);
/** Bus de ville générique (crème, bande bleue, aucune inscription), orienté vers +x. */
const Bus: React.FC<{ x: number; t: Teinte }> = ({ x, t }) => (
  <group position={[x, 0, 2.4]}>
    <Bloc p={[0, 2.5, 0]} s={[13, 3.6, 3.2]} c="#E8E2D2" t={t} />
    <Bloc p={[0, 1.4, 0]} s={[13.05, 0.5, 3.25]} c="#2E5A8A" t={t} />
    <Bloc p={[0.4, 3.2, 0]} s={[11.6, 1.3, 3.26]} c="#2A3440" t={t} />
    <Bloc p={[6.52, 3.0, 0]} s={[0.1, 2.2, 2.8]} c="#2A3440" t={t} />
    <Bloc p={[0, 4.45, 0]} s={[12.6, 0.3, 3.0]} c="#D0CABA" t={t} />
    <Bloc p={[4.6, 2.2, 1.62]} s={[1.6, 3.0, 0.06]} c="#3A4450" t={t} />
    {[-4.2, 4.2].map((dx) => [-1.45, 1.45].map((dz) => <Bloc key={`${dx}${dz}`} p={[dx, 0.6, dz]} s={[1.3, 1.2, 0.5]} c="#16171B" t={t} />))}
    <Bloc p={[6.55, 1.2, -1.1]} s={[0.1, 0.4, 0.6]} c="#FFF2C0" brut />
    <Bloc p={[6.55, 1.2, 1.1]} s={[0.1, 0.4, 0.6]} c="#FFF2C0" brut />
  </group>
);
/** Balle cubique orange (la balle du début de la vidéo), arêtes sombres. */
const Cube: React.FC<{ p: V3; rot: [number, number, number]; s?: number }> = ({ p, rot, s = COTE_CUBE }) => (
  <group position={p} rotation={rot}>
    <Bloc s={[s, s, s]} c="#F08A28" />
    <Bloc s={[s * 1.01, s * 0.08, s * 1.01]} c="#2A1A10" />
    <Bloc s={[s * 0.08, s * 1.01, s * 1.01]} c="#2A1A10" />
    <Lueur p={[0, 0, 0]} s={s * 4} c="#FFB060" o={0.35} />
  </group>
);
/** Ballon ovale générique (brun, lacets clairs). */
const Ovale: React.FC<{ p: V3; rot: number }> = ({ p, rot }) => (
  <group position={p} rotation={[0, 0.6, rot]}>
    <mesh scale={[0.42, 0.26, 0.26]}>
      <icosahedronGeometry args={[1, 1]} />
      <meshBasicMaterial color="#7A3E22" />
    </mesh>
    <Bloc p={[0, 0.25, 0]} s={[0.26, 0.03, 0.05]} c="#F2EEE4" />
  </group>
);
/** Clé dorée (main droite). */
const Cle: React.FC<{ eclat: number }> = ({ eclat }) => (
  <>
    <Bloc p={[0, -0.1, 0.06]} s={[0.22, 0.2, 0.05]} c="#E8C24A" brut />
    <Bloc p={[0, -0.34, 0.06]} s={[0.07, 0.32, 0.05]} c="#E8C24A" brut />
    <Bloc p={[0.06, -0.46, 0.06]} s={[0.12, 0.06, 0.05]} c="#E8C24A" brut />
    {eclat > 0.01 && <Lueur p={[0, -0.25, 0.1]} s={1.6 * eclat} c="#FFE9A0" o={0.9 * eclat} />}
  </>
);
/** Pose : porte un carton à deux mains devant lui. */
const PORTE_CARTON = (p: Pose): Pose => ({ ...p, brasG: { x: -1.05, z: 0.08, pli: -0.55 }, brasD: { x: -1.05, z: -0.08, pli: -0.55 } });

export const MondeAkron: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const z = useMemo(() => construireAkron(), []);
  const ev = data.ev as Ev;
  const pl = useMemo(() => plages(ev), [ev]);
  const cam = e.cam.pos;
  const { a, cielA, cielB, k: kCiel } = lireAmb(e.ambiance);
  const interieur = a.interieur;
  const ecole2018 = T >= ev.akron_date2018 - 1.2 && !interieur;
  const neige = cielA === "neige";
  const pluie = (cielA === "pluie" ? 1 - kCiel : 0) + (cielB === "pluie" ? kCiel : 0);
  const orK = (cielA === "or" ? 1 - kCiel : 0) + (cielB === "or" ? kCiel : 0);
  const nuitK = (cielA === "nuit" ? 1 - kCiel : 0) + (cielB === "nuit" ? kCiel : 0);

  const tB: Teinte = a.bat;
  const tP: Teinte = a.persos;

  // ---------------------------------------------------------------- personnages : retouches
  const ombre: Teinte = [0.16, 0.12, 0.16];
  const dansPlage = (id: string, t: number) => {
    const q = pl[id];
    return !q || (t >= q[0] && t < q[1]);
  };
  const terrain = etatTerrain(T, ev);
  const foot = etatFoot(T, ev);
  const bebe = etatBebe(T, ev);
  const cop = etatCopains(T);
  const df = defile(T, ev);
  const retouche = (id: string, ac: Acteur, t: number): Retouche => {
    if (!dansPlage(id, t)) return { cache: true };
    switch (id) {
      case "akron.lbj_terrain": {
        if ((t >= ev.akron_panier - 0.06 && t < ev.akron_basket - 0.06) || (t >= ev.akron_foot - 0.06 && t < ev.akron_jeu - 0.06)) return { cache: true };
        return { p: terrain.p, ry: terrain.ry, pose: terrain.pose, emotion: terrain.emotion };
      }
      case "akron.copain0":
      case "akron.copain1": {
        if (!(t >= ev.akron_basket - 0.06 && t < ev.akron_foot - 0.06)) return { cache: true };
        if (id === "akron.copain0") return { p: cop.p0, ry: cop.ry0, pose: poseDefense(t, 1, 0), emotion: "resolu" };
        return { p: cop.p1, ry: cop.ry1, pose: poseAdmire(t, 2), emotion: "sourire" };
      }
      case "akron.bebe":
        return { p: bebe.p, ry: bebe.ry, pose: bebe.pose, emotion: "sourire" };
      case "akron.lbj_foot":
        return { p: foot.lbj.p, ry: foot.lbj.ry, pose: foot.lbj.pose, emotion: "resolu" };
      case "akron.qb":
        return { p: foot.qb.p, ry: foot.qb.ry, pose: foot.qb.pose, emotion: "resolu" };
      case "akron.def0":
      case "akron.def1": {
        const d = foot.def[id === "akron.def0" ? 0 : 1];
        return { p: d.p, ry: d.ry, pose: d.pose, emotion: "resolu" };
      }
      case "akron.gloria_defile":
      case "akron.lbj_defile": {
        const x = DEFILE_X[df.i] + (id === "akron.gloria_defile" ? 1.2 : 3.6);
        const zz = id === "akron.gloria_defile" ? 12.4 : 11.6;
        return { p: [x, 0.05, zz], ry: PI + (id === "akron.lbj_defile" ? 0.35 : -0.2), pose: PORTE_CARTON(poseDebout(t, 1)), opacite: df.o, emotion: id === "akron.lbj_defile" ? "inquiet" : "resolu", ombre: false };
      }
      case "akron.lbj_appart": {
        if (t < ev.akron_trouvent) return { pose: PORTE_CARTON(ac.pose) };
        return {};
      }
      case "akron.gloria_appart": {
        const montre = t >= ev.akron_trouvent - 0.5 && t < ev.akron_appart + 1.0;
        if (!montre) return {};
        const kk = lisse(entre(t, ev.akron_trouvent - 0.5, ev.akron_trouvent));
        const pose: Pose = { ...ac.pose, brasD: { x: mel(0, -1.5, kk), z: -0.15, pli: mel(0, -0.6, kk) } };
        return { pose, mainD: <Cle eclat={eclatCle(t, ev)} /> };
      }
      case "akron.coach0":
      case "akron.coach1": {
        const kk = lisse(entre(t, ev.akron_attention + 1.4, ev.akron_attention + 2.4));
        const base = id === "akron.coach0" ? 0.15 : -0.2;
        return { ry: mel(PI + base, base, kk), pose: poseDebout(t, id === "akron.coach0" ? 1 : 2), emotion: kk > 0.5 ? "surpris" : "neutre" };
      }
      case "akron.age0":
      case "akron.age1":
      case "akron.age2":
      case "akron.age3":
        return {};
      case "akron.lbj_adulte": {
        const leve = lisse(entre(t, ev.akron_titres + 0.4, ev.akron_titres + 2.0));
        const tourne = lisse(entre(t, ev.akron_question + 1.0, ev.akron_question + 3.5));
        const pose: Pose = { ...poseLente(0), y: 0, jambeG: { x: -0.04, z: 0.06 }, jambeD: { x: 0.04, z: 0.06 }, brasG: { x: 0.04, z: 0.08 }, brasD: { x: 0.04, z: 0.08 }, tete: [0, mel(0.45, -0.12, leve)], torse: mel(0.12, 0, leve) };
        return { pose, ry: mel(PI * 0.86, PI * 0.08, tourne), emotion: leve > 0.5 ? "apaise" : "triste" };
      }
      case "akron.lbj_balle": {
        const b = balleFinale(t, ev);
        const pret: Pose = { ...poseDebout(t, 3), brasG: { x: -0.9, z: 0.15, pli: -0.5 }, brasD: { x: -0.9, z: -0.15, pli: -0.5 }, tete: [0, 0.1] };
        const tient: Pose = { ...poseDebout(t, 3), brasG: { x: -1.25, z: 0.05, pli: -0.7 }, brasD: { x: -1.25, z: -0.05, pli: -0.7 }, tete: [0, -0.05] };
        return { pose: b.tenue ? tient : pret, emotion: "sourire" };
      }
      default:
        return {};
    }
  };
  const teinte = (_p: V3, id: string): Teinte => (id.startsWith("akron.age") ? [ombre[0] + 0.14 * a.persos[0], ombre[1] + 0.08 * a.persos[1], ombre[2] + 0.08 * a.persos[2]] : tP);

  // ---------------------------------------------------------------- états
  const porte = porteAppart(T, ev);
  const gym = porteGym(T, ev);
  const pe = porteEcole(T, ev);
  const bus = busX(T, ev);
  const fin = balleFinale(T, ev);
  const balleT = terrain.balle;
  const swishE = terrain.swish;
  const voitBus = T >= ev.akron_pauvrete - 0.4 && T < ev.akron_stab;
  const scene1 = T < ev.akron_fin1 + 1;

  // ---------------------------------------------------------------- cartons typographiques
  const camE = e.cam;
  const cartons: React.ReactNode[] = [];
  if (scene1) {
    const o1 = fen(T, ev.akron_s1 + 0.3, ev.akron_gloria - 0.25);
    cartons.push(<Ecran key="ak" cam={camE} tex={texCarton("akron", [{ t: "AKRON — OHIO", taille: 120 }], 1600, 200)} nx={0} ny={0.36} wPx={1600} hPx={200} o={o1} />);
    const o2 = fen(T, ev.akron_date - 0.1, ev.akron_gloria - 0.25);
    cartons.push(<Ecran key="date" cam={camE} tex={texCarton("date", [{ t: "30 DÉCEMBRE 1984", taille: 78, coul: "#FFE2A8" }], 1400, 130)} nx={0} ny={0.18} wPx={1400} hPx={130} o={o2} />);
  }
  if (T > ev.akron_heritage && T < ev.akron_fin2 + 1) {
    const o1 = fen(T, ev.akron_2011 + 0.05, ev.akron_destine - 0.1);
    cartons.push(<Ecran key="2011" cam={camE} tex={texCarton("2011", [{ t: "2011", taille: 86, coul: "#FFE2A8" }], 800, 130)} nx={0} ny={0.58} wPx={800} hPx={130} o={o1} />);
    const o2 = fen(T, ev.akron_promise - 0.05, ev.akron_destine - 0.1);
    cartons.push(<Ecran key="ip" cam={camE} tex={texCarton("ipromise", [{ t: "I PROMISE", taille: 150 }], 1500, 210)} nx={0} ny={0.2} wPx={1500} hPx={210} o={o2} />);
    const o3 = fen(T, ev.akron_date2018 + 0.05, ev.akron_ouvre + 0.6);
    cartons.push(<Ecran key="2018" cam={camE} tex={texCarton("2018", [{ t: "30 JUILLET 2018", taille: 96 }, { t: "AKRON — OHIO", taille: 50, coul: "#FFE2A8" }], 1500, 230)} nx={0} ny={0.4} wPx={1500} hPx={230} o={o3} />);
  }
  if (T > ev.akron_queue - 0.5) {
    const o = fen(T, ev.akron_queue + 0.5, data.fin + 10, 1.1);
    cartons.push(<Ecran key="titre" cam={camE} tex={texCarton("titre", [{ t: "L'HISTOIRE DU GARÇON D'AKRON", taille: 112 }], 1900, 190)} nx={0} ny={0.14} wPx={1900} hPx={190} o={o} />);
  }

  // ---------------------------------------------------------------- rendu
  const soleilP: V3 = [cam[0] - 330, cam[1] + 34, cam[2] - 60];
  const lampes = a.lampes;
  const lumVille = nuitK > 0.05 || cielA === "crepuscule" || cielA === "or";

  return (
    <>
      {!interieur && (
        <>
          <CielDeg cam={cam} tex={cielTex(cielA)} />
          {cielB && kCiel > 0.01 && (
            <group position={cam}>
              <mesh position={[0, 120, 0]} renderOrder={-29}>
                <cylinderGeometry args={[410, 410, 520, 24, 1, true]} />
                <meshBasicMaterial map={cielTex(cielB)} side={THREE.BackSide} fog={false} depthWrite={false} toneMapped={false} transparent opacity={kCiel} />
              </mesh>
            </group>
          )}
          {a.soleil > 1 && (
            <>
              <sprite position={soleilP} scale={[a.soleil * 0.35, a.soleil * 0.35, 1]} renderOrder={-25}>
                <spriteMaterial map={halo()} color="#FFF4D0" transparent opacity={0.95} depthWrite={false} fog={false} />
              </sprite>
              <sprite position={soleilP} scale={[a.soleil * 2.2, a.soleil * 1.6, 1]} renderOrder={-26}>
                <spriteMaterial map={halo()} color={a.soleilCoul} transparent opacity={0.55} depthWrite={false} fog={false} blending={THREE.AdditiveBlending} />
              </sprite>
            </>
          )}
          {a.etoiles && (
            <PointsFn n={260} T={0} taille={1.6} couleur="#FFFFFF" opacite={0.8 * nuitK} fn={(i, _t, o) => {
              const th = alea(i + 3) * PI * 2;
              const ph = 0.12 + alea(i + 7) * 1.2;
              o[0] = cam[0] + Math.cos(th) * Math.cos(ph) * 380;
              o[1] = cam[1] + Math.sin(ph) * 380;
              o[2] = cam[2] + Math.sin(th) * Math.cos(ph) * 380;
              return true;
            }} />
          )}
          <Zone g={z.rue} t={tB} />
          <Zone g={z.vitres} t={a.vitres} />
          <Zone g={a.ete ? z.vegEte : z.veg} t={a.veg} />
          <Zone g={z.loin} t={a.loin} />
          <Zone g={z.loinVitres} t={a.vitres} />
          {ecole2018 ? (
            <>
              <Zone g={z.ecole} t={tB} />
              <Zone g={z.ecoleVitres} t={cielA === "promise" ? [1.0, 0.98, 0.92] : a.vitres} />
              {cielA === "promise" && T < ev.akron_fin2 + 1 && <Zone g={z.cour} t={tP} />}
              {/* lettres I PROMISE au-dessus de l'auvent (texte autorisé), qui brillent au crépuscule */}
              <mesh position={[76, 11.2, 30.86]} rotation={[0, PI, 0]} renderOrder={5}>
                <planeGeometry args={[12.4, 2.0]} />
                <meshBasicMaterial map={texSurface("ipromise", "I PROMISE", 1240, 200, 168, "#FFFFFF")} transparent color={cielA === "promise" ? new THREE.Color("#55307E") : new THREE.Color(1.6, 1.3, 0.8)} toneMapped={false} />
              </mesh>
              {cielA !== "promise" && <Lueur p={[76, 11.2, 30.2]} s={16} c="#FFD27A" o={0.35} />}
              {/* portes vitrées qui coulissent */}
              {[-1, 1].map((s) => (
                <Bloc key={s} p={[76 + s * (1.3 + pe * 2.4), 2.6, 30.82]} s={[2.5, 4.6, 0.12]} c="#9FB8C8" t={tB} />
              ))}
              {pe > 0.02 && <mesh position={[76, 2.6, 30.88]} rotation={[0, PI, 0]} renderOrder={4}>
                <planeGeometry args={[5.0 * pe, 4.6]} />
                <meshBasicMaterial color="#FFF0C8" transparent opacity={0.95} toneMapped={false} />
              </mesh>}
            </>
          ) : (
            <Zone g={z.entrepot} t={tB} />
          )}
          {/* grillage du terrain */}
          <Grille p={[58, 2, -38]} w={36} h={4} t={tB} />
          <Grille p={[40, 2, -25.5]} ry={PI / 2} w={25} h={4} t={tB} />
          <Grille p={[76, 2, -25.5]} ry={PI / 2} w={25} h={4} t={tB} />
          <Grille p={[47, 2, -13]} w={14} h={4} t={tB} />
          <Grille p={[69, 2, -13]} w={14} h={4} t={tB} />
          {/* paniers du terrain : anneaux et filets */}
          <Anneau p={HOOP_E} swish={swishE} ry={0} />
          <Anneau p={HOOP_O} swish={-1} ry={0} />
          {/* le petit panier en plastique : cercle orange, filet court */}
          <mesh position={HOOP_JOUET} rotation={[PI / 2, 0, 0]}>
            <torusGeometry args={[0.36, 0.04, 6, 16]} />
            <meshBasicMaterial color={new THREE.Color("#F2801B").multiply(new THREE.Color(...tB))} />
          </mesh>
          {T >= ev.akron_panier - 0.5 && T < ev.akron_basket && bebe.balle && (
            <mesh position={bebe.balle}>
              <icosahedronGeometry args={[R_MOUSSE, 1]} />
              <meshBasicMaterial color="#F2C23A" />
            </mesh>
          )}
          {/* ballon du terrain (scène 1) */}
          {balleT && T >= ev.akron_sport0 - 0.5 && T < ev.akron_attention && !(T >= ev.akron_panier - 0.06 && T < ev.akron_basket - 0.06) && !(T >= ev.akron_foot - 0.06 && T < ev.akron_jeu - 0.06) && <Balle p={balleT} T={T} />}
          {/* ballon posé au pied du poteau (2018, terrain vide) */}
          {T >= ev.akron_heritage - 0.5 && T < ev.akron_2011 && <Balle p={[73.0, 0.3, -23.2]} T={0} />}
          {/* football : ballon ovale */}
          {T >= ev.akron_foot - 0.3 && T < ev.akron_jeu && <Ovale p={foot.ballon} rot={foot.rot} />}
          {/* bus */}
          {voitBus && <Bus x={bus} t={tB} />}
          {/* cartons du défilé (devant chaque logement), carton du trottoir de l'école, cartons tenus */}
          {T >= ev.akron_stab - 0.5 && T < ev.akron_ecole && DEFILE_X.map((x, i) => <Pile key={x} p={[x - 2.2, 0.05, 11.2 + (i % 2) * 0.6]} ry={0.3 * (i % 2 ? 1 : -1)} t={tB} />)}
          {T >= ev.akron_stab - 0.3 && T < ev.akron_ecole && (() => {
            const xg = DEFILE_X[df.i] + 1.2;
            const xl = DEFILE_X[df.i] + 3.6;
            return (
              <>
                <Carton p={loc([xg, 0.05, 12.4], PI - 0.2, 0.95, [0, 1.15, 0.78])} ry={PI - 0.2} s={0.95} t={tP} o={df.o < 0.999 ? df.o : undefined} />
                <Carton p={loc([xl, 0.05, 11.6], PI + 0.35, 0.64, [0, 1.15, 0.78])} ry={PI + 0.35} s={0.6} t={tP} o={df.o < 0.999 ? df.o : undefined} />
              </>
            );
          })()}
          {T >= ev.akron_ecole - 0.5 && T < ev.akron_cm1 && <Carton p={[-118.6, 0.18, 6.9]} ry={0.3} s={0.7} t={tB} />}
          {T >= ev.akron_sixieme - 0.5 && T < ev.akron_trouvent + 0.1 && (() => {
            const lb = data.acteur("akron.lbj_appart", T);
            return lb ? <Carton p={loc(lb.p, lb.ry, lb.echelle, [0, 1.15, 0.78])} ry={lb.ry} s={0.62} t={tP} /> : null;
          })()}
          {T >= ev.akron_sixieme - 0.5 && T < ev.akron_sport0 && <Pile p={[-71.6, 0.2, -16.6]} ry={0.2} t={tB} />}
          {/* porte de l'appartement (charnière à l'ouest, s'ouvre vers l'intérieur), lumière chaude */}
          <group position={PORTE_APPART} rotation={[0, porte * 1.75, 0]}>
            <Bloc p={[1.25, 2.2, -0.05]} s={[2.5, 4.4, 0.16]} c="#5A3A2A" t={tB} />
            <Bloc p={[2.2, 2.2, 0.06]} s={[0.12, 0.12, 0.12]} c="#D8B84A" t={tB} />
            <Bloc p={[1.25, 3.4, 0.05]} s={[1.4, 1.0, 0.06]} c="#3A2A22" t={tB} />
          </group>
          {porte > 0.01 && (
            <>
              <mesh position={[-76, 2.4, -19.88]} renderOrder={3}>
                <planeGeometry args={[2.45, 4.35]} />
                <meshBasicMaterial color="#FFD48A" transparent opacity={0.98 * porte} toneMapped={false} />
              </mesh>
              <Tache p={[-76, 0.24, -17.2]} s={[4.4, 7.0]} c="#FFC870" o={0.55 * porte} />
              <Lueur p={[-76, 2.6, -19.4]} s={9 * porte} c="#FFC870" o={0.45 * porte} />
            </>
          )}
          {/* fenêtre de la naissance (première maison, étage) : halo chaud */}
          {neige && (
            <>
              <Lueur p={[-17.1, 7.1, -19.4]} s={6} c="#FFD38A" o={0.7} />
              <Lueur p={[-22.9, 7.1, -19.4]} s={5} c="#FFD38A" o={0.5} />
            </>
          )}
          {/* lampadaires */}
          {lampes > 0.02 && LAMPES.map((p, i) => (
            <group key={i}>
              <Lueur p={p} s={3.6} c="#FFF0C8" o={0.9 * lampes} />
              <Lueur p={p} s={11} c="#FFC870" o={0.35 * lampes} />
              <Tache p={[p[0], 0.12, p[2]]} s={[12, 12]} c="#FFC870" o={0.22 * lampes} />
            </group>
          ))}
          {/* projecteurs du terrain : faisceaux à la nuit tombante */}
          {lampes > 0.02 && LAMPES.slice(0, 4).map((p, i) => <Faisceau key={i} p={p} dir={[(58 - p[0]) * 0.05, -1, (-26 - p[2]) * 0.05]} long={10} rayon={4.2} c="#FFDFA0" o={0.05 * lampes} />)}
          {/* guirlandes de la table partagée */}
          {T >= ev.akron_familles - 0.5 && T < ev.akron_sixieme + 0.2 && Array.from({ length: 13 }, (_, i) => {
            const u = i / 12;
            const p: V3 = [mel(-45, -31, u), 7.2 - Math.sin(u * PI) * 1.4, -22];
            return <Lueur key={i} p={p} s={1.3} c={i % 2 ? "#FFE3A0" : "#FFB870"} o={0.85} />;
          })}
          {/* lumières de la ville (soir, nuit) */}
          {lumVille && (
            <PointsFn n={LUMIERES_VILLE.length} T={0} taille={3.2} couleur="#FFD890" opacite={0.5 + 0.5 * nuitK} fn={(i, _t, o) => {
              const p = LUMIERES_VILLE[i];
              o[0] = p[0];
              o[1] = p[1];
              o[2] = p[2];
              return true;
            }} />
          )}
          {/* neige légère */}
          {neige && (
            <PointsFn n={700} T={T} taille={0.28} couleur="#F4F6FF" opacite={0.85} additif={false} fn={(i, t, o) => {
              o[0] = cam[0] + (alea(i + 3) - 0.5) * 70 + Math.sin(t * 0.7 + i) * 0.6;
              o[1] = cam[1] - 14 + (((alea(i + 40) * 34 - t * 1.6) % 34) + 34) % 34;
              o[2] = cam[2] + (alea(i + 77) - 0.5) * 70;
              return true;
            }} />
          )}
          {/* pluie fine */}
          {pluie > 0.02 && (
            <PointsFn n={1400} T={T} taille={0.16} couleur="#C8D4E8" opacite={0.75 * pluie} additif={false} fn={(i, t, o) => {
              o[0] = cam[0] + (alea(i + 5) - 0.5) * 60;
              o[1] = cam[1] - 12 + (((alea(i + 50) * 30 - t * 22) % 30) + 30) % 30;
              o[2] = cam[2] + (alea(i + 95) - 0.5) * 60;
              return true;
            }} />
          )}
          {/* lumières dorées qui montent (titres, records, projets éducatifs) */}
          {orK > 0.02 && T >= ev.akron_titres - 0.3 && T < ev.akron_reponse + 1 && (
            <PointsFn n={260} T={T} taille={0.7} couleur="#FFD27A" opacite={0.85 * orK} fn={(i, t, o) => {
              const t0 = ev.akron_titres + alea(i + 9) * 2.0;
              if (t < t0) return false;
              const dt = t - t0;
              o[0] = 44 + alea(i + 1) * 30 + Math.sin(dt * 0.8 + i) * 0.6;
              o[1] = 0.3 + dt * (1.2 + alea(i + 4) * 1.8);
              o[2] = -36 + alea(i + 2) * 22;
              return o[1] < 40;
            }} />
          )}
          {/* poussière dorée dans l'air (jour, heure dorée) */}
          {(cielA === "dore" || cielA === "jour" || cielA === "souvenir" || cielA === "promise") && (
            <PointsFn n={160} T={T} taille={0.22} couleur="#FFF0C0" opacite={0.45} fn={(i, t, o) => {
              o[0] = cam[0] + (alea(i + 6) - 0.5) * 40;
              o[1] = cam[1] - 6 + (((alea(i + 70) * 14 - t * 0.15) % 14) + 14) % 14;
              o[2] = cam[2] + (alea(i + 29) - 0.5) * 40;
              return true;
            }} />
          )}
          {/* la balle du début (conclusion) */}
          {T >= ev.akron_car - 0.4 && T < data.fin + 1 && (() => {
            if (!fin.tenue) return <Cube p={fin.p} rot={fin.rot} />;
            const lb = data.acteur("akron.lbj_balle", T);
            if (!lb) return null;
            return <Cube p={loc(lb.p, lb.ry, lb.echelle, [0, 1.45, 0.85])} rot={[0, lb.ry, 0]} />;
          })()}
        </>
      )}
      {interieur && (
        <>
          <Zone g={z.interieur} t={tB} />
          {/* classe : élèves (scène 1 : tous sauf un ; 2018 : le dernier arrive) */}
          {!(T >= ev.akron_destine - 0.4 && T < ev.akron_date2018) && <Zone g={z.eleves} t={tP} />}
          {/* tableau : « 83 JOURS » à la craie (scène 1) */}
          {T < ev.akron_fin1 && (() => {
            const o = k01(T, ev.akron_jours - 0.15, ev.akron_jours + 0.45);
            return o > 0.01 ? (
              <mesh position={[CLASSE[0], 3.45, CLASSE[2] - 7.5 + 0.2]} renderOrder={5}>
                <planeGeometry args={[9.4, 2.4]} />
                <meshBasicMaterial map={texSurface("83", "83 JOURS", 1410, 360, 230, "#F4F2EA")} transparent opacity={o} />
              </mesh>
            ) : null;
          })()}
          {/* rayon de soleil sur le bureau vide (scène 1), lumière franche en 2018 */}
          <Faisceau p={[CLASSE[0] + 10.4, 5.4, BUREAU_VIDE[2] - 0.6]} dir={[-1, -0.62, 0.15]} long={11} rayon={1.8} c="#FFD89A" o={cielA === "classe" ? 0.12 : 0.06} />
          <Tache p={[BUREAU_VIDE[0] + 0.4, 1.45, BUREAU_VIDE[2]]} s={[3.2, 2.4]} c="#FFE2A8" o={cielA === "classe" ? 0.5 : 0.2} />
          {cielA === "classe" && (
            <PointsFn n={140} T={T} taille={0.12} couleur="#FFE6B0" opacite={0.6} fn={(i, t, o) => {
              const u = alea(i + 1);
              o[0] = CLASSE[0] + 10 - u * 8 + Math.sin(t * 0.4 + i) * 0.2;
              o[1] = 5.4 - u * 5 + Math.sin(t * 0.3 + i * 2) * 0.3;
              o[2] = BUREAU_VIDE[2] - 0.6 + (alea(i + 8) - 0.5) * 2.2;
              return true;
            }} />
          )}
          {/* livre ouvert (l'aide en 2018) */}
          {T >= ev.akron_destine - 0.4 && T < ev.akron_date2018 && (
            <group position={[BUREAU_VIDE[0] - 3.2, 1.46, BUREAU_VIDE[2]]}>
              <Bloc p={[-0.32, 0, 0]} s={[0.6, 0.05, 0.8]} c="#F4F0E6" t={tB} />
              <Bloc p={[0.32, 0, 0]} s={[0.6, 0.05, 0.8]} c="#F4F0E6" t={tB} />
              <Bloc p={[0, -0.03, 0]} s={[1.3, 0.04, 0.86]} c="#2D78D6" t={tB} />
            </group>
          )}
          {/* couloir : vantaux du gymnase qui s'ouvrent, lumière */}
          {[-1, 1].map((s) => (
            <group key={s} position={[COULOIR[0] + s * 2.4, 0, COULOIR[2] - COULOIR_L - 0.2]} rotation={[0, s * gym * 1.6, 0]}>
              <Bloc p={[-s * 1.2, 2.4, 0]} s={[2.36, 4.75, 0.16]} c="#8A5A3A" t={tB} />
              <Bloc p={[-s * 1.2, 3.3, 0.1]} s={[0.9, 1.2, 0.06]} c="#FFF6E0" brut />
            </group>
          ))}
          {T >= ev.akron_attention - 0.5 && (
            <>
              <Lueur p={[COULOIR[0], 2.6, COULOIR[2] - COULOIR_L - 1.5]} s={6 + 14 * gym} c="#FFF2D0" o={0.25 + 0.5 * gym} />
              <Faisceau p={[COULOIR[0], 4.6, COULOIR[2] - COULOIR_L - 0.4]} dir={[0, -0.35, 1]} long={18 * gym + 0.1} rayon={2.8} c="#FFF2D0" o={0.12 * gym} />
              <Tache p={[COULOIR[0], 0.05, COULOIR[2] - COULOIR_L + 6]} s={[5, 14 * gym + 0.1]} c="#FFF2D0" o={0.4 * gym} />
            </>
          )}
        </>
      )}
      <Persos lieu="akron" data={data} T={T} frame={frame} cam={cam} teinte={teinte} retouche={retouche} portee={interieur ? 60 : 220} />
      {cartons}
    </>
  );
};
void ENTREE_ECOLE;
void AMBS;
