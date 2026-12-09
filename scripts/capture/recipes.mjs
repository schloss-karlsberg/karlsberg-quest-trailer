// Capture recipes: one entry per shot of shots.json, plus the hero loop and the landing page's
// stills (the slot list is karlsberg-quest-landing/media/README.md).
//
// Each recipe's `setup` is JavaScript source that runs in the game page; `c` is the capture kit
// (scripts/capture/page-kit.js), `k` is window.kq. The runner then steps `pre` frames without
// keeping them and `frames` frames that it keeps (30 fps, two fixed ticks each).
//
// STATUS: written from the game's source (origin/main 89394a0b), NOT yet run. The `probe`
// session exists to find out what does not behave as read; every recipe that guesses carries
// a VERIFY note. Never use anything from the `enden` chapter or kq.party (the endings).

const HEAD = `const k = window.kq, ctx = k.ctx, c = window.__cap;`;
/** Wrap a recipe body into an async IIFE source string. */
const js = (body) => `(async () => { ${HEAD}\n${body}\n})()`;

// --- Shared building blocks (source fragments) ---------------------------------------------------
const CLEAN = `
  try { ctx.ui.modals.closeAll?.(); } catch {}
  try { k.story.flush?.(); } catch {}
  try { k.hunt.stop(); } catch {}
  try { k.combat.sim().despawn('*'); } catch {}
  try { k.fx.fire(false); } catch {}
  ctx.state.mutable.flags['fire.hold'] = false;
  try { k.tools.plans('off'); } catch {}
  try { k.lantern.toggle(false); } catch {}
  try { ctx.player.setFlying(false); ctx.player.setStance('stand'); } catch {}
  try { k.photo.close(); } catch {}
  c.releaseAll(); c.gameCamera();`;
const STAFF = `
  k.progression.grant('item.stab.esche', 1, true); k.progression.equip('item.stab.esche');
  try { k.progression.level(6, true); } catch {}
  k.combat.god(true);`;
const era = (e, look) => `
  k.setEra('${e}'); try { k.story.look('${look ?? (e === "today" ? "tour" : "day")}', '${e}'); } catch {}
  c.settle(8);`;
const READY = (e) => `
  c.settle(40); await c.ready('${e}'); c.markers(false);`;

// The fixed view of the palace front (avenue, looking east): the era flashes and stills O/J share it.
const FRONT = `[{ f: 0, eye: { x: 1138, z: -1120, h: 1.7 }, look: { x: 1262, z: -1124, h: 9 }, fov: 46 }]`;

// The tour group on the forest leg. VERIFY: kq.walk.demo spawns guide + 14 at the car park and walks
// with a leash (the guide waits when the player is > 25 m away); snap() needs the group name.
const TOUR = (stop, to) => `
  k.setEra('today'); try { k.story.look('tour', 'today'); } catch {}
  k.teleport(676, -636, 180, 0);
  c.settle(10);
  k.walk.demo({ to: '${to}', speed: 1.9, r: 400 });
  c.settle(30);
  k.walk.snap('fuehrung', '${stop}');
  c.settle(20);
  c.behindGroup(7);
  c.settle(240);            // let them string out along the path
  c.behindGroup(7);`;

