#!/usr/bin/env node
// Builds export/ for the landing page (file names after karlsberg-quest-landing/media/README.md).
//
//   node scripts/export.mjs                 everything that has its inputs
//   node scripts/export.mjs trailer vtt     some steps: render trailer vtt poster loop stills manifest
//   node scripts/export.mjs --status animatic --quality draft trailer vtt manifest
//
// Steps:
//   render   HyperFrames renders of the three language variants into renders/
//   trailer  renders/*.mp4 → export/trailer-{de,en,en-subtitled}.mp4 (H.264 + AAC, faststart,
//            loudness mastered to -15 LUFS / -1 dBTP)
//   vtt      export/trailer-{de,en}.vtt from the subtitle cues of the composition
//   poster   export/trailer-poster.jpg (T1) and the trailer's first frame
//   loop     footage/frames/loop → export/hero-loop-{1080,720}.{mp4,webm}, hero-poster-1080.*
//   stills   footage/frames/<still>/00000.png → export/stills/* (masters + web sizes) + stills.json
//   manifest export/manifest.json
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync, copyFileSync } from "node:fs";
import { dirname, join, resolve, basename } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "export");
const args = process.argv.slice(2);
const optv = (n, d) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : d);
const STATUS = optv("status", "final");
const QUALITY = optv("quality", "delivery");
const steps = args.filter((a, i) => !a.startsWith("--") && !(args[i - 1] ?? "").startsWith("--"));
const want = (s) => steps.length === 0 || steps.includes(s);
const sh = (cmd, a, o = {}) => (execFileSync(cmd, a, { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 28, ...o }) ?? "").toString();
const ff = (a) => sh("ffmpeg", ["-nostdin", "-v", "error", "-y", ...a]);
const probe = (f) => JSON.parse(sh("ffprobe", ["-v", "error", "-show_entries", "format=duration,size:stream=codec_name,width,height", "-of", "json", f]));
const kb = (f) => Math.round(statSync(f).size / 1024);
mkdirSync(OUT, { recursive: true });

const VARIANTS = [
  { id: "de", vars: "variables/de.json", lang: "de", note: "German titles, Laub's German voice, no burned-in subtitles" },
  { id: "en", vars: "variables/en-clean.json", lang: "en", note: "English titles, Laub's German voice, no burned-in subtitles: switch trailer-en.vtt on" },
  { id: "en-subtitled", vars: "variables/en.json", lang: "en", note: "English titles and burned-in English subtitles (for places that cannot show a caption track)" },
];

