"""Writes a new story of YONY with Gemini: first every word, then the pictures. "Lost Boats", the video the owner chose as the model, is always the example."""
from __future__ import annotations

import json
import random
import re

from . import director, gemini, stories
from .show import path

BEST = "gemini-flash-latest"
WORDS_A_SECOND = 3.25                # measured on Lost Boats, pauses included
MODEL = [re.sub(r"^[\d.]+ ", "", x.strip()) for x in open(path("episodes", "001", "lost_boats.txt"), encoding="utf-8") if x[:1].isdigit()]

SHOW = """YOU WRITE FOR "YONY": short, mysterious, beautiful stories on YouTube Shorts. Every story is a new strange town, told by one narrator. Viewers are teens and older.
- Each town has ONE strange rule that everybody there finds normal. Something enormous is out there. Everybody is afraid of it.
- Then somebody finds out what it really is, or what it really wants, and it changes everything we thought. That turn is the heart of the story.
- And the last line gives one more turn, quiet and big, that makes people watch again.
- YONY is a silent stranger with a violet hood, an orange scarf, two bright eyes, a grin, twig antlers and a lantern. Nobody knows what he is. He comes when things get strange. He never speaks, he only does something nobody else dared. He may come late in the story. (The joke that he is always smiling was already told: never again.)
- The people of the towns are foxes, owls, frogs, candles, mushrooms, humans, moons: nobody finds that strange.
- No school. Boats, horses, fields, hills, forests, weather, lights."""
STYLE = """HOW IT SOUNDS:
- Simple words, short sentences, like somebody telling a secret. Present or past tense, always the same one. Every sentence is something we can SEE.
- The first line starts with exactly "In this town," and says the strange rule, so that nobody could scroll past.
- Every line leads to the next one: because, so, but, then. One problem from the start to the end. A new viewer understands everything.
- Small dry jokes in between, never more than one in a row ("To be fair, he's always smiling." "The candle man blows himself out, just to be safe.").
- Exact small details (forty years late for dinner), never "something magical happened".
- A detail from the beginning comes back at the end and means something else now.
- No lesson, no moral, never explain what it means, no "little did they know", no "but that's not all", no "suddenly".
- Nobody dies, no blood, no weapons, nothing cruel, nothing dangerous to copy, no romance, no religion or politics, no real people, brands, games or films."""
NEVER_COPY = "Never use the plot, names or sentences of Lost Boats or of any story, film, book or channel you know. Everything is new."


def _ask(prompt: str, temperature: float, key: str, light: bool = False) -> dict:
    out = gemini.ask(prompt, BEST, temperature, light=light)
    if isinstance(out, list):
        out = out[0] if len(out) == 1 and isinstance(out[0], dict) and key in out[0] else {key: out}
    if not isinstance(out, dict) or not out.get(key):
        raise RuntimeError("Gemini did not answer")
    return out


def _clean(x) -> str:
    x = re.sub(r"\([^)]*\)|\[[^\]]*\]|[*_\"“”]", "", str(x or "")).replace("—", ", ").replace("–", ", ").replace(" ,", ",")
    x = re.sub(r"\s+", " ", re.sub(r"\b[Ss]uddenly\b,? ?", "", x)).strip()       # never this word: the sentence is fine without it
    return x[:1].upper() + x[1:]


def count(lines: list[str]) -> int:
    return sum(len(x.split()) for x in lines)


def problems(lines: list[str], goal: int) -> list[str]:
    bad = []
    if not lines or not lines[0].startswith("In this town"):
        bad.append('the first line does not start with "In this town,"')
    if count(lines) < goal * 0.84:
        bad.append(f"it is too short: {count(lines)} words, it needs {goal}")
    if count(lines) > goal * 1.12:
        bad.append(f"it is too long: {count(lines)} words, it needs {goal}")
    if long := [x for x in lines if len(x.split()) > 34]:
        bad.append(f"these lines are too long to say in one breath: {long[:3]}")
    if re.search(r"\bstep (one|two|three|four|five|six|seven|eight|\d)", " ".join(lines).lower()):
        bad.append("it talks about the steps of the plan")
    if len(lines) > 12 and sum("because" in x.lower() for x in lines) > len(lines) * 0.25:
        bad.append('almost every sentence says "because": show what happens instead')
    if len(set(lines)) < len(lines):
        bad.append("a line is said twice")
    text = " ".join(lines).lower()
    for w in ("school", "teacher", "classroom", "roblox", "blood", "gun", "kill", "suddenly", "little did"):
        if re.search(rf"\b{w}", text):
            bad.append(f'the word "{w}" is not allowed')
    ours = " ".join(MODEL + [l["say"] for q in stories.SCRIPTS.values() for l in q["lines"]]).lower()
    w = re.sub(r"[^a-z' ]", "", text).split()
    mine = " " + " ".join(re.sub(r"[^a-z' ]", "", ours).split()) + " "
    if len(lines) < 200 and (same := {" ".join(w[i:i + 6]) for i in range(len(w) - 5) if f" {' '.join(w[i:i + 6])} " in mine}):
        bad.append(f"these words are copied from another story of ours: {sorted(same)[:4]}")
    if "yony" not in text:
        bad.append("Yony is not in it")
    return bad


