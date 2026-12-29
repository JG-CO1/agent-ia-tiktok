"""Halo, contraste, vignette et grain : python3 finition.py <dossier d'images> <dossier de sortie> <largeur> [image,…]"""
import glob, os, sys
import cv2, numpy as np
d, s, W = sys.argv[1], sys.argv[2], int(sys.argv[3]); H = W * 16 // 9; os.makedirs(s, exist_ok=True); L = sorted(glob.glob(d + "/????.png")); L = [x for x in L if len(sys.argv) < 5 or os.path.basename(x)[:4] in sys.argv[4].split(",")]
y, x = np.mgrid[0:H, 0:W].astype(np.float32); v = (1 - .30 * np.clip(((x / W - .5) ** 2 * 1.5 + (y / H - .5) ** 2 * 1.7) * 2 - .12, 0, 1))[..., None]; cv2.setNumThreads(2)
for n in L:
    q = os.path.join(s, os.path.basename(n))
    if os.path.exists(q): continue
    a = cv2.resize(cv2.imread(n), (W, H), interpolation=cv2.INTER_LANCZOS4).astype(np.float32) / 255; a = np.clip(a, 0, 1)
    lum = a.max(2, keepdims=True); clair = a * np.clip((lum - .62) / .38, 0, 1) ** 1.4; p = cv2.resize(clair, (W // 4, H // 4), interpolation=cv2.INTER_AREA); h = sum(k * cv2.GaussianBlur(p, (0, 0), W * r / 4) for r, k in ((.006, .30), (.02, .26), (.06, .22))); a = 1 - (1 - a) * (1 - np.clip(cv2.resize(h, (W, H)), 0, 1))
    g = a.mean(2, keepdims=True); a = np.clip(g + (a - g) * 1.30, 0, 1); a = a + .62 * (a * a * (3 - 2 * a) - a); a = a * np.array([1.05, .985, 1.0], np.float32)  # léger bleu dans les ombres
    f = a + (a - cv2.GaussianBlur(a, (0, 0), W / 700)) * .35; f = f * v + np.random.default_rng(int(os.path.basename(n)[:4])).normal(0, .006, (H, W, 1)).astype(np.float32); cv2.imwrite(q, (np.clip(f, 0, 1) * 255 + .5).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 2])