/** @type {Record<string, { title: string, size: [number, number], query?: string, css?: string, setup?: string, shots: any[] }>} */
export const SESSIONS = {
  // ------------------------------------------------------------------------------------------ today
  heute: {
    title: "Today: the walk, the plateau, the spring (s01-s05, s24)",
    size: [1920, 1080],
    shots: [
      {
        id: "s01", frames: 110, pre: 30, note: "group from behind, far; guide not identifiable",
        setup: js(`${CLEAN}${TOUR("wind", "reh")}
  const g = c.behindGroup(22);
  c.actions([{ f: -20, down: 'KeyW' }]);
  c.camera([
    { f: 0,   eye: { rel: 'player', back: 2.5, up: 1.45, right: 0.6 }, look: { rel: 'player', fwd: 30, up: 1.6 }, fov: 50 },
    { f: 140, eye: { rel: 'player', back: 2.5, up: 1.55, right: 0.2 }, look: { rel: 'player', fwd: 30, up: 1.7 }, fov: 48, ease: 'linear' },
  ], { avatar: false, heading: g.head });
  ${READY("today")}`),
      },
      {
        id: "s02", frames: 110, pre: 20, note: "backs of the group, 8 m, slightly above",
        setup: js(`${CLEAN}
  const g = c.behindGroup(8);
  c.actions([{ f: -20, down: 'KeyW' }]);
  c.camera([
    { f: 0,   eye: { rel: 'player', back: 1.5, up: 2.2, right: -0.8 }, look: { rel: 'player', fwd: 14, up: 1.0 }, fov: 45 },
    { f: 130, eye: { rel: 'player', back: 1.5, up: 2.0, right: 0.4 },  look: { rel: 'player', fwd: 14, up: 1.1 }, fov: 45, ease: 'linear' },
  ], { avatar: false, heading: g.head });
  c.settle(20); c.markers(false);`),
      },
      {
        id: "s03", frames: 110, pre: 30, note: "plateau today, the visitor walks in; lateral track",
        setup: js(`${CLEAN}
  try { k.people.clear(); } catch {}
  ${era("today", "tour")}
  c.standFacing(1196, -1118, 1226, -1114, -2);
  c.actions([{ f: -20, down: 'KeyW' }]);
  c.camera([
    { f: 0,   eye: { x: 1214, z: -1104, h: 1.2 }, look: { rel: 'player', up: 1.2 }, fov: 45 },
    { f: 140, eye: { x: 1208, z: -1103, h: 1.2 }, look: { rel: 'player', up: 1.2 }, fov: 45, ease: 'linear' },
  ]);
  ${READY("today")}`),
      },
      {
        id: "s04", frames: 110, pre: 20, wait: 1500, note: "the ghost palace (Konfidenzansicht) over the clearing, crane down",
        setup: js(`${CLEAN}
  ${era("today", "tour")}
  k.teleport(1150, -1122, 92, -20);
  ctx.player.setFlying(true);                     // VERIFY: needed so the far camera is allowed; today only
  k.tools.plans('conf');                          // the 1789 building, dithered, on today's ground
  c.camera([
    { f: -30, eye: { x: 1118, z: -1128, h: 62 }, look: { x: 1250, z: -1124, h: 8 }, fov: 50 },
    { f: 130, eye: { x: 1132, z: -1126, h: 34 }, look: { x: 1256, z: -1124, h: 10 }, fov: 50, ease: 'inOut' },
  ], { avatar: false, freeze: true });
  for (let i = 0; i < 40; i++) ctx.loop.renderOnce(0.05);   // the overlay eases in on frame time
  ${READY("today")}`),
      },
      {
        id: "s05", frames: 110, pre: 20, wait: 1500, note: "the spring: push in over the shoulder to the trough; crouch at f 40",
        setup: js(`${CLEAN}
  k.tools.plans('off'); ctx.player.setFlying(false);
  ${era("today", "tour")}
  k.teleport(1059.3, -833.1, 204, -10);
  c.actions([{ f: 40, run: "ctx.player.setStance('crouch')" }]);
  c.camera([
    { f: 0,   eye: { rel: 'player', back: 3.2, up: 1.7, right: 1.0 }, look: { x: 1058.5, z: -831.0, h: 0.6 }, fov: 42 },
    { f: 130, eye: { rel: 'player', back: 1.4, up: 1.3, right: 0.7 }, look: { x: 1058.5, z: -831.0, h: 0.5 }, fov: 38 },
  ], { heading: 204 });
  ${READY("today")}`),
      },
      {
        id: "s24", frames: 340, pre: 30, wait: 1500, note: "the spring at dusk, nobody in frame; slow push",
        setup: js(`${CLEAN}
  ${era("today", "dusk")}
  k.teleport(1060.4, -836.3, 202, -12);
  c.camera([
    { f: 0,   eye: { x: 1061.6, z: -838.6, h: 1.5 }, look: { x: 1058.5, z: -831.0, h: 0.7 }, fov: 46 },
    { f: 340, eye: { x: 1061.2, z: -837.8, h: 1.45 }, look: { x: 1058.5, z: -831.0, h: 0.7 }, fov: 44, ease: 'linear' },
  ], { avatar: false, freeze: true });
  ${READY("today")}`),
      },
    ],
  },

  // ---------------------------------------------------------------------------- the slip and 1789
  hof: {
    title: "The time slip and summer 1789 (s06-s08)",
    size: [1920, 1080],
    shots: [
      {
        id: "s06", frames: 120, pre: 10, wait: 2000, note: "kq.fx.shift('1789'): 105 frames; camera retaken after the shift releases it",
        setup: js(`${CLEAN}
  ${era("today", "tour")}
  c.standFacing(1062.2, -838.3, 1216, -1114, 3);
  await ctx.assets.prefetchEra?.('1789');
  ${READY("today")}
  // The shift releases any takeover at begin and at done, so this shot uses the game's own
  // camera (over the shoulder) and lets the effect do the move. Do not await the promise.
  c.gameCamera(4.2);
  c.actions([{ f: 8, run: "k.fx.shift('1789')" }]);`),
      },
      {
        id: "s07", frames: 170, pre: 4, wait: 1500, note: "the game's `ankunft` cinematic (5.2 s) from the arrival spot",
        setup: js(`${CLEAN}
  ${era("1789")}
  c.standFacing(1062.2, -838.3, 1216, -1114, 3);
  ${READY("1789")}
  c.actions([{ f: 0, run: "k.cinematic.play('ankunft')" }]);`),
      },
      {
        id: "s08", frames: 110, pre: 30, wait: 2000, note: "Ehrenhof with the court cast; low track behind the visitor",
        setup: js(`${CLEAN}
  // VERIFY: goto() resets the era to today and shows the chapter card; flush() releases it.
  try { k.story.start('Gast'); } catch {}
  k.story.goto('k1', 'k1_0'); k.story.flush();
  ${era("1789")}${STAFF}
  try { k.scenery.gate(true); } catch {}
  c.standFacing(1198, -1115, 1262, -1124, 4);
  c.actions([{ f: -20, down: 'KeyW' }]);
  c.camera([
    { f: 0,   eye: { rel: 'player', back: 4.2, up: 1.2, right: -1.2 }, look: { x: 1262, z: -1124, h: 10 }, fov: 55 },
    { f: 140, eye: { rel: 'player', back: 3.4, up: 1.0, right: -0.6 }, look: { x: 1262, z: -1124, h: 12 }, fov: 55, ease: 'linear' },
  ], { heading: 92 });
  ${READY("1789")}`),
      },
    ],
  },

  // --------------------------------------------------------------------------------- February 1793
  nacht: {
    title: "February 1793: lantern, patrol, the Pikeur, the chase (s09-s13b)",
    size: [1920, 1080],
    shots: [
      {
        id: "s09", frames: 110, pre: 30, wait: 1500, note: "lantern walk in the frost fog, side track",
        setup: js(`${CLEAN}
  ${era("1793-02")}${STAFF}
  k.teleport(1600, -470, 232, -3);
  k.lantern.refill(); k.lantern.toggle(true);
  c.actions([{ f: -20, down: 'KeyW' }]);
  c.camera([
    { f: 0,   eye: { rel: 'player', right: 6.5, up: 1.3, fwd: 3 }, look: { rel: 'player', up: 1.2, fwd: 0.5 }, fov: 45 },
    { f: 140, eye: { rel: 'player', right: 6.0, up: 1.3, fwd: 2 }, look: { rel: 'player', up: 1.2, fwd: 0.5 }, fov: 45, ease: 'linear' },
  ], { heading: 232 });
  ${READY("1793-02")}`),
      },
      {
        id: "s10", frames: 110, pre: 20, note: "eyes in the fog, hounds cross; lantern out and crouch at f 30",
        setup: js(`${CLEAN}
  ${era("1793-02")}${STAFF}
  k.teleport(1452, -640, 330, 1);
  k.lantern.refill(); k.lantern.toggle(true);
  k.hunt.start({ x: 1452, z: -640, radius: 140, intensity: 0.5, hounds: 6, pikeur: false, seed: 3 });
  k.hunt.freeze(true);
  [[16, -18], [18, -6], [17, 6], [21, 14], [24, -12], [26, 2]].forEach(([d, a], i) => k.hunt.placeInView(i, d, a));
  c.actions([{ f: 30, run: "k.lantern.toggle(false)" }, { f: 34, run: "ctx.player.setStance('crouch')" }, { f: 50, run: "k.hunt.freeze(false)" }]);
  c.camera([
    { f: 0,   eye: { rel: 'player', back: 4.6, up: 1.8, right: 1.4 }, look: { rel: 'player', fwd: 18, up: 0.7 }, fov: 38 },
    { f: 140, eye: { rel: 'player', back: 4.0, up: 1.4, right: 1.4 }, look: { rel: 'player', fwd: 18, up: 0.7 }, fov: 36 },
  ], { heading: 330 });
  c.settle(30); c.markers(false);`),
      },
      {
        id: "s11", frames: 110, pre: 20, mode: "page", note: "HUD ON: the sniffing patrol at an authored centre (k2_2), crouched and dark",
        css: `.kq-bullet-time,.kq-click-to-play,[data-testid="pilot-strip"],.kqs-dlg,.kq-toasts,canvas.kq-minimap{display:none!important} html,body{cursor:none!important}`,
        setup: js(`${CLEAN}
  // VERIFY: the sniffing sentry exists only at the four authored patrol centres (hunt/sniff.ts);
  // k2_2 starts the three-hound patrol around 1488, -572.
  k.story.goto('k2', 'k2_2'); k.story.flush();
  ${era("1793-02")}
  k.teleport(1482, -566, 150, -4);
  k.lantern.toggle(false);
  ctx.player.setStance('crouch');
  c.gameCamera(3.0);
  c.settle(120); c.markers(false);`),
      },
      {
        id: "s12", frames: 110, pre: 20, note: "the Pikeur in the fog, horn up; hounds turn",
        setup: js(`${CLEAN}
  k.teleport(1188, -1070, 250, 0);
  k.hunt.start({ x: 1188, z: -1070, radius: 160, intensity: 0.9, hounds: 5, pikeur: true, seed: 7, mode: 'parforce' });
  k.hunt.freeze(true);
  k.hunt.placeInView(0, 24, 0, true);
  [[20, -14], [22, -7], [21, 8], [25, 15], [27, -3]].forEach(([d, a], i) => k.hunt.placeInView(i + 1, d, a, true));
  c.actions([{ f: 40, run: "try { k.hunt.horn('view') } catch {}" }, { f: 70, run: "k.hunt.freeze(false); k.hunt.setState('chasing')" }]);
  c.camera([
    { f: 0,   eye: { rel: 'player', back: 1.0, up: 1.5 }, look: { rel: 'player', fwd: 24, up: 2.2 }, fov: 36 },
    { f: 140, eye: { rel: 'player', fwd: 3.0, up: 1.4 }, look: { rel: 'player', fwd: 24, up: 2.4 }, fov: 32 },
  ], { avatar: false, heading: 250 });
  c.settle(30); c.markers(false);`),
      },
      {
        id: "s13a", frames: 70, pre: 40, note: "the chase downhill, side track",
        setup: js(`${CLEAN}
  k.teleport(1150, -1040, 245, -3);
  k.lantern.toggle(true);
  k.hunt.start({ x: 1170, z: -1050, radius: 200, intensity: 1, hounds: 5, pikeur: true, seed: 11, mode: 'parforce' });
  c.settle(4);
  { const b = c.point({ rel: 'player', back: 9, heading: 245 }); const r = c.point({ rel: 'player', back: 12, right: 3, heading: 245 }); const l = c.point({ rel: 'player', back: 11, right: -3, heading: 245 });
    const far = c.point({ rel: 'player', back: 20, heading: 245 });
    try { k.hunt.place(0, far.x, far.z, 245); k.hunt.place(1, b.x, b.z, 245); k.hunt.place(2, r.x, r.z, 245); k.hunt.place(3, l.x, l.z, 245); k.hunt.place(4, far.x + 3, far.z + 2, 245); k.hunt.place(5, far.x - 3, far.z - 2, 245); } catch (e) { console.error('place ' + e.message); } }
  k.hunt.setState('chasing');
  ctx.input.simulate('KeyW', true, true); ctx.input.simulate('ShiftLeft', true, true);
  c.camera([
    { f: 0,   eye: { rel: 'player', right: -8, up: 1.4, fwd: 4 }, look: { rel: 'player', up: 1.1, back: 2 }, fov: 50 },
    { f: 110, eye: { rel: 'player', right: -7, up: 1.2, fwd: 5 }, look: { rel: 'player', up: 1.1, back: 3 }, fov: 50, ease: 'linear' },
  ], { heading: 245 });
  c.settle(10); c.markers(false);`),
      },
      {
        id: "s13b", frames: 70, pre: 6, note: "same run from the front: ember eyes behind the runner",
        setup: js(`
  ctx.input.simulate('KeyW', true, true); ctx.input.simulate('ShiftLeft', true, true);
  c.camera([
    { f: 0,  eye: { rel: 'player', fwd: 7, up: 1.2, right: 0.8 }, look: { rel: 'player', up: 1.2, back: 6 }, fov: 40 },
    { f: 80, eye: { rel: 'player', fwd: 6, up: 1.1, right: 0.4 }, look: { rel: 'player', up: 1.2, back: 6 }, fov: 40, ease: 'linear' },
  ], { heading: 245 });`),
      },
    ],
  },

  // ------------------------------------------------------------------------- the Schuldbuch fight
  kampf: {
    title: "The Schuldbuch at dusk, 1789: intro, telegraph, dodge, Bannlicht, Wuchthieb (s14-s16b)",
    size: [1920, 1080],
    shots: [
      {
        id: "s14", frames: 110, pre: 0, wait: 1500, note: "boss intro (2.6 s), low wide from behind the visitor",
        setup: js(`${CLEAN}
  ${era("1789", "dusk")}${STAFF}
  k.teleport(1276, -1238, 0, 2);
  ${READY("1789")}
  c.actions([{ f: 0, run: "window.__boss = k.combat.spawn('schuldbuch', { boss: true, dist: 11 })" }]);
  c.camera([
    { f: 0,   eye: { rel: 'player', back: 3.4, up: 0.7, right: 1.4 }, look: { rel: 'player', fwd: 11, up: 3.0 }, fov: 60 },
    { f: 130, eye: { rel: 'player', back: 2.6, up: 0.6, right: 1.0 }, look: { rel: 'player', fwd: 11, up: 3.6 }, fov: 58 },
  ], { heading: 0 });`),
      },
      {
        id: "s15a", frames: 60, pre: 10, mode: "page", note: "HUD ON: the red ring fills (forced wind-up)",
        css: `.kq-bullet-time,.kq-click-to-play,[data-testid="pilot-strip"],.kqs-dlg,.kq-toasts,canvas.kq-minimap,.kq-tl,.kq-compass{display:none!important} html,body{cursor:none!important}`,
        setup: js(`
  c.gameCamera(4.6);
  k.combat.freeze(true); c.settle(4);
  k.combat.windup(window.__boss, undefined, 0.05);     // VERIFY: attack name for the Schuldbuch
  k.combat.freeze(false);`),
      },
      {
        id: "s15b", frames: 60, pre: 0, mode: "page", note: "HUD ON: dodge roll out of the ring",
        setup: js(`
  c.actions([{ f: 6, down: 'KeyA' }, { f: 8, tap: 'Space' }, { f: 30, up: 'KeyA' }]);`),
      },
      {
        id: "s16a", frames: 60, pre: 0, mode: "page", note: "HUD ON: the Bannlicht breaks the seal",
        setup: js(`
  c.gameCamera(3.2);
  try { k.combat.lock(window.__boss); } catch {}
  c.actions([{ f: 6, tap: 'KeyG' }]);`),
      },
      {
        id: "s16b", frames: 60, pre: 0, mode: "page", note: "HUD ON: Wuchthieb (hold 27+ ticks, release)",
        setup: js(`
  c.actions([{ f: -20, down: 'KeyW' }, { f: 8, up: 'KeyW' }, { f: 8, down: 'KeyK' }, { f: 24, up: 'KeyK' }]);`),
      },
    ],
  },

  // ------------------------------------------------------------------------------- the fire night
  brand: {
    title: "28 July 1793: the burning palace, the Strohmann, the stair, the ballroom (s17-s20)",
    size: [1920, 1080],
    shots: [
      {
        id: "s17", frames: 110, pre: 30, wait: 2500, note: "palace burning from the avenue, fire clock 175, slow push",
        setup: js(`${CLEAN}
  ${era("1793-07")}${STAFF}
  k.teleport(1125, -1120, 90, 3);
  k.fx.fire(false); k.fx.fire(true, { seconds: 300, clock: 175 }); k.fx.fireTime(175);
  try { k.fx.k3.phase('fire'); } catch {}
  ctx.state.mutable.flags['fire.hold'] = true;       // the picture holds at the blaze
  c.camera([
    { f: 0,   eye: { x: 1118, z: -1120, h: 1.6 }, look: { x: 1262, z: -1124, h: 14 }, fov: 50 },
    { f: 140, eye: { x: 1134, z: -1120, h: 1.9 }, look: { x: 1262, z: -1124, h: 15 }, fov: 50, ease: 'linear' },
  ], { avatar: false, freeze: true });
  ${READY("1793-07")}`),
      },
      {
        id: "s18a", frames: 70, pre: 0, wait: 1000, note: "the Strohmann between the burning wings (boss intro)",
        setup: js(`${CLEAN}
  ${era("1793-07")}${STAFF}
  k.fx.fire(false); k.fx.fire(true, { seconds: 300, clock: 175 }); k.fx.fireTime(175);
  try { k.fx.k3.phase('fire'); } catch {}
  ctx.state.mutable.flags['fire.hold'] = true;
  k.teleport(1206, -1120, 90, 4);
  c.settle(20);
  c.actions([{ f: 0, run: "window.__boss = k.combat.spawn('strohmann', { boss: true, dist: 12 })" }]);
  c.camera([
    { f: 0,   eye: { rel: 'player', back: 3.2, up: 0.8, right: -1.3 }, look: { rel: 'player', fwd: 12, up: 3.2 }, fov: 55 },
    { f: 110, eye: { rel: 'player', back: 2.6, up: 0.7, right: -1.0 }, look: { rel: 'player', fwd: 12, up: 3.6 }, fov: 55 },
  ], { heading: 90 });`),
      },
      {
        id: "s18b", frames: 70, pre: 50, note: "the flail comes down, the visitor rolls under it",
        setup: js(`
  c.gameCamera(4.6);
  k.combat.freeze(true); c.settle(4);
  k.combat.windup(window.__boss, undefined, 0.2); k.combat.freeze(false);
  c.actions([{ f: 14, down: 'KeyD' }, { f: 16, tap: 'Space' }, { f: 40, up: 'KeyD' }]);`),
      },
      {
        id: "s19", frames: 110, pre: 20, wait: 2500, note: "Prunktreppe burning, run up; Glutlinge on the lower flight",
        setup: js(`${CLEAN}
  if (!k.interiors.enter('B01.1.eg-prunktreppe')) throw new Error('could not enter the Prunktreppe');
  c.settle(6);
  k.interiors.fire('B01.1.eg-prunktreppe', 'burning');
  for (const r of k.interiors.list()) if (r.building === 'KB-B01' && r.roomId !== 'B01.1.eg-prunktreppe') k.interiors.fire(r.id, 'smoke');
  k.combat.spawn('glutling', { count: 3, dist: 7, group: 'trailer.glut' });
  for (let i = 0; i < 80; i++) ctx.loop.renderOnce(0.1);       // ease the room fire and smoke in
  c.actions([{ f: -20, down: 'KeyW' }]);
  c.gameCamera(2.3);                                           // VERIFY framing; a takeover may clip through walls
  c.settle(10); c.markers(false);`),
      },
      {
        id: "s20", frames: 110, pre: 20, wait: 2500, note: "Festsaal in smoke, Hanne in the middle (k3_4 staging); no choice UI",
        setup: js(`${CLEAN}
  // VERIFY: goto('k3','k3_4') stages Hanne and the three objects; it resets era and position.
  k.story.goto('k3', 'k3_4'); k.story.flush();
  ${era("1793-07")}
  k.fx.fire(false); k.fx.fire(true, { seconds: 300, clock: 120 }); ctx.state.mutable.flags['fire.hold'] = true;
  const hall = 'B01.2.og-festsaal';
  if (!k.interiors.enter(hall, { u: 0.08, v: 0.5, toU: 1, toV: 0.5, pitch: 4 })) throw new Error('could not enter the Festsaal');
  c.settle(6);
  k.interiors.fire(hall, 'burning');
  for (const r of k.interiors.list()) if (r.building === 'KB-B01' && r.storey === 2 && r.roomId !== hall) k.interiors.fire(r.id, 'smoke');
  for (let i = 0; i < 80; i++) ctx.loop.renderOnce(0.1);
  c.camera([
    { f: 0,   eye: { rel: 'player', back: 0.5, up: 1.6 }, look: { rel: 'player', fwd: 20, up: 1.9 }, fov: 55 },
    { f: 140, eye: { rel: 'player', fwd: 4.0, up: 1.5 }, look: { rel: 'player', fwd: 20, up: 2.1 }, fov: 52, ease: 'linear' },
  ], { avatar: false, freeze: true });
  c.settle(10); c.markers(false);`),
      },
    ],
  },

  // ------------------------------------------------------------------------------------------ 1796
  bruch: {
    title: "1796: the Taleingang and the Steinfresser (s21-s22b)",
    size: [1920, 1080],
    shots: [
      {
        id: "s21", frames: 110, pre: 30, wait: 2000, note: "three Steinfresser turn towards the visitor; wide, low",
        setup: js(`${CLEAN}
  ${era("1796")}${STAFF}
  k.teleport(500, -896, 300, 0);
  k.combat.spawn('steinfresser', { count: 3, dist: 9, group: 'trailer.stein' });
  k.combat.freeze(true);
  c.actions([{ f: 50, run: "k.combat.freeze(false)" }]);
  c.camera([
    { f: 0,   eye: { rel: 'player', back: 4.0, up: 0.8, right: 1.6 }, look: { rel: 'player', fwd: 9, up: 1.6 }, fov: 50 },
    { f: 140, eye: { rel: 'player', back: 3.0, up: 0.7, right: 1.2 }, look: { rel: 'player', fwd: 9, up: 1.8 }, fov: 50 },
  ], { heading: 300 });
  ${READY("1796")}`),
      },
      {
        id: "s22a", frames: 60, pre: 6, mode: "page", note: "HUD ON: the stomp wind-up and ring",
        css: `.kq-bullet-time,.kq-click-to-play,[data-testid="pilot-strip"],.kqs-dlg,.kq-toasts,canvas.kq-minimap,.kq-tl,.kq-compass{display:none!important} html,body{cursor:none!important}`,
        setup: js(`
  c.gameCamera(4.6);
  k.combat.freeze(true); c.settle(4);
  k.combat.windup('trailer.stein', 'stampfen', 0.25);`),
      },
      {
        id: "s22b", frames: 60, pre: 0, mode: "page", note: "HUD ON: Wuchthieb breaks the crust",
        setup: js(`
  k.combat.freeze(false);
  c.gameCamera(3.4);
  c.actions([{ f: 0, tap: 'Space' }, { f: 12, down: 'KeyK' }, { f: 28, up: 'KeyK' }]);`),
      },
    ],
  },

  // -------------------------------------------- one fixed view, four eras; the hero loop; O1/O2
  blick: {
    title: "The fixed view of the palace front in four eras (s23a-d) and the hero loop",
    size: [1920, 1080],
    shots: [
      ...[["s23a", "1789", null], ["s23b", "1793-02", null], ["s23c", "1793-07", "fire"], ["s23d", "1796", null]].map(([id, e, fire]) => ({
        id, frames: 36, pre: 40, wait: 2500, note: `locked-off palace front, ${e}`,
        setup: js(`${CLEAN}
  ${era(e)}
  k.teleport(1138, -1120, 90, 2);
  ${fire ? `k.fx.fire(false); k.fx.fire(true, { seconds: 300, clock: 175 }); ctx.state.mutable.flags['fire.hold'] = true;` : ""}
  ${e === "1793-02" ? `try { k.scenery.windows('KB-B01', true); } catch {}` : ""}
  c.camera(${FRONT}, { avatar: false, freeze: true });
  ${READY(e)}`),
      })),
      {
        // H1 is frame 0 of this loop. The landing page wants: palace in the upper half between
        // 50 % and 72 % of the width, lower left calm and dark, the figure small, a still camera
        // with moving light and snow. 14 s are captured; the edit crossfades the last 2 s into
        // the first 2 s, so the loop is 12 s and seamless.
        id: "loop", frames: 420, pre: 60, wait: 3000, note: "HERO LOOP: February night, lit windows, snow, the visitor small with the lantern; locked-off",
        setup: js(`${CLEAN}
  ${era("1793-02")}${STAFF}
  try { k.scenery.windows('KB-B01', true); } catch {}
  k.teleport(1158, -1112, 96, 0);
  k.lantern.refill(); k.lantern.toggle(true);
  // camera low on the avenue, left of the axis and panned left, so the palace sits right of centre
  c.camera([{ f: 0, eye: { x: 1136, z: -1107, h: 1.1 }, look: { x: 1246, z: -1146, h: 17 }, fov: 42 }], { freeze: true });
  ${READY("1793-02")}`),
      },
    ],
  },

  // ------------------------------------------------------ the landing page's stills, 2560 x 1440
  stills: {
    title: "Stills for the landing page (slots H1/H2, J1-J5b, D1-D5, O1/O2), 2560 x 1440",
    size: [2560, 1440],
    shots: [], // filled below
  },
};

