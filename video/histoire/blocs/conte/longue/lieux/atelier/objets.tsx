/**
 * Lieu « atelier » — objets animés et textures : verre qui tombe puis éclate au ralenti (éclats cubiques), morceau de verre tendu, portrait du père dont le
 * visage s'efface (4 états), enseigne, fissures sur l'écran (vue de l'intérieur du verre), reflet de la cuisine dans le verre.
 */
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import { Bloc } from "../../../../avatar";
import { Lueur } from "../../../lib";
import { PI, PointsFn, alea, rr, texture, POLICE } from "./outils";

// ------------------------------------------------------------------ Verre qui tombe et éclate
const COUL_ECLATS = ["#A6F2EA", "#E4FBF7", "#7FDCD6", "#F5D58E", "#C8F4F0", "#FFFFFF"];
import { impact, type ParamsEclats } from "./histoire";

export const VerreEclats: React.FC<{ T: number; p: ParamsEclats }> = ({ T, p }) => {
  const ti = impact(p);
  const n = p.n ?? 34;
  const tai = p.taille ?? 1;
  const v0 = p.v0 ?? [0, 0, 0];
  const tc = T - p.t0;
  if (T < p.t0) return null;
  const pos: V3 = [p.depart[0] + v0[0] * tc, p.depart[1] + v0[1] * tc - 0.5 * p.g * tc * tc, p.depart[2] + v0[2] * tc];
  const ip: V3 = [p.depart[0] + v0[0] * (ti - p.t0), p.sol, p.depart[2] + v0[2] * (ti - p.t0)];
  if (T < ti) {
    // le verre entier : gobelet translucide qui tourne doucement
    return (
      <group position={pos} rotation={[tc * 1.1, tc * 0.7, tc * 0.5]} scale={tai}>
        <Bloc p={[0, 0, 0]} s={[0.55, 0.78, 0.55]} c="#BFF3EE" brut opacite={0.62} />
        <Bloc p={[0, 0.34, 0]} s={[0.46, 0.06, 0.46]} c="#0E2B35" opacite={0.7} />
        <Bloc p={[0.0, -0.05, 0.285]} s={[0.04, 0.6, 0.02]} c="#FFFFFF" brut />
        <Lueur p={[0, 0, 0]} s={1.8 * tai} c="#9FF0E8" o={0.4} />
      </group>
    );
  }
  const te = T - ti;
  return (
    <>
      {/* éclair d'impact */}
      {te < 0.5 && <Lueur p={[ip[0], ip[1] + 0.3, ip[2]]} s={(3 + te * 5) * tai} c="#E4FFFB" o={0.85 * Math.max(0, 1 - te / 0.5)} />}
      {Array.from({ length: n }, (_, i) => {
        const a = alea(i * 3.1) * PI * 2;
        const sp = (0.35 + alea(i * 5.7) * 0.9) * (p.vit ?? 2.4);
        const vx = Math.sin(a) * sp;
        const vz = Math.cos(a) * sp;
        const vy = (0.6 + alea(i * 9.3) * 1.6) * (p.vit ?? 2.4) * 0.9;
        const s = (0.09 + alea(i * 2.3) * 0.2 + (i < 4 ? 0.12 : 0)) * tai;
        const h = s * (0.35 + alea(i * 7.9) * 0.65);
        // chute : y(t) = sol + h/2 + vy t - gE/2 t² ; au sol, l'éclat reste
        const ty = (vy + Math.sqrt(vy * vy + 2 * p.gE * 0.02)) / p.gE;
        const t = Math.min(te, ty);
        const x = ip[0] + vx * t * (te < ty ? 1 : 1) - (te >= ty ? 0 : 0);
        const z = ip[2] + vz * t;
        const y = ip[1] + h / 2 + vy * t - 0.5 * p.gE * t * t;
        const air = te < ty;
        const w = air ? te : ty;
        return (
          <mesh key={i} position={[x, Math.max(ip[1] + h / 2, y), z]} rotation={[w * (2 + alea(i) * 4) + i, w * (1 + alea(i * 3) * 3), w * 2 + alea(i * 2)]}>
            <boxGeometry args={[s, h, s * (0.5 + alea(i * 4.1))]} />
            <meshBasicMaterial color={COUL_ECLATS[i % COUL_ECLATS.length]} transparent opacity={0.92} />
          </mesh>
        );
      })}
      {/* poussière scintillante qui retombe */}
      <PointsFn n={30} T={T} taille={0.2 * tai} couleur="#E4FFFB" opacite={0.9} fn={(i, t, o) => {
        const q = Math.max(0, t - ti);
        if (q > 3.2) return false;
        const a = alea(i * 4.3) * PI * 2;
        o[0] = ip[0] + Math.sin(a) * (0.3 + q * (0.5 + alea(i) * 0.9));
        o[1] = ip[1] + 0.3 + alea(i * 2) * 1.2 + q * 0.5 - q * q * 0.35;
        o[2] = ip[2] + Math.cos(a) * (0.3 + q * (0.5 + alea(i * 3) * 0.9));
        return o[1] > ip[1] && Math.sin(t * 14 + i * 5) > -0.2;
      }} />
    </>
  );
};

