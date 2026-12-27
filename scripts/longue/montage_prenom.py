#!/usr/bin/env python3
"""« Le Dernier Prénom » : le montage d'un épisode (images déjà rendues + voix + bruitages + musique + sous-titres d'un ou deux mots).
  python3 scripts/longue/montage_prenom.py <épisode> <sortie.mp4> [--musique funk.mp3] [--son]   (--son : refait seulement les pistes)
Chaque épisode est décrit dans prenom_ep<N>.py : SEGMENTS (vidéo muette, début, fin, dans l'ordre), VOIX [(n° de réplique, instant)], son(ep) qui pose les bruits et la musique.
Sorties : histoires/sorties/longue-prenom-ep<N>/{mixe,sans_musique}.wav, sous-titres.ass, puis la vidéo et sa jumelle _SANS_MUSIQUE (même piste image, copiée).
Règles : voix au moins 10 dB au-dessus de la musique, crêtes à -3 dBFS au plus, musique coupée avant la dernière réplique. La funk et les pistes seules ne vont jamais dans le dépôt."""
import importlib, json, subprocess, sys, wave
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent))
from synthe import SR, ajoute, ecrit, temps
from sons_prenom import limite, pluie, sonie

VOIX_DOS = Path("histoires/sorties/longue-prenom/repliques"); TEXTES = {v["n"]: v for v in json.load(open("histoires/voix/longue-prenom/voix.json"))}
COULEUR = {"mael": "FFFFFF", "elma": "A8DBFF", "minuit": "C9A2FF", "mamie": "FFE9B8", "iris": "FF9BD0"}
ff = lambda *a, **k: subprocess.run(["ffmpeg", "-v", "error", "-y", *map(str, a)], check=True, stdin=subprocess.DEVNULL, **k)


def lit(chemin):
    """Un son en mono ou stéréo, 44,1 kHz."""
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(chemin), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True, stdin=subprocess.DEVNULL).stdout; return np.frombuffer(r, "<f4").reshape(-1, 2).astype(float)


