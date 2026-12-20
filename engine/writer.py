"""Writes the daily video: narration split into scenes (each with a picture description), plus the Short, thumbnail and YouTube texts."""
from __future__ import annotations

import re

from . import plain
from .gemini import ask

PROMPT = """You write the daily video for the YouTube channel "{channel}": power, self-mastery and attraction for men -
the wisdom of Machiavelli and the Stoics, and the presence of the true gentleman.
Style: one deep, calm, aristocratic British narrator speaking to ONE man ("you") like a wise mentor. Dark cinematic
oil-painting pictures (renaissance chiaroscuro, candlelight), and ONE caption on screen per scene (a short line from
what he is saying, with 1-3 key words underlined in gold).

TOPIC: {topic}
THE LESSON: {angle}
WHAT THE VIEWER WANTS: {question}
Popular videos that prove the demand (inspiration only, never copy them): {examples}

Write a ~{minutes}-minute video: {words_lo}-{words_hi} words of narration in total, split into {scenes_lo}-{scenes_hi} scenes.

STRUCTURE
1. Hook (first 3-4 scenes, under 25 seconds): a bold, mysterious opening line that creates curiosity
   ("The most powerful man in the room is rarely the loudest."). No "welcome to the channel", no "in this video".
2. 4-7 sections with short headings (they become YouTube chapters). Each section teaches ONE principle:
   what it is, why it works (psychology, history, a story from Machiavelli, the Stoics, a historical figure),
   and exactly how to apply it today (body language, words, habits, situations).
3. Practical: give concrete actions the viewer can use tonight - posture, pauses, eye contact, standards, discipline.
4. Once around the middle, ask a question for the comments ("Which of these do you already use?").
5. End with one clear challenge for this week, a memorable closing line, then one gentle line inviting them to
   subscribe for tomorrow's lesson.

{plain_rule}

RULES (the channel's values - never break them)
- Power over YOURSELF first: discipline, composure, standards, confidence. Attraction is about becoming magnetic -
  confidence, presence, humour, respect, self-respect, leadership - NEVER manipulating, tricking, pressuring,
  deceiving, isolating, controlling or degrading women or anyone else. Respect and consent always.
  Machiavelli and "dark psychology" are taught as understanding how power and people work - including how to
  recognise manipulation so the viewer can't be played - never as a guide to harm or exploit someone.
- Manipulation in dating and relationships (red flags, mind games, guilt-tripping, testing, playing on a man's
  emotions) is a core topic: teach men to RECOGNISE specific behaviours, keep their standards and boundaries, stay
  calm and walk away from someone who plays games. Talk about behaviours and "some women" / "a manipulative person",
  never claim all or most women are manipulative, never tell men to get revenge, punish, control or degrade anyone.
  Balance it: a healthy, respectful partner exists, and the goal is to choose well.
- No hate, no insults toward women or any group, no violence, no illegal advice, no medical or financial advice,
  no promise of guaranteed results.
- Quotes: only short quotes you are CERTAIN of, from public-domain thinkers (Machiavelli, Marcus Aurelius, Seneca,
  Epictetus, Sun Tzu, Lao Tzu, Aristotle...), and name the source ("Seneca wrote..."). At most 4 quotes.
  Say each quote in plain modern English, then explain in one simple sentence what it means for the listener.
  Modern authors (e.g. Robert Greene): mention ideas in your own words only, never quote them.
- History: only facts you are sure of; if unsure, keep it general ("a Roman general once...").
- Original writing only. Never reuse another creator's title, phrasing or structure.
- Never say or imply the video was made with AI.
- Short sentences, measured rhythm, British English spelling.
- Each scene: 1-3 sentences of narration (8-40 words).
- caption: a short line the viewer READS (3-12 words), usually the key sentence of that scene, word for word or tightened.
- underline: 1-3 consecutive words copied exactly from the caption (the key words), or "" for none.
- image: an English description of ONE striking cinematic picture for this scene (15-40 words): subject, setting,
  light, mood, camera angle. Think: Roman marble statues, renaissance noblemen, a man in a tailored dark suit in a
  candlelit study, chess pieces on a board, a lion, a king on a throne, a lone wolf, an old library, a castle at dusk,
  a philosopher writing by candlelight, a crowded ballroom, a man standing calm in a storm. Show what is being said.
  NEVER ask for text, words, signs or logos in the picture. No nudity, no violence, no real living people.
  Women may appear only in elegant, respectful, fully-clothed settings (a ballroom, a dinner, a gallery).
- layout: "full" (picture with the caption at the bottom) for most scenes; "center" (big caption on a darkened
  picture) for 4-7 key moments (a quote, the main principle, the closing line).

ALSO WRITE
- title: max 65 characters, curiosity + power (e.g. "How to Control a Room Without Saying a Word",
  "7 Silent Signs of a High-Value Man", "Why Calm Men Are Feared"). No clickbait lies.
- Never use emoji or the characters < and > anywhere (the font can't draw emoji; YouTube rejects < >).
- thumbnail (OWNER RULE: it must STOP THE SCROLL - provocative = impossible to ignore, not explicit):
  text: 2-4 huge words (different from the title) that challenge, warn or tease the viewer, creating a curiosity gap
  the video answers - e.g. "STOP REACTING", "SHE'S TESTING YOU", "NEVER EXPLAIN", "THEY FEAR THIS", "YOU'RE BEING PLAYED".
  Never calm labels ("THE POWER OF SILENCE"). Everyday words only. The highlight = the 1-2 strongest words.
  image: ONE bold close-up moment with tension and a clear subject, readable even when tiny on a phone - a face or
  people, never an empty room or a wide calm scene. E.g. a man's intense stare straight into the camera, half his
  face in candlelight; a king on his throne looking down at a kneeling rival; two men face to face, inches apart;
  a woman whispering into a powerful man's ear while he smirks; a hand moving a chess piece to checkmate.
  Strong light against dark, one bright focal point, the subject on the RIGHT side (the words go on the left).
- short: a stand-alone 40-55 second vertical Short with one principle from the video (95-125 words in 5-8 scenes),
  a strong hook in the first sentence, ending with a line that makes people want the full video. Same scene fields
  (layout ignored). Its title: max 70 characters.
- youtube.description: 3 short paragraphs. Line 1 = a hook that repeats the main search phrase naturally (it shows in
  search). Then what the viewer will learn, then a question to answer in the comments. No links.
- youtube.hashtags: 3-5 hashtags (e.g. #stoicism #selfimprovement #confidence #bodylanguage), strictly about this video.
- youtube.tags: 15-25 search phrases people type for this exact topic (e.g. "how to command respect", "stoic mindset").

- voice: the narrator for THIS video, one of: {voices}. Use the main voice (bm_george) unless another clearly
  suits this video better.

Return JSON:
{{"title": "...", "voice": "bm_george", "sections": [{{"heading": "...", "scenes": [{{"narration": "...", "caption": "...", "underline": "...",
   "image": "...", "layout": "full"}}]}}],
  "thumbnail": {{"text": "...", "underline": "...", "image": "..."}},
  "short": {{"title": "...", "scenes": [{{"narration": "...", "caption": "...", "underline": "...", "image": "..."}}]}},
  "youtube": {{"description": "...", "hashtags": ["#..."], "tags": ["..."]}}}}
"""


