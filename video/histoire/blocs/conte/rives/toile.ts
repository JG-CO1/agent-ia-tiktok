/**
 * « Règle n°4 de la ville » — textures dessinées au canevas (aucune image externe) : ciels (crépuscule violet-orangé, nuit bleue, or du final, sépia du
 * souvenir), panneau « RÈGLE N°4 », photo du grenier (recto : la fillette grise entre l'homme ocre et la femme turquoise ; verso : « Elle a refusé de choisir. »),
 * tampons ronds (ocre / turquoise), reflets de l'eau, enveloppes. Lisible sur un téléphone : grandes formes, fort contraste.
 */
import * as THREE from "three";

const POLICE = `"Inter Display", "Inter", Arial, sans-serif`;
const memo = new Map<string, THREE.CanvasTexture>();
function texture(cle: string, w: number, h: number, dessin: (c: CanvasRenderingContext2D) => void, repete = false): THREE.CanvasTexture {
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

// ------------------------------------------------------------------ Ciels
export type Ambiance = "crep" | "nuit" | "or" | "souvenir";
export const CIELS: Record<Ambiance, [string, string, string, string]> = {
  // zénith, milieu, horizon, bas
  crep: ["#241E66", "#6A3E96", "#F08A5C", "#E2905E"],
  nuit: ["#040834", "#0C1A62", "#2A3C8E", "#26367E"],
  or: ["#6E86C8", "#E6B27E", "#FFD890", "#F2CC8C"],
  souvenir: ["#6E5030", "#B07E50", "#EBC48A", "#DDB27A"],
};
export function texCiel(a: Ambiance): THREE.CanvasTexture {
  return texture(`ciel-${a}`, 8, 256, (c) => {
    const [z, m, h, b] = CIELS[a];
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, z);
    g.addColorStop(0.5, m);
    g.addColorStop(0.84, h);
    g.addColorStop(1, b);
    c.fillStyle = g;
    c.fillRect(0, 0, 8, 256);
  });
}

