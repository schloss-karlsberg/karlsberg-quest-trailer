#!/usr/bin/env python3
"""Trailer v3 (the action cut with the story in it): one edit decision list, written out as the
HyperFrames project.

    python3 scripts/build-v3.py            # write index.html and compositions/*, keep existing clips
    python3 scripts/build-v3.py --clips    # also cut every clip from footage/frames into assets/footage/v3/

The film is 2805 frames (93.5 s) at 30 fps. The open (16 s) is the setup: place, history, the
spring. From the slip at frame 480 the driving music ("Determined Pursuit", 160 BPM) runs: bars of
45 frames, phrases of 180; every cut sits on that grid or on a beat inside it (11.25 frames).
Edit the tables below, run the script, then check and render. (`build-v2.py` is the previous cut.)
"""
import json, math, os, shutil, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
FPS = 30
TOTAL = 2805
SLIP = 480

def ramp(*parts):
    """Source frame numbers for a speed ramp: (first, last, step) pieces, e.g. real time then slow motion."""
    out = []
    for a, b, step in parts:
        out += list(range(a, b, step))
    return out

# --- the cut: (take, in-point, frames, era[, options]). Takes are folders of footage/frames. ----------
# options: zoom (factor, centre x, centre y) punches in; list = explicit source frames (speed ramps).
OPEN = [("v-flug", 10, 90, "today"), ("s03", 4, 105, "today"), ("MIX:geist-open", 0, 135, "today"), ("w-trog", 10, 75, "today"), ("s05", 35, 75, "today")]
P1 = [("s06", 48, 60, "slip"), ("s07", 40, 120, "1789")]
W1 = [  # the court and its debts
    ("CARD1", 0, 45, ""), ("s08", 30, 45, "1789"), ("w-geist-1789", 6, 45, "1789"), ("w-jost-89", 4, 45, "1789"),
    ("w-hanne-89", 0, 45, "1789"), ("s14", 22, 45, "dusk"), ("s15a", 6, 45, "dusk"), ("s16a", 6, 22, "dusk"), ("s16b", 16, 23, "dusk"),
]
W2A = [("CARD2", 0, 45, ""), ("w-geist-winter", 6, 45, "night"), ("s10", 22, 45, "night"), ("s12", 40, 45, "night")]  # the last winter
W2B = [("v-jagd-a", 0, 40, "night"), ("v-jagd-b", 30, 35, "night"), ("v-pikeur", 62, 55, "night"), ("v-irrlicht", 12, 50, "night")]
W3A = [  # the fire
    ("CARD3", 0, 45, ""), ("s17", 30, 30, "fire"), ("v-einsturz", 100, 38, "fire"), ("v-strohmann", 2, 37, "fire"), ("v-flucht", 0, 30, "fire"),
    ("uc-waehlen", 40, 45, "fire"), ("w-hanne-93", 30, 45, "fire"),
]
W3B = [  # and after: the quarry
    ("CARD4", 0, 45, ""), ("w-brecher", 0, 70, "1796", {"list": ramp((40, 68, 2), (68, 124, 1))}), ("v-stein", 14, 35, "1796"), ("v-wirbel", 46, 30, "1796"),
]
STOP = [("MIX:stop", 0, 216, "1796"), ("CARDQ", 0, 54, "")]
M = [  # the last phrase: eight bars, shots from half a second down to a beat
    ("v-strohmann", 24, 15, "fire"), ("s16b", 20, 15, "dusk"), ("v-pikeur", 92, 15, "night"),
    ("w-brecher", 0, 15, "1796", {"list": ramp((92, 122, 2))}), ("w-hanne-89", 14, 15, "1789"), ("w-hanne-93", 50, 15, "fire"),
    ("v-irrlicht", 22, 11, "night"), ("s22a", 16, 11, "1796"), ("v-orbit", 10, 11, "dusk"), ("v-einsturz", 122, 12, "fire"),
    ("v-nebel", 52, 11, "dusk"), ("s19", 70, 11, "fire"), ("v-wirbel", 60, 11, "1796"), ("s12", 70, 12, "night"),
    ("s15a", 22, 9, "dusk"), ("v-stein", 30, 9, "1796"), ("v-flucht", 8, 9, "fire"), ("v-lunge", 56, 9, "night"), ("v-strohmann", 44, 9, "fire"),
    ("s16a", 12, 9, "dusk"), ("v-pikeur", 106, 9, "night"), ("s17", 70, 9, "fire"), ("v-brecher", 26, 9, "1796"), ("v-jagd-a", 12, 9, "night"),
    ("w-geist-1789", 20, 11, "1789"), ("w-geist-winter", 20, 11, "night"), ("w-geist-feuer", 20, 11, "fire"), ("w-geist-1796", 20, 12, "1796"),
    ("v-einsturz", 134, 15, "fire"), ("uc-waehlen", 100, 15, "fire"), ("s06", 56, 15, "slip"),
]
BUTTON = [("v-lunge", 78, 32, "night")]
T_W1, T_W2, T_DROP, T_W3, T_HOLE, T_W3B, T_STOP, T_Q, T_M = 660, 1020, 1200, 1380, 1605, 1650, 1830, 2046, 2100
T_BLACK, T_TITLE, BUTTON_AT, T_DATE, T_LINES = 2460, 2475, 2577, 2625, 2671
BLOCKS = [(0, OPEN), (SLIP, P1), (T_W1, W1), (T_W2, W2A), (T_DROP, W2B), (T_W3, W3A), (T_W3B, W3B), (T_STOP, STOP), (T_M, M), (BUTTON_AT, BUTTON)]
CARDS = {"CARD1": T_W1, "CARD2": T_W2, "CARD3": T_W3, "CARD4": T_W3B}
IMPACT = T_W3B + 45 + 66          # the Quader lands