_EMOJI = re.compile("[\U0001F000-\U0001FAFF\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u200D]")


def txt(v, limit: int | None = None) -> str:
    """Plain, safe text: no emoji (the font can't draw them), no < > (YouTube rejects them), no stray spaces."""
    t = _EMOJI.sub("", str(v or ""))
    t = re.sub(r"</?[A-Za-z][^<>]*>", "", t)              # stray HTML tags: drop them
    t = re.sub(r"\s*>\s*", " over ", t)                  # "Freedom > Money" -> "Freedom over Money"
    t = re.sub(r"\s*<\s*", " under ", t)
    t = re.sub(r"[\x00-\x08\x0b-\x1f]", "", t)
    t = re.sub(r"[ \t]+", " ", t).strip()
    return t[:limit].strip() if limit else t


def hashtag(h) -> str:
    """'#future of work' -> '#futureofwork' (YouTube hashtags can't hold spaces or symbols)."""
    core = re.sub(r"[^0-9A-Za-z]", "", str(h or ""))
    return "#" + core if core and not core.isdigit() else ""


def _clean_scene(s: dict, vertical: bool = False) -> dict:
    layout = str(s.get("layout") or "full").lower()
    if layout not in ("full", "center"):
        layout = "full"
    cap = txt(re.sub(r"\s+", " ", str(s.get("caption") or "")))
    narr = txt(re.sub(r"\s+", " ", str(s.get("narration") or "")))
    if not cap:
        cap = " ".join(narr.split()[:9])
    if len(cap.split()) > 14:
        cap = " ".join(cap.split()[:14])
    ul = txt(s.get("underline"))
    if ul and ul.lower() not in cap.lower():
        ul = ""
    img = txt(s.get("image"), 400) or f"a man in a dark tailored suit in a candlelit renaissance room, {cap}"
    return {"narration": narr, "caption": cap, "underline": ul, "image": img,
            "layout": "vertical" if vertical else layout}


