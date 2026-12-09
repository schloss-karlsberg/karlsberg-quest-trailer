#!/usr/bin/env node
// Deterministic stepped capture of Karlsberg Quest footage and stills.
//
//   node scripts/capture/run.mjs --list                       what would be captured (no browser)
//   node scripts/capture/run.mjs --dry --session nacht        print one session's plan (no browser)
//   node scripts/capture/run.mjs --session probe              a 640x360 smoke pass over every recipe
//   node scripts/capture/run.mjs --session heute              one session at 1920x1080
//   node scripts/capture/run.mjs --session stills             the 2560x1440 stills
//   node scripts/capture/run.mjs --only s17,s18a              single shots (their session is implied)
//
// One headed, GPU-accelerated Chromium, one page, a fresh throwaway profile; the game runs from a
// local static server (scripts/capture/serve.mjs) with ?nosave&fresh, so no save, tab, setting or
// profile of the machine's owner is touched. The game is advanced by its own fixed step
// (2 ticks of 1/60 s per output frame) and every frame is read from the canvas in the same task.
//
// Environment: KQ_REF (the game checkout with node_modules; default ../kq-intro-ref),
// KQ_URL (default http://127.0.0.1:5391/), KQ_MAX_LOAD (default 8).
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, existsSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import os from "node:os";
import { SESSIONS } from "./recipes.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");
const KQ_REF = resolve(process.env.KQ_REF ?? join(ROOT, "../kq-intro-ref"));
const KQ_URL = process.env.KQ_URL ?? "http://127.0.0.1:5391/";
const MAX_LOAD = Number(process.env.KQ_MAX_LOAD ?? 8);
const FLAGS = "?notitle&nosave&fresh&manual&idle&holdvisuals&preserve&q=high";

const args = process.argv.slice(2);
const flag = (n) => args.includes(`--${n}`);
const opt = (n, d) => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 ? args[i + 1] : d;
};

function plan() {
  const only = opt("only");
  const session = opt("session");
  let sessions = Object.entries(SESSIONS);
  if (only) {
    const ids = new Set(only.split(","));
    sessions = sessions
      .map(([name, s]) => [name, { ...s, shots: s.shots.filter((x) => ids.has(x.id)) }])
      .filter(([name, s]) => s.shots.length && name !== "probe");
  } else if (session) {
    sessions = sessions.filter(([name]) => session.split(",").includes(name));
  } else {
    sessions = sessions.filter(([name]) => name !== "probe");
  }
  const size = opt("size");
  const frames = opt("frames");
  if (size || frames) {
    sessions = sessions.map(([name, s]) => [name, {
      ...s,
      size: size ? size.split("x").map(Number) : s.size,
      shots: s.shots.map((x) => (frames ? { ...x, frames: Math.min(Number(frames), x.frames), pre: Math.min(x.pre ?? 0, 10) } : x)),
    }]);
  }
  return sessions;
}

function describe(sessions) {
  let frames = 0;
  for (const [name, s] of sessions) {
    console.log(`\n== session ${name}: ${s.title}  (${s.size.join("x")})`);
    for (const shot of s.shots) {
      const n = (shot.pre ?? 0) + (shot.at ?? 0) + shot.frames;
      frames += n;
      console.log(`  ${shot.id.padEnd(10)} ${String(shot.frames).padStart(4)} f  +${shot.pre ?? 0} pre  ${shot.mode ?? "canvas"}  ${shot.note ?? ""}`);
    }
  }
  console.log(`\n${frames} frames to step in ${sessions.length} session(s).`);
  return frames;
}

async function waitForQuietMachine() {
  for (;;) {
    const load = os.loadavg()[0];
    if (load < MAX_LOAD) return;
    console.log(`load average ${load.toFixed(1)} >= ${MAX_LOAD}: waiting 30 s`);
    await new Promise((r) => setTimeout(r, 30_000));
  }
}

