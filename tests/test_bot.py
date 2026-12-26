"""The whole bot, with pretend Drive, YouTube, GitHub and Gemini: it plans, never posts twice and survives failures."""
import datetime as dt
import json

import pytest

from engine import bot, director, stories, writer
from engine.show import CONFIG, out

FILES, STARTED, POSTED, MAIL = {}, [], [], []


class Drive:
    def ensure_folder(self, name, parent): return name
    def list_files(self, f): return [{"name": n, "id": n} for n in FILES]
    def download(self, i, p): open(p, "w").close()
    def read_json(self, f, n, d): return json.loads(FILES[n]) if n in FILES else d
    def write_json(self, f, n, o): FILES[n] = json.dumps(o)
    def upload_file(self, f, p, n, m): FILES[n] = '"file"'
    def delete(self, i): FILES.pop(i)


class YouTube:
    full = False
    def __init__(self, env): pass
    def video_at(self, when, minutes=5): return next((v for v in POSTED if v["at"] == when), None)
    def upload(self, file, meta, when, **k):
        if YouTube.full:
            raise bot.google_io.NoRoom("full")
        POSTED.append({"id": f"v{len(POSTED)}", "title": meta["title"], "at": dt.datetime.fromisoformat(when.replace("Z", "+00:00"))})
        return POSTED[-1]["id"]
    def thumbnail(self, v, f): return True
    def move(self, vid, when): pass


@pytest.fixture(autouse=True)
def pretend(monkeypatch):
    for x in (FILES, STARTED, POSTED, MAIL):
        x.clear()
    YouTube.full = False
    monkeypatch.setitem(CONFIG, "posting", CONFIG["posting"] | {"active": True, "from": dt.date(2026, 12, 25)})
    monkeypatch.setitem(CONFIG, "short", CONFIG["short"] | {"a_day": 10})        # these tests try the machine with a full day of ten
    monkeypatch.setitem(CONFIG, "post_times", CONFIG["post_times"] | {"short": ["07:00", "11:30", "13:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00"]})
    monkeypatch.setattr(bot.guard, "SHORTS", 10)
    monkeypatch.setattr(bot.guard, "TIMES", CONFIG["post_times"]["short"])
    monkeypatch.setattr(bot, "now", lambda: dt.datetime(2026, 12, 24, 20, 0, tzinfo=bot.NY))
    monkeypatch.setattr(bot.google_io, "Drive", Drive)
    monkeypatch.setattr(bot.google_io, "YouTube", YouTube)
    monkeypatch.setattr(bot.google_io, "send_email", lambda *a: MAIL.append(a))
    monkeypatch.setattr(bot, "working", lambda: [])
    monkeypatch.setattr(bot, "github", lambda m, w, b=None: STARTED.append((b["inputs"]["day"], int(b["inputs"]["place"]))) or {})
    monkeypatch.setattr(bot.review, "problems", lambda *a: [])
    calls = []
    monkeypatch.setattr(writer, "write", lambda one, seconds, done: calls.append((one["n"], seconds)) or {"title": one.get("title", "Its Own 🏮"), "idea": "x", "lines": [], "seconds": seconds})
    return calls


def finished(day, place):
    bot.fetch(day, place)
    json.dump([{"end": 92.0}], open(out(f"{day}_{place}_lines.json"), "w"))
    return bot.finish(day, place)


def test_a_day_is_written_one_story_each(pretend):
    bot.plan()
    assert STARTED == [("261225", p) for p in (1, 2, 3)], "3 at a time"
    told = json.loads(FILES["told.json"])
    assert len({t["story"] for t in told}) == 10 and 0 in [t["story"] for t in told]
    for t in told:                                          # a story that is already written goes where its length fits
        one = json.loads(FILES[f"story_261225_{t['place']:02d}.json"])
        assert one["seconds"] == bot.short_lengths(dt.date(2026, 12, 25))[t["place"] - 1]
    before = len(pretend)
    bot.plan()
    assert len(pretend) == before, "nothing is written twice"