// --- Stills ---------------------------------------------------------------------------------------
// One PNG each (frames: 1). Many reuse a trailer set-up with a camera composed for the slot's crop.
const still = (id, slot, note, body, extra = {}) => ({ id, slot, type: "still", frames: 1, pre: 30, wait: 2500, note: `${slot}: ${note}`, setup: js(body), ...extra });
SESSIONS.stills.shots = [
  still("h1-hero-1440", "H1/H2", "the hero loop's framing at 2560 x 1440 (source for the 4:5 crop H2; H1 itself is the loop's first frame)", `${CLEAN}
  ${era("1793-02")}${STAFF}
  try { k.scenery.windows('KB-B01', true); } catch {}
  k.teleport(1158, -1112, 96, 0);
  k.lantern.refill(); k.lantern.toggle(true);
  c.camera([{ f: 0, eye: { x: 1136, z: -1107, h: 1.1 }, look: { x: 1246, z: -1146, h: 17 }, fov: 42 }], { freeze: true });
  ${READY("1793-02")}`),
  still("j1-heute-wide", "J1", "tour group on the forest path, golden backlight, from behind; lower left quiet", `${CLEAN}${TOUR("wind", "reh")}
  const g = c.behindGroup(16);
  c.camera([{ f: 0, eye: { rel: 'player', back: 2, up: 1.7, right: 2.2 }, look: { rel: 'player', fwd: 30, up: 3.2, right: -2 }, fov: 48 }], { avatar: true, heading: g.head });
  ${READY("today")}`),
  still("j1b-heute-trog", "J1b", "the trough of the spring with the brass compass in the water (tour t16/t17)", `${CLEAN}
  try { k.people.clear(); } catch {}
  // VERIFY: the compass glint is staged by tour/t16-t17
  try { k.story.start('Gast'); } catch {}
  k.story.goto('tour', 't17'); k.story.flush();
  ${era("today", "tour")}
  k.teleport(1060.4, -836.3, 202, -12);
  c.camera([{ f: 0, eye: { x: 1059.6, z: -832.6, h: 1.25 }, look: { x: 1058.5, z: -831.0, h: 0.45 }, fov: 36 }], { avatar: false, freeze: true });
  ${READY("today")}`),
  still("d1-heute-weg", "D1", "long view along the Weiher dam, the figure small in the landscape", `${CLEAN}
  try { k.people.clear(); } catch {}
  ${era("today", "tour")}
  c.standFacing(846, -842, 897, -845, 0);
  c.camera([{ f: 0, eye: { x: 826, z: -836, h: 2.4 }, look: { x: 900, z: -850, h: 2 }, fov: 40 }], { freeze: true });
  ${READY("today")}`),
  still("d2-heute-foto", "D2", "photo mode viewfinder with doe and fawn (the viewfinder stays in)", `${CLEAN}
  // VERIFY: the deer spawn in tour/t9 at 698, -773; kq.photo.open() draws the phone UI (DOM).
  try { k.story.start('Gast'); } catch {}
  k.story.goto('tour', 't10'); k.story.flush();
  ${era("today", "tour")}
  c.standFacing(712, -764, 698, -773, -2);
  try { k.animals.calm('ricke', 600); k.animals.calm('kitz', 600); } catch {}
  ctx.player.setStance('crouch');
  c.gameCamera();
  k.photo.open(); k.photo.zoom(2);
  ${READY("today")}`, { mode: "page", css: `.kq-bullet-time,.kq-click-to-play,[data-testid="pilot-strip"],.kqs-dlg,.kq-toasts,.kq-prompt,.kq-tl{display:none!important} html,body{cursor:none!important}` }),
  still("o1-quelle-heute", "O1", "the spring today; SAME camera as O2", `${CLEAN}
  try { k.photo.close(); } catch {}
  ${era("today", "day")}
  k.teleport(1050, -826, 100, 0);
  // absolute heights, stored for O2: the ground of 1789 differs from today's
  window.__o1 = { eye: { x: 1049.5, y: c.ground(1049.5, -824.5) + 1.7, z: -824.5 }, look: { x: 1216, y: c.ground(1216, -1114) + 30, z: -1114 } };
  c.camera([{ f: 0, eye: window.__o1.eye, look: window.__o1.look, fov: 50 }], { avatar: false, freeze: true });
  ${READY("today")}`),
  still("o2-quelle-1789", "O2", "the same camera in 1789: the well house and the palace on the hill", `${CLEAN}
  ${era("1789")}
  k.teleport(1050, -826, 100, 0);
  if (!window.__o1) throw new Error('capture O1 first: O2 reuses its absolute camera');
  c.camera([{ f: 0, eye: window.__o1.eye, look: window.__o1.look, fov: 50 }], { avatar: false, freeze: true });
  ${READY("1789")}`),
  still("j2-1789-wide", "J2", "the palace at its height from the gate, flags, court behind; bright summer", `${CLEAN}
  try { k.story.start('Gast'); } catch {}
  k.story.goto('k1', 'k1_1'); k.story.flush();
  ${era("1789")}
  k.teleport(1176, -1113, 92, 3);
  c.camera([{ f: 0, eye: { x: 1166, z: -1108, h: 1.5 }, look: { x: 1262, z: -1124, h: 13 }, fov: 52 }], { freeze: true });
  ${READY("1789")}`),
  still("j2b-1789-hanne", "J2b", "Hanne at the building site (1287, -1228), three-quarter close", `${CLEAN}
  ${era("1789")}
  k.teleport(1283, -1224, 135, 0);
  c.camera([{ f: 0, eye: { x: 1284.6, z: -1225.4, h: 1.55 }, look: { x: 1287, z: -1228, h: 1.45 }, fov: 32 }], { avatar: false, freeze: true });
  ${READY("1789")}`),
  still("d4-kampf-schuldbuch", "D4", "the Schuldbuch fight: Bannlicht cone and ring, no bars", `${CLEAN}
  ${era("1789", "dusk")}${STAFF}
  k.teleport(1276, -1238, 0, 2);
  const boss = k.combat.spawn('schuldbuch', { boss: true, dist: 9 });
  c.settle(170);
  k.combat.windup(boss, undefined, 0.6);
  ctx.input.simulate('KeyG', true, true); c.settle(8); ctx.input.simulate('KeyG', false, true);
  c.camera([{ f: 0, eye: { rel: 'player', back: 3.6, up: 1.4, right: 2.4 }, look: { rel: 'player', fwd: 6, up: 2.2 }, fov: 55 }], { heading: 0 });
  c.markers(false);`, { pre: 6 }),
  still("j3-1793-02-wide", "J3", "snow, moonlight, every window lit, the lantern the one warm light; from the slope", `${CLEAN}
  ${era("1793-02")}${STAFF}
  try { k.scenery.windows('KB-B01', true); } catch {}
  k.teleport(1150, -1096, 100, 0);
  k.lantern.refill(); k.lantern.toggle(true);
  c.camera([{ f: 0, eye: { x: 1124, z: -1084, h: 2.2 }, look: { x: 1256, z: -1128, h: 12 }, fov: 44 }], { freeze: true });
  ${READY("1793-02")}`),
  still("j3b-1793-02-meute", "J3b", "the pack: eyes in the fog, hounds close in the snow", `${CLEAN}
  k.teleport(1452, -640, 330, 1);
  k.lantern.toggle(false);
  k.hunt.start({ x: 1452, z: -640, radius: 140, intensity: 0.5, hounds: 6, pikeur: false, seed: 3 });
  k.hunt.freeze(true);
  [[5, -14], [6.5, 4], [8, 16], [11, -6], [13, 9], [16, -1]].forEach(([d, a], i) => k.hunt.placeInView(i, d, a, true));
  c.camera([{ f: 0, eye: { rel: 'player', up: 0.7 }, look: { rel: 'player', fwd: 8, up: 0.6 }, fov: 38 }], { avatar: false, freeze: true, heading: 330 });
  c.settle(30); c.markers(false);`),
  still("d3-1793-02-schleichen", "D3", "crouched, lantern out, hounds near; figure and threat readable at 400 px", `${CLEAN}
  k.teleport(1452, -640, 330, 1);
  k.lantern.toggle(false);
  ctx.player.setStance('crouch');
  k.hunt.start({ x: 1452, z: -640, radius: 140, intensity: 0.5, hounds: 3, pikeur: false, seed: 5 });
  k.hunt.freeze(true);
  [[5, -22], [6.5, 6], [9, 24]].forEach(([d, a], i) => k.hunt.placeInView(i, d, a, false));
  c.camera([{ f: 0, eye: { rel: 'player', back: 2.6, up: 1.1, right: 1.5 }, look: { rel: 'player', fwd: 5, up: 0.6 }, fov: 42 }], { heading: 330 });
  c.settle(30); c.markers(false);`),
  still("j4-1793-07-wide", "J4", "the palace burning under a dark sky, from the gardens above", `${CLEAN}
  ${era("1793-07")}
  k.fx.fire(false); k.fx.fire(true, { seconds: 300, clock: 200 }); ctx.state.mutable.flags['fire.hold'] = true;
  k.teleport(1128, -1104, 96, 2);
  c.camera([{ f: 0, eye: { x: 1108, z: -1092, h: 3 }, look: { x: 1258, z: -1126, h: 20 }, fov: 46 }], { avatar: false, freeze: true });
  ${READY("1793-07")}`),
  still("j4b-1793-07-festsaal", "J4b", "the ballroom in smoke with the chandelier", `${CLEAN}
  const hall = 'B01.2.og-festsaal';
  if (!k.interiors.enter(hall, { u: 0.1, v: 0.5, toU: 1, toV: 0.5, pitch: 10 })) throw new Error('Festsaal');
  c.settle(6);
  k.interiors.fire(hall, 'smoke');
  for (let i = 0; i < 80; i++) ctx.loop.renderOnce(0.1);
  c.camera([{ f: 0, eye: { rel: 'player', fwd: 3, up: 1.5 }, look: { rel: 'player', fwd: 14, up: 4.5 }, fov: 50 }], { avatar: false, freeze: true });
  c.markers(false);`),
  still("d5-1793-07-wahl", "D5", "the moment of the choice in the burning ballroom (k3_4): Hanne and the three objects; 21:9 from the centre. NOT the party (an ending).", `${CLEAN}
  k.story.goto('k3', 'k3_4'); k.story.flush();
  ${era("1793-07")}
  k.fx.fire(false); k.fx.fire(true, { seconds: 300, clock: 120 }); ctx.state.mutable.flags['fire.hold'] = true;
  const hall = 'B01.2.og-festsaal';
  if (!k.interiors.enter(hall, { u: 0.2, v: 0.5, toU: 1, toV: 0.5, pitch: 2 })) throw new Error('Festsaal');
  c.settle(6);
  k.interiors.fire(hall, 'burning');
  for (let i = 0; i < 80; i++) ctx.loop.renderOnce(0.1);
  c.camera([{ f: 0, eye: { rel: 'player', back: 2.4, up: 1.5, right: 0.9 }, look: { rel: 'player', fwd: 12, up: 1.5 }, fov: 58 }], { freeze: true });
  c.markers(false);`),
  still("j5-1796-wide", "J5", "the roofless ruin and the stone yard, low cold sun", `${CLEAN}
  ${era("1796")}
  k.teleport(1184, -1116, 92, 2);
  c.camera([{ f: 0, eye: { x: 1170, z: -1106, h: 1.8 }, look: { x: 1260, z: -1126, h: 9 }, fov: 50 }], { freeze: true });
  ${READY("1796")}`),
  still("j5b-1796-steinfrass", "J5b", "walls coming apart, grains rising (k4_4 staging) or the carts with cut stone", `${CLEAN}
  // VERIFY: k4_4 starts the Steinfraß (oblivion) at the Ehrenhof; kq.stage may offer a direct hook.
  k.story.goto('k4', 'k4_4'); k.story.flush();
  ${era("1796")}
  k.teleport(1224, -1116, 60, 6);
  c.settle(240);
  c.camera([{ f: 0, eye: { rel: 'player', back: 1, up: 1.5 }, look: { rel: 'player', fwd: 14, up: 5 }, fov: 40 }], { avatar: false, freeze: true, heading: 60 });
  c.markers(false);`),
];