// ------------------------------------------------------------------ Panneau « RÈGLE N°4 »
export function texEnseigne(): THREE.CanvasTexture {
  return texture("enseigne", 1024, 384, (c) => {
    c.fillStyle = "#2E2118";
    rr(c, 0, 0, 1024, 384, 34);
    c.fill();
    const g = c.createLinearGradient(0, 0, 0, 384);
    g.addColorStop(0, "#8E6A44");
    g.addColorStop(1, "#6E4E30");
    c.fillStyle = g;
    rr(c, 16, 16, 992, 352, 24);
    c.fill();
    for (let k = 0; k < 7; k++) {
      c.fillStyle = k % 2 ? "rgba(0,0,0,0.07)" : "rgba(255,255,255,0.05)";
      c.fillRect(16, 16 + k * 51, 992, 51);
    }
    c.strokeStyle = "#E9DDBE";
    c.lineWidth = 8;
    rr(c, 36, 36, 952, 312, 18);
    c.stroke();
    c.fillStyle = "#F4EBD2";
    c.font = `900 168px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("RÈGLE N°4", 512, 150);
    c.fillStyle = "#E9DDBE";
    c.font = `800 62px ${POLICE}`;
    c.fillText("ON CHOISIT SA RIVE", 512, 290);
    // deux pastilles : ocre et turquoise
    c.fillStyle = "#E0903E";
    c.beginPath();
    c.arc(98, 98, 30, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#17B7AE";
    c.beginPath();
    c.arc(926, 98, 30, 0, Math.PI * 2);
    c.fill();
  });
}

// ------------------------------------------------------------------ La photo (recto)
export function texPhoto(): THREE.CanvasTexture {
  return texture("photo", 640, 800, (c) => {
    // papier jauni, bord blanc cassé
    c.fillStyle = "#EFE3C6";
    c.fillRect(0, 0, 640, 800);
    c.fillStyle = "#D9C8A2";
    c.fillRect(0, 0, 640, 14);
    c.fillRect(0, 786, 640, 14);
    // cadre de l'image
    const X = 44;
    const Y = 44;
    const W = 552;
    const H = 640;
    const ciel = c.createLinearGradient(0, Y, 0, Y + H * 0.55);
    ciel.addColorStop(0, "#C9D2D8");
    ciel.addColorStop(1, "#EAD8B0");
    c.fillStyle = ciel;
    c.fillRect(X, Y, W, H);
    // rives : ocre à gauche, turquoise à droite (fanées)
    c.fillStyle = "#C9895A";
    c.fillRect(X, Y + 200, 150, 230);
    c.fillStyle = "#8F5A38";
    c.beginPath();
    c.moveTo(X, Y + 200);
    c.lineTo(X + 75, Y + 150);
    c.lineTo(X + 150, Y + 200);
    c.fill();
    c.fillStyle = "#4FA3A0";
    c.fillRect(X + W - 150, Y + 200, 150, 230);
    c.fillStyle = "#2F6F72";
    c.beginPath();
    c.moveTo(X + W - 150, Y + 200);
    c.lineTo(X + W - 75, Y + 150);
    c.lineTo(X + W, Y + 200);
    c.fill();
    // l'eau
    c.fillStyle = "#8EA8A8";
    c.fillRect(X, Y + 430, W, 120);
    c.fillStyle = "rgba(255,255,255,0.25)";
    for (let k = 0; k < 7; k++) c.fillRect(X + 40 + k * 70, Y + 450 + (k % 3) * 30, 46, 6);
    // le pont : planches
    c.fillStyle = "#6E5238";
    c.fillRect(X, Y + 480, W, 160);
    for (let k = 0; k < 9; k++) {
      c.fillStyle = k % 2 ? "#7F6144" : "#5E452E";
      c.fillRect(X + k * 62, Y + 480, 60, 160);
    }
    c.fillStyle = "#3E2E20";
    c.fillRect(X, Y + 470, W, 14);
    // bande centrale grise sur le pont
    c.fillStyle = "rgba(190,194,204,0.5)";
    c.fillRect(X + W / 2 - 60, Y + 484, 120, 156);
    // personnages en blocs
    const bloc = (x: number, y: number, w: number, h: number, col: string) => {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    };
    const visage = (x: number, y: number, s: number) => {
      c.fillStyle = "#2A1D14";
      c.fillRect(x + s * 0.2, y + s * 0.38, s * 0.14, s * 0.2);
      c.fillRect(x + s * 0.66, y + s * 0.38, s * 0.14, s * 0.2);
      c.fillRect(x + s * 0.34, y + s * 0.72, s * 0.32, s * 0.07);
    };
    // sol de référence : pieds à Y+630
    const pied = Y + 630;
    // l'homme (ocre), à gauche, grand
    bloc(X + 60, pied - 110, 36, 110, "#3A3A46"); // jambes
    bloc(X + 100, pied - 110, 36, 110, "#3A3A46");
    bloc(X + 50, pied - 250, 96, 145, "#D98C3A"); // torse ocre
    bloc(X + 62, pied - 330, 76, 76, "#E8B88F"); // tête
    visage(X + 62, pied - 330, 76);
    bloc(X + 56, pied - 340, 88, 22, "#3B2A1E");
    // bras de l'homme tendu vers la fillette
    bloc(X + 146, pied - 232, 120, 28, "#D98C3A");
    bloc(X + 266, pied - 232, 30, 28, "#E8B88F");
    // la femme (turquoise), à droite
    bloc(X + W - 136, pied - 110, 36, 110, "#3A3A46");
    bloc(X + W - 96, pied - 110, 36, 110, "#3A3A46");
    bloc(X + W - 146, pied - 250, 96, 145, "#1FB5AD");
    bloc(X + W - 134, pied - 330, 76, 76, "#E8B88F");
    visage(X + W - 134, pied - 330, 76);
    bloc(X + W - 142, pied - 340, 92, 26, "#5A3A24");
    bloc(X + W - 146, pied - 330, 20, 80, "#5A3A24");
    // bras de la femme tendu vers la fillette
    bloc(X + W - 266, pied - 232, 120, 28, "#1FB5AD");
    bloc(X + W - 296, pied - 232, 30, 28, "#E8B88F");
    // la fillette (grise), au centre, seule, mains tirées de chaque côté
    const cx = X + W / 2;
    bloc(cx - 30, pied - 70, 24, 70, "#4A4A52");
    bloc(cx + 6, pied - 70, 24, 70, "#4A4A52");
    bloc(cx - 40, pied - 170, 80, 105, "#9C9EA8"); // robe grise
    bloc(cx - 34, pied - 236, 68, 68, "#E8B88F");
    visage(cx - 34, pied - 236, 68);
    bloc(cx - 38, pied - 246, 76, 20, "#3B2A1E");
    bloc(cx - 44, pied - 232, 14, 54, "#3B2A1E");
    bloc(cx + 30, pied - 232, 14, 54, "#3B2A1E");
    bloc(cx - 100, pied - 160, 64, 20, "#9C9EA8"); // bras gauche tiré
    bloc(cx - 118, pied - 160, 20, 20, "#E8B88F");
    bloc(cx + 36, pied - 160, 64, 20, "#9C9EA8");
    bloc(cx + 98, pied - 160, 20, 20, "#E8B88F");
    // flèches discrètes de traction (traits fanés)
    c.strokeStyle = "rgba(60,40,20,0.35)";
    c.lineWidth = 5;
    c.setLineDash([12, 10]);
    c.beginPath();
    c.moveTo(cx - 120, pied - 190);
    c.lineTo(X + 150, pied - 210);
    c.moveTo(cx + 120, pied - 190);
    c.lineTo(X + W - 150, pied - 210);
    c.stroke();
    c.setLineDash([]);
    // vieillissement : voile sépia, bords rongés, plis
    c.fillStyle = "rgba(120,80,30,0.20)";
    c.fillRect(X, Y, W, H);
    const v = c.createRadialGradient(320, 380, 160, 320, 380, 470);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(1, "rgba(60,30,0,0.38)");
    c.fillStyle = v;
    c.fillRect(0, 0, 640, 800);
    c.strokeStyle = "rgba(255,250,235,0.35)";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(0, 520);
    c.lineTo(640, 470);
    c.stroke();
  });
}

// ------------------------------------------------------------------ La photo (verso) : écriture manuscrite
export function texVerso(): THREE.CanvasTexture {
  return texture("verso", 640, 800, (c) => {
    c.fillStyle = "#E8D7B0";
    c.fillRect(0, 0, 640, 800);
    const g = c.createRadialGradient(320, 400, 120, 320, 400, 480);
    g.addColorStop(0, "rgba(255,240,200,0.5)");
    g.addColorStop(1, "rgba(120,80,30,0.35)");
    c.fillStyle = g;
    c.fillRect(0, 0, 640, 800);
    // taches d'humidité
    c.fillStyle = "rgba(130,90,40,0.12)";
    c.beginPath();
    c.ellipse(500, 140, 90, 60, 0.4, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.ellipse(120, 680, 110, 70, -0.3, 0, Math.PI * 2);
    c.fill();
    // écriture : lettre par lettre, légèrement penchée et irrégulière (encre brune)
    const ligne = (txt: string, x0: number, y0: number, taille: number, pente: number) => {
      c.font = `italic 800 ${taille}px "Inter Display", "Inter", Georgia, serif`;
      c.textBaseline = "alphabetic";
      c.fillStyle = "#2A180C";
      let x = x0;
      for (let i = 0; i < txt.length; i++) {
        const ch = txt[i];
        const w = c.measureText(ch).width;
        c.save();
        c.translate(x, y0 + Math.sin(i * 1.7) * 5 + i * pente);
        c.rotate(-0.1 + Math.sin(i * 2.3) * 0.05);
        c.fillText(ch, 0, 0);
        c.restore();
        x += w * 0.95;
      }
    };
    ligne("Elle a refusé", 52, 330, 84, 1.1);
    ligne("de choisir.", 82, 470, 96, 1.2);
    c.strokeStyle = "#2A180C";
    c.lineWidth = 6;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(90, 520);
    c.bezierCurveTo(220, 540, 380, 510, 540, 532);
    c.stroke();
    c.fillStyle = "rgba(60,30,10,0.08)";
    c.fillRect(0, 0, 640, 18);
  });
}

// ------------------------------------------------------------------ Tampons ronds
export function texTampon(turquoise: boolean): THREE.CanvasTexture {
  return texture(`tampon-${turquoise ? "t" : "o"}`, 256, 256, (c) => {
    const col = turquoise ? "#0FB5C8" : "#E8821E";
    const sombre = turquoise ? "#06728A" : "#A04E08";
    c.fillStyle = sombre;
    c.beginPath();
    c.arc(128, 128, 124, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = col;
    c.beginPath();
    c.arc(128, 128, 108, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#FFFFFF";
    c.lineWidth = 12;
    c.beginPath();
    c.arc(128, 128, 84, 0, Math.PI * 2);
    c.stroke();
    // main au centre : paume + doigts en pastilles
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.arc(128, 142, 34, 0, Math.PI * 2);
    c.fill();
    for (const [x, y, r] of [[92, 98, 11], [112, 82, 11], [134, 80, 11], [154, 90, 11], [172, 118, 11]] as number[][]) {
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }
  });
}
/** Anneau lumineux (onde du tampon). */
export function texAnneau(): THREE.CanvasTexture {
  return texture("anneau", 256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 60, 128, 128, 128);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.62, "rgba(255,255,255,0)");
    g.addColorStop(0.86, "rgba(255,255,255,0.95)");
    g.addColorStop(0.95, "rgba(255,255,255,0.35)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
}
/** Station du mur du choix : disque peint légèrement plus clair, double cercle. */
export function texStation(turquoise: boolean): THREE.CanvasTexture {
  return texture(`station-${turquoise ? "t" : "o"}`, 256, 256, (c) => {
    c.fillStyle = turquoise ? "#BFF2EA" : "#FFE2B4";
    c.beginPath();
    c.arc(128, 128, 122, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = turquoise ? "#0F7F86" : "#B85A12";
    c.lineWidth = 12;
    c.beginPath();
    c.arc(128, 128, 112, 0, Math.PI * 2);
    c.stroke();
    c.lineWidth = 6;
    c.beginPath();
    c.arc(128, 128, 82, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = turquoise ? "rgba(15,127,134,0.35)" : "rgba(184,90,18,0.35)";
    c.beginPath();
    c.arc(128, 140, 34, 0, Math.PI * 2);
    c.fill();
    for (const [x, y] of [[92, 96], [112, 80], [134, 78], [154, 88], [172, 116]]) {
      c.beginPath();
      c.arc(x, y, 11, 0, Math.PI * 2);
      c.fill();
    }
  });
}

// ------------------------------------------------------------------ Eau : reflets (bandes claires courtes)
export function texRides(k: number): THREE.CanvasTexture {
  return texture(`rides-${k}`, 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    let s = 17 + k * 91;
    const r = () => {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    };
    for (let i = 0; i < 70; i++) {
      const x = r() * 256;
      const y = r() * 256;
      const w = 14 + r() * 46;
      const a = 0.25 + r() * 0.6;
      c.fillStyle = `rgba(255,255,255,${a})`;
      for (const dx of [-256, 0, 256]) c.fillRect(x + dx, y, w, 2 + r() * 2);
    }
  }, true);
}

// ------------------------------------------------------------------ Enveloppe (coin de couleur : ocre ou turquoise)
export function texEnveloppe(turquoise: boolean): THREE.CanvasTexture {
  return texture(`enveloppe-${turquoise ? "t" : "o"}`, 256, 170, (c) => {
    c.fillStyle = "#F5EEDD";
    c.fillRect(0, 0, 256, 170);
    c.strokeStyle = "#C9BC9C";
    c.lineWidth = 5;
    c.strokeRect(3, 3, 250, 164);
    c.beginPath();
    c.moveTo(3, 3);
    c.lineTo(128, 96);
    c.lineTo(253, 3);
    c.stroke();
    c.fillStyle = turquoise ? "#17B7AE" : "#E0903E";
    c.beginPath();
    c.arc(128, 98, 20, 0, Math.PI * 2);
    c.fill();
    c.fillRect(186, 112, 52, 40);
  });
}