# hits: frame -> (shake px, flash opacity). Flashes are soft and rare (photosensitivity).
HITS = {SLIP: (14, 0.55), T_W1: (8, 0), T_W2: (8, 0), T_DROP: (12, 0.3), T_W3: (8, 0), 1493: (8, 0), T_W3B: (10, 0), IMPACT: (8, 0), T_STOP: (12, 0), T_M: (10, 0.25), T_TITLE: (0, 0), T_DATE: (0, 0)}

# the second line of a card comes half a beat after the first and stays on as the tag of its wave
# the two pictures the edit mixes itself, from the locked camera above the avenue (w-geist-*)
def pw(t, *pts):
    """ffmpeg expression: piecewise linear through (time, value) points."""
    e = str(pts[-1][1])
    for (t0, v0), (t1, v1) in reversed(list(zip(pts, pts[1:]))):
        e = f"if(lt({t},{t1}),{v0}+({v1}-{v0})*({t}-{t0})/({t1}-{t0}),{e})"
    return f"if(lt({t},{pts[0][0]}),{pts[0][1]},{e})"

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
    for item in block:
        take, tin, n, era = item[:4]
        shots.append({"take": take, "in": tin, "frames": n, "era": era, "at": f, "opts": item[4] if len(item) > 4 else {}})
        f += n
for a, b in zip(shots, shots[1:]):
    assert a["at"] + a["frames"] <= b["at"], (a, b)
clips = [s for s in shots if not s["take"].startswith("CARD")]
for i, s in enumerate(clips):
    s["id"] = f"c{i + 1:02d}"
    s["file"] = f"assets/footage/v3/{s['id']}-{s['take'].replace('MIX:', 'mix-')}.mp4"

def frames_of(take):
    d = f"footage/frames/{take}"
    ext = "png" if os.path.exists(f"{d}/00000.png") else "jpg"
    return d, ext, len([x for x in os.listdir(d) if x.endswith("." + ext)])

def seq(name, take, order):
    """A numbered folder of links to the given source frames, for ffmpeg's image reader."""
    d, ext, have = frames_of(take)
    out = f"tmp/v3/seq/{name}"
    shutil.rmtree(out, ignore_errors=True)
    os.makedirs(out)
    for i, f in enumerate(order):
        assert 0 <= f < have, (take, f, have)
        os.symlink(os.path.abspath(f"{d}/{f:05d}.{ext}"), f"{out}/{i:05d}.{ext}")
    return f"{out}/%05d.{ext}"

def pingpong(n, have=60, start=0):
    period = 2 * (have - 1)
    return [(have - 1) - abs((have - 1) - ((start + i) % period)) for i in range(n)]

