/**
 * Lieu « campus » — textures canevas (parquets, tableau suspendu, plaques de trophée, légendes d'incrustation) et objets (ballon, filet animé, trophée).
 * Aucune inscription de club, aucun nom : seulement des chiffres de score, des années et des mots génériques.
 */
import React from "react";
import * as THREE from "three";
import { PI, POLICE, rr, texture } from "./outils";

// ------------------------------------------------------------------ Parquets (plan posé à y = 0,04 ; haut de la texture = -z)
type Terrain = { L: number; l: number; zPanier: number };
export const TERRAIN_GYM: Terrain = { L: 36, l: 28, zPanier: 13.5 };
export const TERRAIN_ARENE: Terrain = { L: 46, l: 24.4, zPanier: 20.5 };

function dessinParquet(c: CanvasRenderingContext2D, W: number, H: number, t: Terrain, clair: boolean, accent: string) {
  const px = W / t.l; // pixels par unité
  const X = (x: number) => W / 2 + x * px;
  const Z = (z: number) => H / 2 + z * px;
  // lames de parquet (le long du terrain)
  const lame = 0.62;
  for (let x = -t.l / 2; x < t.l / 2; x += lame) {
    const k = Math.floor((x + 40) / lame);
    const v = ((k * 37) % 5) / 5;
    c.fillStyle = clair ? ["#E0AF6E", "#D9A560", "#E4B676", "#D6A05B", "#DDAA68"][Math.floor(v * 5)] : ["#C9924E", "#C28A46", "#CE9A58", "#BE8441", "#C58F4B"][Math.floor(v * 5)];
    c.fillRect(X(x), 0, lame * px + 1, H);
  }
  // joints transversaux
  c.strokeStyle = "rgba(90,52,20,0.18)";
  c.lineWidth = 1.2;
  for (let z = -t.L / 2; z < t.L / 2; z += 2.4) {
    c.beginPath();
    c.moveTo(0, Z(z + ((Math.floor(z * 3) % 3) * 0.3)));
    c.lineTo(W, Z(z + ((Math.floor(z * 3) % 3) * 0.3)));
    c.stroke();
  }
  // peintures des raquettes
  const base = t.L / 2;
  const kl = 7.8;
  const lancer = 9.4;
  for (const s of [-1, 1]) {
    c.fillStyle = accent;
    c.globalAlpha = 0.78;
    const zA = s * base;
    const zB = s * (base - lancer);
    c.fillRect(X(-kl / 2), Z(Math.min(zA, zB)), kl * px, lancer * px);
    c.globalAlpha = 1;
  }
  // fond de surface : bandes de sortie sombres
  c.fillStyle = "rgba(20,28,48,0.0)";
  c.fillRect(0, 0, W, H);
  // lignes blanches
  c.strokeStyle = "#F7F4EC";
  c.lineWidth = 0.18 * px;
  c.lineJoin = "round";
  c.strokeRect(X(-t.l / 2 + 0.2), Z(-t.L / 2 + 0.2), (t.l - 0.4) * px, (t.L - 0.4) * px);
  c.beginPath();
  c.moveTo(X(-t.l / 2), Z(0));
  c.lineTo(X(t.l / 2), Z(0));
  c.stroke();
  c.beginPath();
  c.arc(X(0), Z(0), 3.6 * px, 0, PI * 2);
  c.stroke();
  for (const s of [-1, 1]) {
    const zA = s * base;
    const zB = s * (base - lancer);
    c.strokeRect(X(-kl / 2), Z(Math.min(zA, zB)), kl * px, lancer * px);
    // lancers francs : demi-cercle
    c.beginPath();
    c.arc(X(0), Z(zB), 3.0 * px, s > 0 ? PI : 0, s > 0 ? 2 * PI : PI);
    c.stroke();
    // ligne à trois points
    const zh = s * t.zPanier;
    const r = 10.6;
    const xc = Math.min(10.4, t.l / 2 - 1.8);
    const dz = Math.sqrt(Math.max(0, r * r - xc * xc));
    c.beginPath();
    c.moveTo(X(-xc), Z(s * base));
    c.lineTo(X(-xc), Z(zh - s * dz));
    c.stroke();
    c.beginPath();
    c.moveTo(X(xc), Z(s * base));
    c.lineTo(X(xc), Z(zh - s * dz));
    c.stroke();
    // arc : tracé explicite par points
    c.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = (-1 + (2 * i) / 40) * Math.asin(Math.min(1, xc / r));
      const x = Math.sin(a) * r;
      const z = zh - s * Math.cos(a) * r;
      if (i === 0) c.moveTo(X(x), Z(z));
      else c.lineTo(X(x), Z(z));
    }
    c.stroke();
  }
  // emblème central sans lettre : étoile à huit branches dans le cercle
  c.fillStyle = accent;
  c.globalAlpha = 0.85;
  c.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * PI * 2;
    const r = i % 2 ? 1.2 : 3.0;
    const x = X(0) + Math.cos(a) * r * px;
    const y = Z(0) + Math.sin(a) * r * px;
    if (i === 0) c.moveTo(x, y);
    else c.lineTo(x, y);
  }
  c.closePath();
  c.fill();
  c.globalAlpha = 1;
}
export function texParquet(arene: boolean): THREE.CanvasTexture {
  const t = arene ? TERRAIN_ARENE : TERRAIN_GYM;
  const W = arene ? 488 : 560;
  const H = Math.round((W * t.L) / t.l);
  const tex = texture(arene ? "campus-parquet-arene" : "campus-parquet-gym", W, H, (c) => dessinParquet(c, W, H, t, arene, arene ? "#4F8FD0" : "#3F6FB5"));
  tex.anisotropy = 4;
  return tex;
}