// --- Revisions after the first passes (phase 2) --------------------------------------------------
// What the probe and the half-resolution passes showed, shot by shot. These replace the first
// drafts above; the drafts stay for the record of what was tried.
const HUDCSS = `.kq-bullet-time,.kq-click-to-play,[data-testid="pilot-strip"],.kq-caption-stack,.kq-prompt,.kq-toasts,.kq-tl,.kq-compass,canvas.kq-minimap,.kq-dock-feed,.kq-threat,.kq-threat-edge,.kq-stance,.kq-oil,.kq-crosshair,.kq-layer[data-layer="story"],.kq-layer[data-layer="progression"],.kq-layer[data-layer="skills"],.kq-layer[data-layer="tools"],.kq-layer[data-layer="npc-glyphs"],.kqc-tell,.kqc-title,.kqc-arrow,.kqc-around,.kqc-stone-cue,.kqc-skills{display:none!important} html,body{cursor:none!important} .kq-root{zoom:1.6;position:fixed!important;top:calc(12.78vh / 1.6)!important;left:0!important;width:calc(100vw / 1.6)!important;height:calc(74.44vh / 1.6)!important;right:auto!important;bottom:auto!important;min-height:0!important}`;
// Put the boss `d` metres in front of the player (heading h) and face it.
const BOSS_AT = (d, h) => `{ const b = c.point({ rel: 'player', fwd: ${d}, heading: ${h} }); k.combat.place(window.__boss, b.x, b.z); }`;
const OVERRIDES = {
  s01: { setup: js(`${CLEAN}${TOUR("wind", "reh")}
  const g = c.behindGroup(15);
  c.actions([{ f: -20, down: 'KeyW' }]);
  c.camera([
    { f: 0,   eye: { rel: 'player', back: 2.5, up: 1.7, right: 0.8 }, look: { rel: 'player', fwd: 30, up: 2.2 }, fov: 50 },
    { f: 140, eye: { rel: 'player', back: 2.5, up: 1.8, right: 0.2 }, look: { rel: 'player', fwd: 30, up: 2.3 }, fov: 48, ease: 'linear' },
  ], { avatar: false, heading: g.head });
  ${READY("today")}`) },
  s07: { note: "own crane shot: over the slope and down to the gate, the palace front in summer light", pre: 20, setup: js(`${CLEAN}
  ${era("1789")}
  k.teleport(1160, -1116, 92, 0);
  c.camera([
    { f: 0,   eye: { x: 1062, z: -1080, h: 30 }, look: { x: 1262, z: -1124, h: 6 }, fov: 50 },
    { f: 170, eye: { x: 1150, z: -1108, h: 7 },  look: { x: 1262, z: -1124, h: 11 }, fov: 44, ease: 'out' },
  ], { avatar: false, freeze: true });
  ${READY("1789")}`) },
  s08: { setup: js(`${CLEAN}
  try { k.story.start('Gast'); } catch {}
  k.story.goto('k1', 'k1_0'); k.story.flush();
  ${era("1789")}${STAFF}
  try { k.scenery.gate(true); } catch {}
  c.standFacing(1204, -1116, 1262, -1124, 4);
  c.actions([{ f: -20, down: 'KeyW' }]);
  c.camera([
    { f: 0,   eye: { rel: 'player', back: 4.4, up: 1.2, right: -2.4 }, look: { x: 1262, z: -1124, h: 9 }, fov: 55 },
    { f: 140, eye: { rel: 'player', back: 3.6, up: 1.0, right: -1.8 }, look: { x: 1262, z: -1124, h: 11 }, fov: 55, ease: 'linear' },
  ], { heading: 92 });
  ${READY("1789")}`) },
  s11: { mode: "canvas", css: undefined, note: "close: a hound two body lengths from the crouched, dark visitor (no HUD)", setup: js(`${CLEAN}
  ${era("1793-02")}${STAFF}
  k.teleport(1452, -640, 330, 1);
  ctx.player.setStance('crouch');
  k.hunt.start({ x: 1452, z: -640, radius: 140, intensity: 0.5, hounds: 3, pikeur: false, seed: 5 });
  k.hunt.freeze(true);
  [[4.2, 14], [8, -10], [11, 26]].forEach(([d, a], i) => k.hunt.placeInView(i, d, a, false));
  c.actions([{ f: 50, run: "k.hunt.freeze(false)" }]);
  c.camera([
    { f: 0,   eye: { rel: 'player', back: 1.6, up: 0.75, right: -2.2 }, look: { rel: 'player', fwd: 3.4, up: 0.7, right: 0.6 }, fov: 40 },
    { f: 140, eye: { rel: 'player', back: 1.2, up: 0.7, right: -2.0 },  look: { rel: 'player', fwd: 3.4, up: 0.7, right: 0.6 }, fov: 38 },
  ], { heading: 330 });
  c.settle(30); c.markers(false);`) },
  s12: { setup: js(`${CLEAN}
  ${era("1793-02")}${STAFF}
  k.teleport(1188, -1070, 250, 0);
  k.hunt.start({ x: 1188, z: -1070, radius: 160, intensity: 0.9, hounds: 5, pikeur: true, seed: 7, mode: 'parforce' });
  k.hunt.freeze(true);
  k.hunt.placeInView(0, 24, 0, true);
  [[20, -14], [22, -7], [21, 8], [25, 15], [27, -3]].forEach(([d, a], i) => k.hunt.placeInView(i + 1, d, a, true));
  c.camera([
    { f: 0,   eye: { rel: 'player', back: 1.0, up: 1.5 }, look: { rel: 'player', fwd: 24, up: 2.2 }, fov: 36 },
    { f: 140, eye: { rel: 'player', fwd: 4.0, up: 1.3 }, look: { rel: 'player', fwd: 24, up: 2.5 }, fov: 30 },
  ], { avatar: false, heading: 250 });
  c.settle(30); c.markers(false);`) },
  s13a: { pre: 40, setup: js(`${CLEAN}
  ${era("1793-02")}${STAFF}
  k.teleport(1150, -1040, 245, -3);
  k.lantern.refill(); k.lantern.toggle(true);
  // no Pikeur in the chase: his glow renders as a black disc with a halo on some frames (a NaN in the bloom)
  k.hunt.start({ x: 1170, z: -1050, radius: 200, intensity: 1, hounds: 6, pikeur: false, seed: 11 });
  k.hunt.freeze(true);
  ctx.input.simulate('KeyW', true, true); ctx.input.simulate('ShiftLeft', true, true);
  // the pack is put on the runner's heels two frames before the take and let go
  c.actions([{ f: -2, run: "[[10,0.5],[11.5,-2.5],[12.5,3],[14.5,-0.5],[16,2],[17,-3]].forEach(([b,r],i)=>{const p=cap.point({rel:'player',back:b,right:r,heading:245});try{k.hunt.place(i,p.x,p.z,245)}catch(e){}}); k.hunt.freeze(false); k.hunt.setState('chasing');" }]);
  c.camera([
    { f: 0,   eye: { rel: 'player', right: -7, up: 1.3, fwd: 5 }, look: { rel: 'player', up: 1.0, back: 4 }, fov: 52 },
    { f: 110, eye: { rel: 'player', right: -6, up: 1.1, fwd: 6 }, look: { rel: 'player', up: 1.0, back: 5 }, fov: 52, ease: 'linear' },
  ], { heading: 245 });
  // KNOWN: running hounds draw a black disc (with a bloom halo) on about every second frame, with or
  // without the Pikeur and with bloom off. The edit uses the clean first 40 frames of s13a and
  // punches in on s13b so the disc sits under the upper bar.
  c.settle(10); c.markers(false);`) },
  s13b: { pre: 0, setup: js(`
  ctx.input.simulate('KeyW', true, true); ctx.input.simulate('ShiftLeft', true, true);
  c.camera([
    { f: 0,  eye: { rel: 'player', fwd: 6, up: 1.1, right: 0.9 }, look: { rel: 'player', up: 1.2, back: 8 }, fov: 42 },
    { f: 80, eye: { rel: 'player', fwd: 5, up: 1.0, right: 0.5 }, look: { rel: 'player', up: 1.2, back: 8 }, fov: 42, ease: 'linear' },
  ], { heading: 245 });`) },
  s15a: { mode: "page", css: HUDCSS, pre: 0, frames: 70, note: "HUD (vitals, boss bar): the red ring fills under the visitor", setup: js(`
  k.teleport(1276, -1238, 0, 2); c.settle(2);
  ${BOSS_AT(5.5, 0)}
  k.combat.freeze(true); c.settle(6);
  k.combat.windup(window.__boss, undefined, 0.02); k.combat.freeze(false);
  c.camera([
    { f: 0,  eye: { rel: 'player', back: 5.0, up: 3.6, right: -3.2 }, look: { rel: 'player', fwd: 2.6, up: 1.2 }, fov: 52 },
    { f: 90, eye: { rel: 'player', back: 4.4, up: 3.2, right: -3.0 }, look: { rel: 'player', fwd: 2.6, up: 1.2 }, fov: 52 },
  ], { heading: 0 });`) },
  s15b: { mode: "canvas", css: undefined, pre: 0, frames: 60, note: "the dodge roll out of the ring", setup: js(`
  c.actions([{ f: 2, down: 'KeyA' }, { f: 4, tap: 'Space' }, { f: 30, up: 'KeyA' }]);`) },
  s16a: { mode: "page", css: HUDCSS, pre: 10, frames: 70, note: "HUD (vitals, boss bar): the Bannlicht breaks the seal", setup: js(`
  k.teleport(1276, -1238, 0, 2);
  ${BOSS_AT(5, 0)}
  try { k.combat.lock(window.__boss); } catch {}
  c.actions([{ f: 8, tap: 'KeyG' }]);
  c.camera([
    { f: 0,  eye: { rel: 'player', back: 3.6, up: 1.6, right: -2.2 }, look: { rel: 'player', fwd: 4.5, up: 3.4 }, fov: 58 },
    { f: 90, eye: { rel: 'player', back: 3.2, up: 1.5, right: -2.0 }, look: { rel: 'player', fwd: 4.5, up: 3.6 }, fov: 58 },
  ], { heading: 0 });`) },
  s16b: { mode: "canvas", css: undefined, pre: 0, frames: 70, note: "the Wuchthieb into the open book", setup: js(`
  c.actions([{ f: 0, down: 'KeyW' }, { f: 12, up: 'KeyW' }, { f: 6, down: 'KeyK' }, { f: 24, up: 'KeyK' }, { f: 40, tap: 'KeyK' }]);`) },
  s17: { setup: js(`${CLEAN}
  ${era("1793-07")}${STAFF}
  k.teleport(1140, -1120, 90, 3);
  k.fx.fire(false); k.fx.fire(true, { seconds: 300, clock: 175 }); k.fx.fireTime(175);
  try { k.fx.k3.phase('fire'); } catch {}
  ctx.state.mutable.flags['fire.hold'] = true;
  c.camera([
    { f: 0,   eye: { x: 1128, z: -1128, h: 2.6 }, look: { x: 1262, z: -1124, h: 20 }, fov: 50 },
    { f: 140, eye: { x: 1150, z: -1124, h: 3.4 }, look: { x: 1262, z: -1124, h: 21 }, fov: 50, ease: 'linear' },
  ], { avatar: false, freeze: true });
  ${READY("1793-07")}`) },
  s18b: { pre: 0, frames: 80, setup: js(`
  ${BOSS_AT(6.5, 90)}
  k.combat.freeze(true); c.settle(6);
  k.combat.windup(window.__boss, undefined, 0.1); k.combat.freeze(false);
  c.actions([{ f: 16, down: 'KeyD' }, { f: 18, tap: 'Space' }, { f: 44, up: 'KeyD' }]);
  c.camera([
    { f: 0,  eye: { rel: 'player', back: 4.6, up: 1.6, right: 3.6 }, look: { rel: 'player', fwd: 4, up: 2.4 }, fov: 58 },
    { f: 90, eye: { rel: 'player', back: 4.0, up: 1.4, right: 3.2 }, look: { rel: 'player', fwd: 4, up: 2.6 }, fov: 58 },
  ], { heading: 90 });`) },
  s19: { note: "simplified (the stair read as black): the run across the burning court to the door", pre: 30, wait: 1500, setup: js(`${CLEAN}
  try { k.combat.sim().despawn('*'); } catch {}
  k.fx.fire(true, { seconds: 300, clock: 175 }); k.fx.fireTime(175); ctx.state.mutable.flags['fire.hold'] = true;
  c.standFacing(1214, -1119, 1262, -1125, 6);
  ctx.input.simulate('ShiftLeft', true, true);
  c.actions([{ f: -24, down: 'KeyW' }]);
  c.camera([
    { f: 0,   eye: { rel: 'player', back: 3.2, up: 0.7, right: 1.2 }, look: { x: 1262, z: -1125, h: 13 }, fov: 58 },
    { f: 140, eye: { rel: 'player', back: 2.6, up: 0.6, right: 0.8 }, look: { x: 1262, z: -1125, h: 16 }, fov: 58, ease: 'linear' },
  ], { heading: 94 });
  c.settle(10); c.markers(false);`) },
  s22a: { mode: "canvas", css: undefined, pre: 0, frames: 70, note: "the stomp: wind-up and red ring (no HUD)", setup: js(`
  k.combat.freeze(true); c.settle(4);
  k.combat.windup('trailer.stein', 'stampfen', 0.1);
  k.combat.freeze(false);
  c.camera([
    { f: 0,  eye: { rel: 'player', back: 4.4, up: 2.8, right: -3.0 }, look: { rel: 'player', fwd: 4, up: 0.9 }, fov: 52 },
    { f: 90, eye: { rel: 'player', back: 4.0, up: 2.5, right: -2.8 }, look: { rel: 'player', fwd: 4, up: 0.9 }, fov: 52 },
  ], { heading: 300 });`) },
  s22b: { mode: "canvas", css: undefined, pre: 0, frames: 70, note: "dodge, then the Wuchthieb into the crust", setup: js(`
  c.actions([{ f: 0, down: 'KeyS' }, { f: 1, tap: 'Space' }, { f: 14, up: 'KeyS' }, { f: 16, down: 'KeyW' }, { f: 30, up: 'KeyW' }, { f: 22, down: 'KeyK' }, { f: 40, up: 'KeyK' }]);`) },
};
for (const s of Object.values(SESSIONS)) for (const shot of s.shots) if (OVERRIDES[shot.id]) Object.assign(shot, OVERRIDES[shot.id]);

