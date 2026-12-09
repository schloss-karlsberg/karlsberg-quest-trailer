#!/usr/bin/env node
// Builds the five "Was du tust" loops for the landing page from the captured frames
// (footage/frames/uc-*, capture session `usecases` and `usecases-foto`) into export/usecases/.
//
//   node scripts/usecases.mjs            all five
//   node scripts/usecases.mjs gehen      some
//
// The temporal denoise runs over two copies of the loop and the second is kept, so the filter's
// state wraps around the seam as well.
//
// How a loop is closed: the camera never moves, so the X frames after the loop's end dissolve
// into its first X frames; the frame after the last one is then the first one. For the calm
// shots X is 1 s; where something crosses the frame the window is chosen so that it is out of
// the picture (or far off in the fog) at both ends; the fight is one cycle of a choreography
// that the capture plays twice, with a dissolve of 0.4 s.
// Each file is then checked: played three times in a row (tmp/usecases/<name>-x3.mp4) and
// measured across the seam (the step from the last frame to the first against ordinary steps).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "export/usecases");
const TMP = join(ROOT, "tmp/usecases");
mkdirSync(OUT, { recursive: true });
mkdirSync(TMP, { recursive: true });
const sh = (cmd, a) => (execFileSync(cmd, a, { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 29 }) ?? "").toString();
const ff = (a) => sh("ffmpeg", ["-nostdin", "-v", "error", "-y", ...a]);
const raw = (a) => execFileSync("ffmpeg", ["-nostdin", "-v", "error", ...a], { cwd: ROOT, maxBuffer: 1 << 29 });
const size = (f) => statSync(f).size;
const ATTRIBUTION = "Schlossrekonstruktion: Grundrisse teils nach Lageplan 2006, schloss-carlsberg.de · CC BY-SA 2.0 DE";

const LOOPS = [
  {
    name: "gehen", take: "uc-gehen", start: 4, L: 176, X: 12, order: 1, palace: false, era: "today",
    title: { de: "Gehen", en: "Walk" }, focus: [0.5, 0.56],
    subject: "The visitor walks along the path through the clearing where the palace stood, November light between the trunks; locked-off camera.",
    seam: "locked-off camera; the walker is out of the picture in the first and last 0.4 s, and those frames dissolve into each other",
    alt: { de: "Eine Gestalt in roter Jacke geht auf einem Waldweg durch das Novemberlicht zwischen hohen Stämmen.", en: "A figure in a red jacket walks along a forest path through November light between tall trunks." },
  },
  {
    name: "fotografieren", take: "uc-fotografieren", start: 95, L: 180, X: 30, order: 2, palace: false, era: "today",
    title: { de: "Fotografieren", en: "Photograph" }, focus: [0.5, 0.52],
    subject: "The phone's viewfinder at 2x at the tour's deer stop: the roe doe and her fawn graze, one lifts its head. The viewfinder frame is the game's own UI.",
    seam: "held viewfinder, no camera movement; 1 s dissolve between two moments in which both animals graze",
    alt: { de: "Im Sucher der Handykamera äsen eine Ricke und ihr Kitz zwischen den Bäumen; eines hebt den Kopf.", en: "In the phone camera's viewfinder a roe doe and her fawn graze between the trees; one lifts its head." },
  },
  {
    name: "schleichen", take: "uc-schleichen", start: 0, L: 180, X: 12, order: 3, palace: false, era: "1793-02",
    title: { de: "Schleichen", en: "Sneak" }, focus: [0.55, 0.52],
    subject: "February 1793, night and snow: the visitor crouches with the lantern out while a hound of smoke with ember eyes trots past a few metres away and goes off into the fog.",
    seam: "locked-off camera; the hound comes in from outside the frame and is far off in the fog at the end, where a 0.4 s dissolve takes it away",
    alt: { de: "Schneenacht: Eine geduckte Gestalt mit gelöschter Laterne, wenige Meter vor ihr trabt ein Hund aus Rauch mit glühenden Augen vorbei.", en: "A snowy night: a crouched figure with a dark lantern; a few metres ahead a hound of smoke with glowing eyes trots past." },
  },
  {
    name: "kaempfen", take: "uc-kaempfen", start: 0, L: 180, X: 12, order: 4, palace: true, era: "1789",
    title: { de: "Kämpfen", en: "Fight" }, focus: [0.42, 0.45],
    subject: "The Schuldbuch at dusk: its red ring fills, the visitor rolls out of it, answers with the Bannlicht, walks back in and strikes. No HUD.",
    seam: "fixed camera; one 6 s cycle of the exchange, captured on its second run so the start equals the end; 0.4 s dissolve",
    alt: { de: "Unter einem riesigen aufgeschlagenen Buch füllt sich ein roter Ring; eine kleine Gestalt rollt hinaus und antwortet mit einem Lichtkegel.", en: "A red ring fills under a giant open book; a small figure rolls out of it and answers with a cone of light." },
  },
  {
    name: "waehlen", take: "uc-waehlen", start: 0, L: 180, X: 30, order: 5, palace: true, era: "1793-07",
    title: { de: "Wählen", en: "Choose" }, focus: [0.55, 0.55],
    subject: "28 July 1793, the burning ballroom: flames at the tall windows, sparks, Hanne waiting, three things marked by rings on the floor. No choice UI, no outcome.",
    seam: "locked-off camera; 1 s dissolve of flames and sparks",
    alt: { de: "Im brennenden Festsaal wartet Hanne; helle Ringe am Boden markieren drei Dinge, Funken steigen auf.", en: "Hanne waits in the burning ballroom; bright rings on the floor mark three things, sparks rise." },
  },
];

