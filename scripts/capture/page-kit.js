/* eslint-disable */
// Page-side capture kit. Injected into the game page (a production build opened with
// ?notitle&nosave&fresh&manual&idle&holdvisuals&preserve&q=high). It only uses the game's own
// debug handles (window.kq) and never touches saves. Everything here runs on the game's fixed
// 60 Hz step: one output frame at 30 fps = two fixed ticks, each presented once, so a frame looks
// the same however long it took to render.
//
// Verified by reading the game's source at origin/main 89394a0b (v0.15.2), not yet by running it:
// see README.md "Capture" for the list of things the probe pass has to confirm.
window.__cap = (() => {
  const k = window.kq;
  const ctx = k.ctx;
  const loop = ctx.loop;
  const OWNER = "trailer";
  const S = { keys: null, opts: {}, tick0: 0, acts: [], held: new Set(), frame: 0, hidden: [], hook: null, noGrain: false, data: {}, ticks: 2 };

  const rad = (d) => (d * Math.PI) / 180;
  const ground = (x, z) => ctx.world.heightAt(x, z);
  const EASE = {
    linear: (t) => t,
    inOut: (t) => t * t * (3 - 2 * t),
    in: (t) => t * t,
    out: (t) => 1 - (1 - t) * (1 - t),
  };
  /** Compass heading in degrees (0 = north = -z, 90 = east = +x) of the player's view. */
  const heading = () => (-ctx.player.yaw * 180) / Math.PI;
  const dir = (deg) => ({ x: Math.sin(rad(deg)), z: -Math.cos(rad(deg)) });

  /**
   * A point is one of
   *   { x, z, h }            h metres above the ground of the current era
   *   { x, y, z }            absolute
   *   { rel: "player", back, right, up, fwd, heading? }   relative to the player (heading: fixed
   *                          compass degrees instead of the player's view direction)
   *   { npc: "id", up }      a walker of the tour group (kq.walk.list())
   */
  function point(p) {
    if (p.rel === "player") {
      const pl = ctx.player.position;
      const h = p.heading ?? S.opts.heading ?? heading();
      const f = dir(h);
      const r = dir(h + 90);
      const fwd = (p.fwd ?? 0) - (p.back ?? 0);
      const x = pl.x + f.x * fwd + r.x * (p.right ?? 0);
      const z = pl.z + f.z * fwd + r.z * (p.right ?? 0);
      // feet height comes from the player, so interiors and upper floors work
      return { x, y: pl.y + (p.up ?? 0), z };
    }
    if (p.npc) {
      const n = k.walk.list().find((w) => w.npc === p.npc);
      if (!n) throw new Error("no walker " + p.npc);
      return { x: n.x, y: ground(n.x, n.z) + (p.up ?? 1.4), z: n.z };
    }
    if (p.y !== undefined) return { x: p.x, y: p.y, z: p.z };
    return { x: p.x, y: ground(p.x, p.z) + (p.h ?? 1.6), z: p.z };
  }

  function sample(f) {
    const keys = S.keys;
    let a = keys[0];
    let b = keys[keys.length - 1];
    for (let i = 0; i < keys.length - 1; i++) {
      if (f >= keys[i].f && f <= keys[i + 1].f) {
        a = keys[i];
        b = keys[i + 1];
        break;
      }
    }
    if (f <= keys[0].f) b = a = keys[0];
    if (f >= keys[keys.length - 1].f) a = b = keys[keys.length - 1];
    const span = Math.max(1e-6, b.f - a.f);
    const t = (EASE[b.ease ?? "inOut"] ?? EASE.inOut)(Math.min(1, Math.max(0, (f - a.f) / span)));
    const pa = point(a.eye);
    const pb = point(b.eye);
    const la = point(a.look);
    const lb = point(b.look);
    const mix = (u, v) => u + (v - u) * t;
    return {
      eye: { x: mix(pa.x, pb.x), y: mix(pa.y, pb.y), z: mix(pa.z, pb.z) },
      look: { x: mix(la.x, lb.x), y: mix(la.y, lb.y), z: mix(la.z, lb.z) },
      fov: mix(a.fov ?? 50, b.fov ?? a.fov ?? 50),
    };
  }

  function applyCamera(cam) {
    // the frame being drawn: frame() advances two ticks before the kept draw
    const f = (loop.tick - S.tick0) / 2 - 1;
    const s = sample(f);
    cam.position.set(s.eye.x, s.eye.y, s.eye.z);
    cam.lookAt(s.look.x, s.look.y, s.look.z);
    if (Math.abs(cam.fov - s.fov) > 1e-4) {
      cam.fov = s.fov;
      cam.updateProjectionMatrix();
    }
  }

  /** Take the camera for a keyframed move. keys: [{ f, eye, look, fov, ease }], f in output frames. */
  function camera(keys, opts = {}) {
    S.keys = keys;
    S.opts = opts;
    S.tick0 = loop.tick;
    ctx.cinematic.releaseCamera(OWNER);
    const ok = ctx.cinematic.takeCamera(OWNER, applyCamera, {
      showAvatar: opts.avatar !== false,
      freeze: opts.freeze === true,
    });
    if (!ok) throw new Error("camera is held by " + ctx.cinematic.cameraOwner);
    return ok;
  }
  function gameCamera(zoom) {
    ctx.cinematic.releaseCamera(OWNER);
    S.keys = null;
    if (zoom) ctx.player.rig.zoom = zoom;
  }
  /**
   * Start a take: the next `pre` frames are pre-roll (camera and action frames -pre .. -1), the
   * frame after that is frame 0 of the shot.
   */
  function begin(pre = 0) {
    S.tick0 = loop.tick + 2 * pre;
    S.frame = -pre;
  }

  function hold(code, down) {
    ctx.input.simulate(code, down, true);
    if (down) S.held.add(code);
    else S.held.delete(code);
  }
  function releaseAll() {
    for (const c of [...S.held]) hold(c, false);
  }
  /** acts: [{ f, down: "KeyW" } | { f, up: "KeyW" } | { f, tap: "Space" } | { f, run: "js source" }] */
  function actions(list) {
    S.acts = list.map((a) => ({ ...a }));
  }
  function runActions(f) {
    for (const a of S.acts) {
      if (a.done || a.f > f) continue;
      a.done = true;
      if (a.down) hold(a.down, true);
      if (a.up) hold(a.up, false);
      if (a.tap) {
        ctx.input.simulate(a.tap, true, true);
        a.release = true;
      }
      if (a.run) new Function("k", "ctx", "cap", a.run)(k, ctx, api);
    }
  }
  function releaseTaps() {
    for (const a of S.acts) {
      if (a.release) {
        ctx.input.simulate(a.tap, false, true);
        a.release = false;
      }
    }
  }

  /** A function run before every output frame: hook((f, k, ctx, cap) => { ... }); hook(null) clears it. */
  function hook(fn) {
    S.hook = fn;
  }
  /** Ticks per output frame: 2 = real time, 1 = 2x slow motion (every frame is a real simulation step). */
  function speed(ticks) {
    S.ticks = ticks;
  }
  /** Camera keys for an arc around a point: orbit({ x, z }, { r, h, from, to, frames, fov, lookH }) in compass degrees. */
  function orbit(centre, o) {
    const keys = [];
    const n = 12;
    const cy = ground(centre.x, centre.z);
    for (let i = 0; i <= n; i++) {
      const a = rad(o.from + ((o.to - o.from) * i) / n);
      const r = o.r + ((o.r2 ?? o.r) - o.r) * (i / n);
      keys.push({ f: Math.round((o.frames * i) / n), eye: { x: centre.x + Math.sin(a) * r, y: cy + o.h + ((o.h2 ?? o.h) - o.h) * (i / n), z: centre.z - Math.cos(a) * r }, look: { x: centre.x, y: cy + (o.lookH ?? 1.4), z: centre.z }, fov: o.fov ?? 50, ease: "linear" });
    }
    return keys;
  }
  /** The game's film grain off (loops for the web compress far better without it). */
  function grain(on) {
    S.noGrain = !on;
  }
  /** The absolute form of a point, so a camera can stay fixed while the player moves. */
  function fix(p) {
    const q = point(p);
    return { x: q.x, y: q.y, z: q.z };
  }
  /** Advance the game by n fixed ticks without keeping a picture (settling, pre-roll). */
  function settle(ticks = 60, draw = true) {
    for (let i = 0; i < ticks; i++) {
      loop.advance(1);
      if (draw && i % 2 === 1) loop.prepareOnce(1 / 60);
    }
    loop.renderOnce(1 / 60);
  }

  /** One output frame: two fixed ticks, each presented at dt 1/60, the second one drawn and kept. */
  function frame() {
    runActions(S.frame);
    if (S.hook) S.hook(S.frame, k, ctx, api);
    if (S.noGrain) {
      try {
        ctx.post.uniforms.uGrain.value = 0;
      } catch {}
    }
    // S.ticks fixed ticks per output frame: 2 is real time at 30 fps, 1 is sharp 2x slow motion
    for (let i = 0; i < S.ticks - 1; i++) {
      loop.advance(1);
      loop.renderOnce(1 / 60);
      releaseTaps();
    }
    loop.advance(1);
    try {
      ctx.world.water?.schedule?.invalidate?.();
    } catch {}
    loop.renderOnce(1 / 60);
    if (S.ticks === 1) releaseTaps();
    S.frame++;
    return { tick: loop.tick, paused: ctx.pause.paused, owner: ctx.cinematic.cameraOwner };
  }
  /** The canvas of the frame just drawn (same task as frame(), so no stale buffer). */
  function grab(type = "image/jpeg", quality = 0.97) {
    return ctx.renderer.domElement.toDataURL(type, quality);
  }
  function frameAndGrab(type, quality) {
    const info = frame();
    return { info, data: grab(type, quality) };
  }

  /** In-canvas gameplay markers that a cinematic shot does not want. */
  function markers(show) {
    const names = ["quest-beacons", "chronik-markers", "progression-pickups", "combat-target-ring", "court-sight-fans", "hunt-stand-boundary"];
    for (const n of names) {
      const o = ctx.scene.getObjectByName(n);
      if (o) o.visible = show;
    }
    try {
      k.travel?.trail?.(show);
    } catch {}
  }

  async function ready(era) {
    if (era) await ctx.assets.prefetchEra?.(era);
    await k.screenshotReady();
  }

  /** First call after the page loaded: wait for the lazy hooks, set quality, quiet the chatter. */
  async function boot(opts = {}) {
    for (let i = 0; i < 900 && !(k.fx && k.interiors?.state().ready && k.combat && k.story && k.hunt && k.walk); i++) {
      k.step(1);
      if (i % 30 === 29) await new Promise((r) => setTimeout(r, 50));
    }
    ctx.settings.update((s) => {
      s.graphics = "high";
      s.fov = 80;
      s.cameraZoom = 3.6;
      s.fpsCap = 0;
      s.powerSave = false;
      s.resolutionScale = 1;
      s.reducedMotion = false;
      s.volume.master = 0;
      s.volume.voice = 0;
    }, "graphics");
    try {
      k.fx.quality("high");
    } catch {}
    ctx.state.mutable.flags["barks.quiet"] = true;
    await k.avatar.ready();
    await k.screenshotReady();
    const gl = ctx.renderer.getContext();
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    return {
      renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "unknown",
      size: [ctx.renderer.domElement.width, ctx.renderer.domElement.height],
      quality: ctx.settings.state.graphics,
      hooks: Object.keys(k).sort(),
      opts,
    };
  }


  /** Compass bearing in degrees from a to b. */
  const bearing = (ax, az, bx, bz) => (Math.atan2(bx - ax, -(bz - az)) * 180) / Math.PI;
  /** The tour group: centroid, rear point and walking direction (from the walkers' own headings). */
  function group() {
    const ws = k.walk.list();
    if (!ws.length) throw new Error("no tour group");
    const cx = ws.reduce((a, w) => a + w.x, 0) / ws.length;
    const cz = ws.reduce((a, w) => a + w.z, 0) / ws.length;
    const guide = ws.find((w) => w.npc === "imhoff") ?? ws[0];
    const head = bearing(cx, cz, guide.x, guide.z);
    const d = dir(head);
    let rear = { x: cx, z: cz, s: Infinity };
    for (const w of ws) {
      const along = (w.x - cx) * d.x + (w.z - cz) * d.z;
      if (along < rear.s) rear = { x: w.x, z: w.z, s: along };
    }
    return { n: ws.length, cx, cz, head, rear, guide };
  }
  /** Put the player behind the last walker, facing the way the group walks. */
  function behindGroup(dist = 6) {
    const g = group();
    const d = dir(g.head);
    k.teleport(g.rear.x - d.x * dist, g.rear.z - d.z * dist, g.head, -4);
    return g;
  }
  /** Stand at (x, z) looking at (tx, tz). */
  function standFacing(x, z, tx, tz, pitch = 0) {
    k.teleport(x, z, bearing(x, z, tx, tz), pitch);
  }

  /** A story NPC from kq.npc.list(): { x, y (its floor), z }. */
  function npcPos(id) {
    const n = k.npc.list().find((v) => v.npc === id);
    if (!n) throw new Error("no npc " + id);
    return { x: n.x, y: n.y, z: n.z };
  }
  const api = { npcPos, hook, grain, fix, speed, orbit, bearing, group, behindGroup, standFacing, camera, gameCamera, begin, actions, hold, releaseAll, settle, frame, grab, frameAndGrab, markers, ready, boot, point, heading, ground, state: S };
  return api;
})();
