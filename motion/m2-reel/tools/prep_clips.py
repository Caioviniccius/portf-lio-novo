# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy", "opencv-python-headless"]
# ///
"""Prepara os clipes do Reels da M2 a partir dos vídeos-fonte.

    uv run m2-reel/tools/prep_clips.py [nome ...]        (da pasta motion/)

Para cada trecho de CLIPS: lê os quadros do vídeo-fonte (30 fps), apaga a marca d'água do
Instagram (ícone + @perfil, que muda de lugar no vídeo) por inpainting só nos quadros em que
ela aparece, amplia para 1080x1920 (Lanczos + nitidez leve), aplica uma correção de cor discreta
e grava assets/clips/<nome>/0000.jpg... + assets/clips/index.json (fps e número de quadros).

Na tomada da equipe (LETTERS_ONLY) a marca passa por cima de pessoas: lá só os traços das letras
são apagados, para não borrar cabelo e testa.

Os retângulos da marca (RECTS) foram medidos em assets/src/wm_mask_<fonte>.png: pixels que ficam
brancos e parados ao longo do vídeo inteiro.
"""
import json
import sys
from pathlib import Path

import cv2
import numpy as np

FILM = Path(__file__).resolve().parent.parent
SRC = FILM / "assets" / "src"
OUT = FILM / "assets" / "clips"
W, H = 1080, 1920

# nome: (fonte, início s, fim s)
CLIPS = {
    "grille":     ("m2-servico", 8.00, 9.55),    # frente com reflexo dos hexágonos
    "grilleZoom": ("m2-servico", 9.62, 10.98),   # close da grade com os hexágonos
    "facade":     ("m2-servico", 0.00, 1.75),    # letreiro da fachada
    "bay":        ("m2-servico", 3.00, 7.90),    # câmera entra no box com o carro
    "ceiling":    ("inauguracao", 35.54, 37.32), # teto de hexágonos + parede de hexágonos
    "floor":      ("inauguracao", 27.75, 30.05), # boxes com faixas amarelas
    "shelf":      ("inauguracao", 30.50, 31.80), # prateleira de produtos M2
    "ceiling2":   ("inauguracao", 45.45, 47.00), # boxes e teto de hexágonos
    "applicator": ("m2-servico", 17.86, 19.20),  # aplicador no capô
    "polishWide": ("m2-servico", 11.02, 12.24),  # polimento do farol (aberto)
    "polishClose":("m2-servico", 12.30, 15.00),  # polimento do farol (close)
    "worker":     ("m2-servico", 15.06, 16.38),  # profissional com a camisa M2
    "sideWindow": ("m2-servico", 16.43, 17.80),  # vidro lateral
    "windshield": ("m2-servico", 19.26, 20.58),  # limpeza do para-brisa
    "front":      ("m2-servico", 20.63, 21.98),  # frente pronta
    "side":       ("m2-servico", 22.03, 23.50),  # lateral espelhada
    "rear":       ("m2-servico", 23.50, 25.45),  # traseira com reflexo
    "team":       ("inauguracao", 56.45, 60.00), # equipe
}

# retângulos da marca d'água (x0, y0, x1, y1) em 720x1280, medidos no mapa de frequência
# (assets/src/wm_mask_*.png): ícone e @perfil no alto à direita e no meio à esquerda.
RECTS = {
    "m2-servico": [(616, 318, 670, 370), (488, 384, 670, 409), (50, 697, 104, 753), (50, 763, 230, 786)],
    "inauguracao": [(616, 318, 670, 370), (398, 384, 670, 409), (50, 697, 104, 753), (50, 763, 272, 786)],
}


def rect_masks(src):
    out = []
    for x0, y0, x1, y1 in RECTS[src]:
        m = np.zeros((1280, 720), np.uint8)
        m[y0:y1, x0:x1] = 255
        out.append(m)
    return out


def score(frame, m):
    """Quanto da área parece marca d'água: pixels brancos, pouco saturados e mais claros que a borda."""
    hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)
    sel = m > 0
    v, s = hsv[..., 2].astype(np.float32), hsv[..., 1]
    white = ((v > 175) & (s < 70))[sel].mean()
    ring = cv2.dilate(m, np.ones((15, 15), np.uint8)) & ~m
    return white, float(np.percentile(v[sel], 97) - np.percentile(v[ring > 0], 90))


# Trechos em que a marca passa por cima de pessoas: em vez de preencher o retângulo inteiro
# (borra cabelo e testa), apaga só os traços das letras/ícone, achados quadro a quadro.
LETTERS_ONLY = {"team"}