def examples(story: dict, seconds: int, n: int = 1) -> str:
    """Whole stories at the level we want: Lost Boats, and others that were written by hand."""
    r = random.Random(str(story.get("n")))
    mine = [s for s in stories.SCRIPTS.values() if s["title"] != story.get("title")]
    some = r.sample([s for s in mine if s["seconds"] == seconds] or mine, n)
    return "\n\n".join(["LOST BOATS\n" + "\n".join(MODEL)] + [f"{s['title']}\n" + "\n".join(l["say"] for l in s["lines"]) for s in some])


def in_steps(story: dict, seconds: int, done: list[str], what: str, goal: int) -> dict:
    """When the best model has no free room left, the light one writes: first every step of the story, then a few steps at a time."""
    n, parts = (9, 3) if seconds < 120 else (16, 4)
    plan = _ask(f"""{SHOW}

{STYLE}

{what}

{NEVER_COPY}
Before anything is written, plan it in exactly {n} steps. Every step is one thing we SEE happen, and it happens BECAUSE of the step before. Everything follows from the one strange rule. Nothing comes in that has nothing to do with it.
1 = the rule, and it already looks strange. 2-3 = how people live with it, one small funny detail each. The giant is seen early and everybody is wrong about it.
In the middle somebody breaks the rule for a good reason, and the giant comes. Then Yony does one simple thing nobody dared (he never speaks).
Then the truth: what the giant really wanted. It explains things from the beginning. Then what the town does about it, something warm and a little funny.
{n} = the last turn, one single picture, it uses a small detail from step 1 to 4 that everybody had forgotten.
Return JSON: {{"title": "2 to 4 plain words and one emoji", "idea": "one sentence that makes somebody want to watch, without the truth", "people": "the 2 to 4 townspeople: who they are and one odd thing about each", "detail": "the small thing from the beginning that comes back at the end", "steps": ["...", ...]}}""", 0.9, "steps")
    steps = [_clean(x) for x in plan["steps"]][:n]
    if len(steps) < n - 2:
        raise RuntimeError("the plan is not complete")
    lines: list[str] = []
    for i in range(parts):
        now = steps[round(i * len(steps) / parts):round((i + 1) * len(steps) / parts)]
        before, want = count(lines), goal // parts
        for more in range(3):                                   # it likes to stop too early: then it goes on with the same steps
            missing = want - (count(lines) - before)
            if more and missing < want * 0.15:
                break
            last = lines.pop() if more and i == parts - 1 else ""      # the end stays the end
            how = f"{missing - 8} to {missing + 14} words, in {max(3, round(missing / 11))} to {max(5, round(missing / 8))} lines"
            again = "" if not more else "\nThese steps are already told too fast above. Go on from the last line with MORE about the same steps: what the others do, one more funny thing that goes wrong, a small exact detail."
            out = _ask(f"""{SHOW}

{STYLE}

THIS IS THE LEVEL WE WANT. Look at how short the sentences are, how each line answers the one before, and how the end works:
{examples(story, seconds, 2)}

NOW ANOTHER STORY. {NEVER_COPY}
All of its steps: {' / '.join(f'{j + 1}. {x}' for j, x in enumerate(steps))}
The people: {plan.get('people')}. The detail that comes back at the very end: {plan.get('detail')}.
{('ALREADY WRITTEN:' + chr(10) + chr(10).join(lines)) if lines else 'You write the beginning. The first line starts with "In this town," and says the rule.'}
WRITE NOW ONLY THIS{', it goes on right after the last line' if lines else ''}: {' THEN: '.join(now)}
{how}.{again} Whole little sentences, not lists of pictures. Say who does it. No sentence from above again.
{'This is the end. The last line is short, and it is the best line of all.' if i == parts - 1 and not more else 'It is not the end yet, nothing is explained too early.' + (f' Later it will end with: {last}' if last else '')}
Return JSON: {{"lines": ["...", ...]}}""", 0.85, "lines")
            new = [x for x in (_clean(q.get("say") if isinstance(q, dict) else q) for q in out["lines"]) if x and x not in lines and x != last]
            end = [last] if last else new[-1:] if i == parts - 1 else []
            for x in new if last or not end else new[:-1]:             # and never much more than fits into the video
                if count(lines) - before + count([x]) + count(end) <= want * 1.15:
                    lines.append(x)
            lines += end
    return {"title": plan.get("title"), "idea": plan.get("idea"), "lines": lines}


