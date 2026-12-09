#!/usr/bin/env python3
"""Trailer v2 (the action cut): one edit decision list, written out as the HyperFrames project.

    python3 scripts/build-v2.py            # write index.html and compositions/*, keep existing clips
    python3 scripts/build-v2.py --clips    # also cut every clip from footage/frames into assets/footage/v2/

The film is 2190 frames (73.0 s) at 30 fps. The driving music ("Determined Pursuit", 160 BPM) has
bars of 45 frames and phrases of 180; from the slip at frame 270 every cut sits on that grid or on
a beat inside it (11.25 frames). Edit the tables below, run the script, then check and render.
"""
import json, math, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
FPS = 30
TOTAL = 2190

# --- the cut: (take, in-point, frames, era). Takes are folders of footage/frames. -------------------
OPEN = [("v-flug", 10, 105, "today"), ("s02", 30, 60, "today"), ("s05", 5, 105, "today")]
P1 = [("s06", 48, 60, "slip"), ("s07", 40, 120, "1789")]
P2 = [("CARD1", 0, 27, ""), ("s08", 30, 40, "1789"), ("s14", 22, 45, "dusk"), ("s15a", 6, 28, "dusk"), ("s16a", 6, 20, "dusk"), ("s16b", 16, 20, "dusk")]
P3 = [("CARD2", 0, 27, ""), ("s09", 10, 45, "night"), ("s10", 22, 45, "night"), ("s11", 30, 30, "night"), ("s12", 40, 33, "night")]
P4 = [("v-jagd-a", 0, 40, "night"), ("v-jagd-b", 30, 35, "night"), ("v-pikeur", 62, 55, "night"), ("v-irrlicht", 12, 50, "night")]
P5 = [("CARD3", 0, 27, ""), ("s17", 30, 40, "fire"), ("v-einsturz", 100, 45, "fire"), ("v-strohmann", 2, 45, "fire"), ("s18b", 10, 23, "fire")]
P6 = [("s19", 40, 35, "fire"), ("v-flucht", 0, 30, "fire"), ("s20", 4, 35, "fire"), ("v-brecher", 4, 35, "1796"), ("v-stein", 14, 25, "1796"), ("v-wirbel", 52, 20, "1796")]
PULL = [("STILL:j5-1796-wide", 0, 135, "1796")]
M = [  # the last phrase: eight bars, shots from half a second down to a beat
    ("v-strohmann", 24, 15, "fire"), ("s16b", 20, 15, "dusk"), ("v-pikeur", 92, 15, "night"),
    ("v-brecher", 96, 15, "1796"), ("s18b", 14, 15, "fire"), ("v-jagd-b", 44, 15, "night"),
    ("v-irrlicht", 22, 11, "night"), ("s22a", 16, 11, "1796"), ("v-orbit", 10, 11, "dusk"), ("v-einsturz", 122, 12, "fire"),
    ("v-nebel", 52, 11, "dusk"), ("s19", 70, 11, "fire"), ("v-wirbel", 60, 11, "1796"), ("s12", 70, 12, "night"),
    ("s15a", 22, 9, "dusk"), ("v-stein", 30, 9, "1796"), ("v-flucht", 8, 9, "fire"), ("v-lunge", 56, 9, "night"), ("v-strohmann", 44, 9, "fire"),
    ("s16a", 12, 9, "dusk"), ("v-pikeur", 106, 9, "night"), ("s17", 70, 9, "fire"), ("v-brecher", 26, 9, "1796"), ("v-jagd-a", 12, 9, "night"),
    ("s23a", 8, 11, "1789"), ("s23b", 8, 11, "night"), ("s23c", 8, 11, "fire"), ("s23d", 8, 12, "1796"),
    ("v-einsturz", 134, 15, "fire"), ("s20", 12, 15, "fire"), ("s06", 56, 15, "slip"),
]
BUTTON = [("v-lunge", 78, 32, "night")]
BUTTON_AT = 1962
BLOCKS = [(0, OPEN), (270, P1), (450, P2), (630, P3), (810, P4), (990, P5), (1170, P6), (1350, PULL), (1485, M), (BUTTON_AT, BUTTON)]
T_BLACK, T_TITLE, T_DATE, T_LINES = 1845, 1860, 2010, 2056
CARDS = {"CARD1": 450, "CARD2": 630, "CARD3": 990}

# hits: frame -> (shake px, flash opacity). Flashes are soft and rare (photosensitivity).
HITS = {270: (14, 0.55), 450: (8, 0), 630: (8, 0), 810: (12, 0.3), 990: (8, 0), 1102: (8, 0), 1147: (6, 0), 1270: (8, 0), 1350: (12, 0), 1485: (10, 0.25), 1860: (0, 0), 2010: (0, 0)}

