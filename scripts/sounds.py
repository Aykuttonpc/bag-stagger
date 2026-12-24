"""Music and effects of the game; everything is synthesized here, no outside recordings.
Usage: python3 scripts/sounds.py [music|effects]"""
import os
import sys

import numpy as np

import studio as S
from studio import Song, clock, edges, effect, glide, hiss, layer, polish, voice

RATE = 24000
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "sounds")
LADDER = [72, 74, 76, 79, 81, 84, 86, 88]
DESK = {"drums": (-21, .06, 45, 9000), "tops": (-28, .07, 900, 9800), "bass": (-19, .03, 38, 2400), "chords": (-24, .12, 250, 5200), "lead": (-20, .18, 250, 7000), "side": (-25, .18, 250, 6500)}


def notes(inst, *list_):
    return [(at, inst(n, long), g) for at, n, long, g in list_]


def slide(points, length, shape=(1,), decay=0.):
    return edges(voice(glide(points, length), shape) * np.exp(-decay * clock(length)), .006, .04)


def stroll():
    """A walk that thinks it is casual: whistle, ukulele, sneaky bass, and a tuba that gives the game away."""
    s = Song(112, 64, swing=.6)
    chords = [(48, 4), (45, 3), (50, 3), (43, 4)] * 2 + [(53, 4), (53, 3), (48, 4), (45, 4), (50, 4), (43, 4), (48, 4), (43, 4)]
    tune = [[(0, 79), (1, 76), (1.5, 79), (2, 81), (3, 79)], [(0, 76), (1, 72), (1.5, 76), (2, 79)], [(0, 77), (.5, 76), (1, 74), (2, 77), (2.5, 81), (3, 79)], [(0, 74), (1.5, 71), (2, 74), (3, 67)],
            [(0, 79), (1, 76), (1.5, 79), (2, 84), (3, 83)], [(0, 81), (1, 76), (1.5, 79), (2, 76)], [(0, 74), (.5, 76), (1, 77), (2, 81), (2.5, 79), (3, 77)], [(0, 76), (.5, 74), (1, 71), (2, 74), (3, 79)]]
    lift = [[(0, 84), (1, 81), (2, 77), (3, 81)], [(0, 80), (1.5, 81), (2, 84)], [(0, 83), (.5, 84), (1, 88), (2, 84), (3, 79)], [(0, 85), (1, 81), (2, 79), (3, 76)],
            [(0, 78), (.5, 81), (1, 86), (2, 84), (3, 81)], [(0, 79), (.5, 83), (1, 86), (2, 83), (3, 79)], [(0, 84), (1, 88), (2, 91)], [(0, 79), (.5, 79), (1, 81), (1.5, 83)]]
    for bar, (root, third) in enumerate(chords):
        at = bar * 4
        low = root - 12
        for beat, n, vel in ((0, low, 1), (1, low + 7 if low + 7 < 48 else low - 5, .8), (2, low, .9), (2.5, low + third, .6), (3, low + 7 if low + 7 < 48 else low - 5, .9)):
            s.add("bass", S.pizz(n + 12, .4), at + beat, vel)
            if bar > 7:
                s.add("bass", S.tuba(n, .22), at + beat, vel * .7)
        for beat in (.5, 1, 1.5, 2.5, 3, 3.5):
            s.chord("chords", S.uke, [root + 12, root + 12 + third, root + 19, root + 24], at + beat, .3, .9 if beat in (1, 3) else .55, -.25, .012)
        s.add("drums", S.kick(.16, 55, 100), at, .8)
        s.add("drums", S.kick(.16, 55, 100), at + 2, .7)
        for beat in (1, 3):
            s.add("tops", S.snap(), at + beat, 1, .2)
            if bar > 7:
                s.add("drums", S.brush(), at + beat, .7, -.1)
        for i in range(8):
            s.add("tops", S.shaker(), at + i * .5, .5 if i % 2 else .3, -.35)
        for beat, n in (tune[bar] if bar < 8 else lift[bar - 8]):
            s.add("lead", S.whistle(n, .42), at + beat, 1, .05)
            s.add("side", S.marimba(n - 12, .4), at + beat, .8, .3)
            if bar > 7:
                s.add("side", S.glock(n, .4), at + beat, .5, -.3)
        if bar % 4 == 3:
            s.add("side", S.plunger(62, .2), at + 3, .9, -.4)
            s.add("side", S.plunger(59, .3), at + 3.5, .9, -.4)
    return s.mix(DESK, -16)


