/**
 * « Règle n°7 » (routes) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque) : ciel de crépuscule (pêche → violet, lueur du soleil), pavés, eau du canal,
 * flèches de bois peint (une face par sens de lecture), panneau de la règle, portique « RÈGLE N°8 », enseignes, cadran de l'école, cartes à la craie (dizaines de chemins, petites dates),
 * visages expressifs et texte à l'écran (caractères mesurés, jamais coupés).
 */
import * as THREE from "three";

export const POLICE = `"Inter Display", "Inter", Arial, sans-serif`;
const memo = new Map<string, THREE.CanvasTexture>();
export function texture(cle: string, w: number, h: number, dessin: (c: CanvasRenderingContext2D) => void, repete = false): THREE.CanvasTexture {
  let t = memo.get(cle);
  if (!t) {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    dessin(cv.getContext("2d")!);
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    if (repete) {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
    }
    t.needsUpdate = true;
    memo.set(cle, t);
  }
  return t;
}
const al = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
function rr(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const q = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + q, y);
  c.arcTo(x + w, y, x + w, y + h, q);
  c.arcTo(x + w, y + h, x, y + h, q);
  c.arcTo(x, y + h, x, y, q);
  c.arcTo(x, y, x + w, y, q);
  c.closePath();
}
const remplir = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  rr(c, x, y, w, h, r);
  c.fill();
};
const sombre = (hex: string, k: number) => {
  const c = new THREE.Color(hex);
  c.multiplyScalar(k);
  return `#${c.getHexString()}`;
};
/** Plus grande taille de police (≤ max) qui fait tenir `texte` dans `largeur`. */
function ajuster(c: CanvasRenderingContext2D, texte: string, largeur: number, max: number, poids = "900", style = ""): number {
  let f = max;
  for (; f > 10; f -= 2) {
    c.font = `${style} ${poids} ${f}px ${POLICE}`;
    if (c.measureText(texte).width <= largeur) break;
  }
  return f;
}

// ------------------------------------------------------------------ Ciel de crépuscule
/** Cylindre de 500 u de haut (y de -100 à 400) : l'horizon est à 20 % depuis le bas. `u` : 0 = sud (+z), 0,25 = est (+x), 0,5 = nord. Le soleil couchant est à u = 0,32. */
export const SOLEIL_U = 0.324;
export function texCiel(dore = false): THREE.CanvasTexture {
  return texture(`rt-ciel|${dore ? 1 : 0}`, 2048, 1024, (c) => {
    const W = 2048;
    const H = 1024;
    const g = c.createLinearGradient(0, H, 0, 0);
    const stops: Array<[number, string]> = dore
      ? [[0, "#F2B878"], [0.2, "#FFD79A"], [0.27, "#FFC08A"], [0.38, "#F0A090"], [0.55, "#B886B4"], [0.78, "#7A6AB0"], [1, "#55509A"]]
      : [[0, "#E2A48C"], [0.2, "#FFC694"], [0.26, "#FBAA8A"], [0.36, "#E58A98"], [0.5, "#B274AC"], [0.7, "#7460AC"], [0.88, "#514C98"], [1, "#3C3C84"]];
    for (const [k, col] of stops) g.addColorStop(k, col);
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    const yH = H * (1 - 0.2);
    // côté opposé au soleil : plus froid, plus sombre
    for (const du of [-1, 0, 1]) {
      const x = (SOLEIL_U + 0.5 + du) * W;
      const r = c.createRadialGradient(x, yH - 60, 10, x, yH - 60, W * 0.36);
      r.addColorStop(0, "rgba(70,60,140,0.5)");
      r.addColorStop(1, "rgba(70,60,140,0)");
      c.fillStyle = r;
      c.fillRect(0, 0, W, H);
    }
    // lueur du soleil couchant
    for (const du of [-1, 0, 1]) {
      const x = (SOLEIL_U + du) * W;
      c.save();
      c.translate(x, yH);
      c.scale(1.9, 1);
      const r = c.createRadialGradient(0, 0, 4, 0, 0, 330);
      r.addColorStop(0, "rgba(255,246,214,0.98)");
      r.addColorStop(0.1, "rgba(255,226,160,0.9)");
      r.addColorStop(0.35, "rgba(255,170,110,0.5)");
      r.addColorStop(1, "rgba(255,140,110,0)");
      c.fillStyle = r;
      c.fillRect(-340, -340, 680, 680);
      c.restore();
      // disque du soleil, à moitié sous l'horizon
      c.fillStyle = "rgba(255,244,214,0.95)";
      c.beginPath();
      c.arc(x, yH + 6, 30, 0, Math.PI * 2);
      c.fill();
    }
    // nuages étirés, éclairés par-dessous
    for (let i = 0; i < 46; i++) {
      const u = al(i * 3.1);
      const v = 0.215 + al(i * 7.7) * 0.3;
      const w = 90 + al(i * 5.3) * 260;
      const h = 7 + al(i * 9.1) * 16;
      let du = Math.abs(u - SOLEIL_U);
      du = Math.min(du, 1 - du);
      const chaud = Math.max(0, 1 - du * 3.2);
      for (const dx of [-W, 0, W]) {
        const x = u * W + dx;
        const y = H * (1 - v);
        const r = c.createLinearGradient(0, y - h, 0, y + h);
        r.addColorStop(0, `rgba(${Math.round(150 + 60 * chaud)},${Math.round(104 + 40 * chaud)},${Math.round(170 - 20 * chaud)},0)`);
        r.addColorStop(0.5, `rgba(${Math.round(170 + 70 * chaud)},${Math.round(112 + 50 * chaud)},${Math.round(160 - 40 * chaud)},${0.5 + 0.25 * chaud})`);
        r.addColorStop(1, `rgba(255,${Math.round(170 + 50 * chaud)},${Math.round(150 - 10 * chaud)},${0.25 + 0.6 * chaud})`);
        c.fillStyle = r;
        c.beginPath();
        c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
        c.fill();
      }
    }
    // premières étoiles, haut du ciel, loin du soleil
    for (let i = 0; i < 150; i++) {
      const u = al(i * 11.3 + 2);
      const v = 0.5 + al(i * 4.7 + 1) * 0.5;
      let du = Math.abs(u - SOLEIL_U);
      du = Math.min(du, 1 - du);
      if (du < 0.16) continue;
      c.fillStyle = `rgba(255,244,230,${0.25 + al(i * 2.9) * 0.6})`;
      const s = 1 + al(i * 6.1) * 1.8;
      c.fillRect(u * W, H * (1 - v), s, s);
    }
  });
}

