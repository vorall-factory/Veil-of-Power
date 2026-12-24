"""Turns what Gemini asked for into pictures that always work (the views are in studio/stage.js). Whatever is wrong or missing is
repaired here, so a story never stops because of a small mistake."""
from __future__ import annotations

import random
import re

BODIES = ("golem", "beast", "bird", "shell", "hill", "moth", "jelly", "serpent", "hood")
COLORS = ("red", "orange", "gold", "green", "teal", "blue", "violet", "pink", "white", "black", "wreck")
EYES = ("cyan", "yellow", "red", "white", "green", "pink", "orange")
CROWNS = ("none", "sails", "antlers", "horns", "trees", "crown", "candles", "mushrooms", "chimneys", "ears", "flowers")
MADE = ("wood", "stone", "leaves", "fur", "ice", "books", "wax", "cloth", "metal")
PLACES = ("harbor", "lake", "field", "forest", "desert", "snow", "mountain", "swamp", "clouds", "islands")
WET = ("harbor", "lake", "swamp", "islands")
SKIES = ("violet", "blue", "emerald", "ember", "dusk", "gold", "ice", "toxic", "crimson")
KINDS = ("fox", "frog", "owl", "mushroom", "candle", "human", "cat", "rabbit", "bear", "crow", "cactus", "fish", "snowman", "pumpkin", "moon", "stone", "ghost", "clock", "tree")
THINGS = ("lantern", "note", "letter", "key", "flower", "door", "bell", "mirror", "clock", "book", "crown", "cup", "candle", "egg", "seed", "bottle", "shoe", "hat", "suitcase", "chair", "table",
          "star", "moon", "coin", "balloon", "umbrella", "cake", "map", "feather", "mask", "musicbox", "fish", "apple", "jar", "drum", "bed", "ladder", "stone", "scarf", "cage", "boat", "wheel", "shadow", "heart", "house")
DOES = ("stand", "wave", "point", "shake", "nod", "scared", "sad", "cry", "happy", "jump", "dance", "run", "look_up", "hug", "hold", "sleep", "ring", "think", "shout", "turn", "lantern")
GIANT = ("absent", "stand", "sleep", "wake", "roar", "speak", "laugh", "smile", "sad", "cry", "blink", "look", "nod", "shake", "wave", "reach", "leave", "sink")
FEELS = ("calm", "scary", "sad", "funny", "warm", "happy")
# view: (what it shows, how many people it wants (least, most), needs a thing, is the giant in it)
VIEWS = {
    "bay": ("from behind, 1-3 people look out at the big empty dark; the giant is absent, or very small far away", 1, 3, False, False),
    "rise": ("the giant comes up out of the water or the ground, enormous", 0, 0, False, True),
    "giant": ("the whole giant from far below; one small person may stand in front", 0, 1, False, True),
    "body": ("the camera glides over the giant's body, for what it is made of", 0, 0, False, True),
    "face": ("the giant's face, close", 0, 0, False, True),
    "step": ("people from behind, the giant takes one step closer and the ground jumps", 1, 3, False, True),
    "behind": ("people look at us, and the giant stands right behind them", 1, 3, False, True),
    "people": ("2 or 3 people in front of the houses, talking, arguing, hugging (hug + hug), giving something (hold)", 1, 3, False, False),
    "close": ("one person close, to feel what he feels", 1, 1, False, False),
    "arrive": ("somebody walks out of the town toward us", 1, 1, False, False),
    "travel": ("somebody goes out alone toward the giant, by boat on water, on a horse or on foot on land", 1, 1, False, False),
    "above": ("from high above, one person is very small, with something huge under or over him", 1, 1, False, False),
    "hand": ("the giant's hand comes up under somebody", 1, 1, False, True),
    "lift": ("the giant lifts somebody up to its face", 1, 1, False, True),
    "meet": ("over the shoulder of the small person on the hand, eye to eye with the giant", 1, 1, False, True),
    "on_hand": ("the small person on the giant's hand, seen from the front, high above the town", 1, 2, False, True),
    "inside": ("the giant's chest opens like two doors and we see what it hides", 0, 1, False, True),
    "inside_close": ("close: what is inside the giant's chest", 0, 0, False, True),
    "kneel": ("the giant kneels in front of the town and puts down 1-3 people, or the thing", 0, 3, False, True),
    "little": ("a small, young one of the same kind as the giant, only as big as a house, next to the path; people may look at it", 0, 3, False, True),
    "town": ("the whole town from outside, with its lights", 0, 3, False, False),
    "crowd": ("many townspeople together (the first one tells what all of them do)", 0, 3, False, False),
    "window": ("somebody in a window shuts it", 1, 1, False, False),
    "thing": ("the thing of the story, close, on a box; somebody may look at it", 0, 1, True, False),
    "many": ("a whole field or bay full of the same thing, people look at it", 0, 3, True, False),
    "huge": ("the thing, as big as a tower, stands out there; it can rise", 0, 1, True, False),
    "gone": ("empty: whatever was there is gone; people from behind", 0, 3, False, False),
    "last": ("ONLY for the last line: the thing lies there alone, and behind it the giant slowly comes up (or stays absent)", 0, 1, True, True),
}
LIKE = {"giant_face": "face", "together": "people", "talk": "people", "reveal": "inside", "ride": "travel", "walk": "travel", "look": "bay", "empty": "gone", "monster": "giant", "item": "thing", "row": "many"}