GRADES = {
    "today": {"adjust": {"contrast": 0.06, "saturation": -0.05, "temperature": 0.03}},
    "slip": {"details": {"vignette": 0.1, "grain": 0.05}},
    "1789": {"adjust": {"contrast": 0.1, "vibrance": 0.12, "highlights": -0.2}, "details": {"vignette": 0.12, "grain": 0.06}},
    "dusk": {"adjust": {"contrast": 0.1, "exposure": 0.1, "vibrance": 0.08}, "details": {"vignette": 0.15, "grain": 0.06}},
    "night": {"adjust": {"contrast": 0.1, "temperature": -0.06, "blacks": 0.04}, "details": {"vignette": 0.18, "grain": 0.08}},
    "fire": {"adjust": {"contrast": 0.12, "highlights": -0.1, "vibrance": 0.05}, "details": {"vignette": 0.18, "grain": 0.08}},
    "1796": {"adjust": {"contrast": 0.1, "saturation": -0.18, "temperature": -0.03}, "details": {"vignette": 0.15, "grain": 0.08}},
}

def sec(f):
    return round(f / FPS, 4)

def ff(args):
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", *args], check=True)

# --- lay the shots out ---------------------------------------------------------------------------------
shots = []
for start, block in BLOCKS:
    f = start
    for take, tin, n, era in block:
        shots.append({"take": take, "in": tin, "frames": n, "era": era, "at": f})
        f += n
for a, b in zip(shots, shots[1:]):
    assert a["at"] + a["frames"] <= b["at"], (a, b)
clips = [s for s in shots if not s["take"].startswith("CARD")]
for i, s in enumerate(clips):
    s["id"] = f"c{i + 1:02d}"
    s["file"] = f"assets/footage/v2/{s['id']}-{s['take'].replace('STILL:', 'still-')}.mp4"