// ------------------------------------------------------------------ Le morceau de verre tendu (repère de la main : origine = bout de la main, y vers le bas)
export const EclatMain: React.FC<{ T: number; echelle?: number }> = ({ T, echelle = 1 }) => (
  <group scale={echelle} position={[0, -0.25, 0.1]} rotation={[0.2, 0.4, -0.15]}>
    <Bloc p={[0, 0, 0]} s={[0.95, 0.07, 0.62]} c="#9FF0E8" brut opacite={0.78} r={[0, 0.2, 0.15]} />
    <Bloc p={[0.28, 0.0, -0.12]} s={[0.46, 0.075, 0.5]} c="#D6FFFB" brut opacite={0.7} r={[0, -0.5, 0.1]} />
    <Bloc p={[-0.3, 0.02, 0.1]} s={[0.38, 0.08, 0.34]} c="#7FDCD6" brut opacite={0.82} r={[0, 0.7, 0.2]} />
    <Bloc p={[0.05, 0.05, 0.28]} s={[0.7, 0.03, 0.03]} c="#FFFFFF" brut r={[0, 0.15, 0]} />
    <Lueur p={[0, 0, 0]} s={2.2 + Math.sin(T * 6) * 0.15} c="#9FF0E8" o={0.55} />
    <Lueur p={[0.2, 0.1, 0]} s={0.8} c="#FFFFFF" o={0.7} />
  </group>
);