def words(story: dict, seconds: int, done: list[str]) -> dict:
    """Everything the narrator says."""
    goal, many = round((seconds - 3) * WORDS_A_SECOND), 25 if seconds < 120 else 44
    if story.get("own"):
        what = f"""Invent the story. It must feel like it belongs to these, and be none of them:\n- {chr(10).join(story['like'])}
Think of a town nobody has ever imagined, with a giant that is different from all of them. These were already told, stay away from them: {json.dumps(done[-120:], ensure_ascii=False)}"""
    else:
        what = f"""THE STORY IS DECIDED, tell exactly this one: "{story['title']}". {story['tells']}
The turn and the twist are the ones above. Fill it with your own details that all come from this idea. Do not say a twist before its time."""
    arc = ("The rule and what everybody is afraid of (first quarter). It gets closer, and somebody does what is forbidden (second quarter). Face to face, and the truth (third quarter). What happens then, and the last turn (last quarter)."
           if seconds < 120 else "The rule and the small life of this town (first fifth). The thing that goes wrong, step by step (second fifth). Somebody goes out there, and what happens on the way (third fifth). Face to face, the truth, and why it was like that (fourth fifth). What they do about it, and the last turn (last fifth). There is more time here: two or three townspeople with their own small story that is paid off at the end.")
    prompt = f"""{SHOW}

{STYLE}

THIS IS THE LEVEL WE WANT, our own best stories:
{examples(story, seconds)}

{NEVER_COPY}

{what}

LENGTH: about {goal} words in {many - 3} to {many + 4} lines. A line is what is said over one or two pictures: one to three short sentences, 5 to 26 words.
{arc}
Return JSON: {{"title": "2 to 4 plain words that describe it, and one emoji", "idea": "one sentence that makes somebody want to watch, without giving away the turn", "lines": ["In this town, ...", ...]}}"""
    best, found, light = None, {}, False
    for attempt in range(3):
        out = _ask(prompt, 1.0 if not attempt else 0.8, "lines") if not light else in_steps(story, seconds, done, what, goal)
        if not light and gemini.last_was_lite():
            light = True
            out = in_steps(story, seconds, done, what, goal)
        lines = [x for x in (_clean(q.get("say") if isinstance(q, dict) else q) for q in out["lines"]) if x]
        bad = problems(lines, goal)
        if best is None or (len(bad), -count(lines)) < (len(best), -count(found["lines"])):
            best, found = bad, out | {"lines": lines, "light": light}
        if not bad:
            break
        print(f"[writer] try {attempt + 1}: {bad}", flush=True)
        prompt = prompt.split("\nYOUR LAST TRY")[0] + f"\nYOUR LAST TRY was:\n{chr(10).join(lines)}\nWrite it again, better, and repair this: {'; '.join(bad)}"
    if any("first line" in b or "not allowed" in b or "Yony" in b for b in best) or count(found["lines"]) < goal * 0.7:
        raise RuntimeError(f"the story is not good enough: {best}")
    return found


