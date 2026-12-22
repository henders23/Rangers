"""Build the game's sound effects.

Usage: python3 scripts/assets/sounds.py <folder of source recordings>
Trims and levels the generated takes, then synthesises or derives the rest.
Requires numpy, scipy and ffmpeg.
"""
import subprocess, sys
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

RATE = 44100
source = Path(sys.argv[1])
target = Path(__file__).parents[2] / 'public/audio'
rng = np.random.default_rng(7)

def load(name):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', source / f'{name}.mp3', '-ac', '1', '-ar', str(RATE), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)

def save(name, x, peak=0.89, fade=0.03, rate='80k'):
    x = np.asarray(x, float)
    n = int(fade * RATE)
    if n: x[-n:] *= np.linspace(1, 0, n)
    x *= peak / np.abs(x).max()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-', '-b:a', rate, target / f'{name}.mp3'],
                   input=x.astype(np.float32).tobytes(), check=True)

def onset(x, level=0.08):
    """Drop leading silence so a sound lands on its animation frame."""
    start = np.argmax(np.abs(x) > level * np.abs(x).max())
    return x[max(0, start - 60):]

def cut(x, seconds): return x[:int(seconds * RATE)].copy()
def time(seconds): return np.arange(int(seconds * RATE)) / RATE
def decay(t, k): return np.exp(-t * k)
def noise(t): return rng.standard_normal(len(t))
def band(x, low, high):
    if low: x = sosfilt(butter(2, low, 'high', fs=RATE, output='sos'), x)
    if high: x = sosfilt(butter(2, high, 'low', fs=RATE, output='sos'), x)
    return x
def speed(x, factor): return np.interp(np.arange(0, len(x) - 1, factor), np.arange(len(x)), x)
def mix(*parts):
    out = np.zeros(max(int(at * RATE) + len(x) for at, x, _ in parts))
    for at, x, gain in parts:
        i = int(at * RATE)
        out[i:i + len(x)] += gain * x / np.abs(x).max()
    return out
def sweep(t, a, b, k): return np.sin(2 * np.pi * np.cumsum(b + (a - b) * np.exp(-t * k)) / RATE)
def ring(t, tones, k): return sum(np.sin(2 * np.pi * f * t + i) * decay(t, k * (1 + i * .3)) for i, f in enumerate(tones))
def room(x, seconds=0.5, wet=0.25, high=3800):
    t = time(seconds)
    tail = fftconvolve(x, band(noise(t), 160, high) * decay(t, 6 / seconds))
    return mix((0, x, 1), (0.012, tail, wet))

# Generated recordings
rifle, sniper, rotary = onset(load('rifle')), onset(load('sniper')), onset(load('rotary'))
collapse, wreck = onset(load('collapse')), onset(load('wreck'))
save('rifle', cut(rifle, 1.5), fade=.4)
save('sniper', cut(sniper, 2.8), fade=1)
save('rotary', cut(rotary, 1.9), fade=.5)
save('railgun', cut(onset(load('railgun')), 2.1), fade=.6)
save('collapse', cut(collapse, 1.4), fade=.4)
save('wreck', cut(wreck, 6), fade=2.5)
save('click', cut(onset(load('click')), .3), peak=.5)
save('defeat', load('defeat'), fade=.6)

# Synthesised
t = time(.55)
bolt = sweep(t, 2300, 130, 15) * decay(t, 9) + .5 * sweep(t, 4100, 260, 21) * decay(t, 14) + .3 * band(noise(t), 1800, 9000) * decay(t, 40)
save('pulse', room(mix((0, bolt, 1), (.12, bolt, .9), (.24, bolt, .82)), .5, .3))
t = time(.42)
whoosh = band(noise(t), 500, 5200) * np.sin(np.pi * np.clip(t / .3, 0, 1)) ** 3
save('blade', room(mix((0, whoosh, .55), (.17, cut(speed(collapse, 1.6), .6), 1), (.17, ring(time(.7), [1240, 2110, 3370], 9), .3)), .4, .2), fade=.2)
t = time(.4)
save('armor', mix((0, cut(speed(collapse, 1.9), .4), 1), (0, sweep(t, 190, 60, 20) * decay(t, 14), .8), (.004, ring(t, [1830, 2790, 4210], 20), .33)), fade=.1)
t = time(.8)
save('ricochet', room(mix((0, band(noise(t), 2500, 0) * decay(t, 60), .6), (.01, sweep(t, 3900, 1250, 3.2) * decay(t, 6) * (1 + .3 * np.sin(2 * np.pi * 37 * t)), .7)), .5, .3), peak=.7, fade=.2)
def clack(low, tones, k=70):
    t = time(.12)
    return band(noise(t), low, 9000) * decay(t, k) + .4 * ring(t, tones, k * .6)
