"""The list of stories (stories.txt): one story = one Short. After the last one the bot makes up its own, in the same way."""
import random

from .show import path

KEYS = ("title", "tells", "world", "giant", "inside", "thing")


def _one(line: str, n: int) -> dict:
    s = dict(zip(KEYS, (x.strip() for x in line.split(" | "))))
    place, sky = (x.strip() for x in s.pop("world").split(","))
    body, color, eyes, crown, made = (x.strip() for x in s["giant"].split(","))
    s |= {"n": n, "place": place, "sky": sky, "giant": {"body": body, "color": color, "eyes": eyes, "crown": crown, "made": made}}
    if s["tells"].startswith("by hand:"):
        s["hand"] = s["tells"].split(":")[1].strip()
    return s


STORIES = [_one(line, i) for i, line in enumerate((x[2:].strip() for x in open(path("stories.txt"), encoding="utf-8") if x.startswith("- ")), 1)]
COUNT = len(STORIES)


def number(k: int) -> dict:
    """Story k (from 0) of the list; after the list: its own idea, with three of the owner's as the example."""
    if k < COUNT:
        return STORIES[k]
    return {"n": k + 1, "own": True, "like": [f"{s['title']}: {s['tells']}" for s in random.Random(k).sample(STORIES[1:], 6)]}