if "--clips" in sys.argv:
    os.makedirs("assets/footage/v3", exist_ok=True)
    for f in os.listdir("assets/footage/v3"):
        os.remove(os.path.join("assets/footage/v3", f))
    enc = ["-c:v", "libx264", "-preset", "medium", "-crf", "14", "-g", "1", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-an"]
    for s in clips:
        n = s["frames"]
        if s["take"] == "MIX:geist-open":
            # today's wood; the palace of 1789 comes up over it, catches fire on the second date, and is gone
            A = seq("go-a", "w-geist-heute", pingpong(n)); B = seq("go-b", "w-geist-1789", pingpong(n)); C = seq("go-c", "w-geist-feuer", pingpong(n, start=118 - 66))
            m = pw("T", (2.2, 0), (2.7, 1)); al = pw("T", (0.2, 0), (1.5, 0.62), (2.2, 0.62), (2.7, 0.78), (3.5, 0.78), (4.4, 0))
            ff(["-framerate", "30", "-i", A, "-framerate", "30", "-i", B, "-framerate", "30", "-i", C, "-filter_complex",
                f"[1:v][2:v]blend=all_expr='A*(1-({m}))+B*({m})'[g];[0:v][g]blend=all_expr='A*(1-({al}))+B*({al})',scale=w='2*trunc(1920*(1+0.04*t/4.5)/2)':h=-2:eval=frame:flags=lanczos,crop=1920:1080,format=yuv420p[o]",
                "-map", "[o]", "-frames:v", str(n), *enc, s["file"]])
            continue
        if s["take"] == "MIX:stop":
            # the ruin field of 1796 sinks back into today's wood
            A = seq("st-a", "w-geist-1796", pingpong(n)); B = seq("st-b", "w-geist-heute", pingpong(n))
            al = pw("T", (3.2, 0), (5.9, 1))
            ff(["-framerate", "30", "-i", A, "-framerate", "30", "-i", B, "-filter_complex",
                f"[0:v][1:v]blend=all_expr='A*(1-({al}))+B*({al})',scale=w='2*trunc(1920*(1+0.05*t/7.2)/2)':h=-2:eval=frame:flags=lanczos,crop=1920:1080,format=yuv420p[o]",
                "-map", "[o]", "-frames:v", str(n), *enc, s["file"]])
            continue
        d, ext, have = frames_of(s["take"])
        order = s["opts"].get("list") or list(range(s["in"], s["in"] + n))
        assert len(order) == n and max(order) < have, (s["take"], s["in"], n, have, len(order))
        vf = "scale=1920:1080:flags=lanczos,format=yuv420p"
        if "zoom" in s["opts"]:
            z, cx, cy = s["opts"]["zoom"]
            vf = f"crop=iw/{z}:ih/{z}:(iw-iw/{z})*{cx}:(ih-ih/{z})*{cy}," + vf
        ff(["-framerate", "30", "-i", seq(s["id"], s["take"], order), "-frames:v", str(n), "-vf", vf, *enc, s["file"]])
    shutil.rmtree("tmp/v3/seq", ignore_errors=True)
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

# --- karten.html: every word on screen -------------------------------------------------------------------------
css = FONTS + """
      #root { position: absolute; inset: 0; }
      .full { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; display: flex; align-items: center; justify-content: center; }
      .black { background: #0a090b; }
      .col { flex-direction: column; }
      .kin { display: block; font-family: "IM Fell English SC", serif; font-size: 200px; line-height: 1; letter-spacing: 0.02em; color: #f4efe6; white-space: nowrap; }
      .kin2 { display: block; margin-top: 44px; font-family: "Barlow Condensed", sans-serif; font-weight: 600; font-size: 76px; line-height: 84px; letter-spacing: 0.08em; text-transform: uppercase; color: #f2a23a; white-space: nowrap; }
      #open-shade { position: absolute; left: 0; top: 600px; width: 1920px; height: 480px; background: linear-gradient(to bottom, rgba(10, 9, 11, 0), rgba(10, 9, 11, 0.66)); opacity: 0; }
      .fact { position: absolute; left: 192px; display: flex; align-items: center; gap: 26px; }
      .tick { display: block; width: 8px; height: 84px; background: #f2a23a; }
      .fact-t { display: block; font-family: "Barlow Condensed", sans-serif; font-weight: 600; font-size: 84px; line-height: 92px; letter-spacing: 0.03em; color: #f4efe6; text-shadow: 0 2px 4px rgba(10, 9, 11, 0.55), 0 0 34px rgba(10, 9, 11, 0.6); white-space: nowrap; }
      .turn { color: #ffc37a; }
      .small .fact-t { font-size: 66px; line-height: 74px; }
      .small .tick { height: 66px; }
      .tag { position: absolute; left: 192px; display: flex; align-items: center; gap: 20px; }
      .tag-tick { display: block; width: 6px; height: 44px; background: #f2a23a; }
      .tag-t { display: block; font-family: "Barlow Condensed", sans-serif; font-weight: 600; font-size: 40px; line-height: 44px; letter-spacing: 0.12em; text-transform: uppercase; color: #f4efe6; text-shadow: 0 2px 4px rgba(10, 9, 11, 0.55), 0 0 30px rgba(10, 9, 11, 0.6); white-space: nowrap; }
      #question-t { display: block; font-family: "IM Fell English", serif; font-style: italic; font-size: 104px; line-height: 1.1; color: #f4efe6; white-space: nowrap; }
      #title-stack { position: relative; display: block; }
      #title-glut, #title-t { display: block; font-family: "IM Fell English SC", serif; font-size: 200px; line-height: 1; letter-spacing: 0.015em; white-space: nowrap; }
      #title-glut { position: absolute; left: 0; top: 0; color: #ff7a2a; filter: blur(7px); }
      #title-t { position: relative; color: #f4efe6; }
      #title-tag { display: block; margin-top: 34px; font-family: "IM Fell English", serif; font-style: italic; font-size: 58px; line-height: 1.1; color: #f4efe6; opacity: 0; white-space: nowrap; }
      #date-t { display: block; font-family: "IM Fell English SC", serif; font-size: calc(var(--release_size, 210) * 1px); line-height: 1; letter-spacing: 0.03em; color: #f4efe6; white-space: nowrap; }
      #date-lines { position: absolute; left: 192px; top: 690px; width: 1536px; text-align: center; }
      #date-preview { display: block; font-family: "Barlow", sans-serif; font-weight: 600; font-size: 50px; line-height: 60px; color: #f2a23a; opacity: 0; white-space: nowrap; }
      #date-url { display: block; margin-top: 12px; font-family: "Barlow", sans-serif; font-weight: 500; font-size: 42px; line-height: 50px; color: #f4efe6; opacity: 0; white-space: nowrap; }
      #date-credit { position: absolute; left: 192px; top: 952px; width: 1536px; text-align: center; }
      #date-credit-t { display: inline-block; font-family: "Barlow", sans-serif; font-weight: 500; font-size: 28px; line-height: 34px; color: #f4efe6; opacity: 0; white-space: nowrap; }
      #fade-out { background: #0a090b; opacity: 0; }"""
body, script = [], []

# the open: place and history as plain facts, in the modern face, over the picture
FACTS = [("fact1", "fact1", 15, 80, 800, False), ("fact2", "fact2", 100, 185, 800, False), ("fact3a", "fact3a", 205, 325, 772, False), ("fact3b", "fact3b", 262, 325, 858, True)]
body.append(f'      <div id="open-shade" class="clip" data-start="{sec(8)}" data-duration="{sec(325)}" data-track-index="0" data-layout-ignore></div>')
script.append(f'        tl.fromTo("#open-shade", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.4, ease: "power2.out" }}, {sec(8)});')
script.append(f'        tl.to("#open-shade", {{ opacity: 0, duration: 0.4, ease: "power2.in" }}, {sec(318)});')
for i, (fid, var, a, b, top, turn) in enumerate(FACTS):
    body.append(f'      <div id="{fid}" class="clip fact{" small" if fid.startswith("fact3") else ""}" style="top: {top}px" data-start="{sec(a)}" data-duration="{sec(b - a)}" data-track-index="{1 + i}"><span id="{fid}-tick" class="tick"></span><span id="{fid}-t" class="fact-t{" turn" if turn else ""}" data-var-text="{var}">…</span></div>')
    script.append(f'        tl.fromTo("#{fid}-tick", {{ scaleY: 0, transformOrigin: "50% 100%" }}, {{ scaleY: 1, duration: 0.2, ease: "power4.out" }}, {sec(a)});')
    script.append(f'        tl.fromTo("#{fid}-t", {{ opacity: 0, x: -24 }}, {{ opacity: 1, x: 0, duration: 0.3, ease: "expo.out" }}, {round(sec(a) + 0.08, 4)});')
    script.append(f'        tl.to("#{fid}", {{ opacity: 0, duration: 0.2, ease: "power2.in" }}, {round(sec(b) - 0.22, 4)});')

# small tags inside the 2.39:1 picture: the era top left (the second line of each card stays on as
# the tag of its wave), a name bottom left
TAGS = [("tag-1789", "stamp_1789", 548, 652, 180), ("tag-laub", "name_laub", 548, 652, 846),
        ("tag-w1", "card1b", T_W1 + 45, T_W1 + 132, 180), ("tag-jost", "name_jost", T_W1 + 138, T_W1 + 178, 846), ("tag-hanne", "name_hanne", T_W1 + 183, T_W1 + 223, 846),
        ("tag-w2", "card2b", T_W2 + 45, T_W2 + 132, 180), ("tag-w3", "card3b", T_W3 + 45, T_W3 + 110, 180), ("tag-w4", "card4b", T_W3B + 45, T_W3B + 112, 180)]
for i, (tid, var, a, b, top) in enumerate(TAGS):
    body.append(f'      <div id="{tid}" class="clip tag" style="top: {top}px" data-start="{sec(a)}" data-duration="{sec(b - a)}" data-track-index="{5 + i % 2}"><span id="{tid}-tick" class="tag-tick"></span><span id="{tid}-t" class="tag-t" data-var-text="{var}">…</span></div>')
    script.append(f'        tl.fromTo("#{tid}-tick", {{ scaleY: 0, transformOrigin: "50% 100%" }}, {{ scaleY: 1, duration: 0.18, ease: "power4.out" }}, {sec(a)});')
    script.append(f'        tl.fromTo("#{tid}-t", {{ opacity: 0, x: -16 }}, {{ opacity: 1, x: 0, duration: 0.25, ease: "expo.out" }}, {round(sec(a) + 0.06, 4)});')
    script.append(f'        tl.to("#{tid}", {{ opacity: 0, duration: 0.15, ease: "power2.in" }}, {round(sec(b) - 0.17, 4)});')

# the four cards: the beat of the film on the drum, the story in the second line one beat later
for i, (cid, f) in enumerate(CARDS.items(), 1):
    t = sec(f)
    body.append(f'      <div id="card{i}" class="clip full black col" data-start="{t}" data-duration="1.5" data-track-index="7"><span id="card{i}-t" class="kin" data-var-text="card{i}">…</span><span id="card{i}-b" class="kin2" data-var-text="card{i}b">…</span></div>')
    script.append(f'        tl.fromTo("#card{i}-t", {{ scale: 1.22, opacity: 0.4 }}, {{ scale: 1, opacity: 1, duration: 0.16, ease: "power4.out" }}, {t});')
    script.append(f'        tl.fromTo("#card{i}-b", {{ opacity: 0, y: 18 }}, {{ opacity: 1, y: 0, duration: 0.18, ease: "power3.out" }}, {round(t + 0.19, 4)});')
body.append(f'      <div id="dip1" class="clip full black" data-start="{sec(T_DROP - 3)}" data-duration="{sec(3)}" data-track-index="7" data-layout-ignore></div>')
# the question, asked in near silence before the last phrase
tq = sec(T_Q)
body.append(f'      <div id="question" class="clip full black" data-start="{tq}" data-duration="{sec(T_M - T_Q)}" data-track-index="7"><span id="question-t" data-var-text="question">Was hat das Feuer nicht gefressen?</span></div>')
script.append(f'        tl.fromTo("#question-t", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.3, ease: "power2.out" }}, {tq});')
t0 = sec(T_BLACK)
# black from the last cut to the end, except for the button shot (which gets its own 2.39:1 bars)
B0, B1 = BUTTON_AT, BUTTON_AT + BUTTON[0][2]
body.append(f'      <div id="black" class="clip full black" data-start="{t0}" data-duration="{sec(B0 - T_BLACK)}" data-track-index="8" data-layout-ignore></div>')
body.append(f'      <div id="black2" class="clip full black" data-start="{sec(B1)}" data-duration="{sec(TOTAL - B1)}" data-track-index="8" data-layout-ignore></div>')
body.append(f'      <div id="bar-top" class="clip black" data-start="{sec(B0)}" data-duration="{sec(B1 - B0)}" data-track-index="11" data-layout-ignore style="position: absolute; left: 0; top: 0; width: 1920px; height: 138px"></div>')
body.append(f'      <div id="bar-bottom" class="clip black" data-start="{sec(B0)}" data-duration="{sec(B1 - B0)}" data-track-index="12" data-layout-ignore style="position: absolute; left: 0; top: 942px; width: 1920px; height: 138px"></div>')
tt = sec(T_TITLE)
body.append(f'      <div id="title" class="clip full col" data-start="{tt}" data-duration="{sec(BUTTON_AT - 4 - T_TITLE)}" data-track-index="9" data-layout-allow-overlap><span id="title-stack"><span id="title-glut" data-layout-ignore>Karlsberg Quest</span><span id="title-t">Karlsberg Quest</span></span><span id="title-tag" data-var-text="tagline">Was hat das Feuer nicht gefressen?</span></div>')
# the name burns in: a glowing edge runs ahead of the letters, then cools
script.append(f'        tl.fromTo("#title-glut", {{ opacity: 1, clipPath: "inset(-20% 100% -20% 0%)" }}, {{ clipPath: "inset(-20% -4% -20% 0%)", duration: 0.85, ease: "power2.out" }}, {tt});')
script.append(f'        tl.fromTo("#title-t", {{ clipPath: "inset(-20% 100% -20% 0%)" }}, {{ clipPath: "inset(-20% 0% -20% 0%)", duration: 0.95, ease: "power2.out" }}, {round(tt + 0.1, 4)});')
script.append(f'        tl.to("#title-glut", {{ opacity: 0, duration: 0.9, ease: "power2.inOut" }}, {round(tt + 0.9, 4)});')
script.append(f'        tl.fromTo("#title-tag", {{ opacity: 0 }}, {{ opacity: 0.92, duration: 0.5, ease: "power2.out" }}, {round(tt + 1.35, 4)});')
td, tl2 = sec(T_DATE), sec(T_LINES)
body.append(f'      <div id="date" class="clip full col" data-start="{td}" data-duration="{sec(TOTAL - T_DATE)}" data-track-index="9"><span id="date-t" data-var-text="release_line">Winter 2027</span></div>')
script.append(f'        tl.fromTo("#date-t", {{ scale: 1.2, opacity: 0.4 }}, {{ scale: 1, opacity: 1, duration: 0.16, ease: "power4.out" }}, {td});')
script.append(f'        tl.to("#date-t", {{ y: -150, scale: 0.62, duration: 0.5, ease: "power3.inOut" }}, {round(tl2 - 0.5, 4)});')
body.append(f'      <div id="date-lines" class="clip" data-start="{tl2}" data-duration="{sec(TOTAL - T_LINES)}" data-track-index="10"><span id="date-preview" data-var-text="preview_line">Vorabversion jetzt kostenlos im Browser spielen</span><span id="date-url" data-var-text="url">schloss-karlsberg.github.io</span></div>')
script.append(f'        tl.fromTo("#date-preview", {{ opacity: 0, filter: "blur(8px)" }}, {{ opacity: 1, filter: "blur(0px)", duration: 0.22, ease: "power4.out" }}, {tl2});')
script.append(f'        tl.fromTo("#date-url", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.3, ease: "power2.out" }}, {round(tl2 + 0.3, 4)});')
body.append(f'      <div id="date-credit" class="clip" data-start="{round(tl2 + 0.4, 4)}" data-duration="{round(sec(TOTAL - T_LINES) - 0.4, 4)}" data-track-index="11"><span id="date-credit-t" data-var-text="attribution">Schlossrekonstruktion: Grundrisse teils nach Lageplan 2006, schloss-carlsberg.de · CC BY-SA 2.0 DE</span></div>')
script.append(f'        tl.fromTo("#date-credit-t", {{ opacity: 0 }}, {{ opacity: 0.78, duration: 0.3, ease: "power2.out" }}, {round(tl2 + 0.4, 4)});')
body.append(f'      <div id="fade-out" class="clip full" data-start="{sec(TOTAL - 14)}" data-duration="{sec(14)}" data-track-index="12" data-layout-ignore></div>')
script.append(f'        tl.fromTo("#fade-out", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.42, ease: "power2.in" }}, {sec(TOTAL - 14)});')
open("compositions/karten.html", "w").write(scene("karten", css, "\n".join(body), "\n".join(script)))

# --- glut.html: embers over the fire and across the cut to the title ------------------------------------------
css = """
      #root { position: absolute; inset: 0; overflow: hidden; }
      .glut { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; }
      .e { position: absolute; border-radius: 50%; background: #ffb766; box-shadow: 0 0 6px 2px rgba(255, 122, 42, 0.7); opacity: 0; }"""
body, script = [], []
rnd = lcg(1793)
for gi, (a, b, n) in enumerate([(T_W3 + 45, T_W3B, 22), (T_M + 215, BUTTON_AT - 4, 30)], 1):
    parts = []
    for j in range(n):
        x, y, sz = round(next(rnd) * 1880), round(620 + next(rnd) * 520), round(5 + next(rnd) * 9)
        t = sec(a) + next(rnd) * (sec(b - a) - 2.2)
        d = 2.2 + next(rnd) * 2.2
        d = min(d, sec(b) - t - 0.05)
        dx, dy = round((next(rnd) * 2 - 1) * 220), -round(420 + next(rnd) * 520)
        parts.append(f'<span id="e{gi}-{j}" class="e" style="left: {x}px; top: {y}px; width: {sz}px; height: {sz}px"></span>')
        script.append(f'        tl.fromTo("#e{gi}-{j}", {{ x: 0, y: 0, opacity: 0 }}, {{ x: {dx}, y: {dy}, opacity: 0.85, duration: {round(d * 0.25, 3)}, ease: "none" }}, {round(t, 3)});')
        script.append(f'        tl.to("#e{gi}-{j}", {{ x: {round(dx * 2.2)}, y: {round(dy * 2.4)}, opacity: 0, duration: {round(d * 0.74, 3)}, ease: "none" }}, {round(t + d * 0.25 + 0.004, 3)});')
    body.append(f'      <div id="glut{gi}" class="clip glut" data-start="{sec(a)}" data-duration="{sec(b - a)}" data-track-index="{gi}" data-layout-ignore>' + "".join(parts) + "</div>")
open("compositions/glut.html", "w").write(scene("glut", css, "\n".join(body), "\n".join(script)))

# --- the voice: Quirin Laub, six lines of the game's shipped recordings (file, start, volume, cues) ----------
# every cue: (start, end, German, English)
VOICE = [
    ("laub-wasser", 11.3, 0.85, [(11.3, 14.25, "Das Wasser. Es erinnert sich an etwas.", "The water. It remembers something.")]),
    ("laub-geometer-a", 17.3, 0.95, [(17.3, 19.05, "Laub, Quirin, königlich bayerischer Geometer.", "Laub, Quirin. Royal Bavarian surveyor.")]),
    ("laub-geometer-b", 19.15, 0.95, [(19.15, 21.9, "Seit November 1840 verwaltungstechnisch verschollen.", "Administratively missing since November 1840.")]),
    ("laub-hof", 23.6, 0.95, [(23.6, 27.75, "Der Hof auf seiner Höhe. Genießen Sie die Aussicht, sie ist bezahlt.", "The court at its height. Enjoy the view: it has been paid for."), (28.05, 30.0, "Nicht vom Herzog, aber bezahlt.", "Not by the duke. But paid for.")]),
    ("laub-hunde", 35.6, 1.0, [(35.6, 38.65, "Von seinen tausend Hunden hat er keinen mitgenommen.", "Of his thousand hounds he took not one with him.")]),
    ("laub-eins", 53.4, 1.0, [(53.4, 55.0, "Eins. Nur eins.", "One. Only one.")]),
    ("laub-steinfrass", 61.5, 0.9, [(61.5, 64.05, "Das ist nicht das Feuer. Das ist schlimmer.", "That is not the fire. That is worse."), (64.25, 66.5, "Das ist, wenn keiner mehr weiß, wo etwas stand.", "That is when nobody knows any more where a thing stood."), (66.8, 68.2, "Dann frisst es der Berg.", "Then the hill eats it.")]),
]
CUES = [c for v in VOICE for c in v[3]]

# --- untertitel.html ---------------------------------------------------------------------------------------------
css = FONTS + """
      #root { position: absolute; inset: 0; }
      .sub { position: absolute; left: 160px; top: 956px; width: 1600px; height: 64px; text-align: center; overflow: visible; }
      .sub-t { display: inline-block; padding: 6px 22px 8px; font-family: "Barlow", sans-serif; font-weight: 500; font-size: 42px; line-height: 50px; color: #f4efe6; background: rgba(10, 9, 11, 0.62); white-space: nowrap; }
      .sub-t:empty { display: none; }"""
body = "\n".join(f'      <div id="sub{i + 1:02d}" class="clip sub" data-start="{a}" data-duration="{round(b - a, 4)}" data-track-index="0" data-layout-allow-caption-zone><span id="sub{i + 1:02d}-t" class="sub-t" data-var-text="sub{i + 1:02d}"></span></div>' for i, (a, b, _, _) in enumerate(CUES))
script = "\n".join(f'        tl.fromTo("#sub{i + 1:02d}-t", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.1, ease: "power2.out" }}, {a});\n        tl.to("#sub{i + 1:02d}-t", {{ opacity: 0, duration: 0.1, ease: "power2.in" }}, {round(b - 0.1, 4)});' for i, (a, b, _, _) in enumerate(CUES))
open("compositions/untertitel.html", "w").write(scene("untertitel", css, body, script))

# --- index.html: hosts, variables, the sound ---------------------------------------------------------------------
# Factual cards carry their source in the comment; the dates and numbers are from the game's codex
# (content/bible/07-codex.md): cx.01, cx.02, cx.07, cx.17, cx.22, cx.30.
DE = {
    "fact1": "Homburg im Saarland. Heute.",
    "fact2": "Hier stand ein Schloss.",                                   # cx.01
    "fact3a": "Am 27. Juli 1777 kauft ein Herzog den Hof auf diesem Berg.",  # cx.02
    "fact3b": "Am 28. Juli 1793 brennt sein Schloss.",                   # cx.22
    "stamp_1789": "Sommer 1789", "name_laub": "Quirin Laub · die Stimme in der Bussole", "name_jost": "Jost · Hundejunge", "name_hanne": "Hanne · Steinhauerwitwe",
    "card1": "Ein Schloss.", "card1b": "Fast 14 Millionen Gulden",       # cx.07
    "card2": "Eine Nacht.", "card2b": "Februar 1793: Der Herzog flieht",  # cx.17
    "card3": "Ein Feuer.", "card3b": "28. Juli 1793",                    # cx.22
    "card4": "Ein Steinbruch.", "card4b": "1796: Stein für Stein verkauft",  # cx.30
    "question": "Was hat das Feuer nicht gefressen?", "tagline": "Was hat das Feuer nicht gefressen?",
    "release_line": "Winter 2027", "preview_line": "Vorabversion jetzt kostenlos im Browser spielen", "url": "schloss-karlsberg.github.io", "release_size": 210,
    "attribution": "Schlossrekonstruktion: Grundrisse teils nach Lageplan 2006, schloss-carlsberg.de · CC BY-SA 2.0 DE",
}
EN = {
    "fact1": "Homburg, Saarland, Germany. Today.",
    "fact2": "A palace stood here.",
    "fact3a": "On 27 July 1777 a duke buys the estate on this hill.",
    "fact3b": "On 28 July 1793 his palace burns.",
    "stamp_1789": "Summer 1789", "name_laub": "Quirin Laub · the voice in the brass compass", "name_jost": "Jost · kennel boy", "name_hanne": "Hanne · a stonecutter's widow",
    "card1": "One palace.", "card1b": "Almost 14 million guilders",
    "card2": "One night.", "card2b": "February 1793: the duke flees",
    "card3": "One fire.", "card3b": "28 July 1793",
    "card4": "One quarry.", "card4b": "1796: sold stone by stone",
    "question": "What did the fire not devour?", "tagline": "What did the fire not devour?",
    "release_line": "Coming Winter 2027", "preview_line": "Play the preview free in your browser now", "url": "schloss-karlsberg.github.io", "release_size": 132,
    "attribution": "Palace reconstruction: floor plans partly after the 2006 site plan, schloss-carlsberg.de · CC BY-SA 2.0 DE",
}
os.makedirs("variables", exist_ok=True)
for name, base, lang in [("de", DE, None), ("de-untertitelt", DE, 2), ("en", EN, 3), ("en-clean", EN, None)]:
    v = dict(base)
    for i, cue in enumerate(CUES):
        v[f"sub{i + 1:02d}"] = cue[lang] if lang else ""
    json.dump(v, open(f"variables/{name}.json", "w"), indent=1, ensure_ascii=False)
LABELS = {"fact1": "Karte Ort", "fact2": "Karte Schloss", "fact3a": "Karte Kauf 1777", "fact3b": "Karte Brand 1793", "stamp_1789": "Marke 1789", "name_laub": "Name Laub", "name_jost": "Name Jost", "name_hanne": "Name Hanne",
          "card1": "Karte 1", "card1b": "Karte 1, zweite Zeile", "card2": "Karte 2", "card2b": "Karte 2, zweite Zeile", "card3": "Karte 3", "card3b": "Karte 3, zweite Zeile", "card4": "Karte 4", "card4b": "Karte 4, zweite Zeile",
          "question": "Frage vor der Schlussmontage", "tagline": "Frage unter dem Titel", "release_line": "Termin", "preview_line": "Vorabversion", "url": "Adresse", "release_size": "Schriftgröße Termin (px)", "attribution": "Nachweis Schlossmodell"}
decl = [({"id": key, "type": "number", "label": LABELS[key], "default": DE[key], "min": 80, "max": 260, "step": 2, "unit": "px"} if key == "release_size" else {"id": key, "type": "string", "label": LABELS[key], "default": DE[key]}) for key in DE] + [{"id": f"sub{i + 1:02d}", "type": "string", "label": f"Untertitel {i + 1}", "default": ""} for i in range(len(CUES))]

def audio(i, src, start, dur, vol, track, auto=None, ms=None):
    a = f'      <audio id="{i}" class="clip" src="assets/audio/{src}" data-start="{start}" data-duration="{dur}" data-track-index="{track}" data-volume="{vol}"'
    if ms is not None:
        a += f' data-media-start="{ms}"'
    if auto:
        a += " data-automation='" + json.dumps({"version": 1, "lanes": [{"target": "volume", "points": [{"t": t, "v": v} for t, v in auto]}]}, separators=(",", ":")) + "'"
    return a + "></audio>"

def wavlen(name):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"assets/audio/voice/{name}.wav"], capture_output=True, text=True).stdout or 0)

