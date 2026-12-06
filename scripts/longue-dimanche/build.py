#!/usr/bin/env python3
"""
Vidéo longue du dimanche — « 10 règles de la ville qui ont mal tourné » (YouTube 16:9, 1920×1080, 30 i/s, H.264 + AAC).
100 % local : Pillow + numpy (cartes animées), FFmpeg (montage), voix Piper (narration.py), musique « Numbers » (src/audio/synth-numbers.ts).
Les histoires viennent des vidéos déjà rendues (videos/video-NN-*/final.mp4, 1080×1920, sous-titres incrustés) : on les place au centre d'un
cadre 16:9 (fond flouté du même plan, panneaux « règle » à gauche et à droite) et on retire seulement leur question finale (reprise à la fin).

Usage : python3 scripts/longue-dimanche/build.py <dossier_travail> <etape>
  étapes : cartes | clips | assembler | tout
"""
import json
import math
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

RACINE = Path(__file__).resolve().parents[2]
W_DIR = Path(sys.argv[1])
ETAPE = sys.argv[2] if len(sys.argv) > 2 else "tout"
PLAN = json.load(open(RACINE / "scripts/longue-dimanche/plan.json"))
NAR = json.load(open(W_DIR / "nar/minutage.json"))
SEG = W_DIR / "seg"
SEG.mkdir(parents=True, exist_ok=True)
(W_DIR / "panneaux").mkdir(exist_ok=True)
SFX = RACINE / "video/public/sfx/numbers"
W, H, FPS = 1920, 1080, 30
POLICE = "/usr/share/fonts/opentype/inter/Inter-Black.otf"
ACC = {10: (255, 176, 48), 9: (120, 230, 130), 8: (255, 96, 96), 7: (120, 200, 255), 6: (255, 120, 200),
       5: (190, 240, 80), 4: (255, 150, 60), 3: (160, 150, 255), 2: (80, 230, 220), 1: (255, 214, 60)}
BLANC = (255, 255, 255)
NUIT = (14, 8, 34)


def police(t):
    return ImageFont.truetype(POLICE, int(t))


def run(cmd, **kw):
    subprocess.run(cmd, check=True, **kw)


def duree(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)], capture_output=True, text=True).stdout)


def onset(path, seuil=0.02):
    """Premier instant sonore d'un fichier (s)."""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "s16le", "-ac", "1", "-ar", "16000", "-"], capture_output=True).stdout
    a = np.abs(np.frombuffer(raw, np.int16).astype(np.float32)) / 32768
    i = np.argmax(a > seuil)
    return i / 16000


def ease_out_back(x):
    x = min(1, max(0, x))
    c1, c3 = 1.70158, 2.70158
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2


def ease(x):
    x = min(1, max(0, x))
    return x * x * (3 - 2 * x)


# ---------------------------------------------------------------- décor : dégradé, skyline en blocs, braises
def degrade(acc, glow_xy=(960, 760), force=0.55):
    y = np.linspace(0, 1, H, dtype=np.float32)[:, None, None]
    haut, bas = np.array([12, 7, 34], np.float32), np.array([62, 20, 56], np.float32)
    img = haut * (1 - y) + bas * y
    img = np.broadcast_to(img, (H, W, 3)).copy()
    xx, yy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
    d = np.clip(1 - np.hypot((xx - glow_xy[0]) / 1100, (yy - glow_xy[1]) / 700), 0, 1) ** 1.7
    img += d[..., None] * np.array(acc, np.float32) * force * 0.55
    return np.clip(img, 0, 255).astype(np.uint8)