def normalise(script: dict) -> dict:
    secs = []
    for sec in script.get("sections") or []:
        if not isinstance(sec, dict):
            continue
        scenes = [_clean_scene(s) for s in (sec.get("scenes") or [])
                  if isinstance(s, dict) and str(s.get("narration") or "").strip()]
        if scenes:
            secs.append({"heading": txt(sec.get("heading"), 60) or "Part", "scenes": scenes})
    script["sections"] = secs
    sh = script.get("short") if isinstance(script.get("short"), dict) else {}
    sscenes = [_clean_scene(s, vertical=True) for s in (sh.get("scenes") or [])
               if isinstance(s, dict) and str(s.get("narration") or "").strip()]
    script["short"] = {"title": txt(sh.get("title") or script.get("title", ""), 88), "scenes": sscenes}
    th = script.get("thumbnail") if isinstance(script.get("thumbnail"), dict) else {}
    script["thumbnail"] = {"text": txt(th.get("text") or script.get("title", ""), 40),
                           "underline": txt(th.get("underline")),
                           "image": txt(th.get("image"), 400) or "a marble statue of a roman emperor, face half in shadow"}
    yt = script.get("youtube") if isinstance(script.get("youtube"), dict) else {}
    script["youtube"] = {"description": txt(yt.get("description"), 3500),
                         "hashtags": [h for h in (hashtag(x) for x in (yt.get("hashtags") or [])) if h][:5],
                         "tags": [t for t in (txt(x, 60).replace(",", " ") for x in (yt.get("tags") or [])) if t][:40]}
    script["voice"] = txt(script.get("voice"), 20)
    script["title"] = txt(script.get("title"), 100) or "The Silent Power of a Calm Man"
    return script


def scenes_count(script: dict) -> int:
    return sum(len(sec["scenes"]) for sec in script["sections"])


def words(script: dict) -> int:
    return sum(len(s["narration"].split()) for sec in script["sections"] for s in sec["scenes"])


