"""The music under a YONY story: slow, dark and warm, made from numbers (nothing to license).

score(voice, moods, sounds, seconds) -> the final mix. moods = [[start, end, name]], sounds = [[name, when, how loud]].
"""
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

from .sounds import SOUND, SR, R, band, fade, note, pluck, time
from .voices import RATE

BEAT = .8
#            how much of each: pad, plucks, low pulse, drums, high voices
MOODS = {"still": (.8, .7, .0, 0, .15), "big": (.7, .15, 1, 1, .1), "hush": (.45, .25, .0, 0, .35), "warm": (1, 1, .25, 0, .8), "day": (1, .9, .1, 0, .5)}
DARK = [(38, 57, 60, 64, 65), (34, 57, 58, 62, 65), (43, 55, 58, 62, 69), (33, 55, 57, 61, 64)]
BRIGHT = [(41, 57, 60, 65, 67), (36, 55, 60, 64, 67), (38, 57, 60, 65, 69), (34, 53, 58, 62, 65)]


def pad(notes, d):
    t, x = time(d), 0
    for n in notes:
        for detune in (-.06, .05):
            p = 2 * np.pi * note(n + detune) * t
            x = x + sum(np.sin(p * k) / k ** 1.9 for k in range(1, 6))
    return fade(x * (1 + .12 * np.sin(2 * np.pi * .4 * t)), min(1.2, d / 3), min(1.4, d / 3)) / len(notes)


def score(voice, moods, sounds, seconds):
    n = int(seconds * SR)
    v = np.interp(np.arange(len(voice) * SR // RATE) * RATE / SR, np.arange(len(voice)), voice)
    speech = np.zeros(n)
    speech[:min(n, len(v))] = v[:n]
    bus = [np.zeros(n) for _ in range(5)]
    fx = np.zeros(n)

    def put(x, a, at, g=1.0):
        i = int(at * SR)
        k = min(len(a), n - i)
        if i >= 0 and k > 0:
            x[i:i + k] += a[:k] * g

    mood = lambda t: next((m for a, b, m in moods if a <= t < b), moods[-1][2])
    bar, i, t = BEAT * 4, 0, 0.0
    while t < seconds:
        bright = mood(t + bar / 2) in ("warm", "day")
        c = (BRIGHT if bright else DARK)[i % 4]
        put(bus[0], pad(c[1:], bar + 1.4), max(0, t - .3), .16)
        put(bus[0], pad(c[:1], bar + 1.0), max(0, t - .2), .22)
        for k, s in enumerate((0, 3, 5, 6) if not bright else (0, 1, 2, 3, 4, 5, 6)):
            put(bus[1], pluck(c[1 + (k * (3 if bright else 2) + i) % 4] + 12, 1.8, 2.6, (1, .1, .25, .05)), t + s * BEAT / 2, .085 if s else .11)
        for k in range(8):
            put(bus[2], fade(np.tanh(1.6 * np.sin(2 * np.pi * note(c[0]) * time(BEAT / 2 * .9))), .02, .12), t + k * BEAT / 2, .16 if k % 2 == 0 else .10)
        for b, g in ((0, 1), (1.5, .5), (2, .8), (3.5, .45)):
            q = time(.7)
            put(bus[3], np.sin(2 * np.pi * np.cumsum(46 + 60 * np.exp(-q * 26)) / SR) * np.exp(-q * 6) + band(R.normal(size=len(q)), 100, 900) * np.exp(-q * 24) * .5, t + b * BEAT, .34 * g)
        put(bus[4], pad([x + 12 for x in c[2:]], bar + 1.2), t, .07)
        t, i = t + bar, i + 1
    # each part gets louder or softer as the story changes, never with a jump
    smooth = np.hanning(int(.9 * SR))
    smooth /= smooth.sum()
    at = np.arange(0, n, 480)
    music = np.zeros(n)
    k = np.hanning(91)
    k /= k.sum()
    for j in range(5):
        g = np.array([MOODS[mood(x / SR)][j] for x in at], float)
        g = np.convolve(np.pad(g, 45, "edge"), k, "valid")
        music += bus[j] * np.interp(np.arange(n), at, g)
    for name, when, g in sounds:
        put(fx, SOUND[name](), when, .55 * g)
    room = band(R.normal(size=int(1.6 * SR)) * np.exp(-time(1.6) * 3.2), 200, 5000)
    room /= np.sqrt((room ** 2).sum())
    wet = lambda x: fftconvolve(x, room)[:n]
    # OWNER RULE (Dec 24): the voice is always clearly louder than the sea, the music and every other sound.
    # Everything else goes down just before he talks and stays down until he stops.
    q = 480
    talk = np.array([np.abs(speech[i:i + q]).max() > .01 for i in range(0, n, q)], float)
    talk = np.array([talk[max(0, i - 30):i + 15].max() for i in range(len(talk))])       # .15 s before, .3 s after
    k = np.hanning(17)
    talk = np.interp(np.arange(n), np.arange(len(talk)) * q, np.convolve(np.pad(talk, 8, "edge"), k / k.sum(), "valid"))
    under = 1 - talk
    sea = band(R.normal(size=n), 90, 700) * (.6 + .4 * np.sin(2 * np.pi * .16 * np.arange(n) / SR)) * .007
    rest = (music + .3 * wet(music)) * (.11 + .24 * under) + (fx + .3 * wet(fx)) * (.12 + .33 * under) + sea * (.4 + .6 * under)
    clear = sosfilt(butter(2, [900, 4200], "bandstop", fs=SR, output="sos"), rest)         # room for the words
    rest = rest * under + clear * talk
    rest = np.tanh(rest / .3) * .3
    speech = np.tanh(speech * 2.1) / 1.25
    # measured in every second he talks; where something is still too loud, it goes down more
    worst, step = 99, SR // 2
    for i in range(0, n - SR, step):
        on = talk[i:i + SR] > .9
        said = np.abs(speech[i:i + SR]) > .02
        if on.mean() > .6 and said.mean() > .2:
            r = 20 * np.log10(np.sqrt((speech[i:i + SR][on] ** 2).mean() / (rest[i:i + SR][on] ** 2).mean()))
            if r < 16:
                rest[i:i + SR] *= 1 - (1 - 10 ** ((r - 16) / 20)) * np.hanning(SR) ** .25 * talk[i:i + SR]
                r = 20 * np.log10(np.sqrt((speech[i:i + SR][on] ** 2).mean() / (rest[i:i + SR][on] ** 2).mean()))
            worst = min(worst, r)
    print(f"[score] the voice is at least {worst:.0f} dB louder than everything behind it", flush=True)
    if worst < 13:
        raise SystemExit("[score] the voice is not loud enough")
    x = speech + .03 * wet(speech) + rest
    x *= np.interp(np.arange(n) / SR, [0, .05, seconds - 1.2, seconds], [0, 1, 1, 0])
    return np.stack([x, x], 1) * .95 / np.abs(x).max()