def skyline(seed, largeur, base_y, hmin, hmax, couleur, fenetres, acc):
    rng = np.random.default_rng(seed)
    im = Image.new("RGBA", (largeur, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    x = -40
    while x < largeur:
        w = int(rng.integers(90, 210))
        h = int(rng.integers(hmin, hmax))
        d.rectangle([x, base_y - h, x + w, H], fill=couleur)
        if fenetres:
            for wy in range(base_y - h + 24, base_y - 20, 46):
                for wx in range(x + 16, x + w - 22, 38):
                    if rng.random() < 0.28:
                        c = (255, 220, 120, 230) if rng.random() < 0.8 else (*acc, 230)
                        d.rectangle([wx, wy, wx + 16, wy + 24], fill=c)
        x += w + int(rng.integers(0, 14))
    return im


class Decor:
    def __init__(self, n, acc, glow=(960, 760)):
        self.acc = acc
        self.base = Image.fromarray(degrade(acc, glow)).convert("RGBA")
        self.l1 = skyline(n * 7 + 1, W * 2, 880, 120, 330, (30, 14, 52, 255), False, acc)
        self.l2 = skyline(n * 7 + 2, W * 2, 960, 140, 420, (18, 8, 34, 255), True, acc)
        rng = np.random.default_rng(n + 100)
        self.braises = [(rng.random() * W, rng.random() * H, 30 + rng.random() * 90, 3 + rng.random() * 5, rng.random() * 6.28) for _ in range(46)]

    def image(self, t):
        im = self.base.copy()
        o1 = int((t * 14) % W)
        o2 = int((t * 30) % W)
        im.alpha_composite(self.l1.crop((o1, 0, o1 + W, H)))
        im.alpha_composite(self.l2.crop((o2, 0, o2 + W, H)))
        ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(ov)
        for (x, y, v, r, ph) in self.braises:
            yy = (y - v * t) % H
            xx = x + 16 * math.sin(t * 1.3 + ph)
            a = int(150 + 90 * math.sin(t * 3 + ph))
            d.ellipse([xx - r, yy - r, xx + r, yy + r], fill=(*self.acc, max(40, min(255, a))))
        im.alpha_composite(ov.filter(ImageFilter.GaussianBlur(1.2)))
        return im


# ---------------------------------------------------------------- texte
def texte_sprite(txt, taille, fill, contour=10, contour_fill=(14, 6, 24), glow=None, glow_r=24):
    f = police(taille)
    bb = f.getbbox(txt, stroke_width=contour)
    pad = glow_r * 2 + 10
    im = Image.new("RGBA", (bb[2] - bb[0] + pad * 2, bb[3] - bb[1] + pad * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if glow:
        g = Image.new("RGBA", im.size, (0, 0, 0, 0))
        ImageDraw.Draw(g).text((pad - bb[0], pad - bb[1]), txt, font=f, fill=(*glow, 255), stroke_width=contour + 6, stroke_fill=(*glow, 255))
        g = g.filter(ImageFilter.GaussianBlur(glow_r))
        g.putalpha(g.getchannel("A").point(lambda v: min(255, int(v * 1.3))))
        im.alpha_composite(g)
    d.text((pad - bb[0], pad - bb[1]), txt, font=f, fill=fill, stroke_width=contour, stroke_fill=contour_fill)
    return im


def coller_centre(im, spr, cx, cy, echelle=1.0, angle=0.0, alpha=1.0):
    if echelle != 1.0:
        spr = spr.resize((max(1, int(spr.width * echelle)), max(1, int(spr.height * echelle))), Image.BILINEAR)
    if angle:
        spr = spr.rotate(angle, resample=Image.BILINEAR, expand=True)
    if alpha < 1.0:
        spr = spr.copy()
        spr.putalpha(spr.getchannel("A").point(lambda v: int(v * alpha)))
    im.alpha_composite(spr, (int(cx - spr.width / 2), int(cy - spr.height / 2)))


def decouper_phrases(mots):
    phrases, cur = [], []
    for i, m in enumerate(mots):
        cur.append(i)
        if m["texte"][-1:] in ".!?…" and len(cur) > 0:
            phrases.append(cur)
            cur = []
    if cur:
        phrases.append(cur)
    return phrases


class Legende:
    """Sous-titre mot à mot (mot courant en couleur d'accent), une phrase à la fois, 2 lignes max."""
    def __init__(self, mots, decal, acc, taille=62, largeur_max=1560, y=930):
        self.mots, self.acc, self.y = mots, acc, y
        self.f = police(taille)
        self.deb = [m["debut"] + decal for m in mots]
        self.fin = [m["fin"] + decal for m in mots]
        self.phrases = decouper_phrases(mots)
        self.lignes = []  # par phrase : liste de lignes (liste d'indices)
        esp = self.f.getlength(" ")
        for ph in self.phrases:
            lignes, cur, w = [], [], 0
            for i in ph:
                lw = self.f.getlength(mots[i]["texte"])
                if cur and w + esp + lw > largeur_max:
                    lignes.append(cur)
                    cur, w = [], 0
                cur.append(i)
                w += (esp if len(cur) > 1 else 0) + lw
            lignes.append(cur)
            self.lignes.append(lignes)
        self.esp = esp

    def dessiner(self, im, t):
        # phrase courante : la dernière dont le premier mot a commencé
        k = 0
        for j, ph in enumerate(self.phrases):
            if t >= self.deb[ph[0]] - 0.05:
                k = j
        if t < self.deb[0] - 0.05:
            return
        cur = next((i for i in range(len(self.mots)) if self.deb[i] <= t < (self.deb[i + 1] if i + 1 < len(self.mots) else 99)), None)
        d = ImageDraw.Draw(im)
        lignes = self.lignes[k]
        h = self.f.size * 1.25
        y0 = self.y - (len(lignes) - 1) * h / 2
        for li, ligne in enumerate(lignes):
            lw = sum(self.f.getlength(self.mots[i]["texte"]) for i in ligne) + self.esp * (len(ligne) - 1)
            x = (W - lw) / 2
            for i in ligne:
                col = self.acc if i == cur else BLANC
                d.text((x, y0 + li * h), self.mots[i]["texte"], font=self.f, fill=col, stroke_width=9, stroke_fill=(10, 4, 18), anchor="lm")
                x += self.f.getlength(self.mots[i]["texte"]) + self.esp


# ---------------------------------------------------------------- encodage d'un segment image par image
def encoder_segment(nom, nb, rendre, audio_cmd):
    sortie = SEG / f"{nom}.mp4"
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", *audio_cmd["entrees"],
           "-filter_complex", audio_cmd["filtre"], "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-pix_fmt", "yuv420p",
           "-r", str(FPS), "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2", "-t", f"{nb / FPS:.4f}", str(sortie)]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for i in range(nb):
        im = rendre(i / FPS)
        p.stdin.write(np.asarray(im.convert("RGB")).tobytes())
    p.stdin.close()
    if p.wait() != 0:
        raise RuntimeError(f"encodage {nom}")
    return sortie


def decalage_voix(nom):
    """Écart entre le minutage de Piper et la voix traitée (loudnorm + atempo)."""
    brut = W_DIR / "nar" / f"{nom}-brut.wav"
    trait = W_DIR / "nar" / f"{nom}.wav"
    return onset(trait) - onset(brut) / 1.08


def audio_carte(nom, t_voix, nb, hit=True):
    d = nb / FPS
    entrees = ["-i", str(W_DIR / "nar" / f"{nom}.wav"), "-i", str(SFX / "coup-basse.wav")]
    filtre = (f"[2:a]volume=0.55,aresample=48000,pan=stereo|c0=c0|c1=c0[h];"
              f"[1:a]adelay={int(t_voix * 1000)}|{int(t_voix * 1000)},apad[v];"
              f"[v][h]amix=inputs=2:normalize=0:duration=longest,atrim=0:{d:.3f},afade=in:st=0:d=0.02[a]")
    if not hit:
        filtre = f"[1:a]adelay={int(t_voix * 1000)}|{int(t_voix * 1000)},apad,atrim=0:{d:.3f}[a]"
    return {"entrees": entrees, "filtre": filtre}


# ---------------------------------------------------------------- cartes de compte à rebours
def carte_regle(r):
    n = r["n"]
    nom = f"lien{n:02d}"
    acc = ACC[n]
    t_voix = 0.30
    dec = t_voix + decalage_voix(nom)
    nb = int(round((NAR[nom]["duree"] + t_voix + 0.35) * FPS))
    decor = Decor(n, acc, (620, 640))
    num = texte_sprite(str(n), 760 if n < 10 else 640, acc, contour=22, glow=acc, glow_r=34)
    label = texte_sprite("RÈGLE N°", 92, BLANC, contour=10)
    titre = texte_sprite(r["titre"].upper(), 84, BLANC, contour=10)
    # titre sur 1 à 3 lignes, largeur maximale 780 px, centré à droite du chiffre
    f_t = police(88)
    lignes_t = retour_ligne(r["titre"].upper(), f_t, 780)
    spr_t = []
    for l in lignes_t:
        sp = texte_sprite(l, 88, BLANC, contour=10)
        if sp.width > 900:
            sp = sp.resize((900, int(sp.height * 900 / sp.width)), Image.LANCZOS)
        spr_t.append(sp)
    leg = Legende(NAR[nom]["mots"], dec, acc)

    def rendre(t):
        im = decor.image(t)
        p = ease_out_back(t / 0.42)
        coller_centre(im, num, 560, 560, echelle=0.35 + 0.65 * p, angle=(1 - ease(t / 0.42)) * -6, alpha=min(1, t / 0.12))
        coller_centre(im, label, 560, 135, alpha=min(1, t / 0.2))
        ty = 480 - (len(spr_t) - 1) * 70
        for k, s in enumerate(spr_t):
            q = ease((t - 0.25 - 0.1 * k) / 0.35)
            coller_centre(im, s, 1440 + (1 - q) * 120, ty + k * 140, alpha=q)
        leg.dessiner(im, t)
        # compte à rebours : dix blocs en bas à gauche
        d = ImageDraw.Draw(im)
        for k in range(10, 0, -1):
            x = 90 + (10 - k) * 52
            c = ACC[k] if k >= n else (60, 50, 90)
            d.rectangle([x, 1010, x + 38, 1040], fill=c, outline=(10, 4, 18), width=3)
        return im

    return encoder_segment(nom, nb, rendre, audio_carte(nom, t_voix, nb))


def carte_intro():
    nom = "intro"
    acc = ACC[1]
    t_voix = 0.12
    dec = t_voix + decalage_voix(nom)
    nb = int(round((NAR[nom]["duree"] + t_voix + 0.6) * FPS))
    decor = Decor(1, acc, (1500, 600))
    def tenir(spr, largeur=1150):
        return spr if spr.width <= largeur else spr.resize((largeur, int(spr.height * largeur / spr.width)), Image.LANCZOS)
    l1 = tenir(texte_sprite("10 RÈGLES", 230, acc, contour=16, glow=acc, glow_r=30))
    l2 = tenir(texte_sprite("DE LA VILLE", 120, BLANC, contour=12))
    l3 = tenir(texte_sprite("QUI ONT MAL TOURNÉ", 118, BLANC, contour=12))
    leg = Legende(NAR[nom]["mots"], dec, acc)
    rng = np.random.default_rng(31)

    def porte(im, t):
        d = ImageDraw.Draw(im)
        x0, y0, w, h = 1340, 250, 360, 600
        lueur = 0.75 + 0.25 * math.sin(t * 7) * (0.5 + 0.5 * math.sin(t * 2.3))
        # lumière sous la porte
        sol = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(sol).polygon([(x0 + 20, y0 + h), (x0 + w - 20, y0 + h), (x0 + w + 160, y0 + h + 120), (x0 - 160, y0 + h + 120)], fill=(255, 210, 110, int(120 * lueur)))
        im.alpha_composite(sol.filter(ImageFilter.GaussianBlur(26)))
        d.rectangle([x0 - 24, y0 - 24, x0 + w + 24, y0 + h], fill=(70, 40, 20))
        d.rectangle([x0, y0, x0 + w, y0 + h], fill=(120, 66, 34))
        for (a, b) in ((30, 40), (30, 330)):
            d.rectangle([x0 + a, y0 + b, x0 + w - a, y0 + b + 240], outline=(86, 46, 24), width=10)
        d.rectangle([x0 + w - 70, y0 + 300, x0 + w - 44, y0 + 322], fill=(240, 200, 90))
        # plaque « 31 »
        pl = texte_sprite("31", 120, (255, 226, 130), contour=8, contour_fill=(90, 50, 10), glow=(255, 190, 60), glow_r=26)
        coller_centre(im, pl, x0 + w / 2, y0 + 120, alpha=0.8 + 0.2 * lueur)

    def rendre(t):
        im = decor.image(t)
        porte(im, t)
        for k, (s, y) in enumerate(((l1, 330), (l2, 560), (l3, 700))):
            q = ease((t - 0.1 - 0.12 * k) / 0.45)
            coller_centre(im, s, 690 - (1 - q) * 500, y, alpha=q)
        leg.dessiner(im, t)
        return im

    return encoder_segment(nom, nb, rendre, audio_carte(nom, t_voix, nb, hit=False) | {})


def carte_outro():
    nom = "outro"
    acc = ACC[10]
    t_voix = 0.35
    dec = t_voix + decalage_voix(nom)
    nb = int(round((NAR[nom]["duree"] + t_voix + 1.4) * FPS))
    decor = Decor(5, acc, (960, 560))
    titre = texte_sprite("ET TOI ?", 250, acc, contour=18, glow=acc, glow_r=30)
    bouton = texte_sprite("ABONNE-TOI", 110, (255, 255, 255), contour=10)
    mots = NAR[nom]["mots"]
    t_abo = next((m["debut"] + dec for m in mots if m["texte"].lower().startswith("abonne")), 5.0)
    leg = Legende(mots, dec, acc)

    def rendre(t):
        im = decor.image(t)
        q = ease_out_back(t / 0.5)
        coller_centre(im, titre, 960, 190, echelle=0.4 + 0.6 * q, alpha=min(1, t / 0.15))
        d = ImageDraw.Draw(im)
        # échelle des dix règles (blocs de hauteur croissante, 10 → 1)
        for k in range(10, 0, -1):
            i = 10 - k
            x = 330 + i * 130
            h = 50 + i * 20
            a = ease((t - 0.35 - 0.06 * i) / 0.3)
            y1 = 850
            d.rectangle([x, y1 - h * a, x + 104, y1], fill=ACC[k], outline=(10, 4, 18), width=5)
            if a > 0.9:
                s = texte_sprite(str(k), 52, (20, 8, 34), contour=0, contour_fill=(0, 0, 0), glow=None, glow_r=1)
                coller_centre(im, s, x + 52, y1 - 36)
        if t >= t_abo - 0.1:
            p = ease_out_back((t - (t_abo - 0.1)) / 0.35)
            bt = Image.new("RGBA", (bouton.width + 120, bouton.height + 50), (0, 0, 0, 0))
            ImageDraw.Draw(bt).rounded_rectangle([0, 0, bt.width - 1, bt.height - 1], radius=36, fill=(225, 36, 48, 255), outline=(10, 4, 18, 255), width=7)
            bt.alpha_composite(bouton, (60, 25))
            coller_centre(im, bt, 960, 450, echelle=max(0.05, p))
        leg.dessiner(im, t)
        # fondu de sortie vers la nuit
        f = max(0.0, (t - (nb / FPS - 0.5)) / 0.5)
        if f > 0:
            im = Image.blend(im.convert("RGB"), Image.new("RGB", (W, H), NUIT), f)
        return im

    return encoder_segment(nom, nb, rendre, audio_carte(nom, t_voix, nb, hit=False))


# ---------------------------------------------------------------- panneaux gauche/droite des histoires
def retour_ligne(txt, f, largeur):
    mots, lignes, cur = txt.split(), [], ""
    for m in mots:
        t = (cur + " " + m).strip()
        if f.getlength(t) > largeur and cur:
            lignes.append(cur)
            cur = m
        else:
            cur = t
    lignes.append(cur)
    return lignes


def panneau(r):
    n, acc = r["n"], ACC[r["n"]]
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    # voiles sombres sur les deux côtés (dégradés vers le centre)
    v = np.zeros((H, W, 4), np.uint8)
    xs = np.arange(W)
    g = np.clip(1 - np.abs(xs - 960) / 960.0, 0, 1)
    g = np.where(np.abs(xs - 960) > 304, 0.78, 0.0) * np.clip((np.abs(xs - 960) - 304) / 140.0, 0, 1)
    v[..., 0], v[..., 1], v[..., 2] = 8, 4, 20
    v[..., 3] = (g * 255).astype(np.uint8)[None, :]
    im = Image.fromarray(v, "RGBA")
    # gauche : RÈGLE N° + gros numéro
    im.alpha_composite(texte_sprite("RÈGLE N°", 62, BLANC, contour=8), (150, 120))
    num = texte_sprite(str(n), 420 if n < 10 else 360, acc, contour=16, glow=acc, glow_r=26)
    coller_centre(im, num, 330, 520)
    # droite : la règle
    f = police(50)
    lignes = retour_ligne(r["regle"], f, 520)
    d = ImageDraw.Draw(im)
    eti = texte_sprite("LA RÈGLE", 40, acc, contour=6)
    im.alpha_composite(eti, (1290, 200))
    y = 330
    for l in lignes[:7]:
        d.text((1300, y), l, font=f, fill=BLANC, stroke_width=7, stroke_fill=(10, 4, 18))
        y += 68
    # progression : dix blocs, la règle en cours en couleur
    for k in range(10, 0, -1):
        x = 96 + (10 - k) * 52
        c = acc if k == n else ((ACC[k] if k > n else (70, 60, 100)))
        d.rectangle([x, 990, x + 38, 1022], fill=c, outline=(10, 4, 18), width=3)
    out = W_DIR / "panneaux" / f"p{n:02d}.png"
    im.save(out)
    return out


def segment_histoire(r):
    n = r["n"]
    src = RACINE / "videos" / r["src"] / "final.mp4"
    d = r["fin_phrase_avant_question"] + 0.4
    pn = panneau(r)
    sortie = SEG / f"clip{n:02d}.mp4"
    fc = (f"[0:v]split[a][b];"
          f"[a]scale=640:1138:flags=bilinear,crop=640:360:0:260,gblur=sigma=14,scale=1920:1080:flags=bilinear,eq=brightness=-0.22:saturation=1.15[bg];"
          f"[b]scale=608:1080:flags=lanczos[fg];"
          f"[1:v]format=rgba,fade=in:st=0:d=0.3:alpha=1[pn];"
          f"[bg][pn]overlay=0:0[t];"
          f"[t][fg]overlay=656:0,fade=in:st=0:d=0.12,fade=out:st={d - 0.28:.3f}:d=0.28,format=yuv420p[v];"
          f"[0:a]aresample=48000,afade=in:st=0:d=0.03,afade=out:st={d - 0.3:.3f}:d=0.3,apad,atrim=0:{d:.3f}[a]")
    run(["ffmpeg", "-v", "error", "-y", "-t", f"{d:.3f}", "-i", str(src), "-loop", "1", "-framerate", "30", "-t", f"{d:.3f}", "-i", str(pn),
         "-filter_complex", fc, "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-r", str(FPS),
         "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2", "-t", f"{d:.3f}", str(sortie)])
    return sortie


if __name__ == "__main__":
    if ETAPE == "regles":
        for r in PLAN["regles"]:
            carte_regle(r)
            print("carte", r["n"], flush=True)
    if ETAPE == "test":
        r4 = next(x for x in PLAN["regles"] if x["n"] == 4)
        carte_regle(r4)
        segment_histoire(r4)
        carte_intro()
        carte_outro()
    if ETAPE in ("cartes", "tout"):
        carte_intro()
        carte_outro()
        for r in PLAN["regles"]:
            carte_regle(r)
            print("carte", r["n"], flush=True)
    if ETAPE in ("clips", "tout"):
        for r in PLAN["regles"]:
            segment_histoire(r)
            print("clip", r["n"], flush=True)