save('reload', room(mix((0, clack(900, [820, 1730]), .7), (.05, band(noise(time(.12)), 1400, 5000), .1),
                        (.33, clack(500, [430, 1190], 50), 1), (.56, clack(1200, [1510, 2480]), .7), (.66, clack(800, [960, 2050]), .95)), .2, .15), fade=.1)
t = time(1.6)
save('blast', room(mix((0, cut(speed(wreck, 1.45), 2.2), 1), (0, sweep(t, 160, 32, 9) * decay(t, 3.2), .95), (0, band(noise(t), 60, 5200) * decay(t, 8), .8)), .9, .2), fade=.8)
t = time(.22)
save('step', mix((0, sweep(t, 120, 55, 30) * decay(t, 26), 1), (0, band(noise(t), 300, 2600) * decay(t, 45), .5), (.006, ring(t, [410, 930, 1660], 26), .22), (.055, band(noise(t), 2000, 6500) * decay(t, 50), .13)), peak=.6)
t = time(1.7)
save('battery', room(mix((0, cut(speed(sniper, .55), 1.7), .8), (0, sweep(t, 420, 38, 8) * decay(t, 3.4), 1), (.02, band(noise(t), 700, 5400) * decay(t, 5) * (.6 + .4 * np.sin(2 * np.pi * 63 * t)), .22)), .9, .25), fade=.6)
t = time(.95)
save('shield', room(mix((0, ring(t, [212, 317, 633, 1268], 4) * (1 + .5 * np.sin(2 * np.pi * 21 * t)), .8), (0, band(noise(t), 900, 6000) * decay(t, 16), .5)), .6, .3), peak=.6, fade=.3)
t = time(1.8)
tone = np.sin(2 * np.pi * np.cumsum(np.where((t % .9) < .45, 466, 349)) / RATE)
save('alert', room(np.tanh(2.2 * tone) * np.clip(np.minimum(t, 1.8 - t) * 40, 0, 1), .7, .25, 2500), peak=.55, fade=.3)
t = time(1.1)
save('heal', room(sum(np.sin(2 * np.pi * f * t) * np.clip((t - i * .085) * 30, 0, 1) * decay(np.maximum(0, t - i * .085), 4.5) for i, f in enumerate([523, 659, 784, 1047, 1319])), .9, .45), peak=.5, fade=.3)
t = time(.8)
save('door', room(mix((0, band(noise(t), 1700, 7500) * np.exp(-((t - .18) / .16) ** 2), .5), (.06, sweep(t, 75, 115, 3) * np.clip((.55 - t) * 9, 0, 1), .5), (.5, cut(speed(collapse, .8), .5), 1)), .5, .2), fade=.2)
t = time(3.6)
def brass(f, at):
    s = np.maximum(0, t - at)
    swell = np.clip(s * 7, 0, 1) * decay(s, .9)
    return sum(np.sin(2 * np.pi * f * (1 + d) * h * s) * swell / h ** (1.9 - .7 * np.clip(s * 4, 0, 1) * decay(s, 1)) for h in range(1, 9) for d in (-.0018, .0021))
save('victory', room(sum(brass(f, at) for f, at in [(146.8, 0), (220, 0), (293.7, .02), (370, .34), (440, .34), (587.3, .68)]) + 5 * sweep(t, 110, 42, 9) * decay(t, 3.5), 1.6, .4), fade=1)

# Seamless engine-room loop: cross-fade the end of the bed into its start.
t = time(15)
hum = sum(np.sin(2 * np.pi * f * t + i) * (1 + .3 * np.sin(2 * np.pi * r * t)) / (i + 1) for i, (f, r) in enumerate([(41.2, .13), (55, .07), (82.6, .2), (110.4, .11)]))
bed = hum / 2 + band(noise(t), 60, 420) * 1.1 + band(noise(t), 1400, 3000) * .05
n = 3 * RATE
fade = np.sqrt(np.linspace(0, 1, n))
loop = bed[:-n].copy()
loop[:n] = loop[:n] * fade + bed[-n:] * fade[::-1]
save('hum', loop, peak=.5, fade=0)

# Narration: even out the loudness of the five story passages.
for i in range(1, 6):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', source / f'n{i}.mp3', '-af', 'loudnorm=I=-17:TP=-1.5', '-ac', '1', '-ar', str(RATE), '-b:a', '96k', target / f'story{i}.mp3'], check=True)