// s20: a slower push so Hanne stays in the picture
for (const shot of SESSIONS.brand.shots) if (shot.id === "s20") shot.setup = shot.setup.replace("{ f: 140, eye: { rel: 'player', fwd: 4.0, up: 1.5 }", "{ f: 140, eye: { rel: 'player', fwd: 1.6, up: 1.55 }");

// The fixed view, raised so the court and the Corps de logis show over the gate pavilions.
// absolute heights from the first era captured in the session (the ground of 1796 and of today differs)
const FRONT2 = `(window.__front ??= [{ f: 0, eye: { x: 1112, y: c.ground(1112, -1117) + 16, z: -1117 }, look: { x: 1262, y: c.ground(1262, -1124) + 6, z: -1124 }, fov: 40 }])`;
for (const shot of SESSIONS.blick.shots) if (/^s23/.test(shot.id)) shot.setup = shot.setup.replace(`c.camera(${FRONT},`, `c.camera(${FRONT2},`);

// Hero loops: the same locked-off camera on the February night (hero-loop-*) and on the fire
// night (hero-fire-*). The palace sits right of centre in the upper half, the visitor small.
// (second framing: tilted down so the palace sits in the upper half, the figure right of the page's headline zone)
const HERO_CAM = `[{ f: 0, eye: { x: 1140, z: -1106, h: 1.6 }, look: { x: 1250, z: -1150, h: 4 }, fov: 42 }]`;
for (const shot of SESSIONS.blick.shots) if (shot.id === "loop") shot.setup = js(`${CLEAN}
  ${era("1793-02")}${STAFF}
  try { k.scenery.windows('KB-B01', true); } catch {}
  k.teleport(1155.7, -1109.9, 112, 0);
  k.lantern.refill(); k.lantern.toggle(true);
  c.camera(${HERO_CAM}, { freeze: true });
  ${READY("1793-02")}`);
SESSIONS.blick.shots.push({
  id: "loopfire", frames: 420, pre: 60, wait: 3000, note: "HERO LOOP, fire variant: same camera, 28 July 1793, the visitor a small silhouette",
  setup: js(`${CLEAN}
  ${era("1793-07")}
  k.teleport(1155.7, -1109.9, 112, 0);
  k.fx.fire(false); k.fx.fire(true, { seconds: 300, clock: 175 }); k.fx.fireTime(175);
  ctx.state.mutable.flags['fire.hold'] = true;
  c.camera(${HERO_CAM}, { freeze: true });
  ${READY("1793-07")}`),
});

// --- Stills, second round: reuse the trailer set-ups that held, frame them for the slots ------------
const base = (id) => Object.values(SESSIONS).flatMap((x) => x.shots).find((x) => x.id === id);
const from = (shotId, id, slot, at, note, extra = {}) => ({ ...base(shotId), id, slot, type: "still", frames: 1, at, mode: "canvas", css: undefined, note: `${slot}: ${note}`, ...extra });
const keep = (id) => SESSIONS.stills.shots.find((x) => x.id === id);
SESSIONS.stills.shots = [
  { ...base("loop"), id: "h1-hero-1440", slot: "H1/H2", type: "still", frames: 1, note: "H1/H2: the hero loop's framing at 2560 x 1440" },
  still("j1-heute-wide", "J1", "the tour group from behind on the forest path", `${CLEAN}${TOUR("wind", "reh")}
  const g = c.behindGroup(8);
  c.actions([{ f: -20, down: 'KeyW' }]);
  c.camera([
    { f: 0,   eye: { rel: 'player', back: 1.5, up: 2.2, right: -0.8 }, look: { rel: 'player', fwd: 14, up: 1.0 }, fov: 45 },
    { f: 130, eye: { rel: 'player', back: 1.5, up: 2.0, right: 0.4 },  look: { rel: 'player', fwd: 14, up: 1.1 }, fov: 45, ease: 'linear' },
  ], { avatar: false, heading: g.head });
  c.settle(20); c.markers(false);`, { pre: 20, at: 70, wait: 1500 }),
  still("j1b-heute-trog", "J1b", "the trough of the spring with the glint of the brass compass", `${CLEAN}
  try { k.people.clear(); } catch {}
  ${era("today", "tour")}
  k.teleport(1062.2, -838.3, 330, -10);
  c.camera([{ f: 0, eye: { x: 1060.3, z: -833.9, h: 1.55 }, look: { x: 1058.9, z: -831.2, h: 0.55 }, fov: 40 }], { avatar: false, freeze: true });
  ${READY("today")}`),
  keep("d1-heute-weg"),
  keep("o1-quelle-heute"),
  keep("o2-quelle-1789"),
  from("s08", "j2-1789-wide", "J2", 60, "the palace from the court of honour, the visitor with the staff"),
  still("j2b-1789-hanne", "J2b", "Hanne (spawned at the building site), three-quarter close", `${CLEAN}
  ${era("1789")}
  k.teleport(1280, -1240, 20, 0);
  try { k.npc.spawn({ npc: 'hanne', x: 1282, z: -1235, era: '1789', yaw: 200, look: 'solid' }); } catch (e) { console.error('hanne ' + e.message); }
  c.settle(30);
  const h = c.npcPos('hanne');
  c.camera([{ f: 0, eye: { x: h.x - 1.2, y: h.y + 1.5, z: h.z - 2.4 }, look: { x: h.x, y: h.y + 1.35, z: h.z }, fov: 34 }], { avatar: false, freeze: true });
  ${READY("1789")}`),
  still("d4-kampf-schuldbuch", "D4", "the Bannlicht against the Schuldbuch, ring on the ground, no bars", `${CLEAN}
  ${era("1789", "dusk")}${STAFF}
  k.teleport(1276, -1238, 0, 2);
  window.__boss = k.combat.spawn('schuldbuch', { boss: true, dist: 9 });
  c.settle(190);
  ${BOSS_AT(5, 0)}
  try { k.combat.lock(window.__boss); } catch {}
  c.actions([{ f: 8, tap: 'KeyG' }]);
  c.camera([{ f: 0, eye: { rel: 'player', back: 3.8, up: 1.6, right: -2.6 }, look: { rel: 'player', fwd: 4.5, up: 2.6 }, fov: 58 }], { heading: 0 });
  c.markers(false);`, { pre: 4, at: 15 }),
  keep("j3-1793-02-wide"),
  { ...keep("j3b-1793-02-meute"), setup: keep("j3b-1793-02-meute").setup.replace("k.teleport(1452, -640, 330, 1);", "k.setEra('1793-02'); c.settle(8); k.teleport(1452, -640, 330, 1);") },
  { ...keep("d3-1793-02-schleichen"), setup: keep("d3-1793-02-schleichen").setup.replace("k.teleport(1452, -640, 330, 1);", "k.setEra('1793-02'); c.settle(8); k.teleport(1452, -640, 330, 1);") },
  from("s17", "j4-1793-07-wide", "J4", 100, "the palace burning under a dark sky"),
  from("s20", "j4b-1793-07-festsaal", "J4b", 100, "the ballroom in smoke and fire with the chandelier"),
  { ...from("s20", "d5-1793-07-wahl", "D5", 4, "the choice in the burning ballroom: Hanne waiting, the three things marked on the floor; no UI, no outcome"),
    setup: base("s20").setup.replace("look: { rel: 'player', fwd: 20, up: 1.9 }, fov: 55 }", "look: { rel: 'player', fwd: 20, up: 1.7, right: 3.2 }, fov: 62 }") },
  still("j5-1796-wide", "J5", "the roofless ruin from the court, low cold sun", `${CLEAN}
  ${era("1796")}
  k.teleport(1200, -1117, 92, 2);
  c.camera([{ f: 0, eye: { x: 1192, z: -1110, h: 2.0 }, look: { x: 1262, z: -1124, h: 7 }, fov: 56 }], { freeze: true });
  ${READY("1796")}`),
  still("j5b-1796-steinfresser", "J5b", "a Steinfresser's stomp: stone, crystal heart, the ring", `${CLEAN}
  ${era("1796")}${STAFF}
  k.teleport(500, -896, 300, 0);
  k.combat.spawn('steinfresser', { count: 3, dist: 6, group: 'trailer.stein' });
  c.settle(60);
  k.combat.freeze(true); c.settle(4);
  k.combat.windup('trailer.stein', 'stampfen', 0.1); k.combat.freeze(false);
  c.camera([{ f: 0, eye: { rel: 'player', back: 1.5, up: 1.0, right: -2.4 }, look: { rel: 'player', fwd: 5, up: 1.0 }, fov: 46 }], { heading: 300 });
  c.markers(false);`, { pre: 0, at: 14 }),
  still("d2-heute-foto", "D2", "the phone's viewfinder with doe and fawn", `${CLEAN}
  try { k.people.clear(); } catch {}
  ${era("today", "tour")}
  k.teleport(700, -700, 180, 0);
  c.settle(10);
  const d = k.animals.demo();
  c.settle(20);
  try { k.animals.calm('ricke', 900); k.animals.calm('kitz', 900); } catch {}
  const a = k.animals.list().find((x) => x.kind && /ricke|reh|doe/i.test(x.id + x.kind)) ?? k.animals.list()[0];
  const b = c.bearing(ctx.player.position.x, ctx.player.position.z, a.x, a.z);
  const dd = c.point({ rel: 'player', heading: b, fwd: Math.max(0, a.dist - 11) });
  k.teleport(dd.x, dd.z, b, -2);
  ctx.player.setStance('crouch');
  c.gameCamera();
  c.settle(20);
  try { k.skills.all(); } catch {}
  ctx.state.mutable.flags['photo.unlocked'] = true;
  k.photo.open();
  c.settle(40);
  if (!k.photo.state().open) { ctx.input.simulate('KeyN', true, true); c.settle(4); ctx.input.simulate('KeyN', false, true); c.settle(60); }
  try { k.photo.zoom(2); } catch {}
  c.settle(60);
  console.error('photo state ' + JSON.stringify(k.photo.state()) + ' animals ' + JSON.stringify(k.animals.list()));
  await c.ready('today'); c.markers(false);`, { mode: "page", css: `.kq-bullet-time,.kq-click-to-play,[data-testid="pilot-strip"],.kq-toasts,.kq-tl,.kq-prompt,.kq-caption-stack,.kq-dock-vitals,.kq-dock-feed,.kq-compass,canvas.kq-minimap,.kq-stance,.kq-oil,.kq-threat,.kq-layer[data-layer="story"],.kq-layer[data-layer="progression"],.kq-layer[data-layer="skills"],.kq-layer[data-layer="combat"],.kq-layer[data-layer="hunt"],.kq-layer[data-layer="npc-glyphs"]{display:none!important} html,body{cursor:none!important}`, pre: 10 }),
];

// D2 (the phone's viewfinder with the deer) did not open through the debug hooks in two tries
// (kq.photo.open() and the N key outside the tour's own flow); it is left out, see REVIEW.md.
SESSIONS.stills.shots = SESSIONS.stills.shots.filter((x) => x.id !== "d2-heute-foto");