// --- cues: the subtitle windows of compositions/untertitel.html plus sounds that matter ----------
function cues() {
  const html = readFileSync(join(ROOT, "compositions/untertitel.html"), "utf8");
  const list = [...html.matchAll(/id="(sub\d\d)" class="clip sub" data-start="([\d.]+)" data-duration="([\d.]+)"/g)].map((m) => ({ id: m[1], start: +m[2], end: +m[2] + +m[3] }));
  return list;
}
const SOUNDS = [
  { start: 0.4, end: 2.6, de: "[Wald, leise Streicher]", en: "[forest, quiet strings]" },
  { start: 8.7, end: 10.6, de: "[Feuer, fern]", en: "[fire, far off]" },
  { start: 15.9, end: 17.6, de: "[Rauschen, ein tiefer Schlag]", en: "[a rush, a deep hit]" },
  { attach: "sub06", de: "[Jagdhorn]", en: "[hunting horn]" },
  { start: 40.0, end: 42.5, de: "[Hunde bellen, das Orchester mit voller Kraft]", en: "[hounds baying, the orchestra at full force]" },
  { start: 47.4, end: 50.0, de: "[Feuer brüllt]", en: "[fire roaring]" },
  { start: 58.7, end: 60.2, de: "[Stein schlägt ein]", en: "[stone crashing down]" },
  { start: 68.4, end: 69.9, de: "[fast Stille, ein Ton steigt an]", en: "[near silence, a rising tone]" },
  { start: 70.0, end: 72.5, de: "[Orchester, schneller]", en: "[orchestra, faster]" },
  { start: 82.1, end: 83.7, de: "[Stille, dann ein Schlag]", en: "[silence, then a hit]" },
  { start: 85.9, end: 87.0, de: "[Hunde, ganz nah]", en: "[hounds, very close]" },
  { start: 87.5, end: 88.7, de: "[Schlag]", en: "[a hit]" },
];
const ts = (t) => {
  const ms = Math.round(t * 1000);
  const p = (n, l = 2) => String(n).padStart(l, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)}.${p(ms % 1000, 3)}`;
};
function vtt(lang) {
  const de = JSON.parse(readFileSync(join(ROOT, "variables/de-untertitelt.json"), "utf8"));
  const en = JSON.parse(readFileSync(join(ROOT, "variables/en.json"), "utf8"));
  const text = lang === "de" ? de : en;
  const all = [
    ...cues().map((c) => ({ ...c, text: `<v Laub>${text[c.id]}` + SOUNDS.filter((s) => s.attach === c.id).map((s) => `\n${s[lang]}`).join("") })),
    ...SOUNDS.filter((s) => !s.attach).map((s) => ({ start: s.start, end: s.end, text: s[lang] })),
  ].sort((a, b) => a.start - b.start);
  // a sound cue never sits on top of a spoken one
  const out = [];
  for (const c of all) {
    const prev = out[out.length - 1];
    if (prev && c.start < prev.end) {
      if (c.text.startsWith("[")) continue;
      if (prev.text.startsWith("[")) prev.end = c.start;
    }
    out.push({ ...c });
  }
  return `WEBVTT\n\n${out.map((c, i) => `${i + 1}\n${ts(c.start)} --> ${ts(c.end)}\n${c.text}`).join("\n\n")}\n`;
}

if (want("render")) {
  const clean = JSON.parse(readFileSync(join(ROOT, "variables/en.json"), "utf8"));
  for (const k of Object.keys(clean)) if (/^sub\d\d$/.test(k)) clean[k] = "";
  writeFileSync(join(ROOT, "variables/en-clean.json"), JSON.stringify(clean, null, 1));
  mkdirSync(join(ROOT, "renders"), { recursive: true });
  for (const v of VARIANTS) {
    console.log(`render ${v.id} (${QUALITY})`);
    sh(join(ROOT, "scripts/hf.sh"), ["render", "--quality", QUALITY, "--workers", "2", "--variables-file", v.vars, "-o", `renders/trailer-${v.id}.mp4`], { stdio: "inherit" });
  }
}

if (want("trailer")) {
  for (const v of VARIANTS) {
    const src = join(ROOT, `renders/trailer-${v.id}.mp4`);
    if (!existsSync(src)) continue;
    // loudness: measure, then one linear gain and a true-peak limiter
    let gain = 0;
    try {
      const j = JSON.parse(sh("sh", ["-c", `ffmpeg -nostdin -hide_banner -i "${src}" -af loudnorm=I=-15:TP=-1:LRA=14:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p'`]));
      gain = Math.max(-6, Math.min(6, -15 - parseFloat(j.input_i)));
    } catch {}
    ff(["-i", src, "-c:v", "libx264", "-preset", "slow", "-crf", "23", "-maxrate", "2750k", "-bufsize", "5500k", "-pix_fmt", "yuv420p", "-profile:v", "high", "-level", "4.1", "-g", "60",
      "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
      "-af", `volume=${gain.toFixed(2)}dB,alimiter=limit=0.841:attack=3:release=60:level=false`, "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", join(OUT, `trailer-${v.id}.mp4`)]);
    console.log(`trailer-${v.id}.mp4 ${kb(join(OUT, `trailer-${v.id}.mp4`))} kB, gain ${gain.toFixed(2)} dB`);
    if (v.id !== "en-subtitled") {
      // a 720p rendition at about a third of the size
      ff(["-i", src, "-vf", "scale=1280:720:flags=lanczos", "-c:v", "libx264", "-preset", "slow", "-crf", "25", "-maxrate", "950k", "-bufsize", "1900k", "-pix_fmt", "yuv420p", "-profile:v", "high", "-level", "3.1", "-g", "60",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        "-af", `volume=${gain.toFixed(2)}dB,alimiter=limit=0.841:attack=3:release=60:level=false`, "-c:a", "aac", "-b:a", "128k", "-ar", "48000", "-movflags", "+faststart", join(OUT, `trailer-${v.id}-720.mp4`)]);
      console.log(`trailer-${v.id}-720.mp4 ${kb(join(OUT, `trailer-${v.id}-720.mp4`))} kB`);
    }
  }
}

if (want("vtt")) {
  writeFileSync(join(OUT, "trailer-de.vtt"), vtt("de"));
  writeFileSync(join(OUT, "trailer-en.vtt"), vtt("en"));
}

