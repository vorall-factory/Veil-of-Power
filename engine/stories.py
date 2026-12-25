"""The list of stories (stories.txt): one story = one Short. After the last one the bot makes up its own, in the same way."""
import glob
import random
import re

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


def _shot(text: str) -> dict:
    """"people fox:hug,owl:hug smile thing=cup feel=warm word=and" -> one picture."""
    text = re.sub(r"[,;](?=[a-z]+=)", " ", text)                    # "yony:read,thing=duck" means "yony:read thing=duck"
    view, *rest = text.split()
    s: dict = {"view": view}
    for q in rest:
        key, eq, what = q.partition("=")
        if eq:
            s[key] = what
        elif ":" in q:
            s["who"] = q.split(",")
        elif q == "gray":
            s["gray"] = True
        else:
            s["does"] = q
    return s


def script(file: str) -> dict:
    """A story that was written by hand (scripts/*.txt): what is said | what we see ; and then."""
    s: dict = {"lines": [], "cast": {}}
    for row in open(file, encoding="utf-8"):
        row = row.strip()
        if " | " in row:
            say, seen = row.split(" | ")
            s["lines"].append({"say": say.strip(), "shots": [_shot(x) for x in seen.split(";")]})
        elif row:
            key, what = row.split(": ", 1)
            s[key] = {n: {"kind": k.split()[0], "size": (k.split() + ["normal"])[1]} for n, k in (x.strip().split("=") for x in what.split(","))} if key == "cast" else int(what) if key == "seconds" else what
    return s


SCRIPTS = {s["title"]: s for s in map(script, sorted(glob.glob(path("scripts", "*.txt"))))}


def finished(story: dict) -> dict | None:
    """The whole story, if it is already written."""
    if story.get("hand"):
        return story | {"seconds": 95, "idea": "Every boat that ever sank here came back. All together, as one giant."}
    if s := SCRIPTS.get(story.get("title")):
        return story | s | {"giant": story["giant"] | {"mouth": s.get("mouth", "teeth")}}
    return None


def next_one(used: list[int], seconds: int) -> int:
    """The first story that was not told yet and fits: one that is already written has its own length."""
    k = 0
    while k in used or k < COUNT and (f := finished(STORIES[k])) and f["seconds"] != seconds:
        k += 1
    return k


def number(k: int) -> dict:
    """Story k (from 0) of the list; after the list: its own idea, with three of the owner's as the example."""
    if k < COUNT:
        return STORIES[k]
    return {"n": k + 1, "own": True, "like": [f"{s['title']}: {s['tells']}" for s in random.Random(k).sample(STORIES[1:], 6)]}
