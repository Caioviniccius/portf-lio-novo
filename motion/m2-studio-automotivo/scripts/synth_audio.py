"""
Trilha e efeitos sonoros 100% sintetizados (originais, sem amostras de terceiros → sem questão de licença).
Gera audio/musica/trilha.wav e audio/sfx/*.wav.  Uso: python3 scripts/synth_audio.py
"""
import numpy as np, wave, os

SR = 48000
OUT = os.path.join(os.path.dirname(__file__), "..", "audio")
rng = np.random.default_rng(7)

def write(path, x):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1: x = np.stack([x, x], 1)
    peak = np.max(np.abs(x)) or 1
    x = x / peak * 0.89
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())

def t_(dur): return np.arange(int(dur * SR)) / SR

def lp(x, fc):  # 1-pole low-pass (fc pode ser array)
    fc = np.broadcast_to(np.asarray(fc, float), x.shape)
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = 0.0
    for i in range(len(x)):
        s = (1 - a[i]) * x[i] + a[i] * s; y[i] = s
    return y

def lp_fast(x, fc):  # fc constante, vetorizado via scipy-like recursão em blocos (usa lp se curto)
    from math import exp
    a = exp(-2 * np.pi * fc / SR)
    # filtro IIR de 1 polo por convolução com resposta exponencial truncada
    n = int(min(len(x), SR * 5 / max(fc, 1) + 64))
    h = (1 - a) * a ** np.arange(n)
    return np.convolve(x, h)[: len(x)]

def hp_fast(x, fc): return x - lp_fast(x, fc)

def env_ad(n, a, d):
    t = np.arange(n) / SR
    return np.where(t < a, t / max(a, 1e-6), np.exp(-(t - a) / d))

def place(buf, x, at):
    i = int(at * SR)
    if i >= len(buf): return
    j = min(len(buf), i + len(x)); buf[i:j] += x[: j - i]

def note(m): return 440 * 2 ** ((m - 69) / 12)

def saw(f, t, det=0.0):
    out = 0
    for d in (-det, 0, det):
        ph = (f * (1 + d)) * t
        out = out + 2 * (ph % 1) - 1
    return out / 3

# ---------------- SFX ----------------
def sfx_impact(dur=2.6):
    t = t_(dur); f = 58 * np.exp(-t * 1.6) + 32
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2)
    click = lp_fast(rng.standard_normal(len(t)), 2500) * np.exp(-t * 40) * 0.6
    body = lp_fast(rng.standard_normal(len(t)), 300) * np.exp(-t * 6) * 0.8
    return sub * 1.0 + click + body

def sfx_whoosh(dur=1.1, bright=2400):
    t = t_(dur); e = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 2
    n = rng.standard_normal(len(t))
    x = lp_fast(hp_fast(n, 300), bright) * e
    l = x * (0.6 + 0.4 * np.linspace(-1, 1, len(t))); r = x * (0.6 - 0.4 * np.linspace(-1, 1, len(t)))
    return np.stack([l, r], 1)

def sfx_tick(f=3200, dur=0.09):
    t = t_(dur); return (np.sin(2 * np.pi * f * t) * 0.6 + lp_fast(rng.standard_normal(len(t)), 6000) * 0.4) * np.exp(-t * 90)

def sfx_drop(dur=0.9):
    t = t_(dur); f = 700 + 1400 * (1 - np.exp(-t * 25))
    plip = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 18)
    thud = np.sin(2 * np.pi * 90 * t) * np.exp(-t * 14) * 0.7
    splash = hp_fast(rng.standard_normal(len(t)), 2500) * np.exp(-t * 22) * 0.25
    return plip + thud + splash

def sfx_metal(dur=1.6, base=1180):
    t = t_(dur); ratios = [1, 2.76, 5.40, 8.93]; x = 0
    for k, r in enumerate(ratios):
        x = x + np.sin(2 * np.pi * base * r * t + k) * np.exp(-t * (3 + k * 2.5)) / (k + 1)
    return x * (1 - np.exp(-t * 400))