// --- Use cases: five short loops for the landing page's "Was du tust" section ---------------------
// Each is captured at 1920 x 1080 for 7 s with the film grain off and a camera that does not
// move (so the tail can dissolve into the head); scripts/usecases.mjs closes and encodes them.
const UC_BEGIN = `c.hook(null); c.grain(false);`;
SESSIONS.usecases = {
  title: "Use-case loops: Gehen, Fotografieren, Schleichen, Kämpfen, Wählen",
  size: [1920, 1080],
  shots: [
    {
      id: "uc-gehen", frames: 228, pre: 40, wait: 2000, note: "today: the visitor crosses the clearing where the palace stood; locked-off, empty at both ends",
      setup: js(`${CLEAN}${UC_BEGIN}
  try { k.people.clear(); } catch {}
  ${era("today", "tour")}
  // walking east along the path; the camera stands south of it and looks north into the light
  k.teleport(1194.6, -1117.9, 84, -2);   // this line passes in front of the bench (a start 0.9 m further north walks into it)
  c.camera([{ f: 0, eye: { x: 1213.0, z: -1109.5, h: 1.25 }, look: { x: 1208.5, z: -1117.7, h: 1.45 }, fov: 36 }], { freeze: false });
  c.actions([{ f: -6, down: 'KeyW' }]);
  ${READY("today")}`),
    },
    {
      id: "uc-schleichen", frames: 210, pre: 20, wait: 2000, note: "February 1793: crouched, lantern out, a hound passes on its beat; locked-off",
      setup: js(`${CLEAN}${UC_BEGIN}
  ${era("1793-02")}${STAFF}
  k.teleport(1452, -640, 330, 1);
  ctx.player.setStance('crouch');
  const a = c.fix({ rel: 'player', fwd: 5.0, right: -14.5, heading: 330 }), b = c.fix({ rel: 'player', fwd: 5.6, right: 12, heading: 330 });
  // the beat's speed is a multiplier of the sentry walk (about 0.57 m/s): 4 gives a trot of about 2.3 m/s
  k.hunt.start({ x: 1452, z: -640, radius: 60, intensity: 0.2, hounds: 1, pikeur: false, seed: 5, mode: 'patrol', sight: 0.5, beats: [{ a: { x: a.x, z: a.z }, b: { x: b.x, z: b.z }, speed: 4 }] });
  c.settle(4);
  try { k.hunt.place(0, a.x, a.z, 60); k.hunt.setState('calm'); } catch (e) { console.error('hunt ' + e.message); }
  const eye = c.fix({ rel: 'player', back: 3.0, up: 1.0, right: -2.6, heading: 330 }), look = c.fix({ rel: 'player', fwd: 5.2, up: 0.6, right: -0.5, heading: 330 });
  c.camera([{ f: 0, eye, look, fov: 42 }], { freeze: true });
  c.settle(20); c.markers(false);`),
    },
    {
      id: "uc-kaempfen", frames: 200, pre: 180, wait: 1500, note: "the Schuldbuch: ring, roll out of it, Bannlicht, back in, Wuchthieb; a 6 s cycle played twice, the second one kept",
      setup: js(`${CLEAN}${UC_BEGIN}
  ${era("1789", "dusk")}${STAFF}
  k.teleport(1275, -1247, 0, 2);                      // open ground north of the building site (a wall stands 8 m south of 1276,-1238)
  k.lantern.refill(); k.lantern.toggle(true);        // the Bannlicht leaves the lantern lit: lit throughout
  window.__boss = k.combat.spawn('schuldbuch', { boss: true, dist: 9 });
  c.settle(200);
  ${BOSS_AT(4.0, 0)}
  try { k.combat.lock(window.__boss); } catch {}
  const P0 = { x: ctx.player.position.x, z: ctx.player.position.z };
  // from the side: straight behind, the game makes the visitor see-through so the locked target shows
  const eye = c.fix({ rel: 'player', back: 10, up: 3.4, right: -5.5, heading: 0 }), look = c.fix({ rel: 'player', back: 1.2, up: 0.9, right: 0.6, heading: 0 });
  c.camera([{ f: 0, eye, look, fov: 50 }], { freeze: false });
  k.combat.freeze(true);
  c.settle(40);
  // One cycle is T frames. S rolls back (south), W walks forward again along the same line; the
  // walk ends at the closest approach to the start spot, so every cycle starts from the same place.
  const T = 180;
  c.state.data = { P0, T, back: -1, prev: 1e9 };
  c.hook((f, k, ctx, cap) => {
    const d = cap.state.data, p = ((f % d.T) + d.T) % d.T, pl = ctx.player.position;
    const tap = (code) => { ctx.input.simulate(code, true, true); d.release = code; };
    if (d.release && p !== d.tapAt) { ctx.input.simulate(d.release, false, true); d.release = null; }
    const dist = Math.hypot(pl.x - d.P0.x, pl.z - d.P0.z);
    if (p === 0) { d.back = -1; d.prev = 1e9; cap.hold('KeyW', false); cap.hold('KeyK', false); cap.hold('KeyS', false); }
    if (p === 2) { k.combat.windup(window.__boss, undefined, 0.02); k.combat.freeze(false); }
    if (p === 22) cap.hold('KeyS', true);
    if (p === 24) { tap('Space'); d.tapAt = p; }
    if (p === 40) cap.hold('KeyS', false);
    if (p === 50) k.combat.freeze(true);              // one blow, then the book only hovers
    if (p === 54) { tap('KeyG'); d.tapAt = p; }
    if (p === 70) cap.hold('KeyW', true);
    if (p > 74 && d.back < 0 && (dist < 0.1 || (dist < 1.0 && dist > d.prev + 1e-4) || p > 125)) { d.back = p; cap.hold('KeyW', false); cap.hold('KeyK', true); }
    if (d.back >= 0 && p === d.back + 16) cap.hold('KeyK', false);
    d.prev = dist;
  });
  c.markers(false);`),
    },
    {
      id: "uc-waehlen", frames: 210, pre: 20, wait: 2500, note: "the burning Festsaal: Hanne and the three marked things; locked-off, no UI",
      setup: js(`${CLEAN}${UC_BEGIN}
  try { k.story.start('Gast'); } catch {}
  k.story.goto('k3', 'k3_4'); k.story.flush();
  ${era("1793-07")}
  k.fx.fire(false); k.fx.fire(true, { seconds: 300, clock: 120 }); ctx.state.mutable.flags['fire.hold'] = true;
  const hall = 'B01.2.og-festsaal';
  if (!k.interiors.enter(hall, { u: 0.08, v: 0.5, toU: 1, toV: 0.5, pitch: 4 })) throw new Error('could not enter the Festsaal');
  c.settle(6);
  k.interiors.fire(hall, 'burning');
  for (const r of k.interiors.list()) if (r.building === 'KB-B01' && r.storey === 2 && r.roomId !== hall) k.interiors.fire(r.id, 'smoke');
  for (let i = 0; i < 80; i++) ctx.loop.renderOnce(0.1);
  const eye = c.fix({ rel: 'player', back: 0.5, up: 1.6 }), look = c.fix({ rel: 'player', fwd: 20, up: 1.6, right: 6.5 });
  c.camera([{ f: 0, eye, look, fov: 56 }], { avatar: false, freeze: true });
  c.settle(10); c.markers(false);`),
    },
    {
      id: "uc-fotografieren", frames: 330, pre: 10, mode: "page", note: "today, the tour's deer stop (t10), reached through the tour's own flow: the phone's viewfinder at 2x with doe and fawn",
      css: `.kq-bullet-time,.kq-click-to-play,[data-testid="pilot-strip"],.kq-toasts,.kq-tl,.kq-prompt,.kq-compass,canvas.kq-minimap,.kq-dock-vitals,.kq-dock-feed,.kq-dock-boss,.kq-stance,.kq-oil,.kq-threat,.kq-threat-edge,.kqs-dlg,.kqs-card,.kq-subtitles,.kq-photo-hint,.kq-photo-touch-hint,.kq-photo-note,.kq-layer[data-layer="progression"],.kq-layer[data-layer="skills"],.kq-layer[data-layer="npc-glyphs"],.kq-layer[data-layer="quests"],[data-testid="waymark"]{display:none!important} html,body{cursor:none!important}`,
      setup: js(`${CLEAN}${UC_BEGIN}
  const nap = (ms) => new Promise((r) => setTimeout(r, ms));
  const beat = () => k.story.state().beat;
  // the tour as the game's own e2e helpers play it (e2e/helpers/tour.ts): start, greet, follow the guide
  const follow = async (target, seconds) => {
    for (let s = 0; s < seconds && beat() !== target; s++) {
      const g = k.walk.list().find((n) => n.npc === 'imhoff');
      const p = ctx.player.position;
      if (g && Math.hypot(p.x - g.x, p.z - g.z) > 12) k.teleport(g.x + Math.sin(g.yaw) * 4, g.z + Math.cos(g.yaw) * 4, (-g.yaw * 180) / Math.PI, -6);
      k.story.finishTyping();
      k.step(60);
      if (s % 10 === 9) await nap(0);
    }
    if (beat() !== target) throw new Error('beat ' + target + ' not reached, at ' + beat());
  };
  if (k.story.state().chapter !== 'tour' || !/^t(10|11)$/.test(beat() ?? '')) {
    k.story.start('Gast'); k.step(30); k.step(120);
    k.teleport(526, -773, 215, -4); k.step(30);
    await follow('t2', 30);
    for (let i = 0; i < 30 && !k.state().flags['tour.station1.ready']; i++) { k.story.finishTyping(); k.step(60); }
    const g = k.walk.list().find((n) => n.npc === 'imhoff');
    k.teleport(g.x + 1.6, g.z + 1.2, Math.atan2(-1.6, 1.2) * 180 / Math.PI, -4); k.step(10);
    k.press('KeyE', 2);
    for (let i = 0; i < 6 && k.npc.state().busy; i++) { k.npc.finish(); k.npc.advance(); }
    k.npc.close();
    await follow('t10', 600);
    k.step(180); k.step(181);                       // the deer close-up plays out
    for (let i = 0; i < 80 && k.photo.state().blocked === 'scene'; i++) { ctx.loop.renderOnce(0); await nap(50); }
    k.photo.open();
    for (let i = 0; i < 20 && k.photo.state().blocked === 'dialog'; i++) k.step(60);
  }
  const t = k.photo.targets();
  const ricke = t.find((d) => d.id === 'reh.ricke')?.at, kitz = t.find((d) => d.id === 'reh.kitz')?.at;
  if (!ricke || !kitz) throw new Error('no deer at the stop');
  try { for (const a of k.animals.list()) k.animals.calm(a.id, 900); } catch {}
  const cx = (ricke.x + kitz.x) / 2, cz = (ricke.z + kitz.z) / 2, cy = (ricke.y + kitz.y) / 2;
  const dx = 727.4 - cx, dz = -751.5 - cz, len = Math.hypot(dx, dz), D = 6.5;
  const px = cx + (dx / len) * D, pz = cz + (dz / len) * D;
  ctx.player.setStance('crouch');
  k.teleport(px, pz, (Math.atan2(cx - px, pz - cz) * 180) / Math.PI, (Math.atan2(cy - ctx.world.heightAt(px, pz) - 1.05, D) * 180) / Math.PI);
  k.step(20);
  const opened = k.photo.open();
  k.photo.zoom(2);
  k.step(40);
  for (let i = 0; i < 40 && ctx.player.rig.fovScale !== 2; i++) ctx.loop.renderOnce(ctx.loop.dt);
  console.error('foto ' + JSON.stringify({ beat: beat(), animals: k.animals.list(), ricke, kitz, player: [ctx.player.position.x, ctx.player.position.y, ctx.player.position.z, c.heading()], judge: k.photo.judge('reh.ricke'), state: k.photo.state() }));
  if (!k.photo.state().open) throw new Error('viewfinder not open: ' + JSON.stringify(k.photo.state()) + ' opened=' + opened);
  c.markers(false);`),
    },
  ],
};
// the missing still D2: the same set-up at 2560 x 1440 (run as its own session, the page is new)
// The viewfinder is DOM: at a CSS viewport of 960 x 540 and device scale factor 2 its frame, clock
// and zoom buttons are twice as large in the picture (the 3D view is drawn at 1200 x 675, the
// tier's pixel-ratio cap, and scaled by the browser).
SESSIONS["usecases-foto"] = { title: "Use-case loop Fotografieren (viewfinder UI at 2x)", size: [1920, 1080], dsf: 2, shots: SESSIONS.usecases.shots.filter((x) => x.id === "uc-fotografieren") };
SESSIONS.usecases.shots = SESSIONS.usecases.shots.filter((x) => x.id !== "uc-fotografieren");
SESSIONS.d2 = { title: "Still D2: the phone's viewfinder with the deer, 2560 x 1440", size: [2560, 1440], dsf: 2, shots: [{ ...SESSIONS["usecases-foto"].shots[0], id: "d2-heute-foto", slot: "D2", type: "still", frames: 1, pre: 30, note: "D2: the phone's viewfinder with doe and fawn" }] };

