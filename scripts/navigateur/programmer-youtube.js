// Programme des Shorts dans YouTube Studio (chaîne histoire-roblox), testé le 25/12/2026.
// Utilisation (Claude in Chrome) :
//  1. Onglet sur https://studio.youtube.com/channel/UCk8vIeEOmKWSS-qQZAV8Rgw/videos/short
//  2. AVANT TOUT : lire toutes les pages de la liste (publiées, programmées, brouillons) et exclure tout titre déjà présent.
//  3. Coller ce fichier avec javascript_tool, puis lancer, sans attendre la fin :
//     __run([["video_B_regle_27","VIDEO_B_REGLE_27.mp4","Titre exact","Bio avec \n","29 DÉC","12:00"]]); 'ok'
//  4. Relire window.__log toutes les 60 s jusqu'à « FIN » (environ 1 à 2 min par vidéo). « FAIT <date> <heure> » = programmé.
//  La miniature est posée automatiquement. Pour une vidéo déjà en ligne : page studio.youtube.com/video/<id>/edit, même champ #file-loader, puis « Enregistrer ».
//  Mois : DÉC, JANV, FÉVR, MARS, AVR, MAI, JUIN, JUIL, AOÛT, SEPT, OCT, NOV. Après une erreur, relire la liste : un brouillon a pu rester.
window.__log = "";
window.__W = (ms) => new Promise((r) => setTimeout(r, ms));
window.__v = (e) => e && e.offsetParent !== null;
window.__one = async (d, f, t, ds, j, h) => {
  const W = __W, v = __v, Q = (s) => document.querySelector(s), A = (s) => [...document.querySelectorAll(s)];
  __log += ">> " + d + " ; ";
  const r = await fetch("https://raw.githubusercontent.com/JG-CO1/agent-ia-tiktok/claude/gifted-mendel-tvisys/output/" + d + "/" + f);
  const b = await r.arrayBuffer();
  if (r.status !== 200 || b.byteLength < 2e7) throw "STOP fichier " + r.status;
  for (let k = 0; k < 6; k++) { const c = A("button").find((e) => v(e) && e.innerText.trim() === "Fermer"); if (!c) break; c.click(); await W(3000); }
  A("button").find((e) => v(e) && /^Créer$/.test((e.getAttribute("aria-label") || e.innerText || "").trim())).click();
  await W(2000);
  A("tp-yt-paper-item").find((e) => v(e) && /Importer/i.test(e.innerText)).click();
  await W(4000);
  const i = Q("ytcp-uploads-dialog input[type=file]") || Q("input[type=file]");
  const dt = new DataTransfer(); dt.items.add(new File([b], f, { type: "video/mp4" }));
  i.files = dt.files; i.dispatchEvent(new Event("change", { bubbles: true }));
  let x = []; for (let k = 0; k < 60; k++) { await W(1000); x = A("ytcp-uploads-dialog #textbox[contenteditable=true]"); if (x.length > 1) break; }
  await W(4000);
  const s = (e, val) => { e.focus(); document.execCommand("selectAll"); document.execCommand("insertText", false, val); };
  s(x[0], t); await W(500); s(x[1], ds); await W(1000);
  if (x[0].innerText.trim() !== t) throw "STOP titre";
  // Miniature verticale OBLIGATOIRE (demande de Gabriel du 25/12/2026) : output/<dossier>/miniature.jpg
  const mr = await fetch("https://raw.githubusercontent.com/JG-CO1/agent-ia-tiktok/claude/gifted-mendel-tvisys/output/" + d + "/miniature.jpg");
  const mb = await mr.arrayBuffer();
  if (mr.status !== 200 || mb.byteLength < 5e4) throw "STOP miniature " + mr.status;
  const mi = Q("ytcp-uploads-dialog ytcp-thumbnail-uploader #file-loader") || Q("ytcp-thumbnail-uploader #file-loader");
  if (!mi) throw "STOP miniature : champ introuvable";
  const md = new DataTransfer(); md.items.add(new File([mb], "miniature.jpg", { type: "image/jpeg" }));
  mi.files = md.files; mi.dispatchEvent(new Event("change", { bubbles: true })); await W(6000);
  __log += "miniature ok ; ";
  Q('tp-yt-paper-radio-button[name="VIDEO_MADE_FOR_KIDS_NOT_MFK"]').click(); await W(1500);
  for (let k = 0; k < 3; k++) { Q("#next-button").click(); await W(1800); }
  (Q("#second-container-expand-button") || Q("#schedule-radio-button")).click(); await W(1500);
  const [jj, mm] = j.split(" "), tr = () => Q("ytcp-uploads-dialog #datepicker-trigger"), ti = () => Q("ytcp-uploads-dialog ytcp-datetime-picker input");
  for (let k = 0, ok = false; k < 6 && !ok; k++) {
    if (!A(".calendar-day").some(v)) { tr().click(); await W(2500); }
    for (const m of A(".calendar-month").filter((m) => m.innerText.trim().toUpperCase().startsWith(mm))) {
      const c = [...m.querySelectorAll(".calendar-day")].find((e) => e.innerText.trim() === jj && !/disabled|invisible/.test(e.className));
      if (c) { c.click(); await W(1500); ok = tr().innerText.trim().startsWith(jj + " "); if (ok) break; }
    }
  }
  const y = ti(); y.focus(); y.select(); document.execCommand("insertText", false, h);
  y.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", keyCode: 13, bubbles: true })); y.blur(); await W(1500);
  const z = tr().innerText.trim() + " " + ti().value;
  if (!z.startsWith(jj + " ") || !z.endsWith(h)) throw "STOP date " + z;
  Q("#done-button").click(); await W(4000);
  const o = A("button").find((e) => v(e) && e.innerText.trim() === "OK"); o && o.click(); await W(5000);
  __log += "FAIT " + z + " ; ";
};
window.__run = async (l) => {
  for (const a of l) {
    let ok = false;
    for (let n = 0; n < 5 && !ok; n++) {
      try { await __one(...a); ok = true; }
      catch (e) {
        const envoye = document.querySelectorAll("ytcp-uploads-dialog #textbox[contenteditable=true]").length > 1;
        if (/STOP/.test(String(e)) || envoye) { __log += "ERREUR " + String(e).slice(0, 150); break; }
        __log += "(reprise) "; document.body.click(); await __W(5000);
      }
    }
    if (!ok) break;
  }
  __log += " FIN";
};