if "--clips" in sys.argv:
    os.makedirs("assets/footage/v2", exist_ok=True)
    for f in os.listdir("assets/footage/v2"):
        os.remove(os.path.join("assets/footage/v2", f))
    enc = ["-c:v", "libx264", "-preset", "medium", "-crf", "14", "-g", "1", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-an"]
    for s in clips:
        if s["take"].startswith("STILL:"):
            src = f"footage/frames/{s['take'][6:]}/00000.png"
            d = s["frames"] / FPS
            ff(["-loop", "1", "-framerate", "30", "-t", str(d), "-i", src, "-vf", f"scale=w='2*trunc(1920*(1+0.05*t/{d})/2)':h=-2:eval=frame:flags=lanczos,crop=1920:1080,format=yuv420p", "-frames:v", str(s["frames"]), *enc, s["file"]])
            continue
        d = f"footage/frames/{s['take']}"
        ext = "png" if os.path.exists(f"{d}/00000.png") else "jpg"
        have = len([x for x in os.listdir(d) if x.endswith("." + ext)])
        assert s["in"] + s["frames"] <= have, (s["take"], s["in"], s["frames"], have)
        ff(["-framerate", "30", "-start_number", str(s["in"]), "-i", f"{d}/%05d.{ext}", "-frames:v", str(s["frames"]), "-vf", "scale=1920:1080:flags=lanczos,format=yuv420p", *enc, s["file"]])
    print(len(clips), "clips cut")

# --- shared pieces -------------------------------------------------------------------------------------
FONTS = """
      @font-face { font-family: "IM Fell English"; src: url("assets/fonts/im-fell-english-italic.woff2") format("woff2"); font-weight: 400; font-style: italic; }
      @font-face { font-family: "IM Fell English SC"; src: url("assets/fonts/im-fell-english-sc.woff2") format("woff2"); font-weight: 400; font-style: normal; }
      @font-face { font-family: "Barlow"; src: url("assets/fonts/Barlow-Medium.ttf") format("truetype"); font-weight: 500; font-style: normal; }
      @font-face { font-family: "Barlow"; src: url("assets/fonts/Barlow-SemiBold.ttf") format("truetype"); font-weight: 600; font-style: normal; }
      @font-face { font-family: "Barlow Condensed"; src: url("assets/fonts/BarlowCondensed-SemiBold.ttf") format("truetype"); font-weight: 600; font-style: normal; }"""

def scene(cid, css, body, script):
    return f"""<!doctype html>
<html>
  <head>
    <meta charset="UTF-8" />
  </head>
  <body>
    <template>
      <style>{css}
      </style>
      <div id="root" data-composition-id="{cid}" data-width="1920" data-height="1080">
{body}
      </div>
      <script>
        const tl = gsap.timeline({{ paused: true }});
{script}
        window.__timelines["{cid}"] = tl;
      </script>
    </template>
  </body>
</html>
"""

def lcg(seed):
    x = seed
    while True:
        x = (x * 1103515245 + 12345) & 0x7FFFFFFF
        yield x / 0x7FFFFFFF

# --- film.html: every picture, the shake, the flashes ----------------------------------------------------
css = """
      #root { position: absolute; inset: 0; background: #0a090b; overflow: hidden; }
      #film-shake { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; }
      .shot { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; object-fit: cover; }
      .wash { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; opacity: 0; background: #fff1d6; }"""
vid = []
for s in clips:
    g = json.dumps(GRADES[s["era"]], separators=(",", ":")).replace('"', "&quot;")
    vid.append(f'        <video id="{s["id"]}" class="clip shot" src="{s["file"]}" muted playsinline data-start="{math.floor(s["at"] / FPS * 10000) / 10000}" data-duration="{math.ceil(s["frames"] / FPS * 10000) / 10000}" data-track-index="0" data-color-grading="{g}"></video>')
flashes, script = [], []
rnd = lcg(7)
for f, (px, fl) in sorted(HITS.items()):
    if px:
        # six frames of decaying shake and a 3 % punch; the values are fixed, so every render is the same
        t = sec(f)
        script.append(f'        tl.set("#film-shake", {{ scale: 1.03 }}, {t});')
        for k in range(6):
            a = px * (1 - k / 6)
            script.append(f'        tl.set("#film-shake", {{ x: {round((next(rnd) * 2 - 1) * a, 1)}, y: {round((next(rnd) * 2 - 1) * a, 1)} }}, {round(t + k / FPS, 4)});')
        script.append(f'        tl.set("#film-shake", {{ x: 0, y: 0, scale: 1 }}, {round(t + 6 / FPS, 4)});')
    if fl:
        i = len(flashes) + 1
        flashes.append(f'      <div id="flash{i}" class="clip wash" data-start="{sec(f)}" data-duration="0.4" data-track-index="1" data-layout-ignore></div>')
        script.append(f'        tl.fromTo("#flash{i}", {{ opacity: {fl} }}, {{ opacity: 0, duration: 0.2, ease: "power2.out" }}, {sec(f)});')
body = '      <div id="film-shake" data-layout-allow-overflow>\n' + "\n".join(vid) + "\n      </div>\n" + "\n".join(flashes)
open("compositions/film.html", "w").write(scene("film", css, body, "\n".join(script)))

# --- kasch.html: 2.39:1 from the slip to the cut to black --------------------------------------------------
css = """
      #root { position: absolute; inset: 0; }
      .bar { position: absolute; left: 0; width: 1920px; height: 138px; background: #0a090b; }
      #kasch-top { top: 0; }
      #kasch-bottom { top: 942px; }"""
body = '      <div id="kasch-top" class="bar" data-layout-ignore></div>\n      <div id="kasch-bottom" class="bar" data-layout-ignore></div>'
script = """        // the bars punch in on the slip
        tl.fromTo("#kasch-top", { yPercent: -100 }, { yPercent: 0, duration: 0.13, ease: "power4.out" }, 0);
        tl.fromTo("#kasch-bottom", { yPercent: 100 }, { yPercent: 0, duration: 0.13, ease: "power4.out" }, 0);"""
open("compositions/kasch.html", "w").write(scene("kasch", css, body, script))

# --- karten.html: the stamp, three kinetic cards, the title, the date ----------------------------------------
css = FONTS + """
      #root { position: absolute; inset: 0; }
      .full { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; display: flex; align-items: center; justify-content: center; }
      .black { background: #0a090b; }
      .kin { display: block; font-family: "IM Fell English SC", serif; font-size: 250px; line-height: 1; letter-spacing: 0.02em; color: #f4efe6; white-space: nowrap; }
      #stamp { position: absolute; left: 192px; top: 868px; display: flex; align-items: center; gap: 22px; }
      #stamp-tick { display: block; width: 6px; height: 44px; background: #f2a23a; }
      #stamp-t { display: block; font-family: "Barlow Condensed", sans-serif; font-weight: 600; font-size: 40px; line-height: 44px; letter-spacing: 0.14em; text-transform: uppercase; color: #f4efe6; text-shadow: 0 2px 4px rgba(10, 9, 11, 0.5), 0 0 30px rgba(10, 9, 11, 0.55); white-space: nowrap; }
      #title { flex-direction: column; }
      #title-stack { position: relative; display: block; }
      #title-glut, #title-t { display: block; font-family: "IM Fell English SC", serif; font-size: 200px; line-height: 1; letter-spacing: 0.015em; white-space: nowrap; }
      #title-glut { position: absolute; left: 0; top: 0; color: #ff7a2a; filter: blur(7px); }
      #title-t { position: relative; color: #f4efe6; }
      #title-tag { display: block; margin-top: 34px; font-family: "IM Fell English", serif; font-style: italic; font-size: 58px; line-height: 1.1; color: #f4efe6; opacity: 0; white-space: nowrap; }
      #date { flex-direction: column; }
      #date-t { display: block; font-family: "IM Fell English SC", serif; font-size: calc(var(--release_size, 210) * 1px); line-height: 1; letter-spacing: 0.03em; color: #f4efe6; white-space: nowrap; }
      #date-lines { position: absolute; left: 192px; top: 690px; width: 1536px; text-align: center; }
      #date-preview { display: block; font-family: "Barlow", sans-serif; font-weight: 600; font-size: 50px; line-height: 60px; color: #f2a23a; opacity: 0; white-space: nowrap; }
      #date-url { display: block; margin-top: 12px; font-family: "Barlow", sans-serif; font-weight: 500; font-size: 42px; line-height: 50px; color: #f4efe6; opacity: 0; white-space: nowrap; }
      #date-credit { position: absolute; left: 192px; top: 952px; width: 1536px; text-align: center; }
      #date-credit-t { display: inline-block; font-family: "Barlow", sans-serif; font-weight: 500; font-size: 28px; line-height: 34px; color: #f4efe6; opacity: 0; white-space: nowrap; }
      #fade-out { background: #0a090b; opacity: 0; }"""
body, script = [], []
body.append('      <div id="stamp" class="clip" data-start="0.4" data-duration="3.0" data-track-index="1"><span id="stamp-tick"></span><span id="stamp-t" data-var-text="stamp_today">Karlsberg bei Homburg · heute</span></div>')
script.append('        tl.fromTo("#stamp-tick", { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: 0.22, ease: "power4.out" }, 0.4);')
script.append('        tl.fromTo("#stamp-t", { opacity: 0, clipPath: "inset(0% 100% 0% 0%)" }, { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 0.42, ease: "expo.out" }, 0.52);')
script.append('        tl.to("#stamp", { opacity: 0, duration: 0.2, ease: "power2.in" }, 3.18);')
for i, (cid, f) in enumerate(CARDS.items(), 1):
    t = sec(f)
    body.append(f'      <div id="card{i}" class="clip full black" data-start="{t}" data-duration="0.9" data-track-index="2"><span id="card{i}-t" class="kin" data-var-text="card{i}">…</span></div>')
    # lands on the drum: large, 5 frames to settle, then dead still
    script.append(f'        tl.fromTo("#card{i}-t", {{ scale: 1.22, opacity: 0.4 }}, {{ scale: 1, opacity: 1, duration: 0.16, ease: "power4.out" }}, {t});')
body.append(f'      <div id="dip1" class="clip full black" data-start="{sec(807)}" data-duration="{sec(3)}" data-track-index="2" data-layout-ignore></div>')
t0 = sec(T_BLACK)
# black from the last cut to the end, except for the button shot (which gets its own 2.39:1 bars)
B0, B1 = BUTTON_AT, BUTTON_AT + BUTTON[0][2]
body.append(f'      <div id="black" class="clip full black" data-start="{t0}" data-duration="{sec(B0 - T_BLACK)}" data-track-index="2" data-layout-ignore></div>')
body.append(f'      <div id="black2" class="clip full black" data-start="{sec(B1)}" data-duration="{sec(TOTAL - B1)}" data-track-index="2" data-layout-ignore></div>')
body.append(f'      <div id="bar-top" class="clip black" data-start="{sec(B0)}" data-duration="{sec(B1 - B0)}" data-track-index="5" data-layout-ignore style="position: absolute; left: 0; top: 0; width: 1920px; height: 138px"></div>')
body.append(f'      <div id="bar-bottom" class="clip black" data-start="{sec(B0)}" data-duration="{sec(B1 - B0)}" data-track-index="6" data-layout-ignore style="position: absolute; left: 0; top: 942px; width: 1920px; height: 138px"></div>')
tt = sec(T_TITLE)
body.append(f'      <div id="title" class="clip full" data-start="{tt}" data-duration="{sec(1958 - T_TITLE)}" data-track-index="3" data-layout-allow-overlap><span id="title-stack"><span id="title-glut" data-layout-ignore>Karlsberg Quest</span><span id="title-t">Karlsberg Quest</span></span><span id="title-tag" data-var-text="tagline">Was hat das Feuer nicht gefressen?</span></div>')
# the name burns in: a glowing edge runs ahead of the letters, then cools
script.append(f'        tl.fromTo("#title-glut", {{ opacity: 1, clipPath: "inset(-20% 100% -20% 0%)" }}, {{ clipPath: "inset(-20% -4% -20% 0%)", duration: 0.85, ease: "power2.out" }}, {tt});')
script.append(f'        tl.fromTo("#title-t", {{ clipPath: "inset(-20% 100% -20% 0%)" }}, {{ clipPath: "inset(-20% 0% -20% 0%)", duration: 0.95, ease: "power2.out" }}, {round(tt + 0.1, 4)});')
script.append(f'        tl.to("#title-glut", {{ opacity: 0, duration: 0.9, ease: "power2.inOut" }}, {round(tt + 0.9, 4)});')
script.append(f'        tl.fromTo("#title-tag", {{ opacity: 0 }}, {{ opacity: 0.92, duration: 0.5, ease: "power2.out" }}, {round(tt + 1.35, 4)});')
td, tl2 = sec(T_DATE), sec(T_LINES)
body.append(f'      <div id="date" class="clip full" data-start="{td}" data-duration="{sec(TOTAL - T_DATE)}" data-track-index="3"><span id="date-t" data-var-text="release_line">Winter 2027</span></div>')
script.append(f'        tl.fromTo("#date-t", {{ scale: 1.2, opacity: 0.4 }}, {{ scale: 1, opacity: 1, duration: 0.16, ease: "power4.out" }}, {td});')
script.append(f'        tl.to("#date-t", {{ y: -150, scale: 0.62, duration: 0.5, ease: "power3.inOut" }}, {round(tl2 - 0.5, 4)});')
body.append(f'      <div id="date-lines" class="clip" data-start="{tl2}" data-duration="{sec(TOTAL - T_LINES)}" data-track-index="4"><span id="date-preview" data-var-text="preview_line">Vorabversion jetzt kostenlos im Browser spielen</span><span id="date-url" data-var-text="url">schloss-karlsberg.github.io</span></div>')
script.append(f'        tl.fromTo("#date-preview", {{ opacity: 0, filter: "blur(8px)" }}, {{ opacity: 1, filter: "blur(0px)", duration: 0.22, ease: "power4.out" }}, {tl2});')
script.append(f'        tl.fromTo("#date-url", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.3, ease: "power2.out" }}, {round(tl2 + 0.3, 4)});')
body.append(f'      <div id="date-credit" class="clip" data-start="{round(tl2 + 0.4, 4)}" data-duration="{round(sec(TOTAL - T_LINES) - 0.4, 4)}" data-track-index="5"><span id="date-credit-t" data-var-text="attribution">Schlossrekonstruktion: Grundrisse teils nach Lageplan 2006, schloss-carlsberg.de · CC BY-SA 2.0 DE</span></div>')
script.append(f'        tl.fromTo("#date-credit-t", {{ opacity: 0 }}, {{ opacity: 0.78, duration: 0.3, ease: "power2.out" }}, {round(tl2 + 0.4, 4)});')
body.append(f'      <div id="fade-out" class="clip full" data-start="{sec(TOTAL - 14)}" data-duration="{sec(14)}" data-track-index="6" data-layout-ignore></div>')
script.append(f'        tl.fromTo("#fade-out", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.42, ease: "power2.in" }}, {sec(TOTAL - 14)});')
open("compositions/karten.html", "w").write(scene("karten", css, "\n".join(body), "\n".join(script)))

# --- glut.html: embers over the fire and across the cut to the title ------------------------------------------
css = """
      #root { position: absolute; inset: 0; overflow: hidden; }
      .glut { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; }
      .e { position: absolute; border-radius: 50%; background: #ffb766; box-shadow: 0 0 6px 2px rgba(255, 122, 42, 0.7); opacity: 0; }"""
body, script = [], []
rnd = lcg(1793)
for gi, (a, b, n) in enumerate([(1017, 1350, 26), (1700, 1958, 30)], 1):
    parts = []
    for k in range(n):
        x, y, sz = round(next(rnd) * 1880), round(620 + next(rnd) * 520), round(5 + next(rnd) * 9)
        t = sec(a) + next(rnd) * (sec(b - a) - 2.2)
        d = 2.2 + next(rnd) * 2.2
        d = min(d, sec(b) - t - 0.05)
        dx, dy = round((next(rnd) * 2 - 1) * 220), -round(420 + next(rnd) * 520)
        parts.append(f'<span id="e{gi}-{k}" class="e" style="left: {x}px; top: {y}px; width: {sz}px; height: {sz}px"></span>')
        script.append(f'        tl.fromTo("#e{gi}-{k}", {{ x: 0, y: 0, opacity: 0 }}, {{ x: {dx}, y: {dy}, opacity: 0.85, duration: {round(d * 0.25, 3)}, ease: "none" }}, {round(t, 3)});')
        script.append(f'        tl.to("#e{gi}-{k}", {{ x: {round(dx * 2.2)}, y: {round(dy * 2.4)}, opacity: 0, duration: {round(d * 0.74, 3)}, ease: "none" }}, {round(t + d * 0.25 + 0.004, 3)});')
    body.append(f'      <div id="glut{gi}" class="clip glut" data-start="{sec(a)}" data-duration="{sec(b - a)}" data-track-index="{gi}" data-layout-ignore>' + "".join(parts) + "</div>")
open("compositions/glut.html", "w").write(scene("glut", css, "\n".join(body), "\n".join(script)))

# --- untertitel.html ---------------------------------------------------------------------------------------------
CUES = [(5.8, 8.75), (11.3, 14.45), (23.33, 25.6), (25.85, 26.95), (46.0, 48.65)]
css = FONTS + """
      #root { position: absolute; inset: 0; }
      .sub { position: absolute; left: 160px; top: 956px; width: 1600px; height: 64px; text-align: center; overflow: visible; }
      .sub-t { display: inline-block; padding: 6px 22px 8px; font-family: "Barlow", sans-serif; font-weight: 500; font-size: 42px; line-height: 50px; color: #f4efe6; background: rgba(10, 9, 11, 0.62); white-space: nowrap; }
      .sub-t:empty { display: none; }"""
body = "\n".join(f'      <div id="sub{i + 1:02d}" class="clip sub" data-start="{a}" data-duration="{round(b - a, 4)}" data-track-index="0" data-layout-allow-caption-zone><span id="sub{i + 1:02d}-t" class="sub-t" data-var-text="sub{i + 1:02d}"></span></div>' for i, (a, b) in enumerate(CUES))
script = "\n".join(f'        tl.fromTo("#sub{i + 1:02d}-t", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.1, ease: "power2.out" }}, {a});\n        tl.to("#sub{i + 1:02d}-t", {{ opacity: 0, duration: 0.1, ease: "power2.in" }}, {round(b - 0.1, 4)});' for i, (a, b) in enumerate(CUES))
open("compositions/untertitel.html", "w").write(scene("untertitel", css, body, script))

# --- index.html: hosts, variables, the sound ---------------------------------------------------------------------
DE = {"stamp_today": "Karlsberg bei Homburg · heute", "card1": "Ein Schloss.", "card2": "Eine Nacht.", "card3": "Ein Feuer.", "tagline": "Was hat das Feuer nicht gefressen?", "release_line": "Winter 2027", "preview_line": "Vorabversion jetzt kostenlos im Browser spielen", "url": "schloss-karlsberg.github.io", "release_size": 210, "attribution": "Schlossrekonstruktion: Grundrisse teils nach Lageplan 2006, schloss-carlsberg.de · CC BY-SA 2.0 DE"}
EN = {"stamp_today": "Karlsberg near Homburg · today", "card1": "One palace.", "card2": "One night.", "card3": "One fire.", "tagline": "What did the fire not devour?", "release_line": "Coming Winter 2027", "preview_line": "Play the preview free in your browser now", "url": "schloss-karlsberg.github.io", "release_size": 132, "attribution": "Palace reconstruction: floor plans partly after the 2006 site plan, schloss-carlsberg.de · CC BY-SA 2.0 DE"}
SUB_DE = ["Das Wasser. Es erinnert sich an etwas.", "Sommer 1789. Atmen Sie.", "Die Lichter sind aus. Hören Sie das?", "Jetzt laufen sie.", "Das ist nicht das Feuer. Das ist schlimmer."]
SUB_EN = ["The water. It remembers something.", "Summer 1789. Breathe.", "The lights are out. Do you hear that?", "Now they run.", "That is not the fire. That is worse."]
os.makedirs("variables", exist_ok=True)
for name, base, subs in [("de", DE, None), ("de-untertitelt", DE, SUB_DE), ("en", EN, SUB_EN), ("en-clean", EN, None)]:
    v = dict(base)
    for i in range(len(CUES)):
        v[f"sub{i + 1:02d}"] = subs[i] if subs else ""
    json.dump(v, open(f"variables/{name}.json", "w"), indent=1, ensure_ascii=False)
LABELS = {"stamp_today": "Ortsmarke heute", "card1": "Karte 1", "card2": "Karte 2", "card3": "Karte 3", "tagline": "Frage unter dem Titel", "release_line": "Termin", "preview_line": "Vorabversion", "url": "Adresse", "release_size": "Schriftgröße Termin (px)", "attribution": "Nachweis Schlossmodell"}
decl = [({"id": k, "type": "number", "label": LABELS[k], "default": DE[k], "min": 80, "max": 260, "step": 2, "unit": "px"} if k == "release_size" else {"id": k, "type": "string", "label": LABELS[k], "default": DE[k]}) for k in DE] + [{"id": f"sub{i + 1:02d}", "type": "string", "label": f"Untertitel {i + 1}", "default": ""} for i in range(len(CUES))]

def audio(i, src, start, dur, vol, track, auto=None, ms=None):
    a = f'      <audio id="{i}" class="clip" src="assets/audio/{src}" data-start="{start}" data-duration="{dur}" data-track-index="{track}" data-volume="{vol}"'
    if ms is not None:
        a += f' data-media-start="{ms}"'
    if auto:
        a += " data-automation='" + json.dumps({"version": 1, "lanes": [{"target": "volume", "points": [{"t": t, "v": v} for t, v in auto]}]}, separators=(",", ":")) + "'"
    return a + "></audio>"

A = [
    "      <!-- Music: the quiet opening is \"The Leviathan\" (Eldritch Grim, CC0); from the slip \"Determined Pursuit\" (Emma_MA, CC0), 160 BPM, bars of 45 frames -->",
    audio("music-open", "music/leviathan-a-intro.wav", 0, 9.2, 1, 10, [(0, 1.5), (8.7, 1.5), (9.05, 0)]),
    audio("music-drive", "music/pursuit-a.wav", 9.0, 36.02, 1, 11, [(0, 0.95), (2.0, 0.95), (2.3, 0.6), (5.5, 0.6), (5.9, 0.95), (14.1, 0.95), (14.4, 0.6), (17.9, 0.6), (18.0, 1), (35.97, 1), (36.02, 0)]),
    audio("music-final", "music/pursuit-b.wav", 49.5, 12.0, 1, 10, [(0, 1.05), (11.96, 1.05), (12.0, 0)]),
    audio("music-tail", "music/leviathan-c-climax.wav", 67.0, 5.95, 1, 11, [(0, 0), (0.3, 0.8), (4.5, 0.8), (5.9, 0)], ms=29.6),
    "      <!-- Voice: Quirin Laub, the game's shipped recordings (CC0): four lines -->",
    audio("vo-wasser", "voice/laub-wasser.wav", 5.8, 2.95, 0.85, 12),
    audio("vo-sommer", "voice/laub-sommer.wav", 11.3, 3.16, 0.95, 12),
    audio("vo-dunkel", "voice/laub-dunkel.wav", 23.33, 3.56, 1.05, 12),
    audio("vo-feuer", "voice/laub-nicht-feuer.wav", 46.0, 2.6, 0.9, 12),
    "      <!-- Ambience -->",
    audio("amb-forest", "sfx/amb-forest.wav", 0, 9.1, 0.9, 13, [(0, 1), (8.6, 1), (9.1, 0)]),
    audio("amb-stream", "sfx/amb-stream.wav", 5.3, 3.8, 0.8, 14, [(0, 0), (1.0, 1), (3.3, 1), (3.8, 0)]),
    audio("amb-fire", "sfx/amb-fire.wav", 33.9, 11.1, 0.7, 13, [(0, 0.2), (0.2, 1), (10.9, 1), (11.1, 0)]),
    audio("amb-ruin", "sfx/amb-ruin-wind.wav", 45.1, 4.6, 0.4, 13, [(0, 0), (0.4, 1), (4.1, 1), (4.6, 0)]),
    "      <!-- Trailer sound design (CC0) and the game's own recorded sounds. Peaks land one frame after their picture. -->",
    audio("sfx-slip-rise", "sfx/slip-rise.wav", 7.333, 3.3, 0.8, 15),
    audio("sfx-braam-slip", "sfx/braam.wav", 8.08, 6.0, 0.55, 16),
    audio("sfx-hit-slip", "sfx/hit-slip.wav", 8.933, 5.0, 0.7, 17),
    audio("sfx-game-shift", "sfx/game-shift.wav", 9.0, 3.6, 0.5, 18),
    audio("sfx-card1", "sfx/bass-impact.wav", 14.933, 3.0, 0.8, 15),
    audio("sfx-swing-1", "sfx/swing-1.wav", 20.4, 0.38, 0.6, 16),
    audio("sfx-card2", "sfx/bass-impact.wav", 20.933, 3.0, 0.8, 15),
    audio("sfx-growl", "sfx/hound-growl.wav", 24.9, 2.3, 0.3, 16),
    audio("sfx-game-horn", "sfx/game-horn.wav", 25.0, 2.9, 0.42, 18),
    audio("sfx-hit-drop", "sfx/hit-drop.wav", 26.183, 4.5, 0.85, 17),
    audio("sfx-game-hounds", "sfx/game-hounds.wav", 27.0, 4.8, 0.55, 20),
    audio("sfx-wipe-1", "sfx/wipe-1.wav", 29.25, 1.4, 0.5, 15),
    audio("sfx-bann", "sfx/riser-hit.wav", 31.25, 4.0, 0.45, 16),
    audio("sfx-card3", "sfx/bass-impact.wav", 32.933, 3.0, 0.85, 15),
    audio("sfx-game-collapse", "sfx/game-collapse.wav", 35.3, 2.2, 0.5, 18),
    audio("sfx-wipe-2", "sfx/wipe-2.wav", 36.5, 1.0, 0.5, 15),
    audio("sfx-swing-2", "sfx/swing-2.wav", 38.25, 1.2, 0.6, 16),
    audio("sfx-stone-1", "sfx/stone-1.wav", 41.6, 3.0, 0.5, 15),
    audio("sfx-stone-2", "sfx/stone-2.wav", 43.7, 1.3, 0.45, 16),
    audio("sfx-stop-hit", "sfx/hit-slip.wav", 44.933, 1.6, 0.9, 17, [(0, 1), (0.5, 0.8), (1.5, 0)]),
    audio("sfx-stop-sub", "sfx/sub.wav", 44.95, 1.8, 0.35, 19, [(0, 1), (0.6, 0.6), (1.7, 0)]),
    audio("sfx-riser-final", "sfx/riser-drop.wav", 47.6, 2.9, 0.55, 16, [(0, 0), (0.5, 1), (2.9, 1)], ms=2.017),
    audio("sfx-braam-final", "sfx/braam.wav", 48.58, 6.0, 0.5, 15),
    audio("sfx-wipe-3", "sfx/wipe-3.wav", 55.0, 1.6, 0.4, 16),
    audio("sfx-game-collapse-2", "sfx/game-collapse.wav", 59.9, 1.6, 0.5, 18),
    "      <!-- silence 61.5-62.0, then the title -->",
    audio("sfx-title-hit", "sfx/hit-slip.wav", 61.933, 5.0, 0.95, 17),
    audio("sfx-title-braam", "sfx/braam.wav", 61.08, 4.2, 0.5, 15, [(0, 0), (0.85, 0), (0.92, 1), (4.2, 0.2)]),
    audio("sfx-button-hounds", "sfx/game-hounds.wav", 65.5, 1.0, 0.7, 18, [(0, 0.4), (0.8, 1), (0.98, 1), (1.0, 0)]),
    audio("sfx-button-hit", "sfx/hit-drop.wav", 65.633, 1.9, 0.8, 16, [(0, 1), (0.9, 1), (0.95, 0)]),
    audio("sfx-date-hit", "sfx/bass-impact.wav", 66.933, 3.5, 0.7, 15),
    audio("sfx-date-sub", "sfx/sub.wav", 66.95, 4.0, 0.45, 19),
]

def host(i, start, dur, track, z, kind="graphics"):
    return f'      <div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{i}.html" data-start="{start}" data-duration="{dur}" data-track-index="{track}" data-track-kind="{kind}" data-width="1920" data-height="1080"></div>'

D = sec(TOTAL)
hosts = [host("film", 0, D, 1, 1), host("kasch", 9.0, sec(T_BLACK - 270), 2, 2), host("glut", 0, D, 3, 3), host("karten", 0, D, 4, 4), host("untertitel", 0, D, 5, 5, "captions")]
decl_s = json.dumps(decl, ensure_ascii=False).replace("'", "&#39;")
open("index.html", "w").write(f"""<!doctype html>
<html lang="de" data-composition-variables='{decl_s}'>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <title>Karlsberg Quest – Trailer</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: #0a090b; }}
      #root {{ position: relative; width: 100%; height: 100%; background: #0a090b; }}
      #film {{ z-index: 1; }}
      #kasch {{ z-index: 2; }}
      #glut {{ z-index: 3; }}
      #karten {{ z-index: 4; }}
      #untertitel {{ z-index: 5; }}
    </style>
  </head>
  <body>
    <!-- Trailer v2. GENERATED by scripts/build-v2.py from the edit tables in that file: change it there. -->
    <div id="root" data-composition-id="main" data-start="0" data-duration="{D}" data-fps="30" data-width="1920" data-height="1080">
{chr(10).join(hosts)}
{chr(10).join(A)}
    </div>
    <script>
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
""")
json.dump({"fps": FPS, "totalFrames": TOTAL, "duration": D, "shots": [{"id": s.get("id", s["take"]), "take": s["take"], "in": s["in"], "startFrame": s["at"], "frames": s["frames"], "start": sec(s["at"]), "duration": sec(s["frames"]), "era": s["era"]} for s in shots]}, open("shots-v2.json", "w"), indent=1)
print(len(clips), "clips,", len(shots), "shots,", D, "s")
