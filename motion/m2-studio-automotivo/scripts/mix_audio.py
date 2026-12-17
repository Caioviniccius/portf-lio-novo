"""
Mixagem final: narração (frases recortadas e posicionadas) + trilha + SFX, com ducking da trilha sob a voz.
Saídas (48 kHz estéreo, 35 s):
  python3 scripts/mix_audio.py               → public/audio/mix_sem_voz.wav  (trilha + SFX; 100% original — versão oficial)
  python3 scripts/mix_audio.py voz [arq.mp3] → public/audio/mix.wav          (com narração)
Os tempos de origem vêm do alinhamento palavra-a-palavra devolvido pelo ElevenLabs.
Para trocar a voz-guia pela versão definitiva, gere o mesmo texto, ajuste SRC (início/fim de cada frase) e rode de novo.
"""
import numpy as np, subprocess, wave, sys, os
SR = 48000; TOTAL = 35.0
ROOT = os.path.join(os.path.dirname(__file__), "..")
WITH_VO = len(sys.argv) > 1 and sys.argv[1] == "voz"
NARR = sys.argv[2] if len(sys.argv) > 2 else f"{ROOT}/audio/narracao/guia_completa.mp3"

def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)

def stretch(x, rate):  # atempo (mantém o tom)
    if abs(rate - 1) < 1e-3: return x
    import tempfile
    with tempfile.TemporaryDirectory() as d:
        save(f"{d}/a.wav", x, norm=False)
        return load_af(f"{d}/a.wav", f"atempo={rate}")

def load_af(path, af):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-af", af, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)

def save(path, x, norm=True):
    if norm:
        x = x / max(np.max(np.abs(x)), 1e-9) * 0.93
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())

def fade(x, a=0.015, b=0.06):
    n = len(x); e = np.ones(n)
    ia, ib = int(a * SR), int(b * SR)
    e[:ia] = np.linspace(0, 1, ia); e[n - ib:] = np.linspace(1, 0, ib)
    return x * e[:, None]

def place(buf, x, at, gain=1.0):
    i = int(at * SR); j = min(len(buf), i + len(x))
    buf[i:j] += x[: j - i] * gain

narr = load(NARR) if WITH_VO else None
# (início_origem, fim_origem, posição_no_vídeo, velocidade)   — cenas: S01 0 | S02 4 | S03 8 | S04 13 | S05 19 | S06 25 | S07 29
SRC = [
    (0.00, 3.40, 0.10, 1.05),   # Seu veículo merece... apenas uma lavagem?
    (3.70, 5.60, 3.25, 1.00),   # Ele merece muito mais.
    (5.94, 7.82, 5.55, 1.00),   # Cuidado em cada detalhe.
    (7.98, 10.50, 8.55, 1.00),  # Da limpeza premium ao polimento técnico.
    (13.22, 16.00, 14.10, 1.00),# Brilho, proteção e valorização.
    (10.55, 13.00, 19.75, 1.00),# Da higienização à vitrificação.
    (17.15, 19.20, 25.15, 1.00),# Porque não é apenas estética.
    (19.36, 21.40, 27.45, 1.00),# É outro nível de cuidado.
    (21.66, 24.60, 30.05, 1.00),# M2 Studio Automotivo, em Campo Formoso.
    (24.66, 25.84, 33.30, 1.00),# Agende seu horário.
]
N = int(TOTAL * SR)
vo = np.zeros((N, 2)); vo_env = np.zeros(N)
for s, e, at, rate in (SRC if WITH_VO else []):
    seg = fade(stretch(narr[int(s * SR): int(e * SR)], rate))
    place(vo, seg, at)
    i = int(at * SR); vo_env[i: i + len(seg)] = 1

music = load(f"{ROOT}/audio/musica/trilha.wav")[:N]
music = np.pad(music, ((0, N - len(music)), (0, 0)))
# ducking suave (−7 dB sob a voz), ataque/release de ~120/350 ms
k = int(0.12 * SR); env = np.convolve(vo_env, np.ones(k) / k, mode="same")
k2 = int(0.35 * SR); env = np.maximum(env, np.convolve(vo_env, np.ones(k2) / k2, mode="same"))
duck = 1 - 0.55 * np.clip(env, 0, 1)
music = music * duck[:, None]

sfx = np.zeros((N, 2)); S = lambda n: load(f"{ROOT}/audio/sfx/{n}.wav")
F = 1 / 60
EV = [  # (arquivo, tempo em s, ganho)
    ("impacto_expansao", 132 * F, 0.95),                 # S01 expansão circular
    ("ar_transicao", 3.70, 0.45),                        # S01 → S02
    ("ar_suave", 4 + 70 * F, 0.35),                      # medalhões entram em órbita
    ("brilho_polimento", 4 + 120 * F, 0.40),             # reflexo especular no carro
    ("ar_transicao", 4 + 214 * F, 0.45),                 # S02 sai (mergulho)
    ("gota", 8 + 55 * F, 0.85),                          # gota toca a pintura
    ("clique_ui", 8 + (58 + 16) * F, 0.35), ("clique_ui", 8 + (58 + 30) * F, 0.35),  # pílulas
    ("ar_suave", 12.75, 0.40),                           # S03 → S04
    ("metal_discreto", 13 + 190 * F, 0.30),              # camadas se fundem
    ("brilho_polimento", 13 + 245 * F, 0.50),            # passada de polimento
    ("ar_transicao", 18.75, 0.40),                       # S04 → S05
    *[("selecao_interface", 19 + (24 + 80 * i) * F, 0.45) for i in range(4)],  # nós do anel
    ("ar_suave", 24.8, 0.35),                            # S05 → S06
    ("ar_transicao", 25 + 150 * F, 0.50),                # varredura diagonal
    ("brilho_polimento", 25 + 175 * F, 0.35),
    ("assinatura_logo", 29 + 60 * F, 0.85),              # revelação do logotipo
    *[("clique_ui", 29 + (140 + 10 * i) * F, 0.30) for i in range(3)],  # contatos
    ("brilho_polimento", 29 + 200 * F, 0.30),            # brilho do botão
]
for n, at, g in EV:
    place(sfx, S(n), at, g)

mix = (music * 0.62 + sfx * 0.55 + vo * 1.0) if WITH_VO else (music * 0.80 + sfx * 0.60)
# limitador simples (soft clip) e fade-out final
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
fo = np.clip((TOTAL - np.arange(N) / SR) / 0.5, 0, 1); mix *= fo[:, None]
os.makedirs(f"{ROOT}/public/audio", exist_ok=True)
# normaliza para ~ −14 LUFS integrados (alvo de Reels), com teto de pico
def lufs(x):
    import subprocess as sp, tempfile, re
    with tempfile.TemporaryDirectory() as d:
        save(f"{d}/x.wav", x, norm=False)
        o = sp.run(["ffmpeg", "-hide_banner", "-i", f"{d}/x.wav", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", o)[-1])
mix = mix / np.max(np.abs(mix)) * 0.93
g = 10 ** ((-14.0 - lufs(mix)) / 20)
for _ in range(3):  # ganho → limitador suave (teto −1 dBFS), re-mede
    mix = mix * g; c = 0.89; mix = c * np.tanh(mix / c); g = 10 ** ((-14.0 - lufs(mix)) / 20)
out = "mix.wav" if WITH_VO else "mix_sem_voz.wav"
save(f"{ROOT}/public/audio/{out}", mix, norm=False)
print("LUFS", round(lufs(mix), 1), "pico", round(20 * np.log10(np.max(np.abs(mix))), 1), "dBFS →", out)
print("mix ok", N / SR, "s")