// ------------------------------------------------------------------ Tableau suspendu de l'arène (une face : 10,8 × 6,4)
/** `score` : "63 – 62" ou "– –" ; `horloge` : "0:19" ; `lit` : false avant que le score ne s'allume. */
export function texTableau(score: string, horloge: string): THREE.CanvasTexture {
  return texture(`campus-tab-${score}-${horloge}`, 864, 512, (c) => {
    c.fillStyle = "#0B0E15";
    c.fillRect(0, 0, 864, 512);
    c.strokeStyle = "#2B3347";
    c.lineWidth = 10;
    c.strokeRect(10, 10, 844, 492);
    // horloge
    c.fillStyle = "#06080C";
    rr(c, 250, 28, 364, 150, 14);
    c.fill();
    c.fillStyle = "#FF5A3C";
    c.font = `900 124px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(horloge, 432, 108);
    // cases de score : bleu ciel (maison) et gris (visiteurs)
    const [a, b] = score.split(" – ");
    const case_ = (x: number, col: string, txt: string, lbl: string) => {
      c.fillStyle = "#06080C";
      rr(c, x, 214, 330, 250, 16);
      c.fill();
      c.fillStyle = col;
      c.fillRect(x + 18, 226, 294, 14);
      c.fillStyle = "#EDEFF5";
      c.font = `800 38px ${POLICE}`;
      c.fillText(lbl, x + 165, 276);
      c.fillStyle = "#FFD23C";
      c.font = `900 150px ${POLICE}`;
      c.fillText(txt, x + 165, 390);
    };
    case_(60, "#7FB2E5", a ?? "–", "DOMICILE");
    case_(474, "#9097A3", b ?? "–", "VISITEURS");
    c.fillStyle = "#FFD23C";
    c.font = `900 110px ${POLICE}`;
    c.fillText("–", 432, 346);
  });
}

// ------------------------------------------------------------------ Plaques de trophée (années)
export function texPlaque(texte: string): THREE.CanvasTexture {
  return texture(`campus-plaque-${texte}`, 256, 96, (c) => {
    c.fillStyle = "#6E5326";
    c.fillRect(0, 0, 256, 96);
    c.fillStyle = "#E9C45B";
    c.fillRect(6, 6, 244, 84);
    c.fillStyle = "#4A3510";
    c.font = `900 66px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(texte, 128, 52);
  });
}