if (want("poster")) {
  const src = join(OUT, "trailer-de.mp4");
  if (existsSync(src)) {
    // T1: an action frame with a clear subject and no words: the Pikeur and the pack coming at the camera
    // punched into the picture area of the 2.39:1 frame, so the poster has no bars and a larger subject
    ff(["-ss", "44.2", "-i", src, "-frames:v", "1", "-vf", "crop=1428:803:236:139,scale=1920:1080:flags=lanczos", "-q:v", "2", join(OUT, "trailer-poster.jpg")]);
    ff(["-i", src, "-frames:v", "1", "-q:v", "2", join(OUT, "trailer-first-frame.jpg")]);
    for (const n of ["trailer-poster", "trailer-first-frame"]) {
      sh("cwebp", ["-quiet", "-q", "84", join(OUT, `${n}.jpg`), "-o", join(OUT, `${n}.webp`)]);
      ff(["-i", join(OUT, `${n}.jpg`), "-frames:v", "1", "-c:v", "libsvtav1", "-crf", "30", "-preset", "6", "-svtav1-params", "tune=0", join(OUT, `${n}.avif`)]);
    }
  }
}

if (want("loop")) {
  // Two loops from the same locked-off camera: the February night (hero-loop-*) and the fire
  // night (hero-fire-*). The last X frames dissolve into the first X, so the loop closes; the
  // lower third is darkened for the page's headline (a gradient, nothing is painted in).
  const X = 60;
  const shade = join(ROOT, "tmp/hero-shade.png");
  mkdirSync(join(ROOT, "tmp"), { recursive: true });
  ff(["-f", "lavfi", "-i", "color=black:s=1920x1080,format=rgba,geq=r=0:g=0:b=0:a='255*0.55*clip((Y/H-0.5)/0.5,0,1)*(0.65+0.35*clip(1-X/W,0,1))'", "-frames:v", "1", shade]);
  for (const [take, name] of [["loop", "hero-loop"], ["loopfire", "hero-fire"]]) {
    const dir = join(ROOT, "footage/frames", take);
    if (!existsSync(dir)) continue;
    const n = readdirSync(dir).filter((f) => /^\d{5}\.jpg$/.test(f)).length;
    const L = n - X;
    const inp = ["-framerate", "30", "-start_number", "0", "-i", join(dir, "%05d.jpg"), "-i", shade];
    const graph = `[0:v]split=3[a][b][c];[a]trim=start_frame=${X}:end_frame=${L},setpts=PTS-STARTPTS[body];[b]trim=start_frame=${L}:end_frame=${n},setpts=PTS-STARTPTS[tail];[c]trim=start_frame=0:end_frame=${X},setpts=PTS-STARTPTS[head];[tail][head]blend=all_expr='A*(1-(N+1)/${X + 1})+B*((N+1)/${X + 1})'[x];[body][x]concat=n=2:v=1[cat];[cat][1:v]overlay=0:0,scale=in_range=full:out_range=limited:out_color_matrix=bt709,format=yuv420p`;
    for (const [res, scale, crf, vcrf, cap] of [["1080", "1920:1080", "25", "33", "5000k"], ["720", "1280:720", "26", "34", "2000k"]]) {
      ff([...inp, "-filter_complex", `${graph},scale=${scale}:flags=lanczos[v]`, "-map", "[v]", "-c:v", "libx264", "-preset", "veryslow", "-crf", crf, "-maxrate", cap, "-bufsize", "8M", "-pix_fmt", "yuv420p", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-g", "60", "-an", "-movflags", "+faststart", join(OUT, `${name}-${res}.mp4`)]);
      ff([...inp, "-filter_complex", `${graph},scale=${scale}:flags=lanczos[v]`, "-map", "[v]", "-c:v", "libvpx-vp9", "-b:v", res === "1080" ? "3400k" : "1450k", "-crf", vcrf, "-row-mt", "1", "-deadline", "good", "-cpu-used", "2", "-pix_fmt", "yuv420p", "-color_range", "tv", "-colorspace", "bt709", "-an", join(OUT, `${name}-${res}.webm`)]);
      console.log(`${name}-${res}: mp4 ${kb(join(OUT, `${name}-${res}.mp4`))} kB, webm ${kb(join(OUT, `${name}-${res}.webm`))} kB`);
    }
    // the poster is the first frame of the encoded 1080p loop: what the video shows first
    const poster = name === "hero-loop" ? "hero-poster" : "hero-fire-poster";
    ff(["-i", join(OUT, `${name}-1080.mp4`), "-frames:v", "1", join(OUT, `${poster}-1080.png`)]);
    ff(["-i", join(OUT, `${poster}-1080.png`), "-q:v", "2", join(OUT, `${poster}-1080.jpg`)]);
    sh("cwebp", ["-quiet", "-q", "86", join(OUT, `${poster}-1080.png`), "-o", join(OUT, `${poster}-1080.webp`)]);
    ff(["-i", join(OUT, `${poster}-1080.png`), "-frames:v", "1", "-c:v", "libsvtav1", "-crf", "28", "-preset", "6", join(OUT, `${poster}-1080.avif`)]);
  }
  // H2: the 4:5 portrait of the hero framing, from the 2560 x 1440 still of the same camera
  const h1 = join(ROOT, "footage/frames/h1-hero-1440/00000.png");
  if (existsSync(h1)) ff(["-i", h1, "-vf", "crop=1152:1440:(iw-1152)*0.72:0,scale=1080:1350:flags=lanczos", "-q:v", "2", join(OUT, "hero-poster-portrait.jpg")]);
}

if (want("stills")) {
  const metaFile = join(ROOT, "stills-meta.json");
  if (existsSync(metaFile)) {
    const meta = JSON.parse(readFileSync(metaFile, "utf8"));
    const dir = join(OUT, "stills");
    mkdirSync(dir, { recursive: true });
    const list = [];
    for (const s of meta) {
      const src = s.source ? join(ROOT, s.source) : join(ROOT, "footage/frames", s.id, "00000.png");
      if (!existsSync(src)) continue;
      copyFileSync(src, join(dir, `${s.id}.png`));
      const files = { master: `stills/${s.id}.png` };
      for (const w of [2560, 1920, 1280]) {
        const base = join(dir, `${s.id}-${w}`);
        ff(["-i", src, "-vf", `scale=${w}:-2:flags=lanczos`, "-q:v", "2", `${base}.jpg`]);
        sh("cwebp", ["-quiet", "-q", "84", `${base}.jpg`, "-o", `${base}.webp`]);
        ff(["-i", src, "-vf", `scale=${w}:-2:flags=lanczos`, "-frames:v", "1", "-c:v", "libsvtav1", "-crf", "30", "-preset", "6", `${base}.avif`]);
        files[w] = { jpg: `stills/${basename(base)}.jpg`, webp: `stills/${basename(base)}.webp`, avif: `stills/${basename(base)}.avif` };
      }
      list.push({ file: files.master, slot: s.slot, shows: s.shows, where: s.where, focus: s.focus ?? [0.5, 0.5], alt: s.alt, palace: !!s.palace, attribution: s.palace ? "Schlossrekonstruktion: Grundrisse teils nach Lageplan 2006, schloss-carlsberg.de · CC BY-SA 2.0 DE" : undefined, sizes: files });
    }
    writeFileSync(join(OUT, "stills.json"), JSON.stringify(list, null, 1));
    console.log(`${list.length} stills`);
  }
}

if (want("manifest")) {
  for (const f of ["README.md", "CREDITS.md"]) copyFileSync(join(ROOT, f), join(OUT, f));
  const purpose = {
    "trailer-de.mp4": ["Trailer v3 (the action cut with the story), German", "de"], "trailer-en.mp4": ["Trailer v3, English titles, German voice; use with trailer-en.vtt", "en"],
    "trailer-de-720.mp4": ["Trailer v3, German, 720p", "de"], "trailer-en-720.mp4": ["Trailer v3, English, 720p; use with trailer-en.vtt", "en"],
    "trailer-v2-de.mp4": ["The second cut (v2, the action cut, 73 s), German, for comparison", "de"], "trailer-v2-en.mp4": ["The second cut (v2), English, for comparison", "en"],
    "trailer-v1-de.mp4": ["The first cut (v1), German, for comparison", "de"], "trailer-v1-en.mp4": ["The first cut (v1), English, for comparison", "en"],
    "trailer-en-subtitled.mp4": ["Trailer, English titles with burned-in English subtitles (alternative for embeds without caption tracks)", "en"],
    "trailer-de.vtt": ["Captions for trailer-de.mp4 (speech and sounds)", "de"], "trailer-en.vtt": ["Captions for trailer-en.mp4 (translation of the German voice, sounds)", "en"],
    "trailer-poster.jpg": ["T1: frame shown before playback (the Pikeur and the pack coming through the snow, 16:9 without bars), no words on it", null], "trailer-first-frame.jpg": ["The trailer's first frame", null],
    "hero-loop-1080.mp4": ["Hero loop, silent, seamless", null], "hero-loop-720.mp4": ["Hero loop, silent, seamless", null],
    "hero-loop-1080.webm": ["Hero loop, VP9", null], "hero-loop-720.webm": ["Hero loop, VP9", null],
    "hero-poster-1080.jpg": ["H1: the hero loop's first frame", null], "hero-poster-1080.png": ["H1, lossless", null],
    "hero-poster-portrait.jpg": ["H2: 4:5 portrait of the hero framing (from the 2560 x 1440 still, without the loop's lower-third shade)", null],
    "hero-fire-1080.mp4": ["Alternative hero loop: the same camera on the night of the fire", null], "hero-fire-720.mp4": ["Alternative hero loop (fire)", null],
    "hero-fire-1080.webm": ["Alternative hero loop (fire), VP9", null], "hero-fire-720.webm": ["Alternative hero loop (fire), VP9", null],
    "hero-fire-poster-1080.jpg": ["First frame of the fire loop", null], "hero-fire-poster-1080.png": ["First frame of the fire loop, lossless", null],
    "stills.json": ["The stills with slot, focus and alt texts", "de, en"],
    "README.md": ["How the media were made; the shot list", "en"], "CREDITS.md": ["Every asset with source and licence; the attribution line that must accompany the media", "en"],
  };
  const files = [];
  for (const f of readdirSync(OUT).sort()) {
    const p = join(OUT, f);
    if (statSync(p).isDirectory() || f === "manifest.json") continue;
    const e = { file: f, purpose: (purpose[f] ?? purpose[f.replace(/\.(webp|avif)$/, ".jpg")] ?? [f])[0], language: (purpose[f] ?? [null, null])[1], bytes: statSync(p).size };
    if (/\.(mp4|webm)$/.test(f)) {
      const j = probe(p);
      e.duration = Math.round(parseFloat(j.format.duration) * 100) / 100;
      const v = j.streams.find((s) => s.width);
      e.width = v.width;
      e.height = v.height;
      e.codecs = j.streams.map((s) => s.codec_name).join("+");
    }
    files.push(e);
  }
  const ucFile = join(OUT, "usecases/usecases.json");
  const usecases = existsSync(ucFile) ? { dir: "usecases/", index: "usecases/usecases.json", loops: JSON.parse(readFileSync(ucFile, "utf8")).loops.map((l) => ({ name: l.name, duration: l.duration, palace: l.palace, bytes: l.bytes })) } : undefined;
  const stills = existsSync(join(OUT, "stills.json")) ? JSON.parse(readFileSync(join(OUT, "stills.json"), "utf8")).length : 0;
  writeFileSync(join(OUT, "manifest.json"), JSON.stringify({
    title: "Karlsberg Quest: trailer, hero loop and stills",
    status: STATUS,
    trailer: { version: 3, duration: 93.5, files: ["trailer-de.mp4", "trailer-en.mp4", "trailer-en-subtitled.mp4", "trailer-de-720.mp4", "trailer-en-720.mp4"], captions: ["trailer-de.vtt", "trailer-en.vtt"], poster: "trailer-poster.jpg", previous: ["trailer-v2-de.mp4", "trailer-v2-en.mp4", "trailer-v1-de.mp4", "trailer-v1-en.mp4"] },
    note: STATUS === "final" ? undefined : "ANIMATIC: placeholder cards instead of game footage. Timings, titles, captions and sound are those of the cut; every picture will be replaced. Do not publish.",
    generated: new Date().toISOString().slice(0, 10),
    game: "https://schloss-karlsberg.github.io/karlsberg-quest/",
    attribution: {
      required: "Schlossrekonstruktion: Grundrisse teils nach Lageplan 2006, schloss-carlsberg.de · CC BY-SA 2.0 DE",
      required_en: "Palace reconstruction: floor plans partly after the 2006 site plan, schloss-carlsberg.de · CC BY-SA 2.0 DE",
      licence: "https://creativecommons.org/licenses/by-sa/2.0/de/",
      applies_to: "the trailers, both hero loops and their posters, and every still that shows the palace (palace: true in stills.json)",
      also: "Terrain: © GeoBasis-DE/LVGL-SL (2026), dl-de/by-2-0, data processed. Paths, water, places: © OpenStreetMap contributors, ODbL 1.0. Music: “The Leviathan” by Eldritch Grim, CC0. See CREDITS.md.",
    },
    stills,
    usecases,
    files,
  }, null, 1));
  console.log(`manifest: ${files.length} files, ${stills} stills, status ${STATUS}`);
}