// --- Trailer v2: more action. Each recipe sets its era and resets the kit. --------------------------
const V_BEGIN = `c.hook(null); c.grain(true); c.speed(2);`;
const tapper = `const tap = (code) => { ctx.input.simulate(code, true, true); cap.state.data.rel = code; cap.state.data.relAt = f; }; if (cap.state.data.rel && cap.state.data.relAt !== f) { ctx.input.simulate(cap.state.data.rel, false, true); cap.state.data.rel = null; }`;
SESSIONS.v2 = {
  title: "Trailer v2: flight, charge, lunge, bosses, banning, collapse, escape",
  size: [1920, 1080],
  shots: [
    { id: "v-flug", frames: 170, pre: 20, wait: 3000, note: "today: a wide flight over the November forest towards the plateau",
      setup: js(`${CLEAN}${V_BEGIN}
  try { k.people.clear(); } catch {}
  ${era("today", "tour")}
  k.teleport(1040, -1030, 75, 0); ctx.player.setFlying(true);
  c.camera([
    { f: 0,   eye: { x: 820, z: -935, h: 70 },  look: { x: 1216, z: -1114, h: 0 }, fov: 50 },
    { f: 170, eye: { x: 1000, z: -1015, h: 44 }, look: { x: 1216, z: -1114, h: 4 }, fov: 46, ease: 'linear' },
  ], { avatar: false, freeze: true });
  ${READY("today")}`) },
    { id: "v-pikeur", frames: 120, pre: 10, wait: 1500, note: "February 1793: the Pikeur and the pack come at the camera",
      setup: js(`${CLEAN}${V_BEGIN}
  ${era("1793-02")}${STAFF}
  k.teleport(1188, -1070, 250, 0);
  k.hunt.start({ x: 1188, z: -1070, radius: 200, intensity: 1, hounds: 5, pikeur: true, seed: 7 });
  k.hunt.freeze(true);
  k.hunt.placeInView(0, 34, 0, true);
  [[28, -9], [30, -4], [29, 5], [32, 10], [35, -1]].forEach(([d, a], i) => k.hunt.placeInView(i + 1, d, a, true));
  c.actions([{ f: 0, run: "k.hunt.freeze(false); k.hunt.setState('chasing');" }]);
  c.camera([
    { f: 0,   eye: { rel: 'player', back: 0.5, up: 0.7, right: 0.6 }, look: { rel: 'player', fwd: 30, up: 2.0 }, fov: 34 },
    { f: 120, eye: { rel: 'player', back: 0.5, up: 0.6, right: 0.6 }, look: { rel: 'player', fwd: 30, up: 1.6 }, fov: 40 },
  ], { avatar: false, freeze: true, heading: 250 });
  c.settle(30); c.markers(false);`) },
    { id: "v-lunge", frames: 110, pre: 6, wait: 1000, note: "the button: eyes in the fog, the pack runs at the lens",
      setup: js(`${CLEAN}${V_BEGIN}
  ${era("1793-02")}${STAFF}
  k.teleport(1452, -640, 330, 1);
  k.lantern.toggle(false);
  k.hunt.start({ x: 1452, z: -640, radius: 140, intensity: 1, hounds: 5, pikeur: false, seed: 3 });
  k.hunt.freeze(true);
  [[17, 0], [19, -7], [18, 8], [22, -3], [23, 5]].forEach(([d, a], i) => k.hunt.placeInView(i, d, a, true));
  c.actions([{ f: 28, run: "k.hunt.freeze(false); k.hunt.setState('chasing');" }]);
  c.camera([{ f: 0, eye: { rel: 'player', up: 0.55 }, look: { rel: 'player', fwd: 17, up: 0.6 }, fov: 36 }], { avatar: false, freeze: true, heading: 330 });
  c.settle(30); c.markers(false);`) },
    { id: "v-irrlicht", frames: 110, pre: 10, wait: 1000, note: "the Bannlicht bans a swarm of Irrlichter",
      setup: js(`${CLEAN}${V_BEGIN}
  ${era("1793-02")}${STAFF}
  k.teleport(1452, -640, 330, 1);
  k.lantern.refill(); k.lantern.toggle(true);
  k.combat.spawn('irrlicht', { count: 6, dist: 6, radius: 4, group: 'v.irr' });
  c.settle(60);
  c.actions([{ f: 24, tap: 'KeyG' }, { f: 60, tap: 'KeyG' }]);
  c.camera([
    { f: 0,   eye: { rel: 'player', back: 3.4, up: 1.3, right: -2.0 }, look: { rel: 'player', fwd: 5, up: 1.6 }, fov: 55 },
    { f: 110, eye: { rel: 'player', back: 2.8, up: 1.2, right: -1.6 }, look: { rel: 'player', fwd: 5, up: 1.8 }, fov: 55 },
  ], { heading: 330 });
  c.markers(false);`) },
    { id: "v-nebel", frames: 120, pre: 10, wait: 1500, note: "Nebellinge lunge at the spring, 1789 at dusk",
      setup: js(`${CLEAN}${V_BEGIN}
  ${era("1789", "dusk")}${STAFF}
  c.standFacing(1062.2, -838.3, 1058.5, -831.0, 0);
  k.combat.spawn('nebelling', { count: 3, dist: 4.5, radius: 2.5, group: 'v.nebel' });
  c.settle(50);
  c.actions([{ f: 4, run: "try { k.combat.windup('v.nebel', undefined, 0.3) } catch (e) {}" }, { f: 22, down: 'KeyD' }, { f: 24, tap: 'Space' }, { f: 40, up: 'KeyD' }, { f: 52, tap: 'KeyK' }, { f: 66, tap: 'KeyK' }, { f: 80, tap: 'KeyK' }]);
  const h = c.heading();
  c.camera([
    { f: 0,   eye: { rel: 'player', back: 4.4, up: 1.3, right: 3.0, heading: h }, look: { rel: 'player', fwd: 3, up: 1.2, heading: h }, fov: 55 },
    { f: 120, eye: { rel: 'player', back: 3.6, up: 1.1, right: 2.6, heading: h }, look: { rel: 'player', fwd: 3, up: 1.3, heading: h }, fov: 55 },
  ]);
  c.markers(false);`) },
    { id: "v-orbit", frames: 130, pre: 0, wait: 1500, note: "the Schuldbuch duel with the camera on an arc around it",
      setup: js(`${CLEAN}${V_BEGIN}
  ${era("1789", "dusk")}${STAFF}
  k.teleport(1275, -1247, 0, 2);
  k.lantern.refill(); k.lantern.toggle(true);
  window.__boss = k.combat.spawn('schuldbuch', { boss: true, dist: 9 });
  c.settle(200);
  ${BOSS_AT(4.5, 0)}
  try { k.combat.lock(window.__boss); } catch {}
  c.camera(c.orbit({ x: 1275, z: -1249 }, { r: 9.5, r2: 7.5, h: 1.4, h2: 2.4, from: 215, to: 120, frames: 130, fov: 52, lookH: 2.0 }), { freeze: false });
  k.combat.freeze(true); c.settle(30);
  c.state.data = {};
  c.hook((f, k, ctx, cap) => { ${tapper}
    if (f === 4) { k.combat.windup(window.__boss, undefined, 0.02); k.combat.freeze(false); }
    if (f === 24) cap.hold('KeyS', true);
    if (f === 26) tap('Space');
    if (f === 42) cap.hold('KeyS', false);
    if (f === 52) k.combat.freeze(true);
    if (f === 58) tap('KeyG');
    if (f === 76) { cap.hold('KeyW', true); cap.hold('KeyK', true); }
    if (f === 100) cap.hold('KeyW', false);
    if (f === 104) cap.hold('KeyK', false);
  });
  c.markers(false);`) },
    { id: "v-strohmann", frames: 110, pre: 0, wait: 2500, note: "crash-in on the Strohmann's flail ring in the burning court",
      setup: js(`${CLEAN}${V_BEGIN}
  ${era("1793-07")}${STAFF}
  k.fx.fire(false); k.fx.fire(true, { seconds: 300, clock: 175 }); k.fx.fireTime(175);
  try { k.fx.k3.phase('fire'); } catch {}
  ctx.state.mutable.flags['fire.hold'] = true;
  k.teleport(1206, -1120, 90, 4);
  window.__boss = k.combat.spawn('strohmann', { boss: true, dist: 12 });
  c.settle(190);
  ${BOSS_AT(6.5, 90)}
  k.combat.freeze(true); c.settle(10);
  c.state.data = {};
  c.hook((f, k, ctx, cap) => { ${tapper}
    if (f === 6) { k.combat.windup(window.__boss, undefined, 0.05); k.combat.freeze(false); }
    if (f === 34) cap.hold('KeyA', true);
    if (f === 36) tap('Space');
    if (f === 56) cap.hold('KeyA', false);
    if (f === 64) { cap.hold('KeyK', true); }
    if (f === 82) cap.hold('KeyK', false);
  });
  c.camera([
    { f: 0,  eye: { rel: 'player', back: 13, up: 4.5, right: 5, heading: 90 }, look: { rel: 'player', fwd: 4, up: 1.6, heading: 90 }, fov: 50 },
    { f: 32, eye: { rel: 'player', back: 4.2, up: 1.3, right: 2.8, heading: 90 }, look: { rel: 'player', fwd: 4, up: 2.2, heading: 90 }, fov: 58, ease: 'in' },
    { f: 110, eye: { rel: 'player', back: 3.6, up: 1.2, right: 3.4, heading: 90 }, look: { rel: 'player', fwd: 4, up: 2.4, heading: 90 }, fov: 58, ease: 'linear' },
  ].map((key) => ({ ...key, eye: c.fix(key.eye), look: c.fix(key.look) })));
  c.markers(false);`) },
    { id: "v-flucht", frames: 110, pre: 20, wait: 2500, note: "the escape run through the burning ballroom",
      setup: js(`${CLEAN}${V_BEGIN}
  ${era("1793-07")}${STAFF}
  k.fx.fire(false); k.fx.fire(true, { seconds: 300, clock: 150 }); ctx.state.mutable.flags['fire.hold'] = true;
  const hall = 'B01.2.og-festsaal';
  if (!k.interiors.enter(hall, { u: 0.92, v: 0.5, toU: 0, toV: 0.5, pitch: 2 })) throw new Error('Festsaal');
  c.settle(6);
  k.interiors.fire(hall, 'burning');
  for (let i = 0; i < 80; i++) ctx.loop.renderOnce(0.1);
  ctx.input.simulate('ShiftLeft', true, true);
  c.actions([{ f: -16, down: 'KeyW' }]);
  c.gameCamera(2.3);
  c.settle(6); c.markers(false);`) },
    { id: "v-einsturz", frames: 150, pre: 10, wait: 3000, note: "the fire as a time-lapse: floors catch, roofs fall (fire clock 150 to 300 in 5 s)",
      setup: js(`${CLEAN}${V_BEGIN}
  ${era("1793-07")}
  k.teleport(1130, -1090, 100, 0);
  k.fx.fire(false); k.fx.fire(true, { seconds: 300, clock: 150 }); ctx.state.mutable.flags['fire.hold'] = false;
  c.hook((f, k) => { try { k.fx.fireTime(150 + Math.max(0, f)); } catch (e) {} });
  c.camera([
    { f: 0,   eye: { x: 1096, z: -1060, h: 26 }, look: { x: 1262, z: -1124, h: 8 }, fov: 46 },
    { f: 150, eye: { x: 1110, z: -1070, h: 22 }, look: { x: 1262, z: -1124, h: 10 }, fov: 44, ease: 'linear' },
  ], { avatar: false, freeze: true });
  ${READY("1793-07")}`) },
    { id: "v-stein", frames: 150, pre: 0, wait: 2000, note: "2x slow motion: the Steinfresser's stomp, the roll, the Wuchthieb into the crust",
      setup: js(`${CLEAN}${V_BEGIN}
  ${era("1796")}${STAFF}
  k.teleport(500, -896, 300, 0);
  k.combat.spawn('steinfresser', { count: 2, dist: 4.5, radius: 1.5, group: 'v.stein' });
  c.settle(60);
  k.combat.freeze(true); c.settle(4);
  c.speed(1);
  c.state.data = {};
  c.hook((f, k, ctx, cap) => { ${tapper}
    if (f === 4) { k.combat.windup('v.stein', 'stampfen', 0.35); k.combat.freeze(false); }
    if (f === 30) cap.hold('KeyS', true);
    if (f === 33) tap('Space');
    if (f === 62) cap.hold('KeyS', false);
    if (f === 66) { cap.hold('KeyW', true); cap.hold('KeyK', true); }
    if (f === 104) cap.hold('KeyW', false);
    if (f === 112) cap.hold('KeyK', false);
  });
  c.camera([
    { f: 0,   eye: { rel: 'player', back: 5.5, up: 1.0, right: -4.2, heading: 300 }, look: { rel: 'player', fwd: 3, up: 1.0, heading: 300 }, fov: 48 },
    { f: 150, eye: { rel: 'player', back: 3.0, up: 0.8, right: -4.6, heading: 300 }, look: { rel: 'player', fwd: 3, up: 1.1, heading: 300 }, fov: 48, ease: 'linear' },
  ].map((key) => ({ ...key, eye: c.fix(key.eye), look: c.fix(key.look) })));
  c.markers(false);`) },
    { id: "v-brecher", frames: 150, pre: 0, wait: 2500, note: "the Steinbrecher in the ruined court: the throw and the dodge",
      setup: js(`${CLEAN}${V_BEGIN}
  ${era("1796")}${STAFF}
  k.teleport(1206, -1118, 90, 2);
  window.__boss = k.combat.spawn('steinbrecher', { boss: true, dist: 14 });
  c.settle(200);
  k.combat.freeze(true); c.settle(6);
  c.state.data = {};
  c.hook((f, k, ctx, cap) => { ${tapper}
    if (f === 4) { k.combat.windup(window.__boss, undefined, 0.05); k.combat.freeze(false); }
    if (f === 40) cap.hold('KeyD', true);
    if (f === 44) tap('Space');
    if (f === 66) cap.hold('KeyD', false);
    if (f === 90) { k.combat.freeze(true); k.combat.windup(window.__boss, undefined, 0.05); k.combat.freeze(false); }
    if (f === 124) { cap.hold('KeyA', true); }
    if (f === 127) tap('Space');
    if (f === 146) cap.hold('KeyA', false);
  });
  c.camera([
    { f: 0,   eye: { rel: 'player', back: 5.0, up: 1.0, right: -3.4, heading: 90 }, look: { rel: 'player', fwd: 9, up: 2.6, heading: 90 }, fov: 55 },
    { f: 150, eye: { rel: 'player', back: 4.0, up: 0.9, right: -3.8, heading: 90 }, look: { rel: 'player', fwd: 9, up: 2.8, heading: 90 }, fov: 55, ease: 'linear' },
  ].map((key) => ({ ...key, eye: c.fix(key.eye), look: c.fix(key.look) })));
  c.markers(false);`) },
    { id: "v-wirbel", frames: 100, pre: 0, wait: 1500, note: "the Wirbel through a ring of Gruslinge",
      setup: js(`${CLEAN}${V_BEGIN}
  ${era("1796")}${STAFF}
  k.teleport(520, -880, 300, 0);
  try { k.skills.all(); } catch {}
  k.combat.spawn('grusling', { count: 7, dist: 0.5, radius: 3.2, group: 'v.grus' });
  c.settle(50);
  c.state.data = {};
  c.hook((f, k, ctx, cap) => { ${tapper}
    if (f === 18) tap('KeyU');
    if (f === 50) tap('KeyK');
    if (f === 70) tap('KeyU');
  });
  c.camera(c.orbit({ x: 520, z: -880 }, { r: 7, r2: 5.5, h: 3.6, h2: 2.6, from: 150, to: 60, frames: 100, fov: 52, lookH: 1.0 }), { freeze: false });
  c.markers(false);`) },
  ],
};