S = sec(SLIP)                 # 16.0: the driving music starts here
def duck(points, a, b, low=0.6, edge=0.3):
    """Lower the music under a line from a to b (seconds on the film's clock)."""
    return points + [(round(a - edge - S, 3), 0.95), (round(a - S, 3), low), (round(b - S, 3), low), (round(b + edge - S, 3), 0.95)]
drive = [(0, 0.95)]
drive = duck(drive, 17.3, 21.75, edge=0.25)
drive = duck(drive, 23.6, 30.0)
drive = duck(drive, 35.6, 38.6)
hole0, hole1 = sec(T_HOLE), sec(T_W3B)
drive += [(round(sec(T_DROP) - 0.1 - S, 3), 0.95), (round(sec(T_DROP) - S, 3), 1), (round(hole0 - 0.12 - S, 3), 1), (round(hole0 - S, 3), 0.1), (round(hole1 - 0.06 - S, 3), 0.1), (round(hole1 - S, 3), 1), (round(sec(T_STOP) - 0.05 - S, 3), 1), (round(sec(T_STOP) - S, 3), 0)]
tm, tb, tt_, tbu, tda = sec(T_M), sec(T_BLACK), sec(T_TITLE), sec(BUTTON_AT), sec(T_DATE)
A = [
    "      <!-- Music: the quiet opening is \"The Leviathan\" (Eldritch Grim, CC0); from the slip \"Determined Pursuit\" (Emma_MA, CC0), 160 BPM, bars of 45 frames -->",
    audio("music-open", "music/leviathan-a-intro.wav", 0, 13.6, 1, 10, [(0, 1.5), (11.2, 1.5), (13.5, 0)]),
    audio("music-drive", "music/pursuit-v3.wav", S, round(sec(T_STOP) - S + 0.02, 3), 1, 11, drive),
    audio("music-final", "music/pursuit-b.wav", tm, 12.0, 1, 10, [(0, 1.05), (11.96, 1.05), (12.0, 0)]),
    audio("music-tail", "music/leviathan-c-climax.wav", tda, 5.95, 1, 11, [(0, 0), (0.3, 0.8), (4.5, 0.8), (5.9, 0)], ms=29.6),
    "      <!-- Voice: Quirin Laub, the game's shipped recordings (CC0): six lines -->",
    *[audio("vo-" + name.replace("laub-", ""), f"voice/{name}.wav", t, round(wavlen(name) - 0.01, 2), vol, 12) for name, t, vol, _ in VOICE],
    "      <!-- Ambience -->",
    audio("amb-forest", "sfx/amb-forest.wav", 0, 11.0, 0.9, 13, [(0, 1), (10.2, 1), (11.0, 0)]),
    audio("amb-fire-ghost", "sfx/amb-fire.wav", 8.6, 2.4, 0.35, 14, [(0, 0), (0.25, 1), (1.4, 1), (2.4, 0)]),
    audio("amb-stream", "sfx/amb-stream.wav", 10.6, 5.2, 0.8, 19, [(0, 0), (1.0, 1), (4.6, 1), (5.2, 0)]),
    audio("amb-fire", "sfx/amb-fire.wav", 47.4, 7.8, 0.7, 13, [(0, 0.2), (0.2, 1), (7.5, 1), (7.8, 0)]),
    audio("amb-ruin", "sfx/amb-ruin-wind.wav", 61.1, 8.8, 0.35, 13, [(0, 0), (0.4, 1), (8.0, 1), (8.8, 0)]),
    "      <!-- Trailer sound design (CC0) and the game's own recorded sounds. Peaks land one frame after their picture. -->",
    audio("sfx-fact1", "sfx/bass-impact.wav", 0.433, 2.5, 0.32, 15),
    audio("sfx-fact2", "sfx/bass-impact.wav", 3.267, 2.5, 0.32, 16),
    audio("sfx-fact3a", "sfx/bass-impact.wav", 6.767, 2.5, 0.32, 15),
    audio("sfx-fact3b", "sfx/bass-impact.wav", 8.667, 2.5, 0.42, 16),
    audio("sfx-slip-rise", "sfx/slip-rise.wav", round(S - 1.667, 3), 3.3, 0.8, 15),
    audio("sfx-braam-slip", "sfx/braam.wav", round(S - 0.92, 3), 6.0, 0.55, 16),
    audio("sfx-hit-slip", "sfx/hit-slip.wav", round(S - 0.067, 3), 5.0, 0.7, 17),
    audio("sfx-game-shift", "sfx/game-shift.wav", S, 3.6, 0.5, 18),
    audio("sfx-card1", "sfx/bass-impact.wav", round(sec(T_W1) - 0.067, 3), 3.0, 0.8, 15),
    audio("sfx-swing-1", "sfx/swing-1.wav", round(sec(T_W2) - 0.6, 3), 0.38, 0.6, 16),
    audio("sfx-card2", "sfx/bass-impact.wav", round(sec(T_W2) - 0.067, 3), 3.0, 0.8, 15),
    audio("sfx-growl", "sfx/hound-growl.wav", 37.0, 2.3, 0.3, 16),
    audio("sfx-game-horn", "sfx/game-horn.wav", round(sec(T_DROP) - 2.0, 3), 2.9, 0.42, 18),
    audio("sfx-hit-drop", "sfx/hit-drop.wav", round(sec(T_DROP) - 0.817, 3), 4.5, 0.85, 17),
    audio("sfx-game-hounds", "sfx/game-hounds.wav", sec(T_DROP), 4.8, 0.55, 20),
    audio("sfx-wipe-1", "sfx/wipe-1.wav", round(sec(T_DROP) + 2.25, 3), 1.4, 0.5, 15),
    audio("sfx-bann", "sfx/riser-hit.wav", round(sec(T_DROP) + 4.25, 3), 4.0, 0.45, 16),
    audio("sfx-card3", "sfx/bass-impact.wav", round(sec(T_W3) - 0.067, 3), 3.0, 0.85, 15),
    audio("sfx-game-collapse", "sfx/game-collapse.wav", 48.6, 2.2, 0.5, 18),
    audio("sfx-wipe-2", "sfx/wipe-2.wav", 49.6, 1.0, 0.5, 16),
    audio("sfx-swing-2", "sfx/swing-2.wav", 51.0, 1.2, 0.6, 15),
    audio("sfx-card4", "sfx/bass-impact.wav", round(sec(T_W3B) - 0.067, 3), 3.0, 0.9, 16),
    audio("sfx-wipe-throw", "sfx/wipe-3.wav", 57.0, 1.6, 0.45, 15),
    audio("sfx-stone-1", "sfx/stone-1.wav", round(sec(IMPACT) - 0.05, 3), 2.2, 0.6, 17),
    audio("sfx-stone-2", "sfx/stone-2.wav", 59.4, 1.3, 0.45, 18),
    audio("sfx-stop-hit", "sfx/hit-slip.wav", round(sec(T_STOP) - 0.067, 3), 1.6, 0.9, 15, [(0, 1), (0.5, 0.8), (1.5, 0)]),
    audio("sfx-stop-sub", "sfx/sub.wav", round(sec(T_STOP) - 0.05, 3), 1.8, 0.35, 19, [(0, 1), (0.6, 0.6), (1.7, 0)]),
    audio("sfx-riser-final", "sfx/riser-drop.wav", round(tm - 1.9, 3), 2.58, 0.55, 16, [(0, 0), (0.5, 1), (2.58, 1)], ms=2.017),
    audio("sfx-braam-final", "sfx/braam.wav", round(tm - 0.92, 3), 6.0, 0.5, 15),
    audio("sfx-wipe-3", "sfx/wipe-3.wav", round(tm + 5.5, 3), 1.6, 0.4, 16),
    audio("sfx-game-collapse-2", "sfx/game-collapse.wav", round(tm + 10.4, 3), 1.6, 0.5, 18),
    "      <!-- half a second of silence, then the title -->",
    audio("sfx-title-hit", "sfx/hit-slip.wav", round(tt_ - 0.067, 3), 5.0, 0.95, 17),
    audio("sfx-title-braam", "sfx/braam.wav", round(tt_ - 0.92, 3), 4.2, 0.5, 15, [(0, 0), (0.85, 0), (0.92, 1), (4.2, 0.2)]),
    audio("sfx-button-hounds", "sfx/game-hounds.wav", round(tbu + 0.1, 3), 1.0, 0.7, 18, [(0, 0.4), (0.8, 1), (0.98, 1), (1.0, 0)]),
    audio("sfx-button-hit", "sfx/hit-drop.wav", round(tbu + 0.233, 3), 1.9, 0.8, 16, [(0, 1), (0.9, 1), (0.95, 0)]),
    audio("sfx-date-hit", "sfx/bass-impact.wav", round(tda - 0.067, 3), 3.5, 0.7, 15),
    audio("sfx-date-sub", "sfx/sub.wav", round(tda - 0.05, 3), 4.0, 0.45, 19),
]

