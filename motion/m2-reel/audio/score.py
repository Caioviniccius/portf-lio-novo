# /// script
# requires-python = ">=3.10"
# dependencies = ["librosa>=0.10", "numpy", "scipy", "soundfile"]
# ///
"""M2 Studio Automotivo — Reels 32,4 s: trilha própria + locução encaixada no grid.

    MOTION_REEL_SKILL=<skill> uv run m2-reel/audio/score.py      (da pasta motion/)

100 BPM, 4/4, 54 beats = 32,4 s, Mi menor (Em - C - Am - B), um acorde a cada 2 compassos.
  0-8   abertura: pad fechado, pulso grave no quadro 0, chimbal entrando, subida até o drop
  8-40  drop no 8: kick + 808, palmas no 2 e 4, chimbal em colcheias com viradas antes de cada
        cartão (16, 24, 32), prato e varrida em cada cartão, pluck dourado ao fundo
  40-44 respiro para a chamada do WhatsApp (só pad, 808 e chimbal)
  44-54 logo: impacto grave, acorde aberto soando até o fim

Lê    audio/vo/takeB.mp3 (ElevenLabs, voz Marcio, eleven_v4) + WORDS_B (alinhamento da ElevenLabs)
Grava audio/music.wav, audio/vo.wav, beats.json, vo_words.json
"""
import json
import os
import sys
from pathlib import Path

import librosa
import numpy as np
import soundfile as sf
from scipy import signal


def _skill_dir():
    if os.environ.get("MOTION_REEL_SKILL"):
        return Path(os.environ["MOTION_REEL_SKILL"])
    found = sorted((Path.home() / ".claude/plugins").glob("**/skills/motion-reel/scripts/dsp.py"))
    if found:
        return found[-1].parent.parent
    sys.exit("defina MOTION_REEL_SKILL")


sys.path.insert(0, str(_skill_dir() / "scripts"))
from dsp import SR, Bus, adsr, clap, crash, filt, hat, hz, kick, pad_chord, pluck, reverb, riser, seed, \
    sidechain, sub_drop, tvec, whoosh  # noqa: E402

HERE = Path(__file__).resolve().parent
FILM = HERE.parent
BPM, BEATS = 100, 54
P = 60 / BPM
DUR = BEATS * P
seed(11)

# ------------------------------------------------------------------ locução
WORDS_B = [  # (palavra, início, fim) em segundos da take B, do alinhamento da ElevenLabs
    ("Seu", 0, .2), ("carro", .24, .56), ("merece", .68, .88), ("um", .96, 1.04), ("cuidado", 1.12, 1.52),
    ("de", 1.6, 1.76), ("outro", 1.84, 2.16), ("nível.", 2.32, 3.12),
    ("Bem-vindo", 3.2, 3.68), ("à", 3.76, 3.84), ("M2", 3.92, 4.4), ("Studio", 4.56, 4.88),
    ("Automotivo,", 5, 5.6), ("em", 5.68, 5.76), ("Campo", 5.92, 6.16), ("Formoso.", 6.24, 7.12),
    ("Lavagem", 7.16, 7.6), ("rotativa", 7.68, 8.16), ("pra", 8.24, 8.32), ("carro", 8.48, 8.72), ("e", 8.76, 8.8),
    ("moto,", 8.84, 9.36), ("lavagem", 9.48, 9.84), ("de", 9.88, 9.92), ("motor", 10, 10.4), ("e", 10.48, 10.56),
    ("de", 10.64, 10.72), ("chassi.", 10.76, 11.44),
    ("Polimento", 11.52, 11.92), ("técnico", 12.08, 12.48), ("e", 12.52, 12.56), ("vitrificação", 12.64, 13.36),
    ("da", 13.44, 13.48), ("pintura,", 13.52, 14.16), ("dos", 14.24, 14.32), ("plásticos", 14.4, 14.96),
    ("e", 15.04, 15.08), ("do", 15.12, 15.2), ("farol.", 15.28, 15.92),
    ("Higienização", 15.96, 16.64), ("interna", 16.72, 17.04), ("completa,", 17.2, 18), ("do", 18.04, 18.08),
    ("ar-condicionado", 18.16, 18.96), ("e", 19.04, 19.12), ("dos", 19.2, 19.28), ("bancos", 19.36, 19.68),
    ("de", 19.76, 19.84), ("couro.", 19.92, 20.48),
    ("Chama", 20.56, 20.72), ("no", 20.8, 20.84), ("WhatsApp", 20.88, 21.36), ("e", 21.44, 21.48),
    ("agenda", 21.52, 21.92), ("o", 22, 22.08), ("seu", 22.12, 22.24), ("horário.", 22.32, 22.96),
    ("M2", 23.08, 23.6), ("Studio", 23.76, 24.08), ("Automotivo.", 24.24, 25.12),
]
# (corte inicial, corte final, beat em que a fala começa) — cortes no meio dos silêncios medidos (-40 dB)
PHRASES = [
    (0.00, 2.92, 1),     # Seu carro merece um cuidado de outro nível.
    (2.92, 6.97, 8),     # Bem-vindo à M2 Studio Automotivo, em Campo Formoso.
    (6.97, 11.33, 16),   # Lavagem rotativa ...
    (11.33, 15.80, 24),  # Polimento técnico ...
    (15.80, 20.33, 32),  # Higienização interna ...
    (20.33, 22.82, 40),  # Chama no WhatsApp ...
    (22.82, 25.08, 45),  # M2 Studio Automotivo.
]