// --- Trailer v3: the story shots (game v0.16.2) ----------------------------------------------------
// Probed and dropped: the departure of the wagons (the memory `clue.k2.fackeln` shows nothing from
// outside the court) and today's Orangerie (the game has no ruins today, only the wood).
// One locked camera above the avenue in every era (absolute heights from today's ground), so the
// edit can lay the palace of 1789 over today's wood and let 1796 sink back into it.
const GEIST = `(window.__geist ??= [{ f: 0, eye: c.point({ x: 1100, z: -1130, h: 54 }), look: c.point({ x: 1252, z: -1124, h: 8 }), fov: 46 }])`;
const geist = (id, e, extra, note) => ({ id, frames: 60, pre: 30, wait: 2500, note,
  setup: js(`${CLEAN}${V_BEGIN}
  try { k.people.clear(); } catch {}
  ${era(e, e === "today" ? "tour" : undefined)}
  k.teleport(1150, -1122, 92, -20);
  try { ctx.player.setFlying(${e === "today"}); } catch {}
  ${extra}
  c.camera(${GEIST}, { avatar: false, freeze: true });
  ${READY(e)}`) });
// A story person seen from the front: the camera stands `dist` m from them on compass bearing `from`.
const PORTRAIT = (npc, from, d0, d1, frames) => `
  { const h = c.npcPos('${npc}'); const a = ${from} * Math.PI / 180; const dx = Math.sin(a), dz = -Math.cos(a);
    try { k.npc.setYaw('${npc}', ${from} - 18); } catch (e) { console.error('yaw ' + e.message); }
    c.camera([
      { f: 0, eye: { x: h.x + dx * ${d0}, y: h.y + 1.5, z: h.z + dz * ${d0} }, look: { x: h.x, y: h.y + 1.4, z: h.z }, fov: 30 },
      { f: ${frames}, eye: { x: h.x + dx * ${d1}, y: h.y + 1.48, z: h.z + dz * ${d1} }, look: { x: h.x, y: h.y + 1.42, z: h.z }, fov: 30, ease: 'linear' },
    ], { avatar: false, freeze: true }); }`;
SESSIONS.v3 = {
  title: "Trailer v3: the palace over the wood, Hanne twice, Jost and the hounds, the departure, the Quaderwurf",
  size: [1920, 1080],
  shots: [
    geist("w-geist-heute", "today", "", "today: the wood over the plateau, locked"),
    geist("w-geist-plan", "today", "k.tools.plans('conf'); for (let i = 0; i < 40; i++) ctx.loop.renderOnce(0.05);", "today with the game's Konfidenzansicht, same camera"),
    geist("w-geist-1789", "1789", "", "1789, same camera"),
    geist("w-geist-feuer", "1793-07", "k.fx.fire(false); k.fx.fire(true, { seconds: 300, clock: 175 }); ctx.state.mutable.flags['fire.hold'] = true;", "the fire, same camera"),
    geist("w-geist-1796", "1796", "", "1796, same camera"),
    geist("w-geist-winter", "1793-02", "try { k.scenery.windows('KB-B01', true); } catch {}", "February 1793, the windows lit, same camera"),
    { id: "w-trog", frames: 110, pre: 30, wait: 2000, note: "today: the trough of the spring, the glint in the water; slow push",
      setup: js(`${CLEAN}${V_BEGIN}
  try { k.people.clear(); } catch {}
  ${era("today", "tour")}
  k.teleport(1062.2, -838.3, 330, -10);
  c.camera([
    { f: 0,   eye: { x: 1060.6, z: -834.4, h: 1.6 }, look: { x: 1058.9, z: -831.2, h: 0.55 }, fov: 40 },
    { f: 110, eye: { x: 1060.0, z: -833.3, h: 1.4 }, look: { x: 1058.9, z: -831.2, h: 0.5 }, fov: 38, ease: 'linear' },
  ], { avatar: false, freeze: true });
  ${READY("today")}`) },
    { id: "w-hanne-89", frames: 90, pre: 30, wait: 2000, note: "1789: Hanne in the Ehrenhof, from the front, the palace behind her (at the building site the scaffold blocks every front view)",
      setup: js(`${CLEAN}${V_BEGIN}
  ${era("1789")}
  k.teleport(1196, -1112, 90, 0);
  try { k.npc.despawn('hanne'); } catch {}
  k.npc.spawn({ npc: 'hanne', x: 1206, z: -1115, era: '1789', yaw: 270, look: 'solid' });
  c.settle(30);
  ${PORTRAIT("hanne", 262, 3.0, 2.3, 90)}
  ${READY("1789")}`) },
    { id: "w-hanne-93", frames: 90, pre: 20, wait: 2500, note: "28 July 1793: Hanne in the burning Festsaal, the same framing",
      setup: js(`${CLEAN}${V_BEGIN}
  try { k.story.start('Gast'); } catch {}
  k.story.goto('k3', 'k3_4'); k.story.flush();
  ${era("1793-07")}
  k.fx.fire(false); k.fx.fire(true, { seconds: 300, clock: 120 }); ctx.state.mutable.flags['fire.hold'] = true;
  const hall = 'B01.2.og-festsaal';
  if (!k.interiors.enter(hall, { u: 0.08, v: 0.5, toU: 1, toV: 0.5, pitch: 4 })) throw new Error('could not enter the Festsaal');
  c.settle(6);
  k.interiors.fire(hall, 'burning');
  for (const r of k.interiors.list()) if (r.building === 'KB-B01' && r.storey === 2 && r.roomId !== hall) k.interiors.fire(r.id, 'smoke');
  for (let i = 0; i < 80; i++) ctx.loop.renderOnce(0.1);
  { const h = c.npcPos('hanne'), p = ctx.player.position; const from = c.bearing(h.x, h.z, p.x, p.z);
    console.log('hanne ' + JSON.stringify(h) + ' bearing ' + from);
    const a = from * Math.PI / 180, dx = Math.sin(a), dz = -Math.cos(a);
    try { k.npc.setYaw('hanne', from - 18); } catch (e) { console.error('yaw ' + e.message); }
    c.camera([
      { f: 0, eye: { x: h.x + dx * 3.0, y: h.y + 1.5, z: h.z + dz * 3.0 }, look: { x: h.x, y: h.y + 1.4, z: h.z }, fov: 30 },
      { f: 90, eye: { x: h.x + dx * 2.3, y: h.y + 1.48, z: h.z + dz * 2.3 }, look: { x: h.x, y: h.y + 1.42, z: h.z }, fov: 30, ease: 'linear' },
    ], { avatar: false, freeze: true }); }
  c.settle(10); c.markers(false);`) },
    { id: "w-jost-89", frames: 80, pre: 30, wait: 2000, note: "1789: Jost, the kennel boy, at the Zwinger; from below the brim of his cap, the dog houses behind him",
      setup: js(`${CLEAN}${V_BEGIN}
  ${era("1789")}
  k.teleport(1170, -1568, 100, 0);
  try { k.npc.despawn('jost'); } catch {}
  k.npc.spawn({ npc: 'jost', x: 1177, z: -1571, era: '1789', yaw: 215, look: 'solid' });
  c.settle(30);
  { const h = c.npcPos('jost'); const a = 215 * Math.PI / 180; const dx = Math.sin(a), dz = -Math.cos(a);
    try { k.npc.setYaw('jost', 215 - 22); } catch (e) { console.error('yaw ' + e.message); }
    c.camera([
      { f: 0,  eye: { x: h.x + dx * 2.7, y: h.y + 1.0, z: h.z + dz * 2.7 }, look: { x: h.x, y: h.y + 1.28, z: h.z }, fov: 30 },
      { f: 80, eye: { x: h.x + dx * 2.2, y: h.y + 1.0, z: h.z + dz * 2.2 }, look: { x: h.x, y: h.y + 1.3, z: h.z }, fov: 30, ease: 'linear' },
    ], { avatar: false, freeze: true }); }
  ${READY("1789")}`) },
    { id: "w-zwinger", frames: 190, pre: 20, wait: 2500, note: "28 July 1793: Jost opens the kennel, real hounds run out past the camera",
      setup: js(`${CLEAN}${V_BEGIN}
  try { k.story.start('Gast'); } catch {}
  k.story.goto('k3', 'k3_8'); k.story.flush();
  ${era("1793-07")}
  k.fx.fire(false); k.fx.fire(true, { seconds: 300, clock: 175 }); ctx.state.mutable.flags['fire.hold'] = true;
  k.teleport(1259.5, -1587, 320, 0);
  c.settle(90);
  console.log('hunt ' + JSON.stringify(k.hunt.state()?.mode ?? k.hunt.state()) + ' npcs ' + JSON.stringify(k.npc.list().map((n) => [n.npc, Math.round(n.x), Math.round(n.z), n.visible])));
  c.state.data = {};
  c.hook((f, k, ctx) => { if (f === 24) ctx.events.emit('story:cue', { id: 'hunt:release' }); });
  c.camera([
    { f: 0,   eye: { x: 1258.2, z: -1586.2, h: 0.8 }, look: { x: 1252.5, z: -1577.5, h: 1.1 }, fov: 44 },
    { f: 190, eye: { x: 1258.8, z: -1587.2, h: 0.75 }, look: { x: 1253, z: -1578.5, h: 1.1 }, fov: 44, ease: 'linear' },
  ], { avatar: false, freeze: true });
  c.markers(false);`) },
    { id: "w-brecher", frames: 230, pre: 0, wait: 2500, note: "1796, 2x slow motion: the Steinbrecher's Quaderwurf across the frame, the roll under it",
      setup: js(`${CLEAN}${V_BEGIN}
  ${era("1796")}${STAFF}
  k.teleport(1206, -1118, 90, 2);
  window.__boss = k.combat.spawn('steinbrecher', { boss: true, dist: 14 });
  c.settle(200);
  k.combat.freeze(true); c.settle(6);
  c.speed(1);
  c.state.data = {};
  c.hook((f, k, ctx, cap) => { ${tapper}
    if (f === 4) { k.combat.windup(window.__boss, 'quaderwurf', 0.25); k.combat.freeze(false); }
    if (f === 78) cap.hold('KeyD', true);
    if (f === 84) tap('Space');
    if (f === 130) cap.hold('KeyD', false);
  });
  c.camera([
    { f: 0,   eye: { rel: 'player', fwd: 6.0, up: 1.3, right: 12.5, heading: 90 }, look: { rel: 'player', fwd: 7.5, up: 2.4, heading: 90 }, fov: 50 },
    { f: 230, eye: { rel: 'player', fwd: 5.0, up: 1.2, right: 11.0, heading: 90 }, look: { rel: 'player', fwd: 7.0, up: 2.4, heading: 90 }, fov: 50, ease: 'linear' },
  ].map((key) => ({ ...key, eye: c.fix(key.eye), look: c.fix(key.look) })));
  c.markers(false);`) },
  ],
};

// --- The probe: every recipe once, small and short, to find what does not behave as read ----------
SESSIONS.probe = {
  title: "Probe: every recipe at 640x360, 6 frames each (first thing to run in phase 2)",
  size: [640, 360],
  shots: Object.entries(SESSIONS)
    .filter(([n]) => !["probe", "usecases", "usecases-foto", "d2", "v2", "v3"].includes(n))
    .flatMap(([, s]) => s.shots)
    .map((s) => ({ ...s, type: undefined, frames: Math.min(6, s.frames), pre: Math.min(s.pre ?? 0, 10), wait: Math.min(s.wait ?? 0, 500) })),
};

export const shotIndex = Object.fromEntries(Object.entries(SESSIONS).flatMap(([n, s]) => s.shots.map((x) => [x.id, n])));
