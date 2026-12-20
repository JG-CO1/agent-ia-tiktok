/**
 * Vidéos Roblox « In This Town » -> brouillons TikTok du compte Histoire Roblox (ex-Studio Fantôme, @claudepiloteia).
 * Demande du propriétaire (19-20/12/2026) : le compte TikTok d'Ecto sert désormais aux vidéos Roblox.
 * L'application TikTok n'est pas auditée : l'API ne peut envoyer qu'en brouillon (boîte de réception de l'appli), sans
 * légende. La légende prête à copier est donc écrite dans docs/roblox.html (GitHub Pages).
 * Une entrée « dossier|chemin.mp4 » désigne une vidéo rangée hors de son dossier (lots 23 et suivants).
 * Usage : tsx scripts/brouillons-roblox.ts [nombre]   (par défaut 3 ; TikTok limite les brouillons en attente)
 * Le statut enregistré dans data/roblox-tiktok.json vient toujours d'une réponse d'API.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { uploadDraft, waitStatus } from "../src/publish/tiktok";

const BRANCHE = "claude/gifted-mendel-tvisys";
const RAW = `https://raw.githubusercontent.com/JG-CO1/agent-ia-tiktok/${BRANCHE}/`;
const CONFIG = "config/roblox-tiktok.json";
const ETAT = "data/roblox-tiktok.json";
const PAGE = "docs/roblox.html";

interface Entree { dossier: string; statut: string; publish_id?: string; legende?: string; titre?: string; envoye_le?: string; detail?: string }

function legende(txt: string): { titre: string; legende: string } {
  const ligne = (re: RegExp) => txt.match(re)?.[1]?.trim() ?? "";
  const titre = ligne(/^TITRE[^:\n]*:\s*(.+)$/m);
  let corps: string;
  const bio = txt.match(/^BIO[^:\n]*:\s*\n([\s\S]+)$/m)?.[1]?.trim();
  if (bio) corps = bio;
  else corps = [ligne(/^DESCRIPTION[^:\n]*:\s*(.+)$/m), ligne(/^HASHTAGS[^:\n]*:\s*(.+)$/m)].filter(Boolean).join("\n\n");
  corps = corps.replace(/#Shorts\b\s*/gi, "").trim();
  if (!/#roblox\b/i.test(corps)) corps += " #roblox #histoire";
  return { titre, legende: `${titre}\n\n${corps}`.slice(0, 2200) };
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function page(etat: Entree[]) {
  const cartes = etat
    .filter((e) => e.legende)
    .map((e, i) => {
      const fait = e.statut === "publie";
      return `<section class="${fait ? "fait" : ""}"><h2>${i + 1}. ${esc(e.titre ?? e.dossier)}</h2><p class="etat">${
        e.statut === "SEND_TO_USER_INBOX" ? "Dans ta boîte de réception TikTok : colle la légende et publie" : e.statut === "a_envoyer" ? "Pas encore envoyée" : esc(e.statut)
      }</p><textarea readonly id="t${i}">${esc(e.legende!)}</textarea><button onclick="navigator.clipboard.writeText(document.getElementById('t${i}').value);this.textContent='Copié ✓'">Copier la légende</button></section>`;
    })
    .join("\n");
  fs.writeFileSync(
    PAGE,
    `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Légendes TikTok — Histoire Roblox</title><style>body{font-family:system-ui,sans-serif;max-width:640px;margin:auto;padding:16px;background:#111;color:#eee}section{background:#1d1d1d;border-radius:12px;padding:12px;margin:12px 0}h2{font-size:16px;margin:0 0 6px}.etat{color:#9c9;font-size:13px;margin:0 0 8px}textarea{width:100%;height:130px;background:#000;color:#eee;border:1px solid #333;border-radius:8px;padding:8px;box-sizing:border-box}button{margin-top:8px;width:100%;padding:12px;border:0;border-radius:8px;background:#fe2c55;color:#fff;font-size:16px}</style></head><body><h1>Légendes TikTok — Histoire Roblox</h1><p>Ouvre le brouillon dans l'appli TikTok, appuie sur « Copier la légende », colle-la, puis publie.</p>${cartes}</body></html>\n`,
  );
}

async function main() {
  const n = Math.max(0, Number(process.argv[2] ?? 3));
  const ordre: string[] = JSON.parse(fs.readFileSync(CONFIG, "utf8")).ordre;
  const etat: Entree[] = fs.existsSync(ETAT) ? JSON.parse(fs.readFileSync(ETAT, "utf8")) : [];
  for (const d of ordre) if (!etat.find((e) => e.dossier === d)) etat.push({ dossier: d, statut: "a_envoyer" });
  // légendes de toutes les vidéos (pour la page), lues sur la branche de production
  for (const e of etat) {
    if (e.legende) continue;
    const r = await fetch(RAW + e.dossier.split("|")[0] + "/publication.txt");
    if (r.ok) Object.assign(e, legende(await r.text()));
  }
  let envoyes = 0;
  for (const e of etat) {
    if (envoyes >= n) break;
    if (e.statut !== "a_envoyer" && e.statut !== "ERREUR") continue;
    const tmp = path.join(os.tmpdir(), "roblox.mp4");
    try {
      const [, video] = e.dossier.split("|");
      const r = await fetch(RAW + (video ?? e.dossier + "/video_finale.mp4"));
      if (!r.ok) throw new Error(`vidéo introuvable (HTTP ${r.status})`);
      fs.writeFileSync(tmp, Buffer.from(await r.arrayBuffer()));
      const id = await uploadDraft(tmp);
      Object.assign(e, { publish_id: id, statut: "ENVOYE", envoye_le: new Date().toISOString(), detail: undefined });
      fs.writeFileSync(ETAT, JSON.stringify(etat, null, 2) + "\n"); // jamais de double envoi
      const st = await waitStatus(id);
      e.statut = st.status;
      if (st.fail_reason) e.detail = st.fail_reason;
      console.log(`${e.dossier} : ${st.status}`);
    } catch (err) {
      e.statut = "ERREUR";
      e.detail = (err as Error).message;
      console.error(`${e.dossier} : ${e.detail}`);
      if (/spam|limit|rate/i.test(e.detail)) break;
    }
    envoyes++;
  }
  fs.writeFileSync(ETAT, JSON.stringify(etat, null, 2) + "\n");
  page(etat);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
