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
  c.releaseAll(); c.gameCamera();`;
const STAFF = `
  k.progression.grant('item.stab.esche', 1, true); k.progression.equip('item.stab.esche');
  try { k.progression.level(6, true); } catch {}
  k.combat.god(true);`;
const era = (e, look) => `
  k.setEra('${e}');${look ? ` try { k.story.look('${look}', '${e}'); } catch {}` : ""}
  c.settle(8);`;
const READY = (e) => `
  c.settle(40); await c.ready('${e}'); c.markers(false);`;

// The fixed view of the palace front (avenue, looking east): the era flashes and stills O/J share it.
const FRONT = `[{ f: 0, eye: { x: 1138, z: -1120, h: 1.7 }, look: { x: 1262, z: -1124, h: 9 }, fov: 46 }]`;

// The tour group on the forest leg. VERIFY: kq.walk.demo spawns guide + 14 at the car park and walks
// with a leash (the guide waits when the player is > 25 m away); snap() needs the group name.
const TOUR = (stop, to) => `
  k.setEra('today'); try { k.story.look('tour', 'today'); } catch {}
  k.walk.demo({ to: '${to}', speed: 1.9 });
  c.settle(30);
  const grp = k.walk.groups()[0];
  if (grp) k.walk.snap(grp.group, '${stop}');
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
  c.actions([{ f: 40, tap: 'KeyC' }]);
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
  c.standFacing(1059.3, -833.1, 1216, -1114, 2);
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
  c.standFacing(1059.3, -833.1, 1216, -1114, 2);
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
  c.standFacing(1186, -1115, 1262, -1124, 4);
  c.actions([{ f: -20, down: 'KeyW' }]);
  c.camera([
    { f: 0,   eye: { rel: 'player', back: 4.2, up: 0.9, right: -1.2 }, look: { x: 1262, z: -1124, h: 10 }, fov: 55 },
    { f: 140, eye: { rel: 'player', back: 3.4, up: 0.8, right: -0.6 }, look: { x: 1262, z: -1124, h: 12 }, fov: 55, ease: 'linear' },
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
  k.teleport(1452, -640, 330, 1);
  k.lantern.toggle(true);
  k.hunt.start({ x: 1452, z: -640, radius: 140, intensity: 0.5, hounds: 6, pikeur: false, seed: 3 });
  k.hunt.freeze(true);
  [[16, -18], [18, -6], [17, 6], [21, 14], [24, -12], [26, 2]].forEach(([d, a], i) => k.hunt.placeInView(i, d, a));
  c.actions([{ f: 30, run: "k.lantern.toggle(false)" }, { f: 34, tap: 'KeyC' }, { f: 50, run: "k.hunt.freeze(false)" }]);
  c.camera([
    { f: 0,   eye: { rel: 'player', back: 2.4, up: 1.5, right: 0.9 }, look: { rel: 'player', fwd: 18, up: 0.7 }, fov: 32 },
    { f: 140, eye: { rel: 'player', back: 2.1, up: 1.2, right: 0.9 }, look: { rel: 'player', fwd: 18, up: 0.7 }, fov: 30 },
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
  ctx.input.simulate('KeyC', true, true); c.settle(2); ctx.input.simulate('KeyC', false, true);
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
  ctx.input.simulate('KeyC', true, true); c.settle(2); ctx.input.simulate('KeyC', false, true);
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
  ctx.input.simulate('KeyC', true, true); c.settle(2); ctx.input.simulate('KeyC', false, true);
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

// --- The probe: every recipe once, small and short, to find what does not behave as read ----------
SESSIONS.probe = {
  title: "Probe: every recipe at 640x360, 6 frames each (first thing to run in phase 2)",
  size: [640, 360],
  shots: Object.entries(SESSIONS)
    .filter(([n]) => n !== "probe")
    .flatMap(([, s]) => s.shots)
    .map((s) => ({ ...s, type: undefined, frames: Math.min(6, s.frames), pre: Math.min(s.pre ?? 0, 10), wait: Math.min(s.wait ?? 0, 500) })),
};

export const shotIndex = Object.fromEntries(Object.entries(SESSIONS).flatMap(([n, s]) => s.shots.map((x) => [x.id, n])));