// ------------------------------------------------------------------ Textures
/** Portrait du père (et du garçon) : état 0 = visage net, 1 = visage effacé, 2 = silhouette pâle, 3 = cadre presque vide. */
export function texPortrait(etat: number): THREE.CanvasTexture {
  return texture(`portrait-${etat}`, 320, 400, (c) => {
    // papier peint chaud, motif de losanges
    const g = c.createLinearGradient(0, 0, 0, 400);
    g.addColorStop(0, "#D9B27C");
    g.addColorStop(1, "#B98A55");
    c.fillStyle = g;
    c.fillRect(0, 0, 320, 400);
    c.fillStyle = "rgba(120,70,30,0.12)";
    for (let y = 0; y < 400; y += 40) for (let x = (y / 40) % 2 ? 20 : 0; x < 320; x += 40) {
      c.beginPath();
      c.moveTo(x + 20, y);
      c.lineTo(x + 40, y + 20);
      c.lineTo(x + 20, y + 40);
      c.lineTo(x, y + 20);
      c.closePath();
      c.fill();
    }
    const fade = [1, 0.85, 0.22, 0.07][etat];
    const visage = etat === 0;
    // père (à droite) : veste bleu nuit, chemise crème
    c.globalAlpha = fade;
    c.fillStyle = "#2A3558";
    c.fillRect(150, 200, 130, 190);
    c.fillStyle = "#EFE4CC";
    c.fillRect(190, 200, 50, 90);
    c.fillStyle = "#B8483A";
    c.fillRect(206, 205, 18, 70);
    c.fillStyle = "#3A2A1C"; // cheveux
    c.fillRect(170, 70, 90, 38);
    c.fillStyle = visage ? "#EBBB8F" : etat === 1 ? "#E9D9BF" : "#E6D5BB";
    c.fillRect(172, 100, 86, 100);
    if (visage) {
      c.fillStyle = "#1B1B20";
      c.fillRect(188, 134, 14, 20);
      c.fillRect(226, 134, 14, 20);
      c.fillRect(196, 172, 36, 8);
      c.fillStyle = "#B8483A";
      c.fillRect(204, 176, 20, 4);
    } else if (etat === 1) {
      // visage lisse, juste une ombre
      c.fillStyle = "rgba(160,140,110,0.25)";
      c.fillRect(188, 130, 54, 50);
    }
    // bras vers le garçon
    c.fillStyle = "#2A3558";
    c.fillRect(110, 230, 60, 38);
    c.globalAlpha = 1;
    // garçon (à gauche), net : pull corail, cheveux sombres, un verre dans la main
    c.fillStyle = "#4F6E8E";
    c.fillRect(66, 330, 70, 60);
    c.fillStyle = "#D86A5A";
    c.fillRect(56, 270, 90, 70);
    c.fillStyle = "#EBBB8F";
    c.fillRect(70, 205, 66, 66);
    c.fillStyle = "#2A1D14";
    c.fillRect(66, 195, 74, 24);
    c.fillStyle = "#1B1B20";
    c.fillRect(82, 228, 10, 14);
    c.fillRect(112, 228, 10, 14);
    c.fillStyle = "#B8483A";
    c.fillRect(90, 252, 24, 5);
    c.fillStyle = "rgba(180,240,235,0.9)";
    c.fillRect(138, 262, 26, 38);
    c.fillStyle = "rgba(255,255,255,0.95)";
    c.fillRect(144, 266, 5, 28);
    // reflet vitré
    const v = c.createLinearGradient(0, 0, 320, 400);
    v.addColorStop(0, "rgba(255,255,255,0.18)");
    v.addColorStop(0.4, "rgba(255,255,255,0)");
    v.addColorStop(1, "rgba(255,255,255,0.08)");
    c.fillStyle = v;
    c.fillRect(0, 0, 320, 400);
  });
}

