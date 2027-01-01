"""Generates the game's sound effects. Run: python3 scripts/make-sounds.py"""
import math, struct, wave
from pathlib import Path

RATE = 22050
OUT = Path(__file__).parent.parent / "assets" / "sounds"


def tone(freq, secs, decay, vol=0.5, square=False):
    for i in range(int(RATE * secs)):
        t = i / RATE
        s = math.sin(2 * math.pi * freq * t)
        if square:
            s = math.copysign(0.5, s)
        attack = min(1, t / 0.004)
        release = min(1, (secs - t) / 0.02)
        yield s * vol * math.exp(-decay * t) * attack * release


def save(name, *parts):
    samples = [int(32767 * s) for p in parts for s in p]
    with wave.open(str(OUT / name), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(struct.pack(f"<{len(samples)}h", *samples))


save("correct.wav", tone(880, 0.06, 4), tone(1318, 0.18, 14))
save("skip.wav", tone(330, 0.07, 6), tone(220, 0.12, 14))
save("tick.wav", tone(1000, 0.06, 50, 0.6))
save("buzzer.wav", tone(150, 0.8, 0.8, 0.7, square=True))