async function runSession(name, session, outRoot) {
  await waitForQuietMachine();
  const require = createRequire(join(KQ_REF, "package.json"));
  const { chromium } = require("playwright");
  const [w, h] = session.size;
  const browser = await chromium.launch({
    headless: false,
    args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required", "--mute-audio", `--window-size=${w},${h + 90}`],
  });
  const log = [];
  try {
    // `dsf`: a smaller CSS viewport at a device scale factor, so the game's DOM UI (the phone's
    // viewfinder) is drawn larger; the page screenshot is still w x h
    const dsf = session.dsf ?? 1;
    const context = await browser.newContext({ viewport: { width: Math.round(w / dsf), height: Math.round(h / dsf) }, deviceScaleFactor: dsf, locale: "de-DE" });
    const page = await context.newPage();
    page.on("pageerror", (e) => log.push(`pageerror: ${e.message}`));
    page.on("console", (m) => {
      if (m.type() === "error") log.push(`console: ${m.text()}`);
    });
    await page.goto(KQ_URL + FLAGS + (session.query ?? ""), { waitUntil: "load", timeout: 180_000 });
    await page.waitForFunction(() => window.kq?.ctx, null, { timeout: 180_000 });
    await page.addStyleTag({ content: session.css ?? HIDE_ALL });
    await page.addScriptTag({ path: join(HERE, "page-kit.js") });
    const info = await page.evaluate((o) => window.__cap.boot(o), { session: name });
    console.log(`[${name}] ${info.renderer} ${info.size.join("x")} quality=${info.quality}`);
    if (/swiftshader|software|llvmpipe/i.test(info.renderer)) throw new Error("software GL: refusing to capture");
    if (dsf === 1 && (info.size[0] !== w || info.size[1] !== h)) throw new Error(`canvas is ${info.size.join("x")}, wanted ${w}x${h}`);

    if (session.setup) await page.evaluate(session.setup);
    for (const shot of session.shots) {
     try {
      await waitForQuietMachine();
      const dir = join(outRoot, shot.id);
      rmSync(dir, { recursive: true, force: true });
      mkdirSync(dir, { recursive: true });
      const t0 = Date.now();
      if (shot.css !== undefined) await page.addStyleTag({ content: shot.css });
      await page.evaluate(shot.setup);
      if (shot.wait) await page.waitForTimeout(shot.wait); // late models; the game does not advance meanwhile
      if (shot.after) await page.evaluate(shot.after);
      const still = shot.type === "still";
      const mime = still ? "image/png" : "image/jpeg";
      const ext = still ? "png" : "jpg";
      await page.evaluate((pre) => window.__cap.begin(pre), shot.pre ?? 0);
      for (let i = 0; i < (shot.pre ?? 0); i++) await page.evaluate(() => window.__cap.frame());
      const meta = [];
      // `at`: step this many frames of the take first and keep what follows (a still from inside a move)
      for (let i = 0; i < (shot.at ?? 0); i++) await page.evaluate(() => window.__cap.frame());
      for (let i = 0; i < shot.frames; i++) {
        const file = join(dir, `${String(i).padStart(5, "0")}.${ext}`);
        if ((shot.mode ?? "canvas") === "page") {
          // with the game's HUD or phone viewfinder: the composited page, after the stepped draw
          const frameInfo = await page.evaluate(() => window.__cap.frame());
          await page.screenshot({ path: file.replace(/\.jpg$/, ".png"), type: "png" });
          meta.push(frameInfo);
        } else {
          const { info: frameInfo, data } = await page.evaluate(([m, q]) => window.__cap.frameAndGrab(m, q), [mime, 0.97]);
          writeFileSync(file, Buffer.from(data.slice(data.indexOf(",") + 1), "base64"));
          meta.push(frameInfo);
        }
      }
      await page.evaluate(() => window.__cap.releaseAll());
      const paused = meta.filter((m) => m.paused).length;
      const ticks = meta.length > 1 ? meta[meta.length - 1].tick - meta[0].tick : 0;
      writeFileSync(join(dir, "capture.json"), JSON.stringify({ id: shot.id, frames: shot.frames, size: session.size, ticks, pausedFrames: paused, seconds: (Date.now() - t0) / 1000, log: log.splice(0) }, null, 1));
      console.log(`[${name}] ${shot.id}: ${shot.frames} frames in ${((Date.now() - t0) / 1000).toFixed(1)} s${paused ? `, ${paused} while PAUSED (check)` : ""}${ticks !== (shot.frames - 1) * 2 && shot.frames > 1 ? `, tick delta ${ticks} (expected ${(shot.frames - 1) * 2})` : ""}`);
     } catch (e) {
      failed.push(`${name}/${shot.id}: ${String(e.message ?? e).split("\n")[0]}`);
      console.log(`[${name}] ${shot.id} FAILED: ${String(e.message ?? e).split("\n").slice(0, 3).join(" | ")}`);
      try { await page.evaluate(() => window.__cap.releaseAll()); } catch {}
     }
    }
    if (log.length) console.log(`[${name}] page log:\n  ` + [...new Set(log)].slice(0, 12).join("\n  "));
  } finally {
    await browser.close();
  }
}

// Canvas reads carry no DOM at all. For page-mode shots (the HUD, the phone viewfinder) only the
// debug and coaching chrome is removed.
const HIDE_ALL = `.kq-bullet-time,.kq-click-to-play,[data-testid="pilot-strip"],.kq-loader,#boot-loader{display:none!important} html,body{cursor:none!important}`;

const failed = [];
const sessions = plan();
if (flag("list") || flag("dry")) {
  describe(sessions);
  if (flag("dry")) for (const [name, s] of sessions) for (const shot of s.shots) console.log(`\n--- ${name}/${shot.id}\n${shot.setup}`);
  process.exit(0);
}
if (!existsSync(join(KQ_REF, "node_modules/playwright"))) {
  console.error(`No playwright in ${KQ_REF}. Run: (cd ${KQ_REF} && pnpm install && pnpm build)`);
  process.exit(2);
}
try {
  execFileSync("curl", ["-sf", "-o", "/dev/null", "-m", "5", KQ_URL], { stdio: "ignore" });
} catch {
  console.error(`The game is not served at ${KQ_URL}. Start: node scripts/capture/serve.mjs`);
  process.exit(2);
}
const outRoot = resolve(ROOT, opt("out", "footage/frames"));
mkdirSync(outRoot, { recursive: true });
describe(sessions);
for (const [name, s] of sessions) await runSession(name, s, outRoot);
if (failed.length) console.log(`\nFAILED (${failed.length}):\n  ${failed.join("\n  ")}`);