/** Enseigne en bois : « VERRES · RÉPARATIONS ». */
export function texEnseigne(): THREE.CanvasTexture {
  return texture("enseigne", 1024, 220, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 220);
    g.addColorStop(0, "#5A3720");
    g.addColorStop(1, "#40250F");
    c.fillStyle = g;
    rr(c, 0, 0, 1024, 220, 18);
    c.fill();
    c.strokeStyle = "#E7B65A";
    c.lineWidth = 8;
    rr(c, 14, 14, 996, 192, 12);
    c.stroke();
    c.fillStyle = "#F2C46A";
    c.font = `900 78px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("VERRES · RÉPARATIONS", 512, 118);
    // petit verre fêlé de part et d'autre
    for (const x of [92, 932]) {
      c.fillStyle = "#8FE3DC";
      c.fillRect(x - 20, 70, 40, 56);
      c.fillRect(x - 5, 126, 10, 34);
      c.fillRect(x - 24, 160, 48, 8);
      c.strokeStyle = "#40250F";
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(x - 6, 74);
      c.lineTo(x + 4, 104);
      c.lineTo(x - 4, 124);
      c.stroke();
    }
  });
}

/** Vue de l'intérieur d'un éclat de verre : fissures blanches, bords turquoise lumineux, vignette sombre (plein écran 16:9). */
export function texFissures(): THREE.CanvasTexture {
  return texture("fissures", 1280, 720, (c) => {
    const W = 1280;
    const H = 720;
    c.clearRect(0, 0, W, H);
    // vignette de verre : bords bleu-turquoise
    const r = c.createRadialGradient(W / 2, H / 2, H * 0.28, W / 2, H / 2, H * 0.95);
    r.addColorStop(0, "rgba(120,235,225,0)");
    r.addColorStop(0.7, "rgba(80,200,200,0.22)");
    r.addColorStop(1, "rgba(20,110,130,0.7)");
    c.fillStyle = r;
    c.fillRect(0, 0, W, H);
    // facettes : grands triangles de verre qui accrochent la lumière
    c.fillStyle = "rgba(255,255,255,0.07)";
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(520, 0);
    c.lineTo(0, 360);
    c.closePath();
    c.fill();
    c.fillStyle = "rgba(160,255,245,0.06)";
    c.beginPath();
    c.moveTo(W, H);
    c.lineTo(W - 640, H);
    c.lineTo(W, H - 300);
    c.closePath();
    c.fill();
    // fissures : étoile partant du coin haut-droit
    c.strokeStyle = "rgba(255,255,255,0.8)";
    c.lineCap = "round";
    const O: [number, number] = [W * 0.86, H * 0.12];
    for (let k = 0; k < 9; k++) {
      let x = O[0];
      let y = O[1];
      const ang = PI * 0.55 + (k / 9) * PI * 0.9 + (alea(k) - 0.5) * 0.3;
      c.lineWidth = 3.4 - k * 0.15;
      c.beginPath();
      c.moveTo(x, y);
      const L = 6 + Math.floor(alea(k * 3) * 4);
      for (let s = 0; s < L; s++) {
        const a2 = ang + (alea(k * 11 + s) - 0.5) * 0.5;
        const len = 60 + alea(k * 5 + s) * 90;
        x += Math.cos(a2) * len;
        y += Math.sin(a2) * len;
        c.lineTo(x, y);
        if (s === 2 && k % 2 === 0) {
          c.moveTo(x, y);
          c.lineTo(x + Math.cos(a2 + 0.9) * 80, y + Math.sin(a2 + 0.9) * 80);
          c.moveTo(x, y);
        }
      }
      c.stroke();
    }
    // arêtes lumineuses (bord de l'éclat)
    c.strokeStyle = "rgba(220,255,252,0.85)";
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(0, H * 0.78);
    c.lineTo(W * 0.08, H * 0.97);
    c.lineTo(W * 0.2, H);
    c.stroke();
    c.beginPath();
    c.moveTo(W, H * 0.3);
    c.lineTo(W * 0.96, H * 0.06);
    c.lineTo(W * 0.9, 0);
    c.stroke();
    // petites étincelles
    c.fillStyle = "rgba(255,255,255,0.95)";
    for (let k = 0; k < 18; k++) {
      const x = alea(k * 3.3) * W;
      const y = alea(k * 7.1) * H;
      const s = 3 + alea(k) * 6;
      c.fillRect(x - s, y - 1, s * 2, 2);
      c.fillRect(x - 1, y - s, 2, s * 2);
    }
  });
}

/** Reflet de la cuisine dans le verre (image-souvenir : fenêtre dorée, table, silhouette verte). */
export function texReflet(): THREE.CanvasTexture {
  return texture("reflet-cuisine", 512, 320, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 320);
    g.addColorStop(0, "#F7D68C");
    g.addColorStop(1, "#C98A4A");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 320);
    // fenêtre lumineuse
    c.fillStyle = "#FFF1C4";
    c.fillRect(170, 30, 170, 130);
    c.fillStyle = "rgba(160,110,60,0.9)";
    c.fillRect(250, 30, 8, 130);
    c.fillRect(170, 92, 170, 8);
    // rideaux verts
    c.fillStyle = "#3C8A5E";
    c.fillRect(130, 20, 42, 160);
    c.fillRect(340, 20, 42, 160);
    // table
    c.fillStyle = "#F6EBD2";
    c.fillRect(70, 215, 380, 26);
    c.fillStyle = "#8A5A30";
    c.fillRect(90, 241, 14, 70);
    c.fillRect(420, 241, 14, 70);
    // la mère (cardigan vert) et le bébé
    c.fillStyle = "#2F6B4A";
    c.fillRect(228, 150, 62, 80);
    c.fillStyle = "#F2C9A5";
    c.fillRect(238, 108, 44, 44);
    c.fillStyle = "#6B4226";
    c.fillRect(234, 102, 52, 16);
    c.fillStyle = "#F1E8D6";
    c.fillRect(250, 188, 38, 32);
    // voile turquoise du verre
    c.fillStyle = "rgba(100,230,220,0.22)";
    c.fillRect(0, 0, 512, 320);
  });
}