def sfx_shimmer(dur=1.8):
    t = t_(dur); x = 0
    for k in range(18):
        f = 2400 + 260 * k + 40 * np.sin(k * 3.1)
        x = x + np.sin(2 * np.pi * f * t + k) * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 2 * (0.5 + 0.5 * np.sin(2 * np.pi * (3 + k * 0.37) * t))
    return np.stack([x * 0.8, np.roll(x, 240)], 1) / 18

def sfx_select(dur=0.35):
    t = t_(dur); return (np.sin(2 * np.pi * 1320 * t) + 0.5 * np.sin(2 * np.pi * 1980 * t)) * env_ad(len(t), 0.003, 0.05) + sfx_tick(4200, dur) * 0.4

def sfx_logo(dur=4.0):
    t = t_(dur)
    swell = sum(np.sin(2 * np.pi * note(m) * t) for m in (50, 57, 62, 66, 69)) / 5  # Dmaj add9
    swell *= np.clip(t / 0.25, 0, 1) * np.exp(-t * 0.9)
    low = np.sin(2 * np.pi * 36.7 * t) * np.exp(-t * 2.4) * (1 - np.exp(-t * 200))
    sh = sfx_shimmer(dur)[:, 0] * 0.6
    x = swell * 0.6 + low * 0.9 + sh
    return np.stack([x, np.roll(x, 300)], 1)

