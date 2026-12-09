#!/usr/bin/env node
// Records the game's own synthesised sounds in real time (the game ships no sound files:
// horn, fire, wind and the time-shift sweep are Web Audio synthesis). One short session, a
// small window on the lowest graphics tier; the audio is tapped at the game's master gain with
// a MediaRecorder and written to footage/audio/<name>.webm (Opus, 256 kbit/s).
//   node scripts/capture/record-audio.mjs
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import os from "node:os";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");
const KQ_REF = resolve(process.env.KQ_REF ?? join(ROOT, "../kq-intro-ref"));
const KQ_URL = process.env.KQ_URL ?? "http://127.0.0.1:5391/";
const OUT = join(ROOT, "footage/audio");
mkdirSync(OUT, { recursive: true });
while (os.loadavg()[0] >= Number(process.env.KQ_MAX_LOAD ?? 8)) await new Promise((r) => setTimeout(r, 30_000));

// name, seconds, page-side source that starts the sound (k = window.kq)
const TAKES = [
  ["amb-today", 14, `k.setEra('today'); k.teleport(700, -700, 180, 0);`],
  ["amb-quelle", 12, `k.setEra('today'); k.teleport(1059.3, -833.1, 204, 0);`],
  ["shift", 6, `k.setEra('today'); k.teleport(1062.2, -838.3, 150, 0); setTimeout(() => k.fx.shift('1789'), 700);`],
  ["amb-1789", 8, `k.setEra('1789'); k.teleport(1204, -1116, 92, 0);`],
  ["amb-night", 12, `k.setEra('1793-02'); k.teleport(1452, -640, 330, 0);`],
  ["horn-search", 5, `k.hunt.start({ x: 1452, z: -640, radius: 140, intensity: 0.5, hounds: 5, pikeur: true, seed: 3 }); k.hunt.freeze(true); k.hunt.placeInView(0, 14, 0, true); setTimeout(() => k.hunt.horn('search'), 800);`],
  ["horn-found", 4, `setTimeout(() => k.hunt.horn('found'), 500);`],
  ["horn-lost", 6, `setTimeout(() => k.hunt.horn('lost'), 500);`],
  ["horn-call-off", 7, `setTimeout(() => k.hunt.horn('call-off'), 500);`],
  ["hounds-chase", 9, `k.hunt.freeze(false); k.hunt.setState('chasing'); k.combat?.god?.(true);`],
  ["amb-fire", 14, `try { k.hunt.stop(); } catch {} k.setEra('1793-07'); k.teleport(1214, -1119, 92, 0); k.fx.fire(false); k.fx.fire(true, { seconds: 300, clock: 175 }); k.fx.fireTime(175);`],
  ["amb-1796", 10, `k.fx.fire(false); k.setEra('1796'); k.teleport(500, -896, 300, 0);`],
];

const require = createRequire(join(KQ_REF, "package.json"));
const { chromium } = require("playwright");
const browser = await chromium.launch({ headless: false, args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required", "--window-size=660,460"] });
try {
  const page = await (await browser.newContext({ viewport: { width: 640, height: 360 }, deviceScaleFactor: 1 })).newPage();
  await page.goto(KQ_URL + "?notitle&nosave&fresh&q=low", { waitUntil: "load", timeout: 180_000 });
  await page.waitForFunction(() => window.kq?.ctx && window.kq.fx && window.kq.hunt, null, { timeout: 180_000 });
  const info = await page.evaluate(async () => {
    const k = window.kq, am = k.ctx.audio;
    for (let i = 0; i < 40 && !(am.ctx && am.master); i++) { am.unlock?.(); await new Promise((r) => setTimeout(r, 250)); }
    if (!am.ctx || !am.master) return { ok: false, why: "no audio context" };
    await am.ctx.resume();
    k.ctx.settings.update((s) => { s.volume.master = 1; s.volume.voice = 0; s.volume.music = 0.7; s.volume.sfx = 1; s.volume.ambience = 1; }, "volume");
    k.ctx.state.mutable.flags["barks.quiet"] = true;
    const dest = am.ctx.createMediaStreamDestination();
    am.master.connect(dest);
    window.__rec = async (seconds, src) => {
      const rec = new MediaRecorder(dest.stream, { mimeType: "audio/webm;codecs=opus", audioBitsPerSecond: 256000 });
      const chunks = [];
      rec.ondataavailable = (e) => chunks.push(e.data);
      const done = new Promise((r) => (rec.onstop = r));
      rec.start();
      new Function("k", src)(k);
      await new Promise((r) => setTimeout(r, seconds * 1000));
      rec.stop();
      await done;
      const buf = new Uint8Array(await new Blob(chunks).arrayBuffer());
      let bin = "";
      for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
      return btoa(bin);
    };
    return { ok: true, state: am.ctx.state, rate: am.ctx.sampleRate };
  });
  console.log(info);
  if (!info.ok) throw new Error(info.why);
  for (const [name, seconds, src] of TAKES) {
    const b64 = await page.evaluate(([s, code]) => window.__rec(s, code), [seconds, src]);
    writeFileSync(join(OUT, `${name}.webm`), Buffer.from(b64, "base64"));
    console.log(`${name}: ${seconds} s`);
  }
} finally {
  await browser.close();
}