def stroke_mask(frame, rect, pad=6):
    """Traços claros e finos dentro do retângulo (top-hat do brilho), engordados 2 px."""
    x0, y0, x1, y1 = rect
    roi = frame[y0 - pad:y1 + pad, x0 - pad:x1 + pad]
    hsv = cv2.cvtColor(roi, cv2.COLOR_BGR2HSV)
    v = hsv[..., 2]
    th = cv2.morphologyEx(v, cv2.MORPH_TOPHAT, cv2.getStructuringElement(cv2.MORPH_RECT, (9, 9)))
    m = ((th > 22) & (hsv[..., 1] < 90) & (v > 120)).astype(np.uint8) * 255
    m[:pad] = 0; m[-pad:] = 0; m[:, :pad] = 0; m[:, -pad:] = 0
    m = cv2.dilate(m, np.ones((3, 3), np.uint8), iterations=2)
    out = np.zeros(frame.shape[:2], np.uint8)
    out[y0 - pad:y1 + pad, x0 - pad:x1 + pad] = m
    return out


def clean_clip(frames, src, letters=False):
    """Apaga a marca em cada quadro em que ela aparece, com folga de 4 quadros para os lados
    (a marca entra animada: o ícone se desenha e o texto é digitado)."""
    ms = rect_masks(src)
    n = len(frames)
    hit = np.zeros((n, len(ms)), bool)
    for i, fr in enumerate(frames):
        for j, m in enumerate(ms):
            w, c = score(fr, m)
            hit[i, j] = w > 0.04 and c > 8
    # pares ícone/texto aparecem juntos
    for a, b in ((0, 1), (2, 3)):
        both = hit[:, a] | hit[:, b]
        hit[:, a] = hit[:, b] = both
    pad = hit.copy()
    for k in range(1, 5):
        pad[k:] |= hit[:-k]
        pad[:-k] |= hit[k:]
    out, count = [], 0
    if letters:
        strokes = [[stroke_mask(fr, r) if hit[i, j] or pad[i, j] else None for j, r in enumerate(RECTS[src])]
                   for i, fr in enumerate(frames)]
    for i, fr in enumerate(frames):
        mk = np.zeros((1280, 720), np.uint8)
        for j, m in enumerate(ms):
            if not pad[i, j]:
                continue
            if letters:
                # união com os quadros vizinhos: o traço não pisca
                for k in (i - 1, i, i + 1):
                    if 0 <= k < len(frames) and strokes[k][j] is not None:
                        mk |= strokes[k][j]
            else:
                mk |= m
        if mk.any():
            fr = cv2.inpaint(fr, mk, 4 if letters else 7, cv2.INPAINT_TELEA)
            count += 1
        out.append(fr)
    return out, count


def grade(img):
    x = img.astype(np.float32) / 255
    # curva em S suave + pretos um pouco mais densos, saturação 92%, realce quente nas altas
    x = np.clip((x - 0.5) * 1.08 + 0.5 - 0.012, 0, 1)
    x = x * x * (3 - 2 * x) * 0.35 + x * 0.65
    gray = x.mean(axis=2, keepdims=True)
    x = gray + (x - gray) * 0.92
    hi = np.clip((gray - 0.55) / 0.45, 0, 1)
    x[..., 2] += 0.025 * hi[..., 0]   # R
    x[..., 0] -= 0.02 * hi[..., 0]    # B
    return (np.clip(x, 0, 1) * 255 + 0.5).astype(np.uint8)


def process(name, src, a, b, index):
    cap = cv2.VideoCapture(str(SRC / f"{src}.mp4"))
    fps = cap.get(cv2.CAP_PROP_FPS)
    d = OUT / name
    d.mkdir(parents=True, exist_ok=True)
    for f in d.glob("*.jpg"):
        f.unlink()
    i0, i1 = int(round(a * fps)), int(round(b * fps))
    cap.set(cv2.CAP_PROP_POS_FRAMES, i0)
    frames = []
    for _ in range(i0, i1):
        ok, fr = cap.read()
        if not ok:
            break
        frames.append(fr)
    frames, cleaned = clean_clip(frames, src, letters=name in LETTERS_ONLY)
    for n, fr in enumerate(frames):
        big = cv2.resize(fr, (W, H), interpolation=cv2.INTER_LANCZOS4)
        blur = cv2.GaussianBlur(big, (0, 0), 1.2)
        big = cv2.addWeighted(big, 1.35, blur, -0.35, 0)
        cv2.imwrite(str(d / f"{n:04d}.jpg"), grade(big), [cv2.IMWRITE_JPEG_QUALITY, 90])
    index[name] = {"fps": fps, "n": len(frames), "src": src, "in": a, "out": b}
    print(f"{name:12s} {src:12s} {a:6.2f}-{b:6.2f}  {len(frames):3d} quadros, marca apagada em {cleaned}")


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    idx_path = OUT / "index.json"
    index = json.loads(idx_path.read_text()) if idx_path.exists() else {}
    names = sys.argv[1:] or list(CLIPS)
    for nm in names:
        process(nm, *CLIPS[nm], index)
    idx_path.write_text(json.dumps(index, indent=1))


main()