def speech_onset(x, a, b, thresh_db=-36):
    seg = x[int(a * SR):int(b * SR)]
    hop = int(0.005 * SR)
    rms = librosa.feature.rms(y=seg, frame_length=hop * 4, hop_length=hop)[0]
    db = 20 * np.log10(rms + 1e-9)
    i = int(np.argmax(db > thresh_db))
    return a + i * hop / SR


def compress(x, thresh_db=-20, ratio=2.5, attack=0.005, release=0.09, makeup_db=3):
    env = np.abs(x)
    a, r = np.exp(-1 / (attack * SR)), np.exp(-1 / (release * SR))
    e = signal.lfilter([1 - r], [1, -r], env)
    e = np.maximum(e, signal.lfilter([1 - a], [1, -a], env))
    db = 20 * np.log10(e + 1e-9)
    gain_db = np.where(db > thresh_db, (thresh_db - db) * (1 - 1 / ratio), 0) + makeup_db
    return x * 10 ** (gain_db / 20)


def build_vo():
    x, _ = librosa.load(HERE / "vo" / "takeB.mp3", sr=SR, mono=True)
    x = compress(filt(x, "highpass", 90))
    out = np.zeros(int(DUR * SR) + SR)
    words, placed = [], []
    for a, b, beat in PHRASES:
        on = speech_onset(x, a, b)
        shift = beat * P - on
        seg = x[int(a * SR):int(b * SR)].copy()
        f = int(0.015 * SR)
        seg[:f] *= np.linspace(0, 1, f)
        seg[-f:] *= np.linspace(1, 0, f)
        s = int(round((a + shift) * SR))
        out[s:s + len(seg)] += seg
        placed.append((round(a + shift, 3), round(b + shift, 3), round(beat * P, 3)))
        for w, ws, we in WORDS_B:
            if a <= ws < b:
                words.append({"w": w, "t0": round(ws + shift, 3), "t1": round(we + shift, 3)})
    print("frases (início, fim, fala em):")
    for i, (s0, s1, sp) in enumerate(placed):
        gap = s0 - placed[i - 1][1] if i else s0
        print(f"  {i + 1}: {s0:6.2f}-{s1:6.2f}  fala @ {sp:5.2f}s  folga antes {gap:+.2f}s" + ("  SOBREPOSIÇÃO" if gap < 0 else ""))
    out = out[:int(DUR * SR)]
    out *= 0.5 / (np.abs(out).max() + 1e-9)
    return out, words