def polish(story: dict, goal: int) -> dict:
    """Read once more by a strict editor: is it clear, does every line follow, does the end land?"""
    try:
        out = _ask(f"""{SHOW}

{STYLE}

You are the strict editor. Here is a draft for "{story['title']}":
{chr(10).join(f'{i + 1}. {x}' for i, x in enumerate(story['lines']))}

Read it like somebody who knows nothing. Where is it unclear who or what is meant? Which line does not follow from the one before? Which sentence is vague, explains the meaning, or could be in any story? Is the turn a real surprise that was prepared? Is the last line the best one?
Repair all of it. Keep the story, the order, what is good, and about {goal} words in the same number of lines. The first line starts with "In this town,".
Return JSON: {{"lines": ["...", ...]}}""", 0.6, "lines", True)
        lines = [x for x in (_clean(q.get("say") if isinstance(q, dict) else q) for q in out["lines"]) if x]
        if len(problems(lines, goal)) <= len(problems(story["lines"], goal)):
            return story | {"lines": lines}
    except RuntimeError:
        pass
    return story


EXAMPLE = """{"say": "In this town, nobody takes a boat out after dark.", "shots": [{"view": "above", "who": ["frog:wave"], "feel": "scary"}]}
{"say": "Because every boat that ever sank here... came back.", "shots": [{"view": "rise"}]}
{"say": "He's as tall as a mountain, and he's made of a hundred broken boats.", "shots": [{"view": "giant"}, {"view": "body", "word": "made"}]}
{"say": "And every night, he takes one step closer.", "shots": [{"view": "step", "who": ["fox:stand", "owl:stand"]}]}
{"say": "So every night, the fox rings the bell. The owl shuts her window.", "shots": [{"view": "close", "who": ["fox:ring"], "feel": "funny"}, {"view": "window", "who": ["owl:stand"], "word": "owl"}]}
{"say": "Then one night, a stranger walked onto the dock. His name was Yony.", "shots": [{"view": "arrive", "who": ["yony:stand"]}, {"view": "close", "who": ["yony:stand"], "word": "his"}]}
{"say": "It lifted him higher, and higher, all the way up to two burning eyes.", "shots": [{"view": "lift", "who": ["yony:look_up"]}, {"view": "meet", "who": ["yony:look_up"], "does": "stand", "word": "all"}]}
{"say": "Yony didn't scream. He held up his lantern. And the giant opened his chest.", "shots": [{"view": "on_hand", "who": ["yony:lantern"]}, {"view": "inside", "who": ["yony:lantern"], "feel": "warm", "word": "and"}]}
{"say": "The town turned off its lights, and he couldn't find the way.", "shots": [{"view": "town", "lights": "going_off", "feel": "sad"}]}
{"say": "A grandfather. A sister.", "shots": [{"view": "people", "who": ["grandpa:hug", "fox:hug"], "feel": "warm"}]}
{"say": "In the morning, the giant was gone.", "shots": [{"view": "gone", "who": ["fox:look_up", "owl:stand"], "time": "morning"}]}
{"say": "It said, one sailor is still missing. His name is Yony.", "shots": [{"view": "last", "thing": "note", "does": "stand"}]}"""