# ---------------- TRILHA ----------------
def music(total=35.6, bpm=104):
    n = int(total * SR); L = np.zeros(n); R = np.zeros(n); beat = 60 / bpm
    T = np.arange(n) / SR
    # progressão Dm – Bb – F – C (2 compassos cada)
    prog = [(50, [62, 65, 69]), (46, [58, 62, 65]), (41, [57, 60, 65]), (48, [55, 60, 64])]
    def chord_at(s):
        bar = int(s / (beat * 4)); return prog[(bar // 2) % 4]
    # PAD (toda a peça, dinâmica por seção)
    pad = np.zeros(n)
    seg = int(beat * 8 * SR)
    for i0 in range(0, n, seg):
        root, ch = chord_at(i0 / SR); tt = T[i0:i0 + seg]
        p = sum(saw(note(m), tt, 0.004) for m in ch) / 3
        fade = np.minimum(1, np.minimum((tt - tt[0]) / 0.3, (tt[0] + beat * 8 - tt) / 0.3 + 0.0))
        pad[i0:i0 + seg] += p[: len(tt)] * np.clip(fade, 0, 1)
    pad_lvl = np.interp(T, [0, 2.3, 2.5, 13, 19, 25, 26, 28, 33, 35.6], [0.0, 0.35, 0.2, 0.25, 0.32, 0.32, 0.45, 0.5, 0.4, 0])
    pad = lp_fast(pad, 1400) * pad_lvl
    # SUB-BAIXO pulsando em colcheias
    bass = np.zeros(n)
    for k in range(int(total / (beat / 2))):
        s = k * beat / 2
        if s < 2.45 or (25.0 <= s < 28.2) or s > 33.2: continue
        root, _ = chord_at(s); m = root - 12 if root > 45 else root
        tt = t_(beat / 2 * 0.95)
        b = np.sin(2 * np.pi * note(m) * tt) + 0.25 * np.sin(2 * np.pi * note(m) * 2 * tt)
        place(bass, b * env_ad(len(tt), 0.004, 0.16) * (1.0 if k % 2 == 0 else 0.7), s)
    # nota grave sustentada na pausa (25–28 s)
    tt = t_(3.2); place(bass, np.sin(2 * np.pi * note(38) * tt) * np.minimum(1, tt / 0.2) * np.exp(-tt * 0.35), 25.0)
    # BATERIA
    kick = np.zeros(n); hat = np.zeros(n); rim = np.zeros(n)
    tk = t_(0.35); kf = 45 + 110 * np.exp(-tk * 30)
    K = np.sin(2 * np.pi * np.cumsum(kf) / SR) * np.exp(-tk * 9)
    th = t_(0.06); H = hp_fast(rng.standard_normal(len(th)), 7000) * np.exp(-th * 70)
    tr = t_(0.12); Rm = (np.sin(2 * np.pi * 820 * tr) * 0.5 + hp_fast(rng.standard_normal(len(tr)), 1500)) * np.exp(-tr * 45)
    for k in range(int(total / (beat / 2))):
        s = k * beat / 2
        drums_on = (2.45 <= s < 25.0) or (29.4 <= s < 33.2)
        if not drums_on: continue
        if k % 2 == 0: place(kick, K, s)
        place(hat, H * (0.5 if k % 2 == 0 else 0.85), s + (0.012 if k % 2 else 0))
        if s >= 6.2 and k % 4 == 2: place(rim, Rm, s)
    # PLUCKS em arpejo (a partir de 8 s), com eco
    pl = np.zeros(n)
    for k in range(int(total / (beat / 2))):
        s = k * beat / 2
        if s < 8.3 or (25.0 <= s < 29.4) or s > 33.0: continue
        _, ch = chord_at(s); m = ch[k % 3] + 12
        tt = t_(0.5); p = (np.sin(2 * np.pi * note(m) * tt) + 0.3 * np.sin(2 * np.pi * note(m) * 3 * tt)) * env_ad(len(tt), 0.002, 0.09)
        place(pl, p * (0.55 if s < 13 else 0.8), s)
    echo = np.zeros(n); d = int(beat * 0.75 * SR); echo[d:] = pl[:-d] * 0.38
    # textura metálica discreta a cada 2 compassos
    met = np.zeros(n)
    for k in range(int(total / (beat * 8))):
        s = k * beat * 8 + beat * 7
        if 4 < s < 24.5: place(met, sfx_metal(1.2, 1500) * 0.12, s)
    # acorde final (resolução)
    fin = np.zeros(n); tt = t_(6.0)
    ch = sum(np.sin(2 * np.pi * note(m) * tt) + 0.2 * np.sin(2 * np.pi * note(m) * 2 * tt) for m in (50, 57, 62, 66, 69, 74)) / 6
    place(fin, ch * np.minimum(1, tt / 0.6) * np.exp(-tt * 0.45) * 0.55, 29.4)
    # riser de ar antes do impacto
    tt = t_(2.3); rs = lp(rng.standard_normal(len(tt)), 300 + 5000 * (tt / 2.3) ** 2) * (tt / 2.3) ** 2 * 0.35
    riser = np.zeros(n); place(riser, rs, 0.1)
    mono = pad * 0.55 + bass * 0.55 + kick * 0.75 + rim * 0.22 + fin + riser
    L = mono + hat * 0.16 + pl * 0.16 + echo * 0.10 + met
    R = mono + np.roll(hat, 90) * 0.16 + np.roll(pl, 200) * 0.14 + np.roll(echo, 400) * 0.12 + np.roll(met, 300)
    fade = np.clip((total - T) / 0.6, 0, 1); L *= fade; R *= fade
    return np.stack([L, R], 1)

if __name__ == "__main__":
    os.makedirs(f"{OUT}/sfx", exist_ok=True); os.makedirs(f"{OUT}/musica", exist_ok=True)
    write(f"{OUT}/sfx/impacto_expansao.wav", sfx_impact())
    write(f"{OUT}/sfx/ar_transicao.wav", sfx_whoosh())
    write(f"{OUT}/sfx/ar_suave.wav", sfx_whoosh(0.8, 1400))
    write(f"{OUT}/sfx/clique_ui.wav", sfx_tick())
    write(f"{OUT}/sfx/gota.wav", sfx_drop())
    write(f"{OUT}/sfx/metal_discreto.wav", sfx_metal())
    write(f"{OUT}/sfx/brilho_polimento.wav", sfx_shimmer())
    write(f"{OUT}/sfx/selecao_interface.wav", sfx_select())
    write(f"{OUT}/sfx/assinatura_logo.wav", sfx_logo())
    write(f"{OUT}/musica/trilha.wav", music())
    print("ok")