# ------------------------------------------------------------------ música
CHORDS = [  # (pad, raiz do 808) — Em, C, Am, B
    (["E3", "B3", "G4", "B4", "D5"], "E1"),
    (["C3", "G3", "E4", "G4", "B4"], "C2"),
    (["A2", "E3", "C4", "E4", "G4"], "A1"),
    (["B2", "F#3", "D#4", "F#4", "A4"], "B1"),
]
ARP = {0: ["E5", "B4", "G5", "B4"], 1: ["E5", "C5", "G5", "C5"], 2: ["E5", "A4", "C5", "A4"], 3: ["D#5", "B4", "F#5", "B4"]}


def chord_at(b):
    return CHORDS[int(b // 8) % 4]


def bass808(note, length, glide_from=None):
    n = int(length * SR)
    t = tvec(n)
    f = hz(note)
    fr = np.full(n, f) if glide_from is None else f + (hz(glide_from) - f) * np.exp(-t / 0.06)
    fr = fr * (1 + 0.6 * np.exp(-t / 0.012))
    x = np.sin(2 * np.pi * np.cumsum(fr) / SR)
    x = np.tanh(2.2 * x) / np.tanh(2.2)
    return filt(x, "lowpass", 900) * adsr(n, 0.002, 0.25, 0.75, 0.06)


def main():
    bus = {k: Bus(DUR, BPM) for k in ("pad", "bass", "drums", "arp", "fx")}

    # pad: fechado na abertura, abre no drop, respira no 40, acorde final no 44
    for b0 in range(0, 44, 8):
        notes, _ = chord_at(b0)
        ln = (min(b0 + 8, 44) - b0) * P + 0.3
        cut = (300, 1100) if b0 == 0 else ((1400, 900) if b0 == 40 else (1200, 1800))
        bus["pad"].add(pad_chord(notes, ln, cut, attack=0.9 if b0 == 0 else 0.2, release=0.35), b0, 0.5 if b0 else 0.6)
    bus["pad"].add(pad_chord(["E3", "B3", "E4", "G4", "B4", "D5"], (BEATS - 44) * P + 0.5, (2200, 600),
                             attack=0.03, release=2.0), 44, 0.62)

    # drone grave da abertura
    n = int(4.9 * SR)
    t = tvec(n)
    drone = (np.sin(2 * np.pi * hz("E1") * t) + 0.35 * np.sin(2 * np.pi * hz("E2") * t)) * np.minimum(t / 0.05, 1) \
        * np.exp(-t / 3.5) * np.clip((4.9 - t) / 0.3, 0, 1)
    bus["bass"].add(drone * 0.55, 0)

    # 808: notas longas nos tempos de kick, de 8 a 40, e 40-44 só a raiz
    kick_beats = []
    for bar in range(8, 40, 4):
        for off in (0, 1.5, 2.75):
            kick_beats.append(bar + off)
    for kb in kick_beats:
        _, root = chord_at(kb)
        nxt = min([k for k in kick_beats if k > kb] + [40])
        bus["bass"].add(bass808(root, (nxt - kb) * P + 0.02), kb, 0.55)
    bus["bass"].add(bass808("E1", 4 * P), 40, 0.5)
    bus["bass"].add(bass808("E1", 10 * P, glide_from="E2"), 44, 0.62)

    # bateria
    bus["drums"].add(kick(), 0, 0.9)                          # quadro 0
    for kb in kick_beats:
        bus["drums"].add(kick(), kb, 0.95)
    bus["drums"].add(kick(), 44, 1.0)
    for bar in range(8, 40, 4):                               # palmas no 2 e 4
        for off in (1, 3):
            bus["drums"].add(clap(), bar + off, 0.42, pan=-0.05)
    for b in np.arange(4, 8, 0.5):                            # chimbal entra na abertura
        bus["drums"].add(hat(), b, 0.05 + 0.05 * (b - 4) / 4, pan=0.2)
    for b in np.arange(8, 44, 0.5):                           # colcheias
        bus["drums"].add(hat(), b, 0.13 if b % 1 else 0.09, pan=0.2)
    for c in (16, 24, 32, 40):                                # viradas em semicolcheias/fusas antes de cada cartão
        for k, b in enumerate(np.arange(c - 1, c, 0.125)):
            bus["drums"].add(hat(), b, 0.06 + 0.012 * k, pan=0.2 - 0.05 * k)
    for b in (8, 16, 24, 32):
        bus["drums"].add(crash(2.2), b, 0.20, pan=-0.2)
    bus["drums"].add(crash(3.4), 44, 0.24, pan=-0.2)
    bus["drums"].add(hat(open_=True), 43.5, 0.15, pan=0.2)

    # pluck dourado: semicolcheias pontuadas, de 16 a 40, baixo
    for b in np.arange(16, 40, 0.75):
        idx = int(b // 8) % 4
        nt = ARP[idx][int(round(b / 0.75)) % 4]
        bus["arp"].add(pluck([nt], 0.28, cutoff=2600), b, 0.13, pan=0.3 * np.sin(b * 1.3))
    for k, nt in enumerate(["E5", "B5", "G5", "E6"]):           # brilho na logo
        bus["arp"].add(pluck([nt], 0.6, cutoff=4200), 44.5 + k * 0.5, 0.12, pan=0.25 * (k % 2 * 2 - 1))

    # transições
    bus["fx"].add(riser(4 * P) * 0.20, 4)                      # subida até o drop
    bus["fx"].add(sub_drop(1.4, 80, 30) * 0.55, 8)
    for c in (16, 24, 32):
        bus["fx"].add(whoosh(1.0 * P * 2, 500, 3500, peak=0.5) * 0.10, c - 1)
    bus["fx"].add(whoosh(2 * P, 2500, 400, peak=0.3) * 0.10, 40)
    bus["fx"].add(riser(2 * P) * 0.12, 42)
    bus["fx"].add(sub_drop(1.8, 70, 28) * 0.6, 44)

    N = bus["pad"].x.shape[1]
    kt = [b * P for b in kick_beats] + [44 * P]
    sc = sidechain(kt, N, depth=0.45, release=0.14)
    pad = reverb(bus["pad"].x * sc, wet=0.28, length=2.4, decay=0.7)
    arp = reverb(bus["arp"].x, wet=0.45, length=2.0, decay=0.55)
    bed = pad + bus["bass"].x + bus["drums"].x + arp * sc + reverb(bus["fx"].x, wet=0.25)
    end = int(DUR * SR)
    bed = bed[:, :end]
    fade = int(0.8 * SR)
    bed[:, -fade:] *= np.linspace(1, 0, fade) ** 2
    bed *= 10 ** (-3 / 20) / (np.abs(bed).max() + 1e-9)
    sf.write(HERE / "music.wav", bed.T, SR, subtype="PCM_24")

    vo, words = build_vo()
    sf.write(HERE / "vo.wav", np.stack([vo, vo]).T, SR, subtype="PCM_24")
    (FILM / "vo_words.json").write_text(json.dumps(words, ensure_ascii=False, indent=0))

    beats = [round(i * P, 5) for i in range(BEATS + 1)]
    energy = [round(float(np.sqrt(np.mean(bed[:, int(i * 4 * P * SR):int((i + 1) * 4 * P * SR)] ** 2))), 4)
              for i in range(BEATS // 4)]
    grid = {"bpm": BPM, "period": P, "offset": 0.0, "beats": beats, "downbeats": beats[::4],
            "sections": [{"name": "intro", "beat": 0}, {"name": "main", "beat": 8}, {"name": "cta", "beat": 40},
                         {"name": "end", "beat": 44}],
            "bar_energy": energy, "duration": DUR, "source": "audio/score.py (trilha própria, grid exato)"}
    (FILM / "beats.json").write_text(json.dumps(grid, indent=1))
    print(f"-> audio/music.wav, audio/vo.wav, beats.json, vo_words.json  ({DUR:.1f} s)")


main()