def pictures(story: dict, about: dict) -> dict:
    """What we see while each line is said."""
    fixed = "" if about.get("own") else f"""THE TOWN AND THE GIANT ARE DECIDED: place {about['place']}, sky {about['sky']}, giant {json.dumps(about['giant'])}, inside the giant: {about['inside']}, the thing: {about['thing']}. Repeat them."""
    lines = story["lines"]
    prompt = f"""You choose the pictures for an animated short film. The words are finished:
{chr(10).join(f'{i + 1}. {x}' for i, x in enumerate(lines))}

THE STUDIO CAN SHOW ONLY THIS.
VIEWS:
{chr(10).join(f'- {n}: {v[0]}' + (' (needs "thing")' if v[3] else '') for n, v in director.VIEWS.items())}
PEOPLE DO: {', '.join(director.DOES)} (ring = rings a bell, lantern = Yony lifts his lantern, hold = holds the thing). Write "name:does".
THE GIANT DOES ("does", in views with the giant): {', '.join(director.GIANT)}. absent = it is not there.
THINGS: {', '.join(director.THINGS)}
place: {', '.join(director.PLACES)}. sky (the color of the whole film): {', '.join(director.SKIES)}.
giant: body {', '.join(director.BODIES)} (golem = built of pieces, beast = animal with a snout, shell = turtle with houses on it, hood = a cloak with a face of light, hill = a hill with a face, serpent = sea dragon or whale); color {', '.join(director.COLORS)}; eyes {', '.join(director.EYES)}; crown {', '.join(director.CROWNS)}; made {', '.join(director.MADE)}; mouth teeth, smile, none; count = number of eyes 1, 2, 3.
inside (what is in its chest when it opens): people, lights, houses, nothing or one of the things.
cast: the 2 to 5 people of the story, each {{"kind": one of {', '.join(director.KINDS)}, "size": "small" for a child, "normal", "big"}}. Use one simple word as the name (girl, baker, grandpa). A person in the words is the same person in every picture. Yony is always there, do not list him.
{fixed}

RULES:
- The picture shows exactly what the line says at that moment. If the line names somebody, he is in it. If something cannot be shown, take the nearest view that still makes sense, never a random one.
- One or two shots for a line (two when it says two things; the second one gets "word": the word in the line where the picture changes, exactly as it is written).
- Change views all the time, never the same view twice in a row, and use many different ones: big, close, from behind, from above.
- The giant only opens its chest (inside) once, at the truth, if the story has something hidden in it. Keep it away until the words get there.
- feel: calm, scary, sad, funny, warm, happy: what the viewer should feel. After the truth it is mostly warm.
- time "morning" only when the words say it is morning or the next day; then every shot after it is morning too, until it is night again.
- weather: "rain", "snow" or "storm" when the words say so.
- lights: "going_off", "going_on", "off", "on" for the lights of the town, only when the words say so.
- The first shot is the strongest picture of the whole film. The last shot is "last", or another picture that stays in your head.
EXAMPLES from another film:
{EXAMPLE}

Return JSON: {{"place": "...", "sky": "...", "travel": "boat, horse or walk", "giant": {{"body": "...", "color": "...", "eyes": "...", "crown": "...", "made": "...", "mouth": "...", "count": 2}}, "inside": "...", "thing": "...", "moon": "normal, huge or none", "cast": {{"name": {{"kind": "...", "size": "..."}}}},
"thumb": {{"style": "scary or silly, whatever fits the title better", "who": "the person whose face tells it", "does": "scared, shout, happy, cry, sad, dance or hold", "giant": "roar, laugh, smile, cry, sleep or stand"}},
"shots": [[shots of line 1], [shots of line 2], ... one list for each of the {len(lines)} lines]}}"""
    out: dict = {}
    for attempt in range(3):
        out = _ask(prompt, 0.7, "shots", True)
        got = out["shots"] if isinstance(out["shots"], list) else []
        got = [q if isinstance(q, list) else q.get("shots", [q]) if isinstance(q, dict) else [] for q in got]
        if abs(len(got) - len(lines)) <= 1 and sum(bool(q) for q in got) >= len(lines) - 3:
            break
        print(f"[writer] {len(got)} lists of pictures for {len(lines)} lines, asking again", flush=True)
    else:
        raise RuntimeError("the pictures do not fit the words")
    got += [[]] * (len(lines) - len(got))
    keep = {} if about.get("own") else {k: about[k] for k in ("place", "sky", "inside", "thing")} | {"giant": (out.get("giant") if isinstance(out.get("giant"), dict) else {}) | about["giant"]}
    return story | {k: out.get(k) for k in ("place", "sky", "travel", "giant", "inside", "thing", "moon", "cast", "thumb")} | keep | {"lines": [{"say": x, "shots": got[i]} for i, x in enumerate(lines)]}


def title(text: str) -> str:
    """OWNER RULE: short, it only describes the video, one emoji."""
    text = re.sub(r"[\"“”#.]", "", str(text or "")).strip()
    emoji = "".join(re.findall(r"[\U0001F000-\U0001FAFF\u2600-\u27BF\u2B00-\u2BFF\u231A-\u23FF]", text))[:1] or "🏮"
    plain = " ".join(re.sub(r"[^\w\s',?!:-]", "", text).split()[:6])
    return f"{plain} {emoji}"


def write(story: dict, seconds: int, done: list[str]) -> dict:
    """One finished story. RuntimeError when Gemini has no room or the result is not good enough: the next run tries again."""
    goal = round((seconds - 3) * WORDS_A_SECOND)
    text = words(story, seconds, done)
    if text.get("light"):                                       # what the best model wrote is not touched by the light one
        text = polish(text, goal)
    if story.get("title"):
        text["title"] = story["title"]                         # OWNER RULE: the title is his topic
    else:
        text["title"] = title(text.get("title"))
    return pictures({"title": text["title"], "idea": _clean(text.get("idea")), "lines": text["lines"], "seconds": seconds}, story)