def test_every_written_story_fits_the_studio():
    for title, s in stories.SCRIPTS.items():
        assert any(x["title"] == title for x in stories.STORIES), title
        assert s["seconds"] in (95, 170) and s["lines"][0]["say"].startswith("In this town,"), title
        assert "yony" in " ".join(l["say"] for l in s["lines"]).lower(), title
        for l in s["lines"]:
            for q in l["shots"]:
                assert q["view"] in director.VIEWS and q.get("does", "stand") in director.GIANT + ("rise", "stay"), (title, q)
                assert all(w.split(":")[0] in (*s["cast"], "yony") and w.split(":")[1] in director.DOES for w in q.get("who", [])), (title, q)
                assert q.get("thing", "cup") in director.THINGS and q.get("feel", "calm") in director.FEELS, (title, q)


def test_nothing_happens_while_posting_is_off(monkeypatch):
    monkeypatch.setitem(CONFIG, "posting", CONFIG["posting"] | {"active": False})
    bot.plan()
    assert not STARTED and not FILES


def test_posts_once_and_on_time():
    bot.plan()
    finished("261225", 5)
    finished("261225", 5)
    assert len(POSTED) == 1 and POSTED[0]["at"].astimezone(bot.NY) == dt.datetime(2026, 12, 25, 16, 0, tzinfo=bot.NY)
    assert POSTED[0]["title"] == json.loads(FILES["story_261225_05.json"])["title"]


def test_youtube_is_full_and_the_video_waits():
    bot.plan()
    YouTube.full = True
    finished("261225", 5)
    assert "waiting_261225_05.mp4" in FILES and "done_261225_05.json" not in FILES
    YouTube.full = False
    FILES.pop("full.json")
    bot.plan()
    assert "done_261225_05.json" in FILES and len(POSTED) == 1


def test_gemini_is_out_of_room(monkeypatch):
    def no(*a, **k): raise RuntimeError("Gemini did not answer")
    monkeypatch.setattr(writer, "write", no)
    monkeypatch.setattr(stories, "finished", lambda s: None)
    assert bot.plan() == 0 and not STARTED, "it stops quietly and the next run tries again"


def test_after_the_list_come_its_own():
    assert stories.number(stories.COUNT)["own"] and len(stories.number(stories.COUNT + 5)["like"]) == 6


def test_the_list_uses_only_what_the_studio_has():
    for s in stories.STORIES:
        w = director.look(s | {"cast": {}})
        assert (w["place"], w["sky"], w["thing"], w["inside"]) == (s["place"], s["sky"], s["thing"], s["inside"]), s["title"]
        assert all((w["giant"][k] or "none") == v for k, v in s["giant"].items()), s["title"]
        assert len(s["title"].split()) <= 7


def test_bad_pictures_are_repaired():
    """Whatever Gemini writes, every picture is one the studio can draw, and nothing is shown twice in a row."""
    said = [{"say": f"Line {i} is said here now.", "shots": q} for i, q in enumerate([
        [{"view": "people", "who": ["nobody:fly"]}], [{"view": "dragon dance"}, {"view": "last"}], [], [{"view": "lift"}], [{"view": "lift"}], "x", [{"view": "thing", "thing": "spaceship", "who": "baker:hold", "time": "morning"}],
        [{"view": "face", "does": "explode", "lights": "going_off"}], [{"view": "town"}]])]
    lines = [{"start": i * 4.0, "end": i * 4 + 3.0, "words": [["Line", i * 4.0], ["here", i * 4 + 2.0]]} for i in range(len(said))]
    film = director.build({"title": "x", "cast": {"baker": {"kind": "dragon"}}, "place": "moon base", "giant": "big", "lines": said}, lines)
    assert film["place"] in director.PLACES and film["cast"]["baker"]["kind"] in director.KINDS
    for a, b in zip(film["shots"], film["shots"][1:]):
        assert (a["view"], a["who"]) != (b["view"], b["who"])
        assert a["on"] * 4 + a.get("at", 0) < b["on"] * 4 + b.get("at", 0)
    for s in film["shots"]:
        assert s["view"] in director.VIEWS and all(w.split(":")[0] in (*film["cast"], "yony") and w.split(":")[1] in director.DOES for w in s["who"])
        assert not director.VIEWS[s["view"]][3] or s["thing"] in director.THINGS
    assert film["shots"][-1]["view"] == "last" and film["shots"][-1]["time"] == "morning" and film["shots"][-1]["lights"] == "off"