class Episode:
    """Trois pistes : bruits (« b »), air (pluie, fonds) et musique (« m »), plus les voix. `mur` = la fin de l'épisode en secondes."""
    def __init__(self, n, mod):
        self.n, self.mod = n, mod; self.D = sum(b - a for _, a, b in mod.SEGMENTS); self.N = int(round(self.D * SR)); self.T = np.arange(self.N) / SR
        self.b, self.air, self.m = (np.zeros((self.N, 2)) for _ in range(3)); self.v = np.zeros(self.N); self.dos = Path(f"histoires/sorties/longue-prenom-ep{n}"); self.dos.mkdir(parents=True, exist_ok=True)

    def _pose(self, p, x, t, g=1.0, pan=0.0):
        if np.ndim(x) == 2: [ajoute(p[:, c], x[:, c], t, g) for c in (0, 1)]; return
        a = (pan + 1) * np.pi / 4; ajoute(p[:, 0], x, t, g * np.cos(a) * 1.414); ajoute(p[:, 1], x, t, g * np.sin(a) * 1.414)
    def bruit(self, x, t, g=1.0, pan=0.0): self._pose(self.b, x, t, g, pan)
    def fond(self, x, t, g=1.0, pan=0.0): self._pose(self.air, x, t, g, pan)
    def musique(self, x, t, g=1.0, pan=0.0): self._pose(self.m, x, t, g, pan)

    def averse(self, a, b, g=.055, graine=1200):
        """La pluie, de a à b, fondue aux deux bouts."""
        d = b - a; e = np.minimum(1, np.minimum(temps(d) / .25, (d - temps(d)) / .25))
        for c in (0, 1): x = pluie(d, graine + 10 * c, c); n = min(len(x), len(e)); ajoute(self.air[:, c], x[:n] * e[:n], a, g)

    def morceau(self, F, a, z, s, g=1.0, deb=.01, fin=.05, sourd=0.0, FS=None):
        """La musique F prise à l'instant s, posée de a à z ; sourd 0-1 = « derrière la porte » (FS = la version assourdie)."""
        i, n, j = int(a * SR), int((z - a) * SR), int(s * SR); x = F[j : j + n]; x = x * (1 - sourd) + FS[j : j + n] * sourd * 1.1 if sourd else x; x = x * g; t = np.arange(len(x)) / SR
        self._pose(self.m, x * (np.minimum(1, t / deb) * np.minimum(1, np.maximum(0, (z - a - t) / fin)))[:, None], a)

    def silence(self, a, b, bas=.0, pente=.08, pistes="bam"):
        """Un vrai silence entre a et b (bas = ce qui reste)."""
        e = 1 - (1 - bas) * np.minimum(np.clip((self.T - a) / pente + 1, 0, 1), np.clip((b - self.T) / pente + 1, 0, 1))
        for k in pistes: p = {"b": self.b, "a": self.air, "m": self.m}[k]; p *= e[:, None]

    def voix(self):
        for n, t, *_ in self.mod.VOIX: x = lit(next(VOIX_DOS.glob(f"{n:02d}-*.wav"))).mean(1); r = np.sqrt((x[np.abs(x) > .02] ** 2).mean()); ajoute(self.v, x, t, .17 / r)

    def melange(self):
        """Voix devant : la musique et les bruits s'effacent dessous ; puis sonie à -14,5 LUFS et limiteur."""
        self.voix(); pas = int(.01 * SR); n = self.N // pas + 1; env = np.array([np.abs(self.v[i * pas : (i + 1) * pas]).max() if i * pas < self.N else 0 for i in range(n)]) > .015
        k = env.astype(float); att, rel = .35, .035                 # une ouverture vive, une remontée douce
        for sens in (1, -1):
            q = 0.0
            for i in range(n)[::sens]: q = max(k[i], q - (rel if sens == 1 else att)); k[i] = q
        d = np.interp(self.T, np.arange(n) * .01, k)[:, None]; v = np.stack([self.v] * 2, 1); fond = self.b * (1 - .55 * d) + self.air * (1 - .35 * d); mus = self.m * (1 - .78 * d)
        mix = v + fond + mus; g = 10 ** ((-14.5 - sonie(mix)) / 20); sans = limite((v + fond) * g); mix = limite(mix * g); ecrit(self.dos / "mixe.wav", mix, None); ecrit(self.dos / "sans_musique.wav", sans, None)
        f = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); print(f"ép. {self.n} : {self.D:.2f} s, sonie {sonie(mix):.1f} LUFS, crête {20 * np.log10(np.abs(mix).max()):.2f} dBFS ; sans musique {sonie(sans):.1f} LUFS")
        for n_, t, *_ in self.mod.VOIX:
            s = slice(int(t * SR), int((t + TEXTES[n_]["duree"]) * SR)); a = np.abs(self.v[s]) > .01; print(f"  réplique {n_:2d} à {t:6.2f} s : voix {f(self.v[s][a]):6.1f} dB, musique {f(mus[s]):6.1f}, bruits {f(fond[s]):6.1f}")

    def sous_titres(self):
        """Un ou deux mots à la fois, en bas, couleur de qui parle."""
        L = ["[Script Info]", "ScriptType: v4.00+", "PlayResX: 1920", "PlayResY: 1080", "WrapStyle: 2", "", "[V4+ Styles]", "Format: Name, Fontname, Fontsize, PrimaryColour, OutlineColour, BackColour, Bold, Alignment, BorderStyle, Outline, Shadow, MarginL, MarginR, MarginV", "Style: S,Inter Display Black,86,&H00FFFFFF,&H00140A05,&H96000000,0,2,1,7,3,60,60,44", "", "[Events]", "Format: Layer, Start, End, Style, Text"]
        h = lambda t: f"{int(t // 3600)}:{int(t // 60) % 60:02d}:{t % 60:05.2f}"; M = []
        for n, t, *_ in self.mod.VOIX:
            g = []
            for mot, a, b in TEXTES[n]["mots"]:
                if mot in "?!:;" and g: g[-1][0] += " " + mot; g[-1][2] = b; continue
                if g and len(g[-1][0].split()) < 2 and len(g[-1][0]) + len(mot) < 13 and g[-1][0][-1] not in ".,?!:" and a - g[-1][2] < .3: g[-1][0] += " " + mot; g[-1][2] = b
                else: g.append([mot, a, b])
            for i, (x, a, b) in enumerate(g): fin = min(b + .25, g[i + 1][1] if i + 1 < len(g) else b + .35); c = COULEUR[TEXTES[n]["qui"]]; M.append((t + a, t + fin, x.upper(), c))
        for a, b, x, c in M: L.append(f"Dialogue: 0,{h(a)},{h(b)},S,{{\\c&H{c[4:6]}{c[2:4]}{c[0:2]}&\\fscx112\\fscy112\\t(0,70,\\fscx100\\fscy100)}}{x}")
        p = self.dos / "sous-titres.ass"; p.write_text("\n".join(L) + "\n"); return p

    def video(self, sortie):
        """Les plages collées à l'image près, sous-titres gravés, une seule passe d'encodage ; puis la jumelle sans musique, image copiée."""
        E, F = [], []
        for i, (v, a, b) in enumerate(self.mod.SEGMENTS): E += ["-i", v]; F.append(f"[{i}:v]trim=start_frame={round(a * 30)}:end_frame={round(b * 30)},setpts=PTS-STARTPTS[v{i}]")
        k = len(self.mod.SEGMENTS); F.append("".join(f"[v{i}]" for i in range(k)) + f"concat=n={k}:v=1:a=0,fps=30,ass={self.sous_titres()}[v]")
        ff(*E, "-i", self.dos / "mixe.wav", "-filter_complex", ";".join(F), "-map", "[v]", "-map", f"{k}:a", "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-maxrate", "9.5M", "-bufsize", "19M", "-pix_fmt", "yuv420p", "-af", "volume=-1.6dB", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", sortie)
        ff("-i", sortie, "-i", self.dos / "sans_musique.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", "volume=-1.6dB", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", str(sortie).replace(".mp4", "_SANS_MUSIQUE.mp4"))


if __name__ == "__main__":
    A = sys.argv[1:]; funk = A[A.index("--musique") + 1] if "--musique" in A else None; n = int(A[0]); mod = importlib.import_module(f"prenom_ep{n}"); ep = Episode(n, mod); mod.son(ep, lit(funk) if funk else None); ep.melange()
    if "--son" not in A: ep.video(A[1])
