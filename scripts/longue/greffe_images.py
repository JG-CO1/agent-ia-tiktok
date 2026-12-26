#!/usr/bin/env python3
"""Remplace des images isolées (image-flash, objet qui passe devant l'objectif) dans une vidéo déjà encodée : seul le groupe d'images touché est refait, le reste de l'image et le son sont copiés.
  python3 scripts/longue/greffe_images.py <video.mp4> <liste concat des sources> <4981=4980,9794=9796,…> [--debut N] -- <options x264 de l'encodage d'origine>
4981=4980 : l'image 4981 du FILM est remplacée par l'image 4980. --debut : première image du film contenue dans la vidéo (parties). Les sources sont les rendus d'origine, dans l'ordre du film ; « - » = la vidéo elle-même (Short déjà en haute qualité).
Encodage d'origine en deux passes : l'en-tête porte une quantification de départ (pic_init_qp, ex. 39) que l'on retrouve avec « -crf 39 -qmax 25 » (qmax fixe la vraie qualité). En une passe : reprendre les mêmes options.
Refuse de coller si l'en-tête H.264, le nombre d'images ou le décodage ne sont pas exactement bons ; la vidéo n'est remplacée qu'à la fin."""
import re, subprocess, sys, tempfile, shutil
from pathlib import Path
arg = sys.argv[1:]; i = arg.index("--"); OPT = arg[i + 1:]; arg = arg[:i]
V, LISTE = arg[0], arg[1]; REMP = dict(map(int, x.split("=")) for x in arg[2].split(",")); DEB = int(arg[arg.index("--debut") + 1]) if "--debut" in arg else 0
def dit(*c): return subprocess.run(c, capture_output=True, text=True, stdin=subprocess.DEVNULL, check=True).stdout
def compte(f): return int(dit("ffprobe", "-v", "error", "-count_packets", "-select_streams", "v", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", f).strip(" ,\n"))
def entete(f): return dit("ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=extradata_hash", "-show_data_hash", "md5", "-of", "csv=p=0", f).strip(" ,\n")
W, H = map(int, dit("ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height", "-of", "csv=p=0", V).strip(" ,\n").split(",")); T = W * H * 3 // 2
SRC, n = [], 0
for f in [V] if LISTE == "-" else re.findall(r"file '([^']+)'", Path(LISTE).read_text()): k = compte(f); SRC.append((n, n + k, f)); n += k
total = compte(V)
cles = sorted({round(float(l.split(",")[0]) * 30) for l in dit("ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "packet=pts_time,flags", "-of", "csv=p=0", V).split() if ",K" in l} | {total})
def images(a, z):  # images a à z (exclue) du film, brutes, dans les couleurs du rendu
    b = b""
    for x, y, f in SRC:
        p, q = max(a, x), min(z, y)
        if p < q: b += subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{max(0, (p - x) / 30 - .001):.4f}", "-i", f, "-frames:v", str(q - p), "-f", "rawvideo", "-pix_fmt", "yuvj420p", "-"], capture_output=True, stdin=subprocess.DEVNULL, check=True).stdout
    assert len(b) == (z - a) * T, (a, z, len(b) / T); return b
D = Path(tempfile.mkdtemp(prefix="greffe-img-")); ref = SRC[0][2]
c = dict(l.split("=") for l in dit("ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=color_space,color_transfer,color_primaries", "-of", "default=nw=1", ref).split())
tag = ":".join(f"{k}={v}" for k, v in (("colorspace", c["color_space"]), ("color_trc", c["color_transfer"]), ("color_primaries", c["color_primaries"])))
P = sorted({(max(k for k in cles if k <= i - DEB), min(k for k in cles if k > i - DEB)) for i in REMP if 0 <= i - DEB < total}); assert P, "aucune image à remplacer dans cette vidéo"
but = entete(V); morceaux = {}
for a, z in P:
    b = bytearray(images(a + DEB, z + DEB))
    for i, j in REMP.items():
        if a <= i - DEB < z: b[(i - DEB - a) * T:(i - DEB - a + 1) * T] = images(j, j + 1)
    m = str(D / f"m-{a}.mp4"); subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "yuvj420p", "-s", f"{W}x{H}", "-r", "30", "-i", "-", "-vf", f"setparams=range=pc:{tag},setsar=1", *OPT, "-chroma_sample_location", "center", "-an", "-video_track_timescale", "90000", m], input=bytes(b), check=True)
    assert compte(m) == z - a, m; assert entete(m) == but, f"en-tête H.264 différent pour {a}-{z} : rien n'est collé"; morceaux[a] = m; print(f"passage {a}-{z} refait ({Path(m).stat().st_size // 1024} ko)")
bornes = sorted({x for p in P for x in p} - {0, total}); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", V, "-an", "-c", "copy", "-f", "segment", "-segment_frames", ",".join(map(str, bornes)), "-reset_timestamps", "1", "-segment_format_options", "video_track_timescale=90000", str(D / "g-%03d.mp4")], stdin=subprocess.DEVNULL, check=True)
L = []
for k, (a, z) in enumerate(zip([0] + bornes, bornes + [total])): f = morceaux.get(a) if (a, z) in P else str(D / f"g-{k:03d}.mp4"); assert compte(f) == z - a, (f, z - a); L.append(f"file '{f}'\n")
(D / "liste.txt").write_text("".join(L)); fin = str(D / "fin.mp4")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(D / "liste.txt"), "-i", V, "-map", "0:v", "-map", "1:a", "-c", "copy", "-movflags", "+faststart", fin], stdin=subprocess.DEVNULL, check=True)
assert compte(fin) == total, "nombre d'images"; e = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(max(0, bornes[0] / 30 - 3)), "-i", fin, "-map", "0:v", "-t", str((bornes[-1] - bornes[0]) / 30 + 6), "-f", "null", "-"], capture_output=True, text=True, stdin=subprocess.DEVNULL).stderr; assert not e, e[:300]
shutil.move(fin, V); shutil.rmtree(D); print(f"{V} : {len(P)} passages greffés, {total} images")
