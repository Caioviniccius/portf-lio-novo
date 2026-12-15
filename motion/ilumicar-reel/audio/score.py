# /// script
# requires-python = ">=3.10"
# dependencies = ["librosa>=0.10", "numpy", "scipy", "soundfile"]
# ///
"""IlumiCar Reels 30 s: trilha própria + locução encaixada no grid.

    MOTION_REEL_SKILL=<skill> uv run ilumicar-reel/audio/score.py      (da pasta motion/)

120 BPM, 4/4, 60 beats = 30,0 s, Ré menor (i VI III VII: Dm Bb F C).
Abertura escura (drone + pad fechado + subida), groove limpo a partir do beat 8
(kick abafado, sub em colcheias com sidechain, chimbal discreto, arpejo suave),
resolução no beat 52 (logo) com sub grave e o pad aberto até o fim.
Sem palmas, sem pratos, sem efeitos chamativos: a voz é a protagonista.

Lê    audio/vo/takeA.mp3 (+ palavras com tempo, de VO_WORDS abaixo)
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
from dsp import SR, Bus, adsr, bass_note, filt, hat, kick, pad_chord, pluck, reverb, riser, seed, \
    sidechain, sub_drop, tvec, whoosh  # noqa: E402

HERE = Path(__file__).resolve().parent
FILM = HERE.parent
BPM, BEATS, DUR = 120, 60, 30.0
P = 60 / BPM
seed(7)

# ------------------------------------------------------------------ locução
# Frases da take A (ElevenLabs, Marianne, eleven_v4): corte no meio do silêncio entre frases,
# e o início da fala de cada uma cai num beat (alvo em beats).
WORDS_A = [  # (palavra, início, fim) em segundos da take, do alinhamento da ElevenLabs
    ("Na", 0, .16), ("IlumiCar,", .24, 1.04), ("seu", 1.12, 1.28), ("carro", 1.36, 1.68), ("ganha", 1.76, 2.08),
    ("outra", 2.16, 2.56), ("cara.", 2.6, 3.12),
    ("LEDs", 3.28, 3.68), ("para", 3.76, 3.92), ("carro", 4, 4.32), ("e", 4.36, 4.4), ("moto:", 4.48, 5.12),
    ("mais", 5.16, 5.36), ("luz,", 5.44, 6), ("mais", 6.08, 6.24), ("segurança", 6.32, 6.88), ("e", 7.04, 7.12),
    ("um", 7.16, 7.2), ("visual", 7.28, 7.68), ("que", 7.76, 7.84), ("chama", 8, 8.24), ("atenção.", 8.44, 9),
    ("Farol", 9.12, 9.44), ("amarelado?", 9.52, 10.28), ("O", 10.4, 10.44), ("clareamento", 10.48, 11.12),
    ("deixa", 11.2, 11.44), ("ele", 11.56, 11.68), ("transparente", 11.76, 12.56), ("de", 12.6, 12.64),
    ("novo.", 12.8, 13.24),
    ("E", 13.36, 13.44), ("agora", 13.56, 13.84), ("tem", 13.92, 14.08), ("lavagem:", 14.24, 15.04),
    ("simples", 15.12, 15.6), ("ou", 15.68, 15.76), ("completa,", 15.84, 16.56), ("do", 16.64, 16.72),
    ("jeito", 16.88, 17.12), ("que", 17.16, 17.2), ("seu", 17.28, 17.44), ("carro", 17.52, 17.68),
    ("merece.", 17.76, 18.48),
    ("Escolha", 18.56, 18.88), ("no", 18.96, 19.04), ("site,", 19.24, 19.68), ("monte", 19.8, 19.947),
    ("o", 19.973, 20), ("carrinho", 20.08, 20.56), ("e", 20.64, 20.72), ("finalize", 20.96, 21.2),
    ("pelo", 21.24, 21.36), ("WhatsApp.", 21.44, 22.16),
    ("IlumiCar.", 22.24, 23.12), ("Campo", 23.24, 23.36), ("Formoso,", 23.44, 24.16), ("Bahia.", 24.24, 24.96),
]
# (corte inicial, corte final, beat alvo do início da fala) — cortes nos silêncios medidos (-40 dB)
PHRASES = [
    (0.00, 3.15, 1),    # Na IlumiCar, seu carro ganha outra cara.
    (3.15, 9.02, 8),    # LEDs para carro e moto: ...
    (9.02, 13.28, 20),  # Farol amarelado? ...
    (13.28, 18.39, 30), # E agora tem lavagem: ...
    (18.39, 22.10, 41), # Escolha no site, ...
]
# Fala final regravada (mesma voz e modelo): "IlumiCar. Centro Automotivo." -> audio/vo/endA.mp3
END_TAKE = ("endA.mp3", 0.0, 2.64, 52, -0.8)   # arquivo, corte inicial, corte final, beat alvo, ajuste em dB
WORDS_END = [("IlumiCar.", 0, 1), ("Centro", 1.2, 1.52), ("Automotivo.", 1.6, 2.72)]


def speech_onset(x, a, b, thresh_db=-38):
    seg = x[int(a * SR):int(b * SR)]
    hop = int(0.005 * SR)
    rms = librosa.feature.rms(y=seg, frame_length=hop * 4, hop_length=hop)[0]
    db = 20 * np.log10(rms + 1e-9)
    i = int(np.argmax(db > thresh_db))
    return a + i * hop / SR


def compress(x, thresh_db=-20, ratio=2.5, attack=0.005, release=0.09, makeup_db=3):
    env = np.abs(x)
    a, r = np.exp(-1 / (attack * SR)), np.exp(-1 / (release * SR))
    e = signal.lfilter([1 - r], [1, -r], env)  # aproximação de seguidor de envelope
    e = np.maximum(e, signal.lfilter([1 - a], [1, -a], env))
    db = 20 * np.log10(e + 1e-9)
    gain_db = np.where(db > thresh_db, (thresh_db - db) * (1 - 1 / ratio), 0) + makeup_db
    return x * 10 ** (gain_db / 20)


def build_vo():
    def load(name, db=0.0):
        x, _ = librosa.load(HERE / "vo" / name, sr=SR, mono=True)
        return compress(filt(x, "highpass", 85) * 10 ** (db / 20))

    take = load("takeA.mp3")
    end_name, ea, eb, ebeat, edb = END_TAKE
    end = load(end_name, edb)
    out = np.zeros(int(DUR * SR) + SR)
    words, placed = [], []
    for a, b, beat, src, wl in [(a, b, bt, take, WORDS_A) for a, b, bt in PHRASES] + [(ea, eb, ebeat, end, WORDS_END)]:
        on = speech_onset(src, a, b)
        shift = beat * P - on
        seg = src[int(a * SR):int(b * SR)].copy()
        f = int(0.012 * SR)
        seg[:f] *= np.linspace(0, 1, f)
        seg[-f:] *= np.linspace(1, 0, f)
        s = int(round((a + shift) * SR))
        out[s:s + len(seg)] += seg
        placed.append((round(a + shift, 3), round(b + shift, 3), round(beat * P, 3)))
        for w, ws, we in wl:
            if a <= ws < b:
                words.append({"w": w, "t0": round(ws + shift, 3), "t1": round(we + shift, 3)})
    print("frases (início, fim, fala em):")
    for i, (s0, s1, sp) in enumerate(placed):
        gap = s0 - placed[i - 1][1] if i else s0
        print(f"  {i + 1}: {s0:6.2f}-{s1:6.2f}  fala @ {sp:5.2f}s  folga antes {gap:+.2f}s" + ("  SOBREPOSIÇÃO" if gap < 0 else ""))
    if placed[-1][1] > DUR - 0.8:
        print("ATENÇÃO: a última frase termina perto demais do fim")
    out = out[:int(DUR * SR)]
    out *= 0.5 / (np.abs(out).max() + 1e-9)
    return out, words


# ------------------------------------------------------------------ música
CHORDS = [  # um acorde a cada 2 compassos (8 beats): i VI III VII
    (["D3", "A3", "F4", "A4"], "D2"),
    (["A#2", "F3", "D4", "F4"], "A#1"),
    (["F3", "C4", "A4", "C5"], "F2"),
    (["C3", "G3", "E4", "G4"], "C2"),
]
ARP = {0: ["D5", "A4", "F5", "A4"], 1: ["D5", "A#4", "F5", "A#4"], 2: ["C5", "A4", "F5", "A4"], 3: ["E5", "C5", "G5", "C5"]}


def chord_at(b):
    return CHORDS[int(b // 8) % 4]


def main():
    bus = {k: Bus(DUR, BPM) for k in ("pad", "bass", "drums", "arp", "fx")}

    # pad: fechado na abertura, abre no beat 8, respira no fim
    for b0 in range(0, 52, 8):
        notes, _ = chord_at(b0)
        cut = (350, 900) if b0 == 0 else (900, 1500)
        bus["pad"].add(pad_chord(notes, 8 * P + 0.4, cut, attack=0.6 if b0 == 0 else 0.25, release=0.4), b0, 0.55)
    bus["pad"].add(pad_chord(["D3", "A3", "D4", "F4", "A4"], 4.6, (1600, 500), attack=0.05, release=1.6), 52, 0.6)

    # drone grave na abertura
    n = int(4.2 * SR)
    t = tvec(n)
    drone = (np.sin(2 * np.pi * 36.71 * t) + 0.3 * np.sin(2 * np.pi * 73.42 * t)) * np.minimum(t / 1.2, 1) * np.clip((4.2 - t) / 0.4, 0, 1)
    bus["bass"].add(drone * 0.5, 0)

    # baixo: colcheias com sidechain a partir do beat 8, até o 52
    for b in np.arange(8, 52, 0.5):
        _, root = chord_at(b)
        bus["bass"].add(bass_note(root, P * 0.45, cutoff=700), b, 0.42 if b % 1 else 0.3)

    # bateria: kick abafado (4 por compasso), chimbal fechado nos contratempos a partir do 16
    for b in range(8, 52):
        bus["drums"].add(kick(soft=True), b, 0.85)
    for b in np.arange(16.5, 52, 1):
        bus["drums"].add(hat(), b, 0.10, pan=0.15)
    bus["drums"].add(kick(soft=True), 0, 0.7)  # pulso grave no quadro 0 (os faróis acendem)

    # arpejo suave (pluck) a partir do beat 16, em semicolcheias pontuadas, com eco
    for b in np.arange(16, 52, 0.75):
        idx = int(b // 8) % 4
        nt = ARP[idx][int(round(b / 0.75)) % 4]
        bus["arp"].add(pluck([nt], 0.3, cutoff=2200), b, 0.16, pan=0.25 * np.sin(b))

    # transições: subida curta para o beat 8, sopro grave no 40 (entra o celular), sub no 52 (logo)
    r = riser(2.0)
    bus["fx"].add(r * 0.16, 4)
    bus["fx"].add(whoosh(1.0, 300, 2400, peak=0.85) * 0.12, 39)
    bus["fx"].add(sub_drop(1.6, 70, 32) * 0.55, 52)

    N = bus["pad"].x.shape[1]
    kicks = [b * P for b in range(8, 52)]
    sc = sidechain(kicks, N, depth=0.55, release=0.11)
    pad = reverb(bus["pad"].x * sidechain(kicks, N, depth=0.3, release=0.16), wet=0.25, length=2.2, decay=0.6)
    arp = reverb(bus["arp"].x, wet=0.45, length=2.0, decay=0.55)
    bed = pad + bus["bass"].x * sc + bus["drums"].x + arp + reverb(bus["fx"].x, wet=0.2)
    end = int(DUR * SR)
    bed = bed[:, :end]
    fade = int(0.6 * SR)
    bed[:, -fade:] *= np.linspace(1, 0, fade) ** 2
    bed *= 10 ** (-3 / 20) / (np.abs(bed).max() + 1e-9)
    sf.write(HERE / "music.wav", bed.T, SR, subtype="PCM_24")

    vo, words = build_vo()
    sf.write(HERE / "vo.wav", np.stack([vo, vo]).T, SR, subtype="PCM_24")
    (FILM / "vo_words.json").write_text(json.dumps(words, ensure_ascii=False, indent=0))

    beats = [round(i * P, 5) for i in range(BEATS + 1)]
    energy = [round(float(np.sqrt(np.mean(bed[:, int(i * 4 * P * SR):int((i + 1) * 4 * P * SR)] ** 2))), 4) for i in range(BEATS // 4)]
    grid = {"bpm": BPM, "period": P, "offset": 0.0, "beats": beats, "downbeats": beats[::4],
            "sections": [{"name": "intro", "beat": 0}, {"name": "main", "beat": 8}, {"name": "end", "beat": 52}],
            "bar_energy": energy, "duration": DUR, "source": "audio/score.py (trilha própria, grid exato)"}
    (FILM / "beats.json").write_text(json.dumps(grid, indent=1))
    print("-> audio/music.wav, audio/vo.wav, beats.json, vo_words.json")


main()
