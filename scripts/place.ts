/**
 * File d'attente des petits outils (croquis, détecteur de physique, boîtes trop fines) : trois à la fois au plus sur toute la machine.
 * Mesuré le 23 décembre : à quinze agents, sept croquis et cinq détecteurs tournaient ensemble, prenaient 4 Go et faisaient tuer les pages du rendu complet.
 * On attend AVANT de charger Three.js et les mondes (une attente ne coûte presque rien). Si la mémoire manque quand même, c'est l'outil qui cède, pas le rendu : il suffit de le relancer.
 */
import fs from "node:fs";
import os from "node:os";

const DOSSIER = "/tmp/places-outils", PLACES = 3;
const vivant = (pid: number) => { try { process.kill(pid, 0); return true; } catch { return false; } };

export async function prendrePlace(): Promise<void> {
  os.setPriority(1); // le rendu complet (−8) garde la priorité ; à 8, un croquis n’avait plus que 4 % d’un cœur et les décors n’avançaient plus
  try { fs.writeFileSync("/proc/self/oom_score_adj", "800"); } catch { /* hors Linux */ }
  fs.mkdirSync(DOSSIER, { recursive: true });
  for (let tour = 0; ; tour++) {
    for (let i = 0; i < PLACES; i++) {
      const f = `${DOSSIER}/${i}`;
      try {
        fs.writeFileSync(f, String(process.pid), { flag: "wx" });
        process.on("exit", () => { try { if (fs.readFileSync(f, "utf8") === String(process.pid)) fs.unlinkSync(f); } catch { /* déjà rendue */ } });
        for (const s of ["SIGINT", "SIGTERM", "SIGHUP"] as const) process.on(s, () => process.exit(130));
        return;
      } catch { /* place prise : la libérer si son occupant n'existe plus */ }
      try { const p = fs.readFileSync(f, "utf8"); if (p && !vivant(Number(p)) && fs.readFileSync(f, "utf8") === p) fs.unlinkSync(f); } catch { /* rendue entre-temps */ }
    }
    if (tour === 20) console.error("file d'attente des outils : trois croquis ou détecteurs tournent déjà, le tien passe juste après");
    await new Promise((r) => setTimeout(r, 250 + Math.random() * 250));
  }
}