def pick(x, allowed, other):
    x = re.sub(r"[^a-z_]", "", str(x or "").lower().replace(" ", "_"))
    return x if x in allowed else other


def look(story: dict) -> dict:
    """The town, the giant and the people: only things the studio has."""
    g = story.get("giant") if isinstance(story.get("giant"), dict) else {}
    r = random.Random(str(story.get("title")))
    cast = {}
    for name, o in (story.get("cast") or {}).items() if isinstance(story.get("cast"), dict) else []:
        name = re.sub(r"[^a-z]", "", str(name).lower())
        if name and name not in ("yony", "giant") and isinstance(o, dict) and len(cast) < 5:
            cast[name] = {"kind": pick(o.get("kind"), KINDS, r.choice(KINDS)), "small": o.get("size") == "small", "big": o.get("size") == "big", "long": bool(re.search(r"girl|mother|granny|grandma|sister|queen|widow|wife|aunt|daughter|lady|she|weaver|nurse", name))}
    while len(cast) < 2:
        kind = r.choice([k for k in KINDS if k not in cast])
        cast[kind] = {"kind": kind, "small": False, "big": False}
    place = pick(story.get("place"), PLACES, r.choice(PLACES))
    body = pick(g.get("body"), BODIES, r.choice(BODIES))
    return {"place": place, "sky": pick(story.get("sky"), SKIES, r.choice(SKIES)), "travel": "boat" if place in WET else pick(story.get("travel"), ("horse", "walk"), "walk"),
            "giant": {"body": body, "color": pick(g.get("color"), COLORS, r.choice(COLORS)), "eyes": pick(g.get("eyes"), EYES, r.choice(EYES)), "crown": pick(g.get("crown"), CROWNS, "none"),
                      "made": pick(g.get("made"), MADE, None), "mouth": pick(g.get("mouth"), ("teeth", "smile", "none"), "teeth"), "count": g.get("count") if g.get("count") in (1, 2, 3) else 2},
            "inside": pick(story.get("inside"), ("people", "lights", "houses", "nothing", *THINGS), "lights"), "thing": pick(story.get("thing"), THINGS, "lantern"),
            "cast": cast, "moon": pick(story.get("moon"), ("normal", "huge", "none"), "normal"), "seed": sum(map(ord, str(story.get("title")))) % 997 + 1}


def _people(asked, cast: dict, most: int) -> list[str]:
    out = []
    for q in asked if isinstance(asked, list) else [asked] if asked else []:
        name, _, does = str(q).lower().partition(":")
        name = re.sub(r"[^a-z]", "", name)
        if name in cast or name == "yony":
            if name not in [o.split(":")[0] for o in out]:
                out.append(f"{name}:{pick(does, DOES, 'stand')}")
    return out[:most]