def rustle(seed):
    return layer((0, hiss(.09, 1400 + seed * 200, 8000, 26), .8), (.06, hiss(.12, 1000, 6500, 20), .7), (.03, S.block(74 + seed * 4, .06), .8), (.05, S.marimba(72 + seed * 5, .2), .6))


def sounds():
    meow = slide([(0, 480), (.08, 900), (.22, 780), (.42, 430)], .44, (1, .8, .5, .4, .2), 1.5)
    out = {f"note{i + 1}": polish(layer((0, S.marimba(n, .35), .9), (0, S.glock(n, .35), .35)), .44, .06) for i, n in enumerate(LADDER)}
    return out | {
        "tap": polish(layer((0, S.block(76, .05), 1), (.01, hiss(.03, 1500, 7000, 60), .4)), .34),
        "whoosh1": polish(hiss(.2, 300, 2600, 9), .3), "whoosh2": polish(hiss(.24, 220, 1900, 8), .3),
        "bag1": polish(rustle(0), .6, .03), "bag2": polish(rustle(1), .6, .03), "bag3": polish(rustle(2), .6, .03),
        "coin": polish(layer(*notes(S.glock, (0, 84, .2, .8), (.05, 91, .3, .8))), .3, .06),
        "door": polish(layer(*notes(S.glock, *[(i * .07, n, .5, .9) for i, n in enumerate((76, 79, 84, 88))]), (0, S.clap(), .4), (.2, S.kick(), .5), *notes(S.horn, (.2, 72, .3, .6), (.2, 76, .3, .5))), .62, .12),
        "warn": polish(layer(*notes(S.block, (0, 88, .06, 1), (.11, 88, .06, 1))), .42, .02),
        "ball": polish(layer((0, S.kick(.16, 90, 200), 1), (0, slide([(0, 260), (.16, 150)], .2, (1, .4), 12), .7), (0, S.clap(.08), .4)), .75, .04),
        "bird": polish(layer((0, hiss(.2, 600, 4000, 10), .5), (.02, slide([(0, 700), (.06, 1100), (.12, 650), (.2, 1000), (.3, 520)], .32, (1, .8, .6, .4), 3), .8), (0, S.kick(.1, 90, 160), .6)), .62, .04),
        "cat": polish(layer((0, meow, .9), (0, S.kick(.1, 80, 150), .6)), .6, .05),
        "phew": polish(layer((0, slide([(0, 1500), (.28, 640)], .3, (1, .2), 2), .5), (0, hiss(.26, 700, 3000, 6), .5)), .34, .06),
        "crash": polish(layer((0, slide([(0, 900), (.3, 260)], .3, (1, .4), 0), .5), (.28, S.kick(.3, 40, 140), 1), (.28, S.crash(.9), .5), *[(.3 + i * .055, S.block(62 + (i * 5) % 23, .06), .8 - i * .06) for i in range(9)], *notes(S.plunger, (.75, 60, .16, .8), (.93, 57, .16, .8), (1.11, 52, .5, .9)), (.32, hiss(.4, 800, 7000, 7), .4)), .85, .06),
        "pass": polish(layer(*notes(S.horn, (0, 72, .1, .8), (.1, 76, .1, .8), (.2, 79, .4, 1)), (.2, S.clap(), .7), *notes(S.glock, (.2, 91, .4, .7))), .7, .1),
        "win": polish(layer(*notes(S.horn, *[(i * .1, n, .12, .8) for i, n in enumerate((67, 72, 76))], (.3, 79, .7, 1), (.3, 84, .7, .7)), (.3, S.tuba(48, .7), .7), (.3, S.crash(1.1), .4), (.3, S.kick(), .8), (.3, S.clap(), .6)), .8, .14),
        "coins": polish(layer(*[(i * .04, S.shaker(), .7) for i in range(6)], *notes(S.glock, *[(i * .05, n, .3, .8) for i, n in enumerate((79, 84, 88, 91, 96))])), .5, .1),
        "buy": polish(layer(*notes(S.keys, *[(i * .08, n, .25, .85) for i, n in enumerate((72, 76, 79, 84))]), (.24, S.clap(), .5), (.26, S.glock(96, .5), .7)), .6, .12),
        "wrong": polish(layer(*notes(S.tuba, (0, 41, .1, 1), (.1, 38, .16, 1))), .45),
    }


def main(what):
    os.makedirs(OUT, exist_ok=True)
    if what != "effects":
        # AAC adds silence at the seams, so the loop stays as WAV and only effects are packed.
        S.write(os.path.join(OUT, "music.wav"), stroll(), RATE)
    if what != "music":
        for name, x in sounds().items():
            effect(OUT, name, x)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "all")