// ------------------------------------------------------------------ Légendes d'incrustation (années, date, points)
export function texLegende(texte: string, sous = ""): THREE.CanvasTexture {
  const h = sous ? 330 : 240;
  return texture(`campus-legende-${texte}-${sous}`, 1400, h, (c) => {
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 ${sous ? 170 : 190}px ${POLICE}`;
    c.lineJoin = "round";
    c.strokeStyle = "rgba(10,14,26,0.82)";
    c.lineWidth = 26;
    c.strokeText(texte, 700, sous ? 110 : h / 2);
    c.fillStyle = "#FFFFFF";
    c.fillText(texte, 700, sous ? 110 : h / 2);
    if (sous) {
      c.font = `700 74px ${POLICE}`;
      c.strokeStyle = "rgba(10,14,26,0.8)";
      c.lineWidth = 16;
      c.strokeText(sous, 700, 262);
      c.fillStyle = "#FFD27A";
      c.fillText(sous, 700, 262);
    }
  });
}

// ------------------------------------------------------------------ Ballon
function texBallon(): THREE.CanvasTexture {
  return texture("campus-ballon", 128, 64, (c) => {
    c.fillStyle = "#E1702C";
    c.fillRect(0, 0, 128, 64);
    c.strokeStyle = "#2A1206";
    c.lineWidth = 3.2;
    c.beginPath();
    c.moveTo(0, 32);
    c.lineTo(128, 32);
    c.moveTo(32, 0);
    c.lineTo(32, 64);
    c.moveTo(96, 0);
    c.lineTo(96, 64);
    c.stroke();
    c.beginPath();
    c.arc(0, 32, 20, -PI / 2, PI / 2);
    c.arc(64, 32, 20, PI / 2, (3 * PI) / 2);
    c.arc(128, 32, 20, -PI / 2, PI / 2);
    c.stroke();
  });
}
export const Ballon: React.FC<{ p: [number, number, number]; rot?: number }> = ({ p, rot = 0 }) => (
  <mesh position={p} rotation={[rot * 0.7, rot, rot * 0.3]}>
    <sphereGeometry args={[0.34, 12, 8]} />
    <meshBasicMaterial map={texBallon()} toneMapped={false} />
  </mesh>
);

// ------------------------------------------------------------------ Filet animé (panier dynamique de l'action)
/** `k` : 0 repos ; 1 filet tiré vers le bas au passage du ballon. Centre de l'anneau en `p`. */
export const Filet: React.FC<{ p: [number, number, number]; k: number }> = ({ p, k }) => {
  const R = 0.62;
  const n = 10;
  const long = 1.0 + 0.55 * k;
  const bas = 0.78 - 0.4 * k;
  return (
    <group position={p}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * PI * 2;
        const xh = Math.cos(a) * R;
        const zh = Math.sin(a) * R;
        const xb = Math.cos(a) * R * bas;
        const zb = Math.sin(a) * R * bas;
        const dx = xb - xh;
        const dz = zb - zh;
        const L = Math.hypot(dx, dz, long);
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), new THREE.Vector3(dx, -long, dz).normalize());
        return (
          <mesh key={i} position={[(xh + xb) / 2, -long / 2, (zh + zb) / 2]} quaternion={q}>
            <boxGeometry args={[0.06, L, 0.06]} />
            <meshBasicMaterial color="#F6F6F6" toneMapped={false} />
          </mesh>
        );
      })}
      {[0.35, 0.7].map((f) => (
        <mesh key={f} position={[0, -long * f, 0]} rotation={[PI / 2, 0, 0]}>
          <torusGeometry args={[R * (1 - (1 - bas) * f), 0.025, 4, 14]} />
          <meshBasicMaterial color="#F0F0F0" toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};

// ------------------------------------------------------------------ Trophée générique (coupe dorée sans inscription)
const OR = "#E8B83A";
const OR_CLAIR = "#FFD968";
const OR_SOMBRE = "#B88A22";
export const Trophee: React.FC<{ p?: [number, number, number]; s?: number; ry?: number }> = ({ p = [0, 0, 0], s = 1, ry = 0 }) => (
  <group position={p} scale={s} rotation={[0, ry, 0]}>
    <mesh position={[0, 0.12, 0]}>
      <boxGeometry args={[0.9, 0.24, 0.9]} />
      <meshBasicMaterial color="#2B2118" toneMapped={false} />
    </mesh>
    <mesh position={[0, 0.34, 0]}>
      <boxGeometry args={[0.66, 0.2, 0.66]} />
      <meshBasicMaterial color={OR_SOMBRE} toneMapped={false} />
    </mesh>
    <mesh position={[0, 0.66, 0]}>
      <cylinderGeometry args={[0.1, 0.17, 0.5, 8]} />
      <meshBasicMaterial color={OR} toneMapped={false} />
    </mesh>
    <mesh position={[0, 1.18, 0]}>
      <cylinderGeometry args={[0.58, 0.2, 0.76, 10]} />
      <meshBasicMaterial color={OR_CLAIR} toneMapped={false} />
    </mesh>
    <mesh position={[0, 1.58, 0]}>
      <cylinderGeometry args={[0.62, 0.58, 0.1, 10]} />
      <meshBasicMaterial color={OR} toneMapped={false} />
    </mesh>
    {[-1, 1].map((sx) => (
      <mesh key={sx} position={[sx * 0.66, 1.2, 0]} rotation={[0, 0, sx * 0.3]}>
        <boxGeometry args={[0.12, 0.62, 0.12]} />
        <meshBasicMaterial color={OR} toneMapped={false} />
      </mesh>
    ))}
  </group>
);

/** Plaque (année) posée sur un piédestal. */
export const Plaque: React.FC<{ p: [number, number, number]; texte: string; ry?: number }> = ({ p, texte, ry = 0 }) => (
  <mesh position={p} rotation={[0, ry, 0]}>
    <planeGeometry args={[1.6, 0.6]} />
    <meshBasicMaterial map={texPlaque(texte)} toneMapped={false} />
  </mesh>
);
