"""The owner's rules that a computer can check."""
import glob
import re

from engine.show import CONFIG, path


def test_jimmy_said_start():
    assert CONFIG["posting"]["active"] is True and len(CONFIG["post_times"]["short"]) == 10


def test_no_banned_voice():
    assert not [v for v in CONFIG["voices"].values() if any(b in v[0] for b in CONFIG["banned_voices"])]


def test_stories_start_the_right_way_and_titles_are_short():
    for file in glob.glob(path("episodes", "*", "*.txt")):
        title, first = open(file, encoding="utf-8").read().splitlines()[:2]
        assert re.match(r"TITLE: (\S+ ){2,5}\S+$", title), title
        assert re.sub(r"^[\d.]+ ", "", first).startswith("In this town"), first


def test_same_schedule_as_the_other_channels():
    assert CONFIG["short"]["a_day"] == 10 and CONFIG["long"]["dates"] == [1, 15]


def test_the_narrator_is_the_one_jimmy_chose():
    assert CONFIG["voices"]["teller"] == ["am_echo", 1.28, 1.33]
