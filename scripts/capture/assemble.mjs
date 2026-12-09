#!/usr/bin/env node
// Turns captured frame folders (footage/frames/<id>/00000.jpg ...) into the clips the composition
// mounts (assets/footage/<id>.mp4) and into footage/takes/<id>.mp4 (the whole take, for choosing
// an in-point). Trims come from footage/cut.json: { "<id>": { "in": <first frame>, "speed": 1 } }.
//   node scripts/capture/assemble.mjs            all shots that have frames
//   node scripts/capture/assemble.mjs s17 s18a   some
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const shots = JSON.parse(readFileSync(join(ROOT, "shots.json"), "utf8")).shots;
const cutFile = join(ROOT, "footage/cut.json");
const cut = existsSync(cutFile) ? JSON.parse(readFileSync(cutFile, "utf8")) : {};
const clipsOnly = process.argv.includes("--clips-only");
const want = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const ff = (a) => execFileSync("ffmpeg", ["-nostdin", "-v", "error", "-y", ...a], { stdio: "inherit" });
mkdirSync(join(ROOT, "footage/takes"), { recursive: true });
mkdirSync(join(ROOT, "assets/footage"), { recursive: true });

for (const s of shots) {
  if (want.length && !want.includes(s.id)) continue;
  const dir = join(ROOT, "footage/frames", s.id);
  if (!existsSync(dir)) continue;
  const files = readdirSync(dir).filter((f) => /^\d{5}\.(jpg|png)$/.test(f)).sort();
  if (!files.length) continue;
  const ext = files[0].split(".").pop();
  const input = ["-framerate", "30", "-start_number", "0", "-i", join(dir, `%05d.${ext}`)];
  // the whole take, visually lossless, every frame a keyframe (frame-exact seeking in the edit)
  if (!clipsOnly) ff([...input, "-vf", "scale=1920:1080:flags=lanczos,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", "12", "-g", "1", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-an", join(ROOT, "footage/takes", `${s.id}.mp4`)]);
  const c = cut[s.id] ?? {};
  const first = c.in ?? Math.max(0, Math.floor((files.length - s.frames) / 2));
  if (first + s.frames > files.length) console.warn(`${s.id}: take has ${files.length} frames, the cut wants ${first}+${s.frames}`);
  ff(["-framerate", "30", "-start_number", String(first), "-i", join(dir, `%05d.${ext}`), "-frames:v", String(s.frames), "-vf", "scale=1920:1080:flags=lanczos,format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-crf", "14", "-g", "1", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-an", join(ROOT, "assets/footage", `${s.id}.mp4`)]);
  console.log(`${s.id}: ${files.length} frames captured, frames ${first}..${first + s.frames - 1} in the edit`);
}