def test_the_words_are_checked():
    good = ["In this town, nobody whispers."] + [f"Yony walks past house number {i}." for i in range(40)]
    assert not writer.problems(good, writer.count(good))
    assert writer.problems(["Once upon a time."], 300) and writer.problems(good + ["The teacher is here."], 240)
    assert writer.title('"The Big. Quiet" thing') == "The Big Quiet thing 🏮" and writer.title("Lost Boats ⛵ now") == "Lost Boats now ⛵"


def test_owner_hears_when_it_is_late(monkeypatch):
    monkeypatch.setattr(bot, "now", lambda: dt.datetime(2026, 12, 25, 14, 0, tzinfo=bot.NY))
    bot.watch()
    bot.watch()
    assert len(MAIL) == 1


def test_drive_stays_small_and_nothing_is_forgotten():
    FILES["thumb_261201_01.jpg"] = FILES["thumb_261225_01.jpg"] = FILES["waiting_261224_09.mp4"] = '"file"'
    FILES["story_261224_09.json"] = json.dumps({"title": "Late One 😱", "idea": "x", "made": "waiting_261224_09.mp4", "waiting": True, "lasts": 95, "fixed": True})
    bot.tidy(bot.Memory())
    assert "thumb_261201_01.jpg" not in FILES and "thumb_261225_01.jpg" in FILES
    assert [p["title"] for p in POSTED] == ["Late One 😱"] and "waiting_261224_09.mp4" not in FILES and "done_261224_09.json" in FILES
    bot.tidy(bot.Memory())
    assert len(POSTED) == 1


def test_a_long_story_gets_its_full_length(monkeypatch):
    """The light writer always stops too early (or never stops): the words still fit the video."""
    for each in (4, 40):
        n = [0]
        def ask(prompt, *a, **k):
            if '"steps"' in prompt:
                return {"title": "x", "idea": "x", "steps": [f"step {i}" for i in range(16)]}
            n[0] += 1
            return {"lines": [f"Call {n[0]} says line {i} and some more little words here." for i in range(each)]}
        monkeypatch.setattr(writer, "_ask", ask)
        monkeypatch.setattr(writer, "examples", lambda *a: "")
        words = writer.count(writer.in_steps({"rule":"x"}, 170, [], "x", 540)["lines"])
        assert (400 if each == 4 else 460) < words < 640, (each, words)


def test_three_a_day(pretend, monkeypatch):
    """OWNER RULE (Dec 26, 2026): 3 Shorts a day, and nothing more is written, made or planned."""
    monkeypatch.setitem(CONFIG, "short", CONFIG["short"] | {"a_day": 3})
    monkeypatch.setitem(CONFIG, "post_times", CONFIG["post_times"] | {"short": ["07:00", "13:00", "18:00"]})
    monkeypatch.setattr(bot.guard, "SHORTS", 3)
    monkeypatch.setattr(bot.guard, "TIMES", ["07:00", "13:00", "18:00"])
    for _ in range(3):
        bot.plan()
    day = "261225"
    assert {n for n in FILES if n.startswith("story_" + day)} == {f"story_{day}_{p:02d}.json" for p in (1, 2, 3)}
    assert all(p <= 3 for _, p in STARTED) and len(POSTED) <= 3
    assert [f"{s[2]:%H:%M}" for s in bot.slots(dt.datetime(2026, 12, 27, tzinfo=bot.NY), dt.datetime(2026, 12, 27, 23, 59, tzinfo=bot.NY))] == ["07:00", "13:00", "18:00"]