def write(topic: dict, cfg: dict, model: str, plan: dict | None = None) -> dict:
    plan = plan or {}
    minutes = int(plan.get("minutes") or cfg["schedule"]["minutes"])
    wpm = 145
    ex = "; ".join(f'"{e["title"]}" ({e["views"]:,} views)' for e in topic.get("popular_examples", [])) or "n/a"
    prompt = PROMPT.format(voices="; ".join(f"{k} = {v}" for k, v in (cfg.get("voices") or {cfg.get("voice", "bm_george"): "main"}).items()),
                           plain_rule=plain.RULE, channel=cfg["channel"]["name"], topic=topic["topic"],
                           angle=topic.get("angle", ""), question=topic.get("audience_question", ""), examples=ex,
                           minutes=minutes, words_lo=int(minutes * wpm * 1.0), words_hi=int(minutes * wpm * 1.12),
                           scenes_lo=int(minutes * 6), scenes_hi=int(minutes * 7.5))
    recent = cfg.get("recent_thumbs") or []
    if recent:                                     # OWNER RULE: every video gets its own thumbnail
        prompt += ("\nTHUMBNAIL WORDS ALREADY USED on this channel - never repeat or closely copy any of these, and "
                   "make the thumbnail picture a different scene from earlier videos: " + "; ".join(recent[-60:]))
    best = None
    for attempt in range(3):
        out = ask(prompt, model, temperature=0.9)
        if isinstance(out, list):                  # the 'lite' fallback model sometimes wraps the answer in a list
            out = next((x for x in out if isinstance(x, dict) and x.get("sections")), None)
        if not isinstance(out, dict) or not out.get("sections"):
            continue
        sc = normalise(out)
        n = words(sc)
        print(f"[writer] draft {attempt + 1}: \"{sc['title']}\" - {n} words, "
              f"{sum(len(s['scenes']) for s in sc['sections'])} scenes, short {len(sc['short']['scenes'])} scenes")
        if scenes_count(sc) < 40:                      # too thin to be a real 10-15 minute video
            continue
        if best is None or abs(n - minutes * wpm) < abs(words(best) - minutes * wpm):
            best = sc
        if minutes * wpm * 0.88 <= n <= minutes * wpm * 1.3 and len(sc["short"]["scenes"]) >= 3:
            break
    if not best:
        raise RuntimeError("Gemini did not write a usable script (3 tries)")
    best["topic"] = topic
    best["plan"] = {"minutes": minutes}
    best["words"] = words(best)
    return best


def make_plain(script: dict, cfg: dict, model: str) -> None:
    """OWNER RULE (all channels): easy to understand - same quality, simpler words (see engine/plain.py).
    Rewrites only the lines that read too hard, before the voice is recorded. Never raises."""
    ch = cfg["channel"]["name"]
    scenes = [s for sec in script.get("sections", []) for s in sec.get("scenes", [])]
    plain.simplify(scenes, ask, model, ch, label="main video")
    short = script.get("short") if isinstance(script.get("short"), dict) else {}
    if short.get("scenes"):
        plain.simplify(short["scenes"], ask, model, ch, label="Short")
    yt = script.get("youtube") if isinstance(script.get("youtube"), dict) else {}
    if yt.get("description"):
        yt["description"] = plain.simplify_text(yt["description"], ask, model, ch, label="description")
    script["words"] = words(script)


def fresh_thumbnail(script: dict, recent: list[str], model: str) -> None:
    """OWNER RULE: never the same thumbnail twice. If this video's thumbnail words match a recent video's,
    ask for new words (and a new picture idea) for this video. Never raises."""
    th = script.get("thumbnail") or {}
    norm = lambda t: "".join(ch for ch in str(t).upper() if ch.isalnum())
    used = {norm(t) for t in recent if t}
    if not th.get("text") or norm(th["text"]) not in used:
        return
    try:
        out = ask("A YouTube thumbnail for the video \"" + str(script.get("title", "")) + "\" repeats words already "
                  "used on the channel. Write NEW ones that stop the scroll: 2-4 huge everyday words that challenge, "
                  "warn or tease the viewer (different from all of these: " + "; ".join(recent[-60:]) + "), the 1-2 "
                  "strongest words to highlight, and a new bold close-up picture idea with tension (a face or people, "
                  "subject on the right).\nReturn JSON: {\"text\": \"...\", \"underline\": \"...\", \"image\": \"...\"}",
                  model, temperature=0.9)
        if isinstance(out, list):
            out = out[0] if out and isinstance(out[0], dict) else {}
        if isinstance(out, dict) and out.get("text") and norm(out["text"]) not in used:
            th.update(text=txt(out["text"], 40), underline=txt(out.get("underline") or "", 40),
                      image=txt(out.get("image") or th.get("image", ""), 400))
            if th["underline"] and th["underline"].lower() not in th["text"].lower():
                th["underline"] = ""
            script["thumbnail"] = th
            print(f"[thumbnail] words were already used - new ones: {th['text']}")
    except Exception as e:
        print(f"[thumbnail] could not refresh repeated words ({str(e)[:80]})")
