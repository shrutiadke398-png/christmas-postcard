"""Renders the background music and the switch click.

    python3 tools/build_audio.py   (needs mido, numpy, fluidsynth, FluidR3_GM.sf2, ffmpeg)

"Shchedryk", known in English as "Carol of the Bells" (Mykola Leontovych, 1916), is public-domain
music; the later English lyrics are not, and are not used. This is an original instrumental
arrangement played on the MIT-licensed FluidR3 soundfont.
"""
import subprocess
import tempfile
from pathlib import Path
import mido
import numpy as np

OUT = Path(__file__).resolve().parent.parent / "src/assets"
SF2 = "/usr/share/sounds/sf2/FluidR3_GM.sf2"
T = 480
N = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)


def p(n):
    return 12 * (int(n[-1]) + 1) + N[n[0]] + ("#" in n) - ("b" in n)


# One bar of 3/4 per entry: (melody "note:beats", chord)
BELL = "Bb4:1 A4:.5 Bb4:.5 G4:1"
CH = dict(Gm=("G2", "D4 G4 Bb4"), F=("F2", "C4 F4 A4"), Eb=("Eb2", "Bb3 Eb4 G4"), D=("D2", "A3 D4 F#4"),
          Cm=("C3", "C4 Eb4 G4"), Gb=("Bb2", "Bb3 D4 G4"), Gd=("D2", "Bb3 D4 G4"))
bells = [(BELL, c) for c in ("Gm", "Gm", "Eb", "Gd")]
high = ([("G5:1 G5:.5 F5:.5 Eb5:1", "Cm")] * 2 + [("D5:1 D5:.5 C5:.5 Bb4:1", "Gb")] * 2)
run = [("D4:.5 D4:.5 E4:.5 F#4:.5 G4:.5 A4:.5", "D"), ("Bb4:1 A4:1 G4:1", "Gm")]
# (bars, how many layers are playing 0-3)
FORM = [(bells, 0), (bells, 1), (bells * 2, 2), (high * 2, 3), (run * 2, 3),
        (bells * 2, 2), (high * 2, 3), (run * 2, 3), (bells, 2), (bells, 1), (bells, 0)]
ev = {c: [] for c in range(10)}


def note(ch, t, d, pitch, v):
    ev[ch] += [(int(t * T), 1, pitch, v), (int((t + d) * T) - 6, 0, pitch, 0)]


rng = np.random.default_rng(7)
t0 = 0
for bars, layer in FORM:
    for mel, chord in bars:
        t = t0
        for m in mel.split():
            n, d = m.split(":")
            d = float(d)
            note(0, t, d * 1.1, p(n) + 12, 78 + 5 * layer + int(rng.integers(-4, 5)) + (7 if t == t0 else 0))
            if layer >= 1:
                note(3, t, d, p(n) + 24, 24 + 5 * layer)
            if layer >= 2:
                note(4, t, d * .95, p(n), 44)
            t += d
        assert abs(t - t0 - 3) < 1e-6, mel
        bass, up = CH[chord]
        up = [p(u) for u in up.split()]
        if layer >= 1:
            for u in up:
                note(2, t0, 2.95, u, 28 + 6 * layer)
            note(9, t0, .3, 83, 30 + 4 * layer)
        if layer >= 2:
            note(5, t0, 2.8, p(bass), 68)
            for k in range(6):
                note(1, t0 + k / 2, .9, up[[0, 1, 2, 1, 2, 1][k]] + 12, 42 + int(rng.integers(0, 7)))
        if layer == 3:
            note(9, t0 + 1, .3, 83, 28)
            note(9, t0 + 2, .3, 83, 28)
        t0 += 3
for i, n in enumerate("G4 Bb4 D5 G5".split()):
    note(1, t0 + i * .25, 4, p(n), 54)

mid = mido.MidiFile(ticks_per_beat=T)
meta = mido.MidiTrack([mido.MetaMessage("set_tempo", tempo=mido.bpm2tempo(152))])
mid.tracks.append(meta)
# celesta, harp, warm strings, glockenspiel, pizzicato, upright bass
prog = {0: (8, 112, 64), 1: (46, 88, 46), 2: (48, 58, 64), 3: (9, 74, 78), 4: (45, 84, 52), 5: (32, 84, 64), 9: (0, 70, 74)}
for ch, (pr, vol, pan) in prog.items():
    tr = mido.MidiTrack([mido.Message("program_change", channel=ch, program=pr),
                         mido.Message("control_change", channel=ch, control=7, value=vol),
                         mido.Message("control_change", channel=ch, control=10, value=pan),
                         mido.Message("control_change", channel=ch, control=91, value=70)])
    last = 0
    for tt, on, n, v in sorted(ev[ch]):
        tr.append(mido.Message("note_on" if on else "note_off", channel=ch, note=n, velocity=v, time=tt - last))
        last = tt
    mid.tracks.append(tr)

sec = (t0 + 6) * 60 / 152
with tempfile.TemporaryDirectory() as d:
    mid.save(f"{d}/m.mid")
    subprocess.run(["fluidsynth", "-ni", "-q", "-g", "0.6", "-r", "44100", "-F", f"{d}/m.wav", SF2, f"{d}/m.mid"], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{d}/m.wav", "-t", f"{sec}", "-af",
                    f"loudnorm=I=-19:TP=-2,afade=t=out:st={sec - 2.2}:d=2.2", "-ar", "44100", "-b:a", "96k",
                    str(OUT / "christmas-music.mp3")], check=True)
    # gift surprise: three rising celesta notes
    ch = mido.MidiFile(ticks_per_beat=T)
    tr = mido.MidiTrack([mido.Message("program_change", program=8)])
    for n in ("G5", "Bb5", "D6"):
        tr += [mido.Message("note_on", note=p(n), velocity=84, time=0), mido.Message("note_off", note=p(n), time=100)]
    ch.tracks.append(tr)
    ch.save(f"{d}/c.mid")
    subprocess.run(["fluidsynth", "-ni", "-q", "-g", "1", "-r", "44100", "-F", f"{d}/c.wav", SF2, f"{d}/c.mid"], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{d}/c.wav", "-t", "1.8", "-af", "volume=5dB,afade=t=out:st=1:d=0.8",
                    "-ac", "1", "-b:a", "80k", str(OUT / "gift-chime.mp3")], check=True)
    # switch: a sharp tick, then the softer clack of the spring settling
    sr = 44100
    x = np.zeros(int(sr * .22))
    for at, amp, dec, fs in ((.005, 1, 260, (2100, 3400)), (.075, .55, 180, (1300, 2300)), (.078, .35, 60, (240, 410))):
        t = np.arange(len(x)) / sr - at
        e = np.where(t >= 0, np.exp(-np.maximum(t, 0) * dec), 0) * amp
        x += e * (sum(np.sin(2 * np.pi * f * t) for f in fs) * .3 + rng.normal(size=len(x)) * .28)
    x = (x / abs(x).max() * .6 * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(sr), "-ac", "1", "-i", "-",
                    "-b:a", "96k", str(OUT / "switch-click.mp3")], input=x, check=True)
