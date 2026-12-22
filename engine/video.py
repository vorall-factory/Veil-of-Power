"""Builds the finished files: the 16:9 video (with chapter times), the vertical Short and the thumbnail.

Pictures: the free Cloudflare allowance is limited, so a 10-15 minute video uses about MAIN_IMAGES pictures.
Neighbouring scenes share one picture (with a different slow camera move), so each picture stays on screen
~12-20 seconds - the usual pace for this kind of channel. Any picture that fails becomes the fallback look.
"""
from __future__ import annotations

import subprocess
import wave
import zlib

import numpy as np

from . import aiart, photo, voices

SR = voices.SR
GAP = 0.35          # pause between scenes (s)
SECTION_GAP = 0.7   # longer pause at a new section
TAIL = 6.0          # end-screen time after the last line
MAIN_IMAGES = 42    # AI pictures for the main video
SHORT_IMAGES = 6    # AI pictures for the Short


def _wav(path: str, audio: np.ndarray):
    pcm = (np.clip(audio, -1, 1) * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def _timeline(scenes: list[dict], cfg: dict, gaps: list[float]):
    """Voice every scene; returns per-scene (start, duration) and the full audio track."""
    parts, plan, t = [], [], 0.0
    for i, s in enumerate(scenes):
        a = voices.speak(s["narration"], cfg.get("voice", "bm_george"), cfg.get("voice_speed", 1.0))
        lead = 0.25
        dur = lead + len(a) / SR + gaps[i]
        plan.append((t, dur))
        seg = np.zeros(int(round(dur * SR)), np.float32)
        seg[int(lead * SR): int(lead * SR) + len(a)] = a[: len(seg) - int(lead * SR)]
        parts.append(seg)
        t += dur
        print(f"[video] voiced {i + 1}/{len(scenes)}", end="\r", flush=True)
    print()
    return plan, (np.concatenate(parts) if parts else np.zeros(SR, np.float32))


REAL_PICTURES: list = []          # (prompt, picture) made for this run's main video (not the plain fallbacks)


def _pictures(scenes: list[dict], n_images: int, seed0: int) -> list:
    """One picture per group of neighbouring scenes; 'center' scenes reuse the picture before them."""
    if n_images == MAIN_IMAGES:
        REAL_PICTURES.clear()                     # count only this video's pictures (a retry starts fresh)
    groups = max(1, min(n_images, len(scenes)))
    pics, cache = [], {}
    for i, s in enumerate(scenes):
        g = int(i * groups / len(scenes))
        if g not in cache:
            first = next(j for j in range(len(scenes)) if int(j * groups / len(scenes)) == g)
            prompt = scenes[first].get("image") or s.get("image") or s["caption"]
            img = aiart.generate(prompt, seed=seed0 + g)
            if img is not None:
                REAL_PICTURES.append((prompt, img))    # kept so the thumbnail can use the video's best picture
            cache[g] = img if img is not None else aiart.fallback(seed0 + g)
        pics.append(cache[g])
    st = aiart.stats()
    print(f"[aiart] {st['asked']} pictures asked, {st['failed']} failed"
          + (" - Cloudflare off for the rest of this run" if st["disabled"] else ""))
    return pics


def _encode(cards: list, plan: list, fps: int, size: tuple, wav: str, out: str, limit: float | None = None):
    w, h = size
    total = plan[-1][0] + plan[-1][1]
    if limit:
        total = min(total, limit)
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{w}x{h}",
           "-r", str(fps), "-i", "-", "-i", wav, "-map", "0:v", "-map", "1:a",
           "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p",   # owner rule: max quality
           "-c:a", "aac", "-b:a", "160k", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000",
           "-movflags", "+faststart", "-t", f"{total:.3f}", out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    n_total = int(round(total * fps))
    k = 0
    for si, (card, (start, dur)) in enumerate(zip(cards, plan)):
        n = int(round((start + dur) * fps)) - int(round(start * fps))
        checks = {min(n - 1, int(0.8 * fps)), n // 2, n - 1}              # inspect real frames
        for i in range(n):
            if k >= n_total:
                break
            f = card.frame(i / fps)
            if i in checks:
                bad = photo.check_frame(card, f, i / fps)
                if bad:
                    p.kill()
                    raise RuntimeError(f"scene {si + 1} ('{card.caption[:40]}') failed the picture check: {bad[0]}")
            p.stdin.write(f.data)
            k += 1
        if k >= n_total:
            break
        print(f"[video] frames {k}/{n_total}", end="\r", flush=True)
    p.stdin.close()
    print()
    if p.wait() != 0:
        raise RuntimeError("ffmpeg failed")
    return total


def build_main(script: dict, cfg: dict, wav: str, mp4: str, seconds: float | None = None) -> dict:
    scenes, gaps, chapters, starts = [], [], [], []
    for sec in script["sections"]:
        starts.append(len(scenes))
        for j, s in enumerate(sec["scenes"]):
            scenes.append(s)
            gaps.append(SECTION_GAP if j == len(sec["scenes"]) - 1 else GAP)
    n_img = MAIN_IMAGES
    if seconds:                                     # test render: only voice what's needed
        est, keep = 0.0, 0
        for s in scenes:
            est += len(s["narration"].split()) / 2.5 + 0.6
            keep += 1
            if est > seconds + 5:
                break
        n_img = max(2, int(MAIN_IMAGES * keep / max(1, len(scenes))))
        scenes, gaps = scenes[:keep], gaps[:keep]
    gaps[-1] = TAIL
    plan, audio = _timeline(scenes, cfg, gaps)
    _wav(wav, audio)
    pics = _pictures(scenes, n_img, seed0=zlib.crc32(script.get("title", "").encode()) % 100000)
    cards = [photo.PhotoCard(pics[i], s["caption"], s["underline"], s["layout"], seed=i * 7 + 1, duration=plan[i][1])
             for i, s in enumerate(scenes)]
    total = _encode(cards, plan, cfg.get("fps", 24), photo.LAYOUTS["full"][0], wav, mp4, seconds)   # 1440p
    for k, sec in enumerate(script["sections"]):
        if starts[k] < len(plan):
            chapters.append((0.0 if k == 0 else plan[starts[k]][0], sec["heading"]))
    return {"duration": total, "chapters": chapters, "aiart": aiart.stats()}


def build_short(script: dict, cfg: dict, wav: str, mp4: str) -> float:
    scenes = list(script["short"]["scenes"])
    if not scenes:
        raise RuntimeError("no Short in the script")
    gaps = [0.2] * len(scenes)
    gaps[-1] = 0.8
    plan, audio = _timeline(scenes, cfg, gaps)
    while plan[-1][0] + plan[-1][1] > 58.5 and len(scenes) > 3:          # Shorts must stay under 60 s
        scenes.pop(-2)
        gaps = gaps[:len(scenes)]
        gaps[-1] = 0.8
        plan, audio = _timeline(scenes, cfg, gaps)
    _wav(wav, audio)
    pics = _pictures(scenes, SHORT_IMAGES, seed0=7000 + zlib.crc32(script["short"].get("title", "").encode()) % 1000)
    cards = [photo.PhotoCard(pics[i], s["caption"], s["underline"], "vertical", seed=i * 11 + 5, duration=plan[i][1])
             for i, s in enumerate(scenes)]
    return _encode(cards, plan, cfg.get("fps", 24), (1080, 1920), wav, mp4, 59.0)


def _striking(img) -> float:
    """How eye-catching a picture is as a thumbnail: clear detail, strong light/dark contrast, some colour,
    not too dark overall (YouTube shows thumbnails small, so murky pictures disappear)."""
    import cv2
    a = np.asarray(img.convert("RGB").resize((480, 270)))
    g = cv2.cvtColor(a, cv2.COLOR_RGB2GRAY)
    detail = cv2.Laplacian(g, cv2.CV_64F).var()
    contrast = float(g.std())
    sat = float(cv2.cvtColor(a, cv2.COLOR_RGB2HSV)[..., 1].mean())
    mean = float(g.mean())
    dark_penalty = max(0.0, 55 - mean) * 2.0                 # very dark pictures read as a black box
    return min(detail, 900) / 9 + contrast * 1.5 + sat * 0.4 - dark_penalty


def _pick_for_thumbnail(script: dict) -> object | None:
    """The video picture that would stop the scroll: Gemini reads what each picture shows and picks the most
    attention-grabbing one (a face, tension, a confrontation); if Gemini can't answer, the most striking by eye."""
    if not REAL_PICTURES:
        return None
    try:
        from .gemini import ask
        listing = "\n".join(f"{i}: {p[:220]}" for i, (p, _) in enumerate(REAL_PICTURES))
        out = ask("You pick the YouTube thumbnail picture for the video \"" + str(script.get("title", "")) + "\".\n"
                  "The thumbnail must STOP THE SCROLL: pick the picture that is most impossible to ignore when tiny on "
                  "a phone - a face or people close up, tension, a confrontation, power, a clear subject. Never an "
                  "empty room, a landscape or a calm wide scene.\nPictures (number: what it shows):\n" + listing +
                  '\nReturn JSON: {"pick": <number>}', "gemini-flash-latest", temperature=0.2)
        if isinstance(out, list):
            out = out[0] if out and isinstance(out[0], dict) else {}
        i = int((out or {}).get("pick"))
        if 0 <= i < len(REAL_PICTURES):
            print(f"[thumbnail] Gemini picked video picture {i}: {REAL_PICTURES[i][0][:80]}")
            return REAL_PICTURES[i][1]
    except Exception as e:
        print(f"[thumbnail] Gemini pick skipped ({str(e)[:80]})")
    return max((img for _, img in REAL_PICTURES), key=_striking)


def thumbnail(script: dict, jpg: str):
    """OWNER RULE: the thumbnail is always a real, attention-grabbing picture, never the plain background.
    1) a picture made just for the thumbnail (writer.py asks for a bold close-up with tension);
    2) if Cloudflare can't make one, the most attention-grabbing picture from the video itself;
    3) only if the video has no AI pictures at all, the plain background."""
    th = script["thumbnail"]
    seed = 4242 + zlib.crc32(str(script.get("title", "")).encode()) % 100000   # each video its own picture
    img = aiart.generate(th.get("image") or th["text"], seed=seed)
    if img is None:
        img = _pick_for_thumbnail(script)
    if img is None:
        print("[thumbnail] no AI picture available - plain background")
        img = aiart.fallback(4242)
    photo.thumbnail(img, th["text"], th["underline"], jpg)


def fmt_time(t: float) -> str:
    t = int(t)
    return f"{t // 3600}:{t % 3600 // 60:02d}:{t % 60:02d}" if t >= 3600 else f"{t // 60}:{t % 60:02d}"