const want = process.argv.slice(2);
const entries = [];
for (const lp of LOOPS) {
  const dir = join(ROOT, "footage/frames", lp.take);
  if (!existsSync(dir)) { console.log(`${lp.name}: no frames (${lp.take})`); continue; }
  const files = readdirSync(dir).filter((f) => /^\d{5}\.(jpg|png)$/.test(f)).sort();
  const ext = files[0].split(".").pop();
  const n = files.length;
  const { start, L, X } = lp;
  if (start + L + X > n) throw new Error(`${lp.name}: needs ${start + L + X} frames, the take has ${n}`);
  const build = !want.length || want.includes(lp.name);
  const master = join(TMP, `${lp.name}.mkv`);
  if (build) {
    // out = in[start+X .. start+L) followed by X frames that go from in[start+L+j] to in[start+j]
    const graph = `[0:v]split=3[a][b][c];[a]trim=start_frame=${start + X}:end_frame=${start + L},setpts=PTS-STARTPTS[body];[b]trim=start_frame=${start + L}:end_frame=${start + L + X},setpts=PTS-STARTPTS[tail];[c]trim=start_frame=${start}:end_frame=${start + X},setpts=PTS-STARTPTS[head];[tail][head]blend=all_expr='A*(1-(N+1)/${X + 1})+B*((N+1)/${X + 1})'[x];[body][x]concat=n=2:v=1,loop=loop=1:size=${L}:start=0,hqdn3d=1.2:1.2:5:5,trim=start_frame=${L}:end_frame=${2 * L},setpts=PTS-STARTPTS,scale=1920:1080:flags=lanczos:in_range=full:out_range=limited:out_color_matrix=bt709,format=yuv420p[v]`;
    ff(["-framerate", "30", "-start_number", "0", "-i", join(dir, `%05d.${ext}`), "-filter_complex", graph, "-map", "[v]", "-c:v", "libx264", "-preset", "medium", "-crf", "8", "-g", "1", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-an", master]);
    const common = ["-pix_fmt", "yuv420p", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-an"];
    // H.264 High, closed GOP, a keyframe at the start and every 2 s; the lowest CRF that fits the target
    for (const [res, w, h, target] of [["1080", 1920, 1080, 2_600_000], ["720", 1280, 720, 1_200_000], ["540", 960, 540, 700_000]]) {
      const out = join(OUT, `${lp.name}-${res}.mp4`);
      for (let crf = 22; crf <= 36; crf++) {
        ff(["-i", master, "-vf", `scale=${w}:${h}:flags=lanczos`, "-c:v", "libx264", "-profile:v", "high", "-preset", "veryslow", "-crf", String(crf), "-g", "60", "-keyint_min", "60", "-sc_threshold", "0", "-flags", "+cgop", ...common, "-movflags", "+faststart", out]);
        if (size(out) <= target) break;
      }
    }
    const webm = join(OUT, `${lp.name}-720.webm`);
    for (let crf = 34; crf <= 50; crf += 3) {
      ff(["-i", master, "-vf", "scale=1280:720:flags=lanczos", "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", String(crf), "-g", "60", "-row-mt", "1", "-deadline", "good", "-cpu-used", "2", ...common, webm]);
      if (size(webm) <= 1_200_000) break;
    }
    // posters: the exact first frame of the encoded 1080p loop
    const first = join(TMP, `${lp.name}-first.png`);
    ff(["-i", join(OUT, `${lp.name}-1080.mp4`), "-frames:v", "1", first]);
    for (const w of [1280, 640]) {
      const base = join(OUT, `${lp.name}-poster-${w}`);
      ff(["-i", first, "-vf", `scale=${w}:-2:flags=lanczos`, "-q:v", "3", `${base}.jpg`]);
      sh("cwebp", ["-quiet", "-q", "82", `${base}.jpg`, "-o", `${base}.webp`]);
      ff(["-i", first, "-vf", `scale=${w}:-2:flags=lanczos`, "-frames:v", "1", "-c:v", "libsvtav1", "-crf", "30", "-preset", "6", `${base}.avif`]);
    }
    // the check: three times in a row as one file
    ff(["-stream_loop", "2", "-i", join(OUT, `${lp.name}-720.mp4`), "-c", "copy", join(TMP, `${lp.name}-x3.mp4`)]);
  }
  // seam measure on the 540p file: mean absolute step last → first against the ordinary steps
  const f540 = join(OUT, `${lp.name}-540.mp4`);
  const buf = raw(["-i", f540, "-vf", "scale=240:135,format=gray", "-f", "rawvideo", "-"]);
  const fs = 240 * 135;
  const count = buf.length / fs;
  const step = (i, j) => { let s = 0; for (let p = 0; p < fs; p++) s += Math.abs(buf[i * fs + p] - buf[j * fs + p]); return s / fs; };
  const steps = []; for (let i = 0; i + 1 < count; i++) steps.push(step(i, i + 1));
  const sorted = [...steps].sort((a, b) => a - b);
  const seamStep = step(count - 1, 0);
  const metrics = { seam: +seamStep.toFixed(2), median: +sorted[Math.floor(count / 2)].toFixed(2), p95: +sorted[Math.floor(count * 0.95)].toFixed(2), max: +sorted[sorted.length - 1].toFixed(2) };
  const bytes = {};
  for (const f of [`${lp.name}-1080.mp4`, `${lp.name}-720.mp4`, `${lp.name}-540.mp4`, `${lp.name}-720.webm`]) bytes[f] = size(join(OUT, f));
  console.log(`${lp.name}: ${count} frames, ${(count / 30).toFixed(2)} s · ` + Object.entries(bytes).map(([f, b]) => `${f.replace(lp.name + "-", "")} ${(b / 1e6).toFixed(2)} MB`).join(" · ") + ` · seam step ${metrics.seam} (median ${metrics.median}, p95 ${metrics.p95}, max ${metrics.max})`);
  entries.push({
    name: lp.name, order: lp.order, title: lp.title, era: lp.era,
    video: { "1080": `${lp.name}-1080.mp4`, "720": `${lp.name}-720.mp4`, "540": `${lp.name}-540.mp4`, "720-webm": `${lp.name}-720.webm` },
    poster: Object.fromEntries([1280, 640].map((w) => [w, { avif: `${lp.name}-poster-${w}.avif`, webp: `${lp.name}-poster-${w}.webp`, jpg: `${lp.name}-poster-${w}.jpg` }])),
    bytes, width: 1920, height: 1080, aspect: "16:9", fps: 30, frames: count, duration: +(count / 30).toFixed(3),
    audio: false, subject: lp.subject, focus: lp.focus, alt: lp.alt, palace: lp.palace,
    attribution: lp.palace ? ATTRIBUTION : undefined, seam: lp.seam, seamCheck: metrics,
  });
}
if (entries.length === LOOPS.length) {
  writeFileSync(join(OUT, "usecases.json"), JSON.stringify({ note: "Five silent, seamless loops for the section 'Was du tust'. All 16:9, 30 fps, H.264 High yuv420p (+ VP9 at 720p), no audio track, a keyframe at the start. Posters are the exact first frame.", attribution: ATTRIBUTION, loops: entries.sort((a, b) => a.order - b.order) }, null, 1));
  console.log("usecases.json written");
}
