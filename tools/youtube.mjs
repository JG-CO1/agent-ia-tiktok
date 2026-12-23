// Publication sur la chaîne « Qui Est Devant ? » (@QuiEstDevant) UNIQUEMENT. Lancé par GitHub (publication-qui-est-devant.yml).
// youtube/demande.json : {"action":"lien"} | {"action":"autoriser","code_chiffre":"…"} | {"action":"publier","episodes":["ep001"]}
// L'accès est séparé de celui de la chaîne Roblox : autre fichier, autre clé dérivée. Aucun secret n'est écrit en clair.
import crypto from "node:crypto";
import fs from "node:fs";

const CHAINE = "@quiestdevant";
const RETOUR = "http://127.0.0.1:8765";
const DROITS = ["https://www.googleapis.com/auth/youtube.upload", "https://www.googleapis.com/auth/youtube.readonly"];
const F = { demande: "youtube/demande.json", lien: "youtube/lien.json", cle: "youtube/cle.json", jeton: "youtube/jeton.json.enc", publie: "youtube/publie.json" };
const id = process.env.YOUTUBE_CLIENT_ID?.trim(), secret = process.env.YOUTUBE_CLIENT_SECRET?.trim();
if (!id || !secret) throw new Error("Identifiants YouTube absents de GitHub");
const lire = (f, d) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : d);
const ecrire = (f, o) => fs.writeFileSync(f, JSON.stringify(o, null, 2) + "\n");

const cle = (usage) => crypto.scryptSync(secret, `qui-est-devant:${usage}`, 32);
const chiffrer = (usage, texte) => {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv("aes-256-gcm", cle(usage), iv);
  const e = Buffer.concat([c.update(texte, "utf8"), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), e]).toString("base64");
};
const dechiffrer = (usage, b64) => {
  const r = Buffer.from(b64, "base64"), d = crypto.createDecipheriv("aes-256-gcm", cle(usage), r.subarray(0, 12));
  d.setAuthTag(r.subarray(12, 28));
  return Buffer.concat([d.update(r.subarray(28)), d.final()]).toString("utf8");
};
const jeton = async (corps) => {
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", body: new URLSearchParams({ client_id: id, client_secret: secret, ...corps }) });
  const j = await r.json();
  if (!r.ok) throw new Error(`Google refuse : ${j.error} ${j.error_description ?? ""}`);
  return j;
};
const chaine = async (acces) => {
  const r = await fetch("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true", { headers: { Authorization: `Bearer ${acces}` } });
  const j = await r.json();
  if (!r.ok) throw new Error(`Lecture de la chaîne impossible : ${r.status} ${j.error?.message ?? ""}`);
  const c = j.items?.[0];
  return { id: c?.id, titre: c?.snippet.title, adresse: c?.snippet.customUrl?.toLowerCase() };
};
const verifier = async (acces) => {
  const c = await chaine(acces);
  if (c.adresse !== CHAINE) throw new Error(`MAUVAISE CHAÎNE : « ${c.titre} » (${c.adresse}). Rien n'est enregistré ni publié.`);
  return c;
};

async function lien() {
  const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", { modulusLength: 3072, publicKeyEncoding: { type: "spki", format: "pem" }, privateKeyEncoding: { type: "pkcs8", format: "pem" } });
  const state = crypto.randomBytes(12).toString("hex");
  ecrire(F.cle, { publique: publicKey, privee: chiffrer("cle", privateKey), state });
  ecrire(F.lien, { lien: "https://accounts.google.com/o/oauth2/v2/auth?" + new URLSearchParams({ client_id: id, redirect_uri: RETOUR, response_type: "code", scope: DROITS.join(" "), access_type: "offline", prompt: "consent select_account", state }) });
  console.log("Lien prêt");
}