def host(i, start, dur, track, z, kind="graphics"):
    return f'      <div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{i}.html" data-start="{start}" data-duration="{dur}" data-track-index="{track}" data-track-kind="{kind}" data-width="1920" data-height="1080"></div>'

D = sec(TOTAL)
hosts = [host("film", 0, D, 1, 1), host("kasch", S, sec(T_BLACK - SLIP), 2, 2), host("glut", 0, D, 3, 3), host("karten", 0, D, 4, 4), host("untertitel", 0, D, 5, 5, "captions")]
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
    <!-- Trailer v3. GENERATED by scripts/build-v3.py from the edit tables in that file: change it there. -->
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
json.dump({"version": 3, "fps": FPS, "totalFrames": TOTAL, "duration": D,
           "shots": [{"id": s.get("id", s["take"]), "take": s["take"], "in": s["in"], "startFrame": s["at"], "frames": s["frames"], "start": sec(s["at"]), "duration": sec(s["frames"]), "era": s["era"], **({"options": {key: (val if key != "list" else [val[0], val[-1]]) for key, val in s["opts"].items()}} if s["opts"] else {})} for s in shots],
           "voice": [{"file": name, "start": t, "cues": [{"start": a, "end": b, "de": de, "en": en} for a, b, de, en in cues]} for name, t, _, cues in VOICE]},
          open("shots-v3.json", "w"), indent=1, ensure_ascii=False)
print(len(clips), "clips,", len(shots), "shots,", D, "s")
