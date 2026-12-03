/**
 * « Reggae » — textures dessinées au canevas (police Inter, aucune image externe) : panneau « TRISTE = REGGAE OBLIGATOIRE », notes de musique,
 * anneaux d'ondes, affiches de concert, écran du téléphone (playlist, erreur), plaque « STATION DE RADIO », néon « ON AIR », « tristesse »
 * (petit nuage bleu au visage triste), ciel de coucher de soleil / de pluie, texte final « TON REMÈDE ? ». Tout est lisible : grandes tailles,
 * fort contraste.
 */
import * as THREE from "three";

const POLICE = `"Inter", "Inter Display", Arial, sans-serif`;
const memo = new Map<string, THREE.CanvasTexture>();
export const ROUGE = "#E2231A";
export const JAUNE = "#FFD21F";
export const VERT = "#1FA64A";

function texture(cle: string, w: number, h: number, dessin: (c: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  let t = memo.get(cle);
  if (!t) {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    dessin(cv.getContext("2d")!);
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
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
/** Taille de police telle que `texte` tienne dans `max` pixels. */
function ajuste(c: CanvasRenderingContext2D, texte: string, max: number, base: number, graisse = 900): number {
  c.font = `${graisse} ${base}px ${POLICE}`;
  const w = c.measureText(texte).width;
  return w > max ? Math.floor((base * max) / w) : base;
}
const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
function bandesRasta(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const k = h / 3;
  c.fillStyle = ROUGE;
  c.fillRect(x, y, w, k);
  c.fillStyle = JAUNE;
  c.fillRect(x, y + k, w, k);
  c.fillStyle = VERT;
  c.fillRect(x, y + 2 * k, w, k);
}

/** Panneau de la rue : « TRISTE = REGGAE » puis « OBLIGATOIRE » sur bandeau rouge. 18 : 7. */
export function texPanneau(): THREE.CanvasTexture {
  return texture("panneau", 1800, 700, (c) => {
    c.fillStyle = "#14100C";
    rr(c, 0, 0, 1800, 700, 40);
    c.fill();
    bandesRasta(c, 24, 24, 1752, 40);
    bandesRasta(c, 24, 636, 1752, 40);
    c.textBaseline = "middle";
    c.textAlign = "left";
    const parts: Array<[string, string]> = [["TRISTE", JAUNE], [" = ", "#FFFFFF"], ["REGGAE", "#3DE06A"]];
    const taille = ajuste(c, "TRISTE = REGGAE", 1600, 210);
    c.font = `900 ${taille}px ${POLICE}`;
    const total = parts.reduce((s, [t]) => s + c.measureText(t).width, 0);
    let x = (1800 - total) / 2;
    for (const [t, col] of parts) {
      c.fillStyle = col;
      c.fillText(t, x, 270);
      x += c.measureText(t).width;
    }
    c.fillStyle = ROUGE;
    rr(c, 150, 410, 1500, 190, 30);
    c.fill();
    c.fillStyle = "#FFFFFF";
    c.textAlign = "center";
    c.font = `900 ${ajuste(c, "OBLIGATOIRE", 1380, 170)}px ${POLICE}`;
    c.fillText("OBLIGATOIRE", 900, 508);
  });
}

/** Note de musique blanche (teintée par la couleur du matériau) : variantes 0 (croche), 1 (deux croches liées), 2 (noire). */
export function texNote(v: number): THREE.CanvasTexture {
  return texture(`note${v % 3}`, 128, 128, (c) => {
    c.fillStyle = "#FFFFFF";
    c.strokeStyle = "#FFFFFF";
    c.lineCap = "round";
    const tete = (x: number, y: number) => {
      c.save();
      c.translate(x, y);
      c.rotate(-0.4);
      c.beginPath();
      c.ellipse(0, 0, 17, 12, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    };
    if (v % 3 === 1) {
      tete(38, 98);
      tete(92, 86);
      c.lineWidth = 8;
      c.beginPath();
      c.moveTo(52, 94);
      c.lineTo(52, 30);
      c.moveTo(106, 82);
      c.lineTo(106, 20);
      c.stroke();
      c.beginPath();
      c.moveTo(48, 28);
      c.lineTo(110, 14);
      c.lineTo(110, 34);
      c.lineTo(48, 48);
      c.closePath();
      c.fill();
    } else {
      tete(48, 98);
      c.lineWidth = 9;
      c.beginPath();
      c.moveTo(62, 94);
      c.lineTo(62, 20);
      c.stroke();
      if (v % 3 === 0) {
        c.beginPath();
        c.moveTo(62, 20);
        c.quadraticCurveTo(100, 34, 92, 74);
        c.quadraticCurveTo(92, 46, 62, 42);
        c.closePath();
        c.fill();
      }
    }
  });
}

/** Anneau doux (onde sonore) : blanc, bord net fin et halo. */
export function texAnneau(): THREE.CanvasTexture {
  return texture("anneau", 256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 70, 128, 128, 126);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.55, "rgba(255,255,255,0.85)");
    g.addColorStop(0.72, "rgba(255,255,255,1)");
    g.addColorStop(0.86, "rgba(255,255,255,0.4)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
}

/** Tristesse : petit nuage bleu pâle au visage triste (yeux, bouche tombante, larme). */
export function texTristesse(): THREE.CanvasTexture {
  return texture("tristesse", 256, 256, (c) => {
    c.fillStyle = "#9CC4F2";
    for (const [x, y, r] of [[90, 140, 60], [150, 120, 70], [190, 150, 52], [128, 170, 66], [70, 168, 44]] as Array<[number, number, number]>) {
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = "#1E2F5C";
    c.beginPath();
    c.ellipse(104, 140, 9, 14, 0, 0, Math.PI * 2);
    c.ellipse(152, 140, 9, 14, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#1E2F5C";
    c.lineWidth = 8;
    c.lineCap = "round";
    c.beginPath();
    c.arc(128, 196, 22, Math.PI * 1.15, Math.PI * 1.85);
    c.stroke();
    c.beginPath();
    c.moveTo(90, 118);
    c.lineTo(116, 126);
    c.moveTo(166, 118);
    c.lineTo(140, 126);
    c.stroke();
    c.fillStyle = "#EAF4FF";
    c.beginPath();
    c.moveTo(165, 160);
    c.quadraticCurveTo(178, 182, 165, 192);
    c.quadraticCurveTo(152, 182, 165, 160);
    c.fill();
  });
}

/** Affiche de concert (portrait 5 : 7) : trois variantes colorées. */
export function texAffiche(v: number): THREE.CanvasTexture {
  const k = v % 3;
  return texture(`affiche${k}`, 500, 700, (c) => {
    const fonds = ["#1FA64A", "#E2231A", "#FFD21F"];
    c.fillStyle = fonds[k];
    c.fillRect(0, 0, 500, 700);
    c.fillStyle = "rgba(0,0,0,0.18)";
    for (let i = 0; i < 12; i++) c.fillRect(0, 30 + i * 60, 500, 22);
    c.fillStyle = "#14100C";
    rr(c, 30, 30, 440, 640, 24);
    c.fill();
    bandesRasta(c, 50, 50, 400, 36);
    c.textAlign = "center";
    c.textBaseline = "middle";
    const titres = [["SOUND", "SYSTEM"], ["REGGAE", "LIVE"], ["ONE", "LOVE"]][k];
    c.fillStyle = [JAUNE, "#FFFFFF", "#3DE06A"][k];
    c.font = `900 ${ajuste(c, titres[0], 380, 150)}px ${POLICE}`;
    c.fillText(titres[0], 250, 230);
    c.fillStyle = [ROUGE, JAUNE, ROUGE][k];
    c.font = `900 ${ajuste(c, titres[1], 380, 150)}px ${POLICE}`;
    c.fillText(titres[1], 250, 390);
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.arc(250, 540, 56, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#14100C";
    c.beginPath();
    c.arc(250, 540, 22, 0, Math.PI * 2);
    c.fill();
    bandesRasta(c, 50, 614, 400, 36);
  });
}

/** Écran du téléphone du narrateur : playlist prête (état 0) puis « lecture impossible » (état 1). Portrait ≈ 9 : 16. */
export function texTelephone(etat: 0 | 1): THREE.CanvasTexture {
  return texture(`tel${etat}`, 540, 960, (c) => {
    c.fillStyle = "#0E1A12";
    c.fillRect(0, 0, 540, 960);
    c.fillStyle = "#1FA64A";
    c.fillRect(0, 0, 540, 150);
    c.fillStyle = "#FFFFFF";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 ${ajuste(c, "MA PLAYLIST", 460, 80)}px ${POLICE}`;
    c.fillText("MA PLAYLIST", 270, 56);
    c.fillStyle = JAUNE;
    c.font = `900 ${ajuste(c, "REGGAE", 460, 70)}px ${POLICE}`;
    c.fillText("REGGAE", 270, 116);
    if (etat === 0) {
      for (let i = 0; i < 4; i++) {
        c.fillStyle = i === 0 ? "#2A6A3C" : "#1A2E22";
        rr(c, 40, 190 + i * 90, 460, 70, 14);
        c.fill();
        c.fillStyle = "#EFEFEF";
        c.textAlign = "left";
        c.font = `700 36px ${POLICE}`;
        c.fillText(["Sunset Dub", "Island Pulse", "Slow Sunday", "Roots Tonight"][i], 70, 226 + i * 90);
      }
      c.fillStyle = "#FFFFFF";
      c.beginPath();
      c.arc(270, 700, 120, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#1FA64A";
      c.beginPath();
      c.moveTo(232, 640);
      c.lineTo(232, 760);
      c.lineTo(334, 700);
      c.closePath();
      c.fill();
      c.fillStyle = "#6FA683";
      c.textAlign = "center";
      c.font = `700 40px ${POLICE}`;
      c.fillText("Appuie pour lancer", 270, 868);
    } else {
      c.fillStyle = "#2A1414";
      c.fillRect(0, 150, 540, 810);
      c.strokeStyle = "#FF4A3A";
      c.lineWidth = 14;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(60, 380);
      c.lineTo(480, 380);
      c.stroke();
      c.fillStyle = "#FF4A3A";
      c.textAlign = "center";
      c.font = `900 ${ajuste(c, "AUCUN SON", 460, 110)}px ${POLICE}`;
      c.fillText("AUCUN SON", 270, 540);
      c.fillStyle = "#FFFFFF";
      c.font = `700 44px ${POLICE}`;
      c.fillText("Lecture impossible", 270, 640);
      c.fillStyle = "#FFFFFF";
      c.beginPath();
      c.arc(270, 790, 70, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#FF4A3A";
      c.fillRect(244, 760, 18, 60);
      c.fillRect(280, 760, 18, 60);
    }
  });
}

/** Plaque émaillée de la vieille station : « STATION DE RADIO » (vert patiné, lettres crème). 2 : 1. */
export function texPlaqueRadio(): THREE.CanvasTexture {
  return texture("plaque-radio", 1024, 512, (c) => {
    c.fillStyle = "#1B3A2C";
    rr(c, 0, 0, 1024, 512, 36);
    c.fill();
    c.strokeStyle = "#E8DCB8";
    c.lineWidth = 16;
    rr(c, 22, 22, 980, 468, 26);
    c.stroke();
    for (let i = 0; i < 90; i++) {
      c.fillStyle = `rgba(20,40,30,${0.2 + alea(i) * 0.3})`;
      c.fillRect(alea(i + 2) * 1000, alea(i + 5) * 500, 6 + alea(i + 7) * 30, 3 + alea(i + 9) * 8);
    }
    c.fillStyle = "#E8DCB8";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `800 ${ajuste(c, "STATION DE", 760, 120, 800)}px ${POLICE}`;
    c.fillText("STATION DE", 512, 170);
    c.font = `900 ${ajuste(c, "RADIO", 760, 250)}px ${POLICE}`;
    c.fillStyle = "#FFE08A";
    c.fillText("RADIO", 512, 340);
    c.fillStyle = "#E8DCB8";
    c.font = `700 44px ${POLICE}`;
    c.fillText("SOUS-SOL · ACCÈS RÉSERVÉ", 512, 450);
  });
}

/** Néon rouge « ON AIR » sur boîtier noir. 3 : 1. */
export function texOnAir(): THREE.CanvasTexture {
  return texture("onair", 768, 256, (c) => {
    c.fillStyle = "#120808";
    rr(c, 0, 0, 768, 256, 30);
    c.fill();
    c.strokeStyle = "#FF3A2A";
    c.lineWidth = 12;
    c.shadowColor = "#FF3A2A";
    c.shadowBlur = 30;
    rr(c, 24, 24, 720, 208, 24);
    c.stroke();
    c.fillStyle = "#FF6A4A";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 ${ajuste(c, "ON AIR", 600, 170)}px ${POLICE}`;
    c.fillText("ON AIR", 384, 134);
  });
}

/** Texte final : « TON REMÈDE ? » (jaune, contour noir épais, filets rouge-jaune-vert). 4 : 1. */
export function texFinal(): THREE.CanvasTexture {
  return texture("final", 1600, 480, (c) => {
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineJoin = "round";
    const taille = ajuste(c, "TON REMÈDE ?", 1480, 250);
    c.font = `900 ${taille}px ${POLICE}`;
    c.strokeStyle = "#000000";
    c.lineWidth = 70;
    c.strokeText("TON REMÈDE ?", 800, 210);
    c.strokeStyle = "#FFFFFF";
    c.lineWidth = 26;
    c.strokeText("TON REMÈDE ?", 800, 210);
    const g = c.createLinearGradient(0, 80, 0, 340);
    g.addColorStop(0, "#FFF27A");
    g.addColorStop(1, "#FFB400");
    c.fillStyle = g;
    c.fillText("TON REMÈDE ?", 800, 210);
    c.fillStyle = "#000000";
    c.fillRect(250, 378, 1100, 66);
    bandesRasta(c, 262, 388, 1076, 46);
  });
}

/** Dégradé du ciel (voûte : bas = -90°, horizon au milieu, haut = +90°). */
export function texCiel(v: "couchant" | "pluie"): THREE.CanvasTexture {
  return texture(`ciel-${v}`, 4, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    if (v === "couchant") {
      g.addColorStop(0, "#5A2E8A");
      g.addColorStop(0.18, "#8E3C9E");
      g.addColorStop(0.32, "#E0508C");
      g.addColorStop(0.42, "#FF8A4A");
      g.addColorStop(0.48, "#FFC46A");
      g.addColorStop(0.5, "#FFD58A");
      g.addColorStop(1, "#FFD58A");
    } else {
      g.addColorStop(0, "#161B26");
      g.addColorStop(0.3, "#222A38");
      g.addColorStop(0.46, "#3A4658");
      g.addColorStop(0.5, "#46536A");
      g.addColorStop(1, "#46536A");
    }
    c.fillStyle = g;
    c.fillRect(0, 0, 4, 256);
  });
}

/** Petit rectangle rouge « FERMÉ » / enseigne éteinte de la boutique sous la pluie. 3 : 1. */
export function texBoutique(): THREE.CanvasTexture {
  return texture("boutique", 768, 256, (c) => {
    c.fillStyle = "#2A2E38";
    rr(c, 0, 0, 768, 256, 24);
    c.fill();
    c.fillStyle = "#5A6070";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 ${ajuste(c, "REGGAE SHOP", 700, 120)}px ${POLICE}`;
    c.fillText("REGGAE SHOP", 384, 100);
    c.fillStyle = "#6A5058";
    c.font = `800 60px ${POLICE}`;
    c.fillText("FERMÉ", 384, 200);
  });
}