// ------------------------------------------------------------------ Pavés, eau
export function texPave(): THREE.CanvasTexture {
  return texture(
    "rt-pave",
    512,
    512,
    (c) => {
      c.fillStyle = "#8C7A86";
      c.fillRect(0, 0, 512, 512);
      const cols = ["#C4ADAE", "#B8A0A8", "#CDB8B2", "#AE98A4", "#C0A8B4", "#D2BCB4"];
      const rangs = 8;
      const hh = 512 / rangs;
      for (let r = 0; r < rangs; r++) {
        let x = -((r % 2) * 38) - 10;
        let k = 0;
        while (x < 512) {
          const w = 52 + al(r * 17.3 + k * 3.7) * 36;
          c.fillStyle = cols[Math.floor(al(r * 5.1 + k * 9.3) * cols.length) % cols.length];
          for (const dx of [0, 512, -512]) remplir(c, x + dx + 3, r * hh + 3, w - 6, hh - 6, 11);
          c.fillStyle = "rgba(255,255,255,0.1)";
          for (const dx of [0, 512, -512]) remplir(c, x + dx + 8, r * hh + 7, w - 22, hh * 0.3, 8);
          x += w;
          k++;
        }
      }
    },
    true,
  );
}
export function texEau(): THREE.CanvasTexture {
  return texture(
    "rt-eau",
    256,
    256,
    (c) => {
      c.fillStyle = "#4A4A8A";
      c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 70; i++) {
        const y = al(i * 3.3) * 256;
        const x = al(i * 7.1) * 256;
        const w = 20 + al(i * 5.7) * 70;
        c.fillStyle = i % 3 === 0 ? "rgba(255,190,150,0.34)" : i % 3 === 1 ? "rgba(150,140,220,0.3)" : "rgba(40,36,90,0.3)";
        for (const dx of [0, 256, -256]) remplir(c, x + dx, y, w, 3 + al(i) * 3, 3);
      }
    },
    true,
  );
}