def shot(asked: dict, world: dict, line: int, last: bool, r: random.Random) -> dict:
    view = pick(asked.get("view"), (*VIEWS, *LIKE), "people")
    view = LIKE.get(view, view)
    if view == "last" and not last:
        view = "thing"
    if view == "above" and world["place"] not in WET:
        view = "travel"
    _, least, most, needs, giant = VIEWS[view]
    who = _people(asked.get("who"), world["cast"], most)
    while len(who) < least:
        rest = [n for n in (*world["cast"], "yony") if n not in [w.split(":")[0] for w in who]]
        who.append(("yony" if view in ("travel", "arrive", "hand", "lift", "meet", "on_hand", "above") and "yony" in rest else r.choice(rest)) + ":stand")
    s: dict = {"on": line, "view": view, "who": who}
    if asked.get("word"):
        s["word"] = re.sub(r"[^a-z']", "", str(asked["word"]).lower())
    does = pick(asked.get("does"), GIANT + ("rise", "stay"), "")
    if does and (giant or view in ("bay", "huge", "window")):
        s["does"] = does
    if view == "bay":
        s["does"] = s.get("does") or "absent"
    thing = pick(asked.get("thing"), THINGS, "")
    if thing or needs or any(w.endswith(":hold") for w in who):
        s["thing"] = thing or world["thing"]
    for key, allowed in (("feel", FEELS), ("lights", ("on", "off", "going_on", "going_off")), ("time", ("night", "morning")), ("moon", ("normal", "huge", "none")), ("weather", ("rain", "snow", "storm"))):
        if q := pick(asked.get(key), allowed, ""):
            s[key] = q
    if asked.get("gray") is True:
        s["gray"] = 0.9
    return s


# what else can be shown while the same line goes on
MORE = {"rise": "face", "giant": "body", "body": "face", "face": "giant", "step": "behind", "behind": "face", "bay": "close", "people": "close", "close": "people", "arrive": "close", "travel": "close", "hand": "lift", "lift": "meet", "meet": "on_hand",
        "on_hand": "meet", "inside": "inside_close", "inside_close": "inside", "kneel": "crowd", "little": "people", "town": "crowd", "crowd": "town", "window": "town", "thing": "people", "many": "bay", "huge": "bay", "gone": "crowd", "above": "travel", "last": "thing"}


def build(story: dict, lines: list[dict]) -> dict:
    """The film: the town, and one picture after another. lines = the recorded voice with its times."""
    world, r = look(story), random.Random(str(story.get("title")))
    shots: list[dict] = []
    time, lights = "night", "on"
    for i, l in enumerate(lines):
        asked = [a for a in story["lines"][i].get("shots") or [] if isinstance(a, dict)] or [{}]
        end = lines[i + 1]["start"] if i + 1 < len(lines) else l["end"] + 2.4
        length, last = end - l["start"], i == len(lines) - 1
        some = [shot(a, world, i, last, r) for a in asked[:1 if length < 2.4 else 2 if length < 5.6 else 3]]
        if last:                                                # it always ends on the picture that stays in your head
            if some[-1]["view"] not in ("last", "face", "gone", "close", "huge", "many", "crowd", "inside_close"):
                some[-1] = shot({"view": "last", "thing": some[-1].get("thing"), "feel": some[-1].get("feel")}, world, i, True, r)
            some = some[-1:] if length < 5.5 else some
        elif len(some) < (2 if length > 4.6 else 1):
            some.append(shot({**{k: v for k, v in some[-1].items() if k in ("who", "thing", "feel")}, "view": MORE[some[-1]["view"]]}, world, i, False, r))
        some = [s for k, s in enumerate(some) if not k or (s["view"], s["who"]) != (some[k - 1]["view"], some[k - 1]["who"])]
        words = [(re.sub(r"[^a-z']", "", w.lower()), at) for w, at in l["words"]]
        at = l["start"]
        for k, s in enumerate(some):
            if shots and k == 0 and (shots[-1]["view"], shots[-1]["who"]) == (s["view"], s["who"]) and s["view"] != "last":
                swap = MORE[s["view"]]                          # never the same picture twice in a row
                s = some[k] = shot({**{q: v for q, v in s.items() if q in ("who", "thing", "feel", "time", "lights", "word")}, "view": swap}, world, i, last, r)
            when = next((t for w, t in words if w == s.get("word")), None) if k else None
            s.pop("word", None)
            if k:
                even = l["start"] + length * k / len(some)
                when = when if when and at + 1.2 <= when <= end - 1.2 else even if even - at >= 1.1 else at + 1.1
                s["at"] = round(when - l["start"], 3)
                at = when
            time = s.setdefault("time", time)
            if "lights" not in s:
                s["lights"] = lights
            lights = {"going_on": "on", "going_off": "off"}.get(s["lights"], s["lights"])
            shots.append(s)
    if shots[0]["view"] in ("people", "close", "town", "thing"):          # the first second decides if somebody stays
        shots[0] = shot({"view": "behind", "who": shots[0]["who"], "feel": "scary"}, world, 0, False, r) | {"time": "night", "lights": "on"}
    return world | {"shots": shots}
