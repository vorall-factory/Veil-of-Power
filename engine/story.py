"""Makes one Short from a written story (out/<name>_story.json).

python -m engine.story 261225_3 --voices            # voice, music, pictures' times, thumbnail
python -m engine.story 261225_3 --piece 2 --of 4    # one piece of the picture (each GitHub machine does one)
python -m engine.story 261225_3 --join --of 4       # the pieces and the sound together
python -m engine.story 261225_3 --sheet             # a small picture of every shot, to look at
"""
import argparse
import io
import json
import os

import soundfile as sf

from . import director, film, score, voices
from .show import CONFIG, out, path

AFTER, LONGEST = 2.4, 176


def record(texts: list[str], seconds: int):
    """The voice, with the pauses that make it exactly as long as it should be."""
    gaps = [.2] + [1.0 if a.rstrip().endswith(("...", "?")) or len(a.split()) < 6 else .8 for a in texts[:-1]]
    said = [{"who": "teller", "text": t, "gap": g} for t, g in zip(texts, gaps)]
    sound, lines = voices.record(said)
    spoken, pause = sum(l["end"] - l["start"] for l in lines), sum(gaps[1:])
    k = min(1.6, max(.45, (seconds - AFTER - .2 - spoken) / max(pause, .1)))
    if spoken + pause * k + AFTER > LONGEST:
        voices.FASTER = min(1.12, (spoken + pause * k + AFTER) / LONGEST * 1.02)
    for l, g in zip(said[1:], gaps[1:]):
        l["gap"] = round(g * k, 3)
    return voices.record(said)


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("name")
    for flag in ("voices", "sheet", "join"):
        p.add_argument(f"--{flag}", action="store_true")
    p.add_argument("--piece", type=int)
    p.add_argument("--of", type=int, default=1)
    a = p.parse_args()
    tag, fps = a.name, CONFIG["short"]["fps"]
    story = json.load(open(out(f"{tag}_story.json"), encoding="utf-8"))
    scene, hand = "lost_boats" if story.get("hand") else "auto", story.get("hand")
    if a.voices:
        if hand:
            rows = [x.strip().split(" ", 1) for x in open(path("episodes", "001", f"{hand}.txt"), encoding="utf-8") if x[:1].isdigit() or x[:1] == "."]
            sound, lines = voices.record([{"who": "teller", "gap": float(g), "text": t} for g, t in rows])
        else:
            sound, lines = record([l["say"] for l in story["lines"]], story["seconds"])
            json.dump(director.build(story, lines), open(out(f"{tag}_film.json"), "w"))
        sf.write(out(f"{tag}_voice.wav"), sound, voices.RATE)
        json.dump(lines, open(out(f"{tag}_lines.json"), "w"))
    lines = json.load(open(out(f"{tag}_lines.json")))
    seconds = round(lines[-1]["end"] + AFTER, 2)
    frames = int(seconds * fps)
    give = {"LENGTH": seconds, **({} if hand else {"STORY": json.load(open(out(f"{tag}_film.json")))})}
    piece = lambda i: out(f"{tag}_{i:02d}.mp4")
    if a.voices or a.sheet:
        with film.camera(scene, lines, "short", give) as shoot:
            cuts, moods, sounds = shoot.page.evaluate("[window.CUTS, window.MOODS, window.SOUNDS]")
            if a.sheet:
                sheet(shoot, cuts, tag)
        print(f"[story] {tag}: {seconds} s, {len(cuts)} pictures", flush=True)
    if a.voices:
        voice, _ = sf.read(out(f"{tag}_voice.wav"), dtype="float32")
        sf.write(out(f"{tag}.wav"), score.score(voice, moods, sounds, seconds, story.get("n", 1)), score.SR)
        thumb(story, give, tag)
    elif a.join:
        print("[story]", film.join([piece(i + 1) for i in range(a.of)], out(f"{tag}.wav"), out(f"{tag}.mp4")))
    elif a.piece:
        film.film(scene, lines, *film.share(frames, a.piece, a.of), piece(a.piece), "short", fps, give)


def thumb(story: dict, give: dict, tag: str) -> None:
    """OWNER RULE: the thumbnail is scary or silly, whatever fits the story better. One big face, one giant, no words."""
    try:
        if story.get("hand"):
            world = director.look(story | {"cast": {"frog": {"kind": "frog"}, "fox": {"kind": "fox"}}, "giant": story["giant"]})
            world["giant"]["boats"], ask = True, {"style": "scary", "who": "frog", "does": "scared", "giant": "roar"}
        else:
            world, ask = give["STORY"], story.get("thumb") if isinstance(story.get("thumb"), dict) else {}
        style = director.pick(ask.get("style"), ("scary", "silly"), "scary")
        who = director.pick(ask.get("who"), (*world["cast"], "yony"), next(iter(world["cast"])))
        does = director.pick(ask.get("does"), ("scared", "shout", "happy", "cry", "sad", "dance", "hold", "sleep"), "scared" if style == "scary" else "happy")
        giant = director.pick(ask.get("giant"), director.GIANT, "roar" if style == "scary" else "laugh")
        one = {"on": 0, "view": "poster", "who": [f"{who}:{does}"], "does": giant, "feel": "scary" if style == "scary" else "funny", "thing": world["thing"], "time": "night", "lights": "on"}
        line = [{"who": "teller", "text": "x", "start": 0.2, "end": 2.6, "words": [["x", 0.2]]}]
        with film.camera("auto", line, "short", {"LENGTH": 3, "QUIET": 1, "STORY": world | {"shots": [one]}}) as shoot:
            with open(out(f"{tag}_thumb.jpg"), "wb") as f:
                f.write(shoot(1.7))
        print(f"[story] thumbnail: {style}, {who} {does}, the giant: {giant}", flush=True)
    except Exception as e:                                      # a thumbnail never stops the video
        print(f"[story] no thumbnail this time: {str(e)[:300]}", flush=True)


def sheet(shoot, cuts, tag, across=8) -> None:
    from PIL import Image, ImageDraw
    small = []
    for i, (start, end) in enumerate(cuts):
        im = Image.open(io.BytesIO(shoot(start + (end - start) * .75))).resize((240, 427))
        ImageDraw.Draw(im).text((6, 4), f"{i}  {end - start:.1f}s", fill="white", stroke_width=2, stroke_fill="black")
        small.append(im)
    for n in range(0, len(small), across * 3):
        part = small[n:n + across * 3]
        page = Image.new("RGB", (across * 240, (len(part) + across - 1) // across * 427))
        for i, im in enumerate(part):
            page.paste(im, (i % across * 240, i // across * 427))
        page.save(out(f"{tag}_sheet_{n // (across * 3)}.jpg"), quality=88)


if __name__ == "__main__":
    main()