// ------------------------------------------------------------------ Flèches de bois peint
export const PEINTURES = ["#E8824A", "#5B5FA8", "#F2E6D0", "#C9566A", "#3F8A8A", "#E0A83A", "#F2E6D0", "#2E2A4A"];
/** Flèche : `pointe` = côté de la pointe DANS LA TEXTURE (la face arrière d'une planche se lit avec la pointe à gauche). `c` = 7 : ardoise sombre, lettres de craie. */
export function texFleche(label: string, ic: number, pointe: "droite" | "gauche"): THREE.CanvasTexture {
  return texture(`rt-fleche|${label}|${ic}|${pointe}`, 512, 160, (c) => {
    const W = 512;
    const H = 160;
    const col = PEINTURES[ic % PEINTURES.length];
    const clair = ic === 2 || ic === 6;
    c.save();
    if (pointe === "gauche") {
      c.translate(W, 0);
      c.scale(-1, 1);
    }
    const forme = () => {
      c.beginPath();
      c.moveTo(10, 14);
      c.lineTo(W - 96, 14);
      c.lineTo(W - 8, H / 2);
      c.lineTo(W - 96, H - 14);
      c.lineTo(10, H - 14);
      c.lineTo(46, H / 2);
      c.closePath();
    };
    forme();
    c.fillStyle = col;
    c.fill();
    // veines du bois
    c.save();
    forme();
    c.clip();
    c.strokeStyle = clair ? "rgba(120,90,60,0.22)" : "rgba(0,0,0,0.16)";
    c.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      c.beginPath();
      c.moveTo(0, 26 + i * 22 + al(i + label.length) * 8);
      c.bezierCurveTo(160, 20 + i * 22, 330, 34 + i * 22, W, 24 + i * 22);
      c.stroke();
    }
    c.fillStyle = "rgba(255,255,255,0.12)";
    c.fillRect(0, 14, W, 26);
    c.restore();
    forme();
    c.lineWidth = 9;
    c.lineJoin = "round";
    c.strokeStyle = ic === 7 ? "#F4EEE0" : sombre(col, 0.55);
    c.stroke();
    // clous
    c.fillStyle = ic === 7 ? "#F4EEE0" : "#3A2A30";
    for (const [x, y] of [[66, 34], [66, H - 34]] as Array<[number, number]>) {
      c.beginPath();
      c.arc(x, y, 6, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
    // texte (jamais retourné)
    const x0 = pointe === "droite" ? 84 : 104;
    const x1 = pointe === "droite" ? W - 104 : W - 84;
    const f = ajuster(c, label, x1 - x0 - 8, 84);
    c.font = `900 ${f}px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineJoin = "round";
    if (!clair && ic !== 7) {
      c.lineWidth = 8;
      c.strokeStyle = sombre(col, 0.5);
      c.strokeText(label, (x0 + x1) / 2, H / 2 + 4);
    }
    c.fillStyle = clair ? "#3A2E52" : "#FFF6E6";
    c.fillText(label, (x0 + x1) / 2, H / 2 + 4);
  });
}

// ------------------------------------------------------------------ Panneau de la règle, portique, enseignes, cadran
export function texPanneauRegle(): THREE.CanvasTexture {
  return texture("rt-regle7", 1024, 628, (c) => {
    const W = 1024;
    const H = 628;
    c.fillStyle = "#F4E8D2";
    remplir(c, 0, 0, W, H, 26);
    c.strokeStyle = "#8A5A3A";
    c.lineWidth = 16;
    rr(c, 14, 14, W - 28, H - 28, 20);
    c.stroke();
    c.strokeStyle = "rgba(150,110,70,0.18)";
    c.lineWidth = 4;
    for (let i = 0; i < 9; i++) {
      c.beginPath();
      c.moveTo(30, 60 + i * 62);
      c.bezierCurveTo(300, 50 + i * 62, 700, 74 + i * 62, W - 30, 58 + i * 62);
      c.stroke();
    }
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "#B5452F";
    let f = ajuster(c, "RÈGLE N°7", W * 0.8, 170);
    c.font = `900 ${f}px ${POLICE}`;
    c.fillText("RÈGLE N°7", W / 2, 132);
    c.fillStyle = "#B5452F";
    c.fillRect(W * 0.2, 222, W * 0.6, 8);
    const lignes = ["NE REPRENDS JAMAIS", "DEUX FOIS", "LA MÊME ROUTE"];
    f = Math.min(...lignes.map((l) => ajuster(c, l, W * 0.84, 96)));
    c.font = `900 ${f}px ${POLICE}`;
    c.fillStyle = "#3A2E52";
    lignes.forEach((l, i) => c.fillText(l, W / 2, 304 + i * 104));
  });
}
export function texPortique(): THREE.CanvasTexture {
  return texture("rt-regle8", 1024, 460, (c) => {
    const W = 1024;
    const H = 460;
    c.fillStyle = "#F4E8D2";
    remplir(c, 0, 0, W, H, 24);
    c.strokeStyle = "#8A5A3A";
    c.lineWidth = 16;
    rr(c, 14, 14, W - 28, H - 28, 18);
    c.stroke();
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "#B5452F";
    const f = ajuster(c, "RÈGLE N°8", W * 0.84, 220);
    c.font = `900 ${f}px ${POLICE}`;
    c.fillText("RÈGLE N°8", W / 2, H / 2 - 30);
    c.fillStyle = "#3A2E52";
    const g = ajuster(c, "DEMAIN", W * 0.4, 84);
    c.font = `900 ${g}px ${POLICE}`;
    c.fillText("DEMAIN", W / 2, H - 92);
  });
}
export function texEnseigne(texte: string, fond: string, encre: string, w = 512, h = 128): THREE.CanvasTexture {
  return texture(`rt-ens|${texte}|${fond}|${encre}|${w}|${h}`, w, h, (c) => {
    c.fillStyle = fond;
    remplir(c, 0, 0, w, h, 14);
    c.strokeStyle = encre;
    c.lineWidth = 8;
    rr(c, 8, 8, w - 16, h - 16, 10);
    c.stroke();
    const f = ajuster(c, texte, w * 0.8, h * 0.7);
    c.font = `900 ${f}px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = encre;
    c.fillText(texte, w / 2, h / 2 + 4);
  });
}
export function texCadran(): THREE.CanvasTexture {
  return texture("rt-cadran", 256, 256, (c) => {
    c.fillStyle = "#F6ECD8";
    c.beginPath();
    c.arc(128, 128, 120, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#5A3A30";
    c.lineWidth = 12;
    c.stroke();
    c.fillStyle = "#3A2E52";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      c.save();
      c.translate(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96);
      c.rotate(a);
      c.fillRect(-4, -10, 8, i % 3 === 0 ? 24 : 14);
      c.restore();
    }
    const aiguille = (a: number, l: number, e: number) => {
      c.save();
      c.translate(128, 128);
      c.rotate(a);
      c.fillStyle = "#3A2E52";
      remplir(c, -e / 2, -l, e, l + 12, e / 2);
      c.restore();
    };
    aiguille((5 / 12) * Math.PI * 2 + 0.08, 62, 12); // dix-sept heures dix : la sortie de l'école
    aiguille((10 / 60) * Math.PI * 2, 92, 8);
    c.fillStyle = "#B5452F";
    c.beginPath();
    c.arc(128, 128, 9, 0, Math.PI * 2);
    c.fill();
  });
}

// ------------------------------------------------------------------ Cartes à la craie
type Pt = [number, number];
/** Trait de craie : plusieurs passes légèrement décalées, bords irréguliers. */
function trait(c: CanvasRenderingContext2D, pts: Pt[], e: number, graine: number, alpha = 0.92) {
  if (pts.length < 2) return;
  for (let passe = 0; passe < 3; passe++) {
    c.strokeStyle = `rgba(255,${252 - passe * 3},${244 - passe * 6},${alpha * (passe === 0 ? 1 : 0.4)})`;
    c.lineWidth = e * (passe === 0 ? 1 : 0.6);
    c.beginPath();
    pts.forEach((p, i) => {
      const jx = passe ? (al(graine + i * 3.1 + passe * 17) - 0.5) * e * 0.9 : 0;
      const jy = passe ? (al(graine + i * 5.3 + passe * 11) - 0.5) * e * 0.9 : 0;
      if (i === 0) c.moveTo(p[0] + jx, p[1] + jy);
      else c.lineTo(p[0] + jx, p[1] + jy);
    });
    c.stroke();
  }
}
/** Courbe lissée (Catmull-Rom) à travers des points. */
function courbe(pts: Pt[], pas = 10): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < pas; k++) {
      const t = k / pas;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
const MOIS = ["janv.", "févr.", "mars", "avril", "mai", "juin", "sept.", "oct.", "nov.", "déc."];
const NOTES = ["par le canal", "par les toits", "la passerelle", "le grand tour", "par le marché", "les escaliers", "plus long !", "par le lavoir", "le pont", "encore !"];
function maisonCraie(c: CanvasRenderingContext2D, x: number, y: number, s: number, g: number, coeur: boolean) {
  trait(c, [[x - s, y + s], [x - s, y - s * 0.2], [x, y - s * 1.1], [x + s, y - s * 0.2], [x + s, y + s], [x - s, y + s]], 7, g);
  trait(c, [[x - s * 0.25, y + s], [x - s * 0.25, y + s * 0.2], [x + s * 0.25, y + s * 0.2], [x + s * 0.25, y + s]], 5, g + 3);
  if (coeur) {
    const h: Pt[] = [];
    for (let i = 0; i <= 20; i++) {
      const t = (i / 20) * Math.PI * 2;
      h.push([x + s * 1.9 + s * 0.03 * 16 * Math.sin(t) ** 3, y - s * 0.6 - s * 0.03 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]);
    }
    trait(c, h, 6, g + 9);
  } else {
    // l'école : un petit drapeau
    trait(c, [[x, y - s * 1.1], [x, y - s * 1.9], [x + s * 0.6, y - s * 1.7], [x, y - s * 1.5]], 5, g + 5);
  }
}
/** Carte murale : `n` chemins tous différents de l'école (à gauche) à la maison (à droite), chacun avec sa date. */
export function texCraie(graine: number, n = 5, sol = false): THREE.CanvasTexture {
  const W = 2048;
  const H = sol ? 2048 : 1024;
  return texture(`rt-craie|${graine}|${n}|${sol ? 1 : 0}`, W, H, (c) => {
    c.lineCap = "round";
    c.lineJoin = "round";
    const ax = 150;
    const bx = W - 190;
    const cy = H / 2;
    for (let r = 0; r < n; r++) {
      const g = graine * 31 + r * 13.7;
      const amp = (H * 0.42 * (0.35 + 0.65 * ((r + 1) / n))) * (r % 2 ? -1 : 1);
      const nb = 5 + Math.floor(al(g) * 4);
      const pts: Pt[] = [[ax + 50, cy + (al(g + 1) - 0.5) * 60]];
      for (let k = 1; k < nb; k++) {
        const u = k / nb;
        const x = ax + (bx - ax) * u + (al(g + k * 2.3) - 0.5) * 120;
        const y = cy + amp * Math.sin(u * Math.PI) * (0.55 + al(g + k * 4.1) * 0.6) + (al(g + k * 7.7) - 0.5) * H * 0.16;
        pts.push([x, Math.max(70, Math.min(H - 70, y))]);
      }
      pts.push([bx - 60, cy + (al(g + 5) - 0.5) * 60]);
      const cb = courbe(pts, 12);
      // une boucle (détour) sur certains chemins
      if (r % 3 === 1) {
        const i0 = Math.floor(cb.length * 0.5);
        const [lx, ly] = cb[i0];
        const boucle: Pt[] = [];
        for (let k = 0; k <= 16; k++) {
          const a = (k / 16) * Math.PI * 2;
          boucle.push([lx + Math.sin(a) * 46, ly - 46 + Math.cos(a) * 46]);
        }
        trait(c, boucle, sol ? 22 : 11, g + 40);
      }
      if (r % 2 === 0) {
        trait(c, cb, sol ? 24 : 12, g);
      } else {
        // pointillés (petits pas)
        for (let i = 0; i < cb.length - 3; i += 6) trait(c, cb.slice(i, i + 4), sol ? 24 : 12, g + i);
      }
      // pointe de flèche à l'arrivée
      const e = cb[cb.length - 1];
      const d = cb[cb.length - 5];
      const a = Math.atan2(e[1] - d[1], e[0] - d[0]);
      trait(c, [[e[0] - Math.cos(a - 0.5) * 44, e[1] - Math.sin(a - 0.5) * 44], e, [e[0] - Math.cos(a + 0.5) * 44, e[1] - Math.sin(a + 0.5) * 44]], sol ? 22 : 11, g + 60);
      // la date, près du sommet du détour
      const m = cb[Math.floor(cb.length * (0.28 + 0.4 * al(g + 9)))];
      const date = `${1 + Math.floor(al(g + 11) * 28)} ${MOIS[Math.floor(al(g + 13) * MOIS.length) % MOIS.length]}`;
      c.save();
      // les étiquettes ne se chevauchent pas : on décale la suivante tant qu'elle touche une étiquette déjà posée
      const posees = ((c as unknown as { etiq?: Array<[number, number]> }).etiq ??= []);
      const lx = Math.max(160, Math.min(W - 260, m[0]));
      let ly = Math.max(70, Math.min(H - 110, m[1] + (amp > 0 ? 58 : -40)));
      const pasY = sol ? 150 : 110;
      for (let essai = 0; essai < 8 && posees.some(([qx, qy]) => Math.abs(qx - lx) < (sol ? 420 : 330) && Math.abs(qy - ly) < pasY); essai++) ly = ly + pasY > H - 110 ? 70 + essai * 37 : ly + pasY;
      posees.push([lx, ly]);
      c.translate(lx, ly);
      c.rotate((al(g + 15) - 0.5) * 0.24);
      c.font = `italic 700 ${sol ? 64 : 46}px ${POLICE}`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillStyle = "rgba(255,250,240,0.95)";
      c.fillText(date, 0, 0);
      if (r % 2 === 0) {
        c.font = `italic 600 ${sol ? 48 : 36}px ${POLICE}`;
        c.fillStyle = "rgba(255,246,230,0.8)";
        c.fillText(NOTES[Math.floor(al(g + 17) * NOTES.length) % NOTES.length], 0, sol ? 62 : 44);
      }
      c.restore();
    }
    maisonCraie(c, ax - 40, cy, 54, graine, false);
    maisonCraie(c, bx + 30, cy, 60, graine + 7, true);
    // petits dessins : étoiles, soleil
    for (let i = 0; i < 5; i++) {
      const x = 200 + al(graine + i * 3.3) * (W - 400);
      const y = i % 2 ? 60 + al(graine + i) * 60 : H - 60 - al(graine + i) * 60;
      const et: Pt[] = [];
      for (let k = 0; k <= 10; k++) {
        const a = (k / 10) * Math.PI * 2 - Math.PI / 2;
        const rad = k % 2 ? 9 : 22;
        et.push([x + Math.cos(a) * rad, y + Math.sin(a) * rad]);
      }
      trait(c, et, 5, graine + i * 9, 0.8);
    }
    // poussière de craie
    for (let i = 0; i < 500; i++) {
      c.fillStyle = `rgba(255,252,244,${0.05 + al(graine + i * 1.7) * 0.12})`;
      c.fillRect(al(graine * 3 + i * 2.9) * W, al(graine * 5 + i * 4.3) * H, 3, 3);
    }
  });
}
/** Marelle et flèches au sol (rue d'enfance). */
export function texMarelle(): THREE.CanvasTexture {
  return texture("rt-marelle", 512, 1024, (c) => {
    c.lineCap = "round";
    c.lineJoin = "round";
    const cases: Array<[number, number, number, number]> = [[176, 860, 160, 130], [176, 730, 160, 130], [96, 600, 160, 130], [256, 600, 160, 130], [176, 470, 160, 130], [96, 340, 160, 130], [256, 340, 160, 130], [176, 210, 160, 130]];
    cases.forEach(([x, y, w, h], i) => {
      trait(c, [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], 10, i * 7);
      c.font = `italic 800 70px ${POLICE}`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillStyle = "rgba(255,250,240,0.95)";
      c.fillText(String(i + 1), x + w / 2, y + h / 2 + 4);
    });
    const arc: Pt[] = [];
    for (let k = 0; k <= 16; k++) {
      const a = Math.PI + (k / 16) * Math.PI;
      arc.push([256 + Math.cos(a) * 160, 210 + Math.sin(a) * 150]);
    }
    trait(c, arc, 10, 99);
  });
}

// ------------------------------------------------------------------ Visages
export type Yeux = "normal" | "grand" | "plisse" | "ferme" | "joie" | "bas";
export type Sourcils = "plat" | "inquiet" | "colere" | "haut" | "triste" | "doux";
export type Bouche = "ferme" | "sourire" | "rire" | "triste" | "o" | "pince" | "doux";
export type Trait = "joues" | "larme" | "rides" | "moustache" | "cils" | "taches";
export type VisageSpec = { peau: string; yeux: Yeux; regard?: [number, number]; sourcils: Sourcils; bouche: Bouche; ouv?: number; traits?: Trait[]; clin?: boolean; poil?: string };
const ENCRE = "#2A1E22";
function sourcil(c: CanvasRenderingContext2D, cx: number, cy: number, angle: number, w = 54, h = 13) {
  c.save();
  c.translate(cx, cy);
  c.rotate(angle);
  remplir(c, -w / 2, -h / 2, w, h, h / 2);
  c.restore();
}
function dessinerVisage(c: CanvasRenderingContext2D, s: VisageSpec) {
  const tr = s.traits ?? [];
  c.fillStyle = s.peau;
  c.fillRect(0, 0, 256, 256);
  // léger modelé : front plus clair, menton plus chaud
  const g = c.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, "rgba(255,255,255,0.07)");
  g.addColorStop(1, "rgba(160,60,40,0.07)");
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 256);
  const X = [78, 178];
  const yO = 122;
  const [rx, ry] = s.regard ?? [0, 0];
  const ye = s.clin ? "ferme" : s.yeux;
  if (tr.includes("joues")) {
    c.fillStyle = "rgba(255,120,110,0.4)";
    c.beginPath();
    c.ellipse(46, 172, 26, 15, 0, 0, Math.PI * 2);
    c.ellipse(210, 172, 26, 15, 0, 0, Math.PI * 2);
    c.fill();
  }
  if (tr.includes("taches")) {
    c.fillStyle = "rgba(170,90,60,0.55)";
    for (const [x, y] of [[40, 160], [54, 170], [66, 158], [190, 158], [202, 170], [216, 160]] as Array<[number, number]>) {
      c.beginPath();
      c.arc(x, y, 4, 0, Math.PI * 2);
      c.fill();
    }
  }
  c.lineCap = "round";
  c.lineJoin = "round";
  for (let i = 0; i < 2; i++) {
    const x = X[i];
    if (ye === "ferme" || ye === "joie") {
      c.strokeStyle = ENCRE;
      c.lineWidth = 9;
      c.beginPath();
      if (ye === "joie") c.arc(x, yO + 14, 24, Math.PI * 1.15, Math.PI * 1.85);
      else c.arc(x, yO - 12, 24, Math.PI * 0.18, Math.PI * 0.82);
      c.stroke();
      continue;
    }
    const w = ye === "grand" ? 31 : 27;
    const h = ye === "grand" ? 37 : ye === "plisse" ? 17 : ye === "bas" ? 22 : 30;
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.ellipse(x, yO, w, h, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = ENCRE;
    c.lineWidth = 5;
    c.stroke();
    c.save();
    c.beginPath();
    c.ellipse(x, yO, w - 2, h - 2, 0, 0, Math.PI * 2);
    c.clip();
    const px = x + rx * 10;
    const py = yO + ry * 9 + (ye === "bas" ? 7 : 0);
    c.fillStyle = "#4A2E22";
    c.beginPath();
    c.arc(px, py, ye === "grand" ? 15 : 16, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#140C0C";
    c.beginPath();
    c.arc(px, py, 8, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.arc(px - 6, py - 7, 5, 0, Math.PI * 2);
    c.fill();
    if (ye === "bas") {
      c.fillStyle = s.peau;
      c.fillRect(x - w, yO - h - 2, w * 2, h * 0.95);
    }
    c.restore();
    if (ye === "bas" || ye === "plisse") {
      c.strokeStyle = ENCRE;
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(x - w, yO - (ye === "bas" ? 3 : h - 2));
      c.quadraticCurveTo(x, yO - (ye === "bas" ? 9 : h + 4), x + w, yO - (ye === "bas" ? 3 : h - 2));
      c.stroke();
    }
    if (tr.includes("cils")) {
      c.strokeStyle = ENCRE;
      c.lineWidth = 5;
      const sgn = i === 0 ? -1 : 1;
      for (let k = 0; k < 3; k++) {
        c.beginPath();
        c.moveTo(x + sgn * (w - 6 - k * 7), yO - h * 0.72 + k * 2);
        c.lineTo(x + sgn * (w + 6 - k * 6), yO - h - 8 + k * 3);
        c.stroke();
      }
    }
  }
  // sourcils
  c.fillStyle = s.poil ?? ENCRE;
  const ys = ye === "grand" ? 64 : 74;
  switch (s.sourcils) {
    case "colere":
      sourcil(c, X[0] + 2, ys + 12, 0.42, 60, 16);
      sourcil(c, X[1] - 2, ys + 12, -0.42, 60, 16);
      break;
    case "inquiet":
      sourcil(c, X[0], ys, -0.4);
      sourcil(c, X[1], ys, 0.4);
      break;
    case "triste":
      sourcil(c, X[0], ys + 6, -0.5);
      sourcil(c, X[1], ys + 6, 0.5);
      break;
    case "haut":
      sourcil(c, X[0], ys - 14, -0.12, 56);
      sourcil(c, X[1], ys - 14, 0.12, 56);
      break;
    case "doux":
      sourcil(c, X[0], ys - 2, -0.2, 52, 11);
      sourcil(c, X[1], ys - 2, 0.2, 52, 11);
      break;
    default:
      sourcil(c, X[0], ys, 0);
      sourcil(c, X[1], ys, 0);
  }
  if (tr.includes("rides")) {
    c.strokeStyle = "rgba(90,50,40,0.5)";
    c.lineWidth = 4;
    for (const sgn of [-1, 1]) {
      const x = 128 + sgn * 104;
      c.beginPath();
      c.moveTo(x, yO - 12);
      c.lineTo(x + sgn * 14, yO - 20);
      c.moveTo(x, yO);
      c.lineTo(x + sgn * 16, yO + 2);
      c.moveTo(128 + sgn * 62, 182);
      c.quadraticCurveTo(128 + sgn * 78, 200, 128 + sgn * 70, 222);
      c.stroke();
    }
    c.beginPath();
    c.moveTo(70, 34);
    c.quadraticCurveTo(128, 26, 186, 34);
    c.stroke();
  }
  // bouche
  const yb = 198;
  const ouv = s.ouv ?? 0;
  c.strokeStyle = ENCRE;
  c.fillStyle = ENCRE;
  if (ouv > 0) {
    const lar = ouv >= 2 ? 68 : 52;
    const hau = ouv >= 2 ? 46 : 26;
    c.fillStyle = "#4A1218";
    remplir(c, 128 - lar / 2, yb - hau * 0.4, lar, hau, Math.min(lar, hau) / 2.2);
    c.lineWidth = 7;
    rr(c, 128 - lar / 2, yb - hau * 0.4, lar, hau, Math.min(lar, hau) / 2.2);
    c.stroke();
    if (ouv >= 2) {
      c.fillStyle = "#E8667A";
      remplir(c, 128 - lar * 0.26, yb - hau * 0.4 + hau * 0.6, lar * 0.52, hau * 0.3, 9);
    }
  } else {
    c.lineWidth = 10;
    switch (s.bouche) {
      case "sourire":
        c.beginPath();
        c.arc(128, yb - 32, 46, Math.PI * 0.2, Math.PI * 0.8);
        c.stroke();
        break;
      case "doux":
        c.lineWidth = 9;
        c.beginPath();
        c.arc(128, yb - 52, 60, Math.PI * 0.33, Math.PI * 0.67);
        c.stroke();
        break;
      case "rire":
        c.fillStyle = "#4A1218";
        c.beginPath();
        c.arc(128, yb - 26, 52, 0, Math.PI);
        c.closePath();
        c.fill();
        c.fillStyle = "#FFFFFF";
        c.fillRect(82, yb - 27, 92, 15);
        c.fillStyle = "#E8667A";
        c.beginPath();
        c.ellipse(128, yb + 14, 22, 10, 0, 0, Math.PI * 2);
        c.fill();
        c.lineWidth = 7;
        c.beginPath();
        c.arc(128, yb - 26, 52, 0, Math.PI);
        c.closePath();
        c.stroke();
        break;
      case "triste":
        c.beginPath();
        c.arc(128, yb + 36, 42, Math.PI * 1.24, Math.PI * 1.76);
        c.stroke();
        break;
      case "o":
        c.fillStyle = "#4A1218";
        remplir(c, 128 - 17, yb - 16, 34, 42, 15);
        break;
      case "pince":
        c.lineWidth = 9;
        c.beginPath();
        c.moveTo(102, yb + 2);
        c.quadraticCurveTo(128, yb - 6, 154, yb + 2);
        c.stroke();
        break;
      default:
        c.beginPath();
        c.moveTo(104, yb);
        c.lineTo(152, yb);
        c.stroke();
    }
  }
  if (tr.includes("moustache")) {
    c.fillStyle = s.poil ?? "#E8E4DC";
    remplir(c, 72, 156, 112, 22, 11);
    remplir(c, 60, 166, 30, 20, 10);
    remplir(c, 166, 166, 30, 20, 10);
  }
  if (tr.includes("larme")) {
    c.fillStyle = "rgba(170,225,255,0.95)";
    remplir(c, X[1] + 8, yO + 30, 13, 40, 7);
    c.fillStyle = "rgba(255,255,255,0.9)";
    c.beginPath();
    c.arc(X[0] + 14, yO + 18, 5, 0, Math.PI * 2);
    c.fill();
  }
}
export function texVisage(s: VisageSpec): THREE.CanvasTexture {
  const cle = `rt-vis|${s.peau}|${s.yeux}|${(s.regard ?? [0, 0]).join(",")}|${s.sourcils}|${s.bouche}|${s.ouv ?? 0}|${(s.traits ?? []).join(",")}|${s.clin ? 1 : 0}|${s.poil ?? ""}`;
  return texture(cle, 256, 256, (c) => dessinerVisage(c, s));
}

// ------------------------------------------------------------------ Texte à l'écran
export type Seg = [texte: string, couleur: string];
export type LigneTexte = Seg[];
/** Texte multi-lignes à gros caractères épais, contour sombre. Chaque ligne est mesurée : la plus large tient dans la texture (marges comprises). */
export function texTexteEcran(cle: string, lignes: LigneTexte[], tailles: number[] = []): { tex: THREE.CanvasTexture; hw: number } {
  const W = 1024;
  const hauteurs = lignes.map((_, i) => (tailles[i] ?? 1) * 150);
  const H = hauteurs.reduce((a, b) => a + b, 0) + 40;
  const tex = texture(`rt-ecran|${cle}`, W, H, (c) => {
    c.textAlign = "left";
    c.textBaseline = "middle";
    c.lineJoin = "round";
    let y = 20;
    lignes.forEach((l, i) => {
      const txt = l.map((s) => s[0]).join("");
      const f = ajuster(c, txt, W - 96, 128 * (tailles[i] ?? 1));
      c.font = `900 ${f}px ${POLICE}`;
      const total = c.measureText(txt).width;
      let x = (W - total) / 2;
      const yy = y + hauteurs[i] / 2;
      for (const [t, col] of l) {
        const w = c.measureText(t).width;
        c.lineWidth = Math.max(10, f * 0.16);
        c.strokeStyle = "#241A3A";
        c.strokeText(t, x, yy);
        c.fillStyle = col;
        c.fillText(t, x, yy);
        x += w;
      }
      y += hauteurs[i];
    });
  });
  return { tex, hw: H / W };
}