async function autoriser(d) {
  const code = crypto.privateDecrypt({ key: dechiffrer("cle", lire(F.cle).privee), oaepHash: "sha256" }, Buffer.from(d.code_chiffre, "base64")).toString("utf8");
  console.log(`::add-mask::${code}`);
  const t = await jeton({ code, redirect_uri: RETOUR, grant_type: "authorization_code" });
  const manque = DROITS.filter((s) => !(t.scope ?? "").split(" ").includes(s));
  if (manque.length || !t.refresh_token) throw new Error(`Autorisation incomplète (cases non cochées ?) : ${manque.join(", ") || "pas de jeton durable"}`);
  const c = await verifier(t.access_token);
  ecrire(F.jeton, { v: 1, data: chiffrer("jeton", JSON.stringify({ refresh_token: t.refresh_token })) });
  ecrire("youtube/chaine.json", { ...c, autorisee_le: new Date().toISOString() });
  console.log(`Chaîne autorisée : ${c.titre} (${c.adresse})`);
}

async function publier(d) {
  const { refresh_token } = JSON.parse(dechiffrer("jeton", lire(F.jeton).data));
  const acces = (await jeton({ refresh_token, grant_type: "refresh_token" })).access_token;
  await verifier(acces);
  const H = { Authorization: `Bearer ${acces}` };
  const publie = lire(F.publie, {});
  for (const ep of d.episodes) {
    if (!/^ep\d{3}$/.test(ep)) throw new Error(`épisode refusé : ${ep}`);
    if (publie[ep]?.id) { console.log(`${ep} déjà en ligne : ${publie[ep].url}`); continue; }
    const m = lire(`youtube/${ep}.json`);
    // la vidéo est rangée en morceaux de 45 Mo (youtube/envoi/), retirés de la branche une fois la vidéo en ligne
    const morceaux = fs.readdirSync("youtube/envoi").filter((f) => f.startsWith(`${ep}.mp4.`)).sort();
    const video = Buffer.concat(morceaux.map((f) => fs.readFileSync(`youtube/envoi/${f}`))), mini = fs.readFileSync(`youtube/envoi/${ep}.jpg`);
    if (crypto.createHash("sha256").update(video).digest("hex") !== m.sha256) throw new Error(`${ep} : la vidéo reçue n'est pas celle contrôlée`);
    const deb = await fetch("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status", {
      method: "POST",
      headers: { ...H, "Content-Type": "application/json; charset=UTF-8", "X-Upload-Content-Type": "video/mp4", "X-Upload-Content-Length": String(video.length) },
      body: JSON.stringify({ snippet: { title: m.titre, description: m.description, tags: m.tags, categoryId: "27", defaultLanguage: "fr", defaultAudioLanguage: "fr" }, status: { privacyStatus: "public", selfDeclaredMadeForKids: false, embeddable: true } }),
    });
    if (!deb.ok) throw new Error(`${ep} : envoi refusé ${deb.status} ${(await deb.text()).slice(0, 400)}`);
    const r = await fetch(deb.headers.get("location"), { method: "PUT", headers: { ...H, "Content-Type": "video/mp4" }, body: video });
    if (!r.ok) throw new Error(`${ep} : envoi interrompu ${r.status} ${(await r.text()).slice(0, 400)}`);
    const v = await r.json();
    publie[ep] = { id: v.id, url: `https://youtube.com/shorts/${v.id}`, titre: m.titre, le: new Date().toISOString() };
    ecrire(F.publie, publie); // tout de suite : jamais deux fois la même vidéo
    const t = await fetch(`https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${v.id}`, { method: "POST", headers: { ...H, "Content-Type": "image/jpeg" }, body: mini });
    publie[ep].miniature = t.ok ? "ok" : `refusée ${t.status} ${(await t.text()).replace(/\s+/g, " ").slice(0, 200)}`;
    for (let i = 0; i < 10; i++) {
      const s = (await (await fetch(`https://www.googleapis.com/youtube/v3/videos?part=status&id=${v.id}`, { headers: H })).json()).items?.[0]?.status;
      publie[ep].statut = `${s?.privacyStatus}/${s?.uploadStatus}${s?.rejectionReason ? "/" + s.rejectionReason : ""}`;
      if (s?.uploadStatus !== "uploaded") break;
      await new Promise((ok) => setTimeout(ok, 20000));
    }
    ecrire(F.publie, publie);
    console.log(ep, JSON.stringify(publie[ep]));
    for (const f of [...morceaux, `${ep}.jpg`]) fs.unlinkSync(`youtube/envoi/${f}`);
  }
}

const d = lire(F.demande);
await { lien, autoriser, publier }[d.action](d);
