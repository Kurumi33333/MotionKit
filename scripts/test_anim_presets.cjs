// Animation preset gate: the registered preset, the shared runtime table, the shelf live demo
// and the rendered chapter header must agree. Checks are pure node maths (no screenshots).
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
const read = rel => fs.readFileSync(path.join(root, rel), "utf8");
const json = rel => JSON.parse(read(rel));

const tokens = json("runtime/tokens.json");
const manifest = json("brand/theoryu.tokens.json");
const animationRegistry = json("animation-registry.json");
const template = read("preview/template.html");
const componentsSrc = read("runtime/components.js");
const geometrySrc = read("runtime/geometry.js");

const near = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;

// ---- Load the real geometry + components runtime with spy drawing calls. ----
function loadRuntime() {
  const calls = [], ops = [];
  const ctx = {
    TOKENS: tokens, ink: tokens.colors.ink, paper: tokens.colors.paper, aqua: tokens.colors.aqua,
    blue: tokens.colors.blue, dim: tokens.colors.dim, white: tokens.colors.white,
    poly: () => {},
    serifMetrics: (value, size) => ({ width: Array.from(String(value)).length * size * 0.92 }),
    c: {
      save() {}, restore() {},
      translate(x, y) { ops.push(["translate", x, y]); },
      rotate(a) { ops.push(["rotate", a]); },
      scale(x, y) { ops.push(["scale", x, y]); }
    },
    JOB: {
      title: "生图如何变成像素网格",
      chapters: ["输入提示", "去噪成形", "解码展开", "像素网格", "每格一色"].map(zh => ({ zh }))
    },
    text: (s, x, y, size, col, weight, align, serif) => calls.push({ s, x, y, size, align })
  };
  const api = vm.runInNewContext(geometrySrc + "\n" + componentsSrc + "\n({PLATE_ENTRANCE, plateCN, QUAD_GEOMETRY})", ctx);
  return { api, ctx, calls, ops };
}
const { api, ctx, calls, ops } = loadRuntime();
const P = api.PLATE_ENTRANCE;
const plateLimits = manifest.geometry.titlePlate;

// ---- G1: single source. The step table lives only in the runtime; the shelf demo calls it. ----
const animRegion = template.slice(template.indexOf("const ANIM_DEMOS="), template.indexOf("function parseAnim("));
assert(animRegion.includes("PLATE_ENTRANCE.state("), "plate preset demo must read PLATE_ENTRANCE.state");
assert(animRegion.includes("PLATE_ENTRANCE.count("), "plate preset demo must read PLATE_ENTRANCE.count");
assert(animRegion.includes("PLATE_ENTRANCE.exitIndex("), "plate preset demo must read PLATE_ENTRANCE.exitIndex");
assert(!/const\s+STEPS\s*=/.test(animRegion), "plate preset demo must not copy the step table");
assert(!/steps\s*:\s*\[\[/.test(template), "preview/template.html must not hardcode a plate step table");
assert(!/PLATE_STEPS/.test(componentsSrc), "legacy PLATE_STEPS table must be gone from runtime/components.js");
assert.equal((componentsSrc.match(/PLATE_ENTRANCE\s*=\s*\{/g) || []).length, 1, "runtime must define PLATE_ENTRANCE once");
assert(componentsSrc.includes("PLATE_ENTRANCE.state(index)") && componentsSrc.includes("PLATE_ENTRANCE.count(s.length,index)"), "plateCN must use the shared entrance table");
assert(componentsSrc.includes("PLATE_ENTRANCE.exitIndex(exit*PLATE_ENTRANCE.fps)"), "plateCN exit must use the shared reverse index");
assert(/plateCN\(ch\.zh,50,159,32,age-PLATE_ENTRANCE\.delay,exit\)/.test(componentsSrc), "header must use PLATE_ENTRANCE.delay, not a literal offset");
for (const file of ["runtime/geometry.js", "runtime/typography.js", "scripts/shelf.cjs"]) {
  assert(!/steps\s*:\s*\[\[\s*-?\d/.test(read(file)), "plate step table duplicated in " + file);
}

// ---- G2: registry spec and runtime constants match frame for frame. ----
const platePreset = animationRegistry.animations.find(a => a.key === "plate_stepped_entrance");
assert(platePreset && platePreset.api === "plateCN", "plate_stepped_entrance must register api plateCN");
const spec = platePreset.spec;
assert.equal(P.fps, tokens.motion.typeFPS, "runtime plate clock must be tokens.motion.typeFPS");
assert.equal(spec.fps, P.fps, "registry fps must equal runtime PLATE_ENTRANCE.fps");
assert.equal(spec.frames, P.frames, "registry frames must equal runtime PLATE_ENTRANCE.frames");
assert.equal(spec.textFrames, P.frames, "registry textFrames must equal runtime reveal frames");
assert.equal(spec.exitFrames, P.exitFrames, "registry exitFrames must equal runtime PLATE_ENTRANCE.exitFrames");
assert.equal(spec.delay, P.delay, "registry delay must equal runtime PLATE_ENTRANCE.delay");
assert.equal(JSON.stringify(spec.variants), JSON.stringify(Array.from(P.variants)), "registry variants must equal geometry preset keys");
assert.equal(JSON.stringify(Array.from(P.variants)), JSON.stringify(Object.keys(api.QUAD_GEOMETRY.presets)), "runtime variants must come from QUAD_GEOMETRY.presets");
assert.equal(P.steps.length, P.frames, "step table length must equal frames");
assert(P.steps.every(row => Array.isArray(row) && row.length === 4 && row.every(Number.isFinite)), "each step row is [dx, dy, scale, rotationDeg]");
assert(Number.isFinite(P.delay) && P.delay >= 0, "delay must be a non-negative number");
const textPreset = animationRegistry.animations.find(a => a.key === "text_stepped_entrance");
assert.equal(textPreset.spec.frames, tokens.motion.typeEnterPoses.length, "text preset frames must equal typeEnterPoses length");
assert.equal(textPreset.spec.exitFrames, tokens.motion.typeExitPoses.length, "text preset exitFrames must equal typeExitPoses length");
const enterEnd = P.delay + (P.frames - 1) / P.fps;
const textEnd = (tokens.motion.typeEnterPoses.length - 1) / tokens.motion.typeFPS;
assert(enterEnd <= textEnd + 1e-9, "plate entrance (" + enterEnd.toFixed(3) + "s) must settle by the time the stepped title rests (" + textEnd.toFixed(3) + "s)");
assert.equal(P.count(4, P.frames - 1), 4, "reveal must show the whole title on the last frame");
assert.equal(P.count(4, 0), 1, "reveal must start with one glyph");

// ---- G3: monotonic settle, exact reverse exit, and no collision with the English title. ----
const states = Array.from({ length: P.frames }, (_, i) => P.state(i));
assert(states[0].dx < 0 && states[0].dy > 0 && states[0].rot < 0 && states[0].scale < 1, "entrance must start below-left, tilted back and smaller");
for (let i = 1; i < P.frames; i++) {
  const prev = states[i - 1], cur = states[i];
  assert(cur.dx > prev.dx && cur.dy < prev.dy, "offset must converge monotonically on frame " + i);
  assert(cur.scale > prev.scale && cur.scale <= 1, "scale must grow monotonically on frame " + i);
  assert(Math.abs(cur.rot) < Math.abs(prev.rot) && cur.rot <= 0, "rotation must settle monotonically on frame " + i);
  assert(cur.phase > prev.phase && cur.phase <= 1, "geometry phase must step forward with the transform frame " + i);
}
const rest = states[P.frames - 1];
assert(rest.dx === 0 && rest.dy === 0 && rest.scale === 1 && rest.rot === 0 && rest.phase === 1, "last frame must be the resting pose");
const exitIndices = Array.from({ length: P.exitFrames }, (_, k) => P.exitIndex(k));
assert.equal(JSON.stringify(exitIndices), JSON.stringify(Array.from({ length: P.exitFrames }, (_, k) => P.frames - 2 - k)), "exit must walk the entry frames in reverse");
const exitStates = exitIndices.map(i => P.state(i));
assert.equal(JSON.stringify(exitStates), JSON.stringify(states.slice(0, P.exitFrames).reverse()), "exit states must replay entry frames in reverse");
for (let k = 1; k < exitStates.length; k++) assert(exitStates[k].phase < exitStates[k - 1].phase, "exit phase must step backwards");

function plateBox(w, st) {
  const x = 50 - 15, y = 159 - 41, h = 76, cx = x + w / 2, cy = y + h / 2;
  const tx = cx + st.dx * w / 300, ty = cy + st.dy * h / 76, r = st.rot * Math.PI / 180, cs = Math.cos(r), sn = Math.sin(r);
  const xs = [], ys = [];
  for (const [px, py] of [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]) {
    const dx = (px - cx) * st.scale, dy = (py - cy) * st.scale;
    xs.push(tx + dx * cs - dy * sn); ys.push(ty + dx * sn + dy * cs);
  }
  return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
}
const EN_BASELINE = 113, MIN_GAP = 4;
for (const w of [120, 76 * plateLimits.maxWidthRatio]) {
  for (const st of [...states, ...exitStates]) {
    const box = plateBox(w, st);
    assert(box.top >= EN_BASELINE + MIN_GAP, "plate top " + box.top.toFixed(1) + " overlaps the English title bottom " + EN_BASELINE);
    assert(box.left >= 0 && box.right <= 700, "plate leaves its header zone (left " + box.left.toFixed(1) + ", right " + box.right.toFixed(1) + ")");
  }
}

// ---- G4: glyph reveal is left-anchored on the full title; text box stays still between steps. ----
const title = "输入提示";
const run = (age, exit = -1) => { calls.length = 0; ops.length = 0; api.plateCN(title, 50, 159, 32, age, exit); return { calls: calls.slice(), ops: ops.slice() }; };
const measuredAtSize = Array.from(title).length * 32 * 0.92;
const wPlate = Math.max(120, Math.min((measuredAtSize + 28) * 1.5, 76 * plateLimits.maxWidthRatio));
const family = api.QUAD_GEOMETRY.choose(ctx.JOB.title, 0);
const restSafe = api.QUAD_GEOMETRY.layout(family, 1, 35, 118, wPlate, 76, { stagger: true, stepped: true }).safe;
const entryRuns = states.map((_, i) => run((i + 0.5) / P.fps));
const entryCounts = entryRuns.map(r => r.calls[0] && r.calls[0].s.length);
const entryExpected = Array.from({ length: P.frames }, (_, i) => P.count(title.length, i));
assert.equal(JSON.stringify(entryCounts), JSON.stringify(entryExpected), "entry reveal count must follow PLATE_ENTRANCE.count");
assert.equal(entryCounts[0], 1, "entry reveal must start with one glyph");
assert.equal(entryCounts[P.frames - 1], title.length, "entry reveal must finish on the last frame");
assert.equal(entryCounts[P.frames - 2], title.length, "title must be complete one frame before rest so the reverse exit starts full");
for (let i = 1; i < entryCounts.length; i++) assert(entryCounts[i] >= entryCounts[i - 1], "entry reveal must not drop glyphs");
for (let i = 0; i < entryRuns.length; i++) {
  const call = entryRuns[i].calls[0];
  assert(call && call.s === title.slice(0, P.count(title.length, i)), "frame " + i + " must draw the anchored prefix");
  assert.equal(call.align, "left", "glyph reveal must be left-anchored, not re-centred every frame");
  assert(near(call.x, restSafe[0] + (restSafe[2] - restSafe[0]) / 2 - measuredAtSize * (call.size / 32) / 2), "glyph origin must sit on the full title left edge");
  assert(near(call.x, entryRuns[0].calls[0].x) && near(call.y, entryRuns[0].calls[0].y) && near(call.size, entryRuns[0].calls[0].size), "text box must not move or resize between steps");
  const st = states[i], w = wPlate, cx = 35 + w / 2, cy = 156;
  assert(near(entryRuns[i].ops[1][1], st.rot * Math.PI / 180) && near(entryRuns[i].ops[2][1], st.scale), "plate transform must follow state " + i);
  assert(near(entryRuns[i].ops[0][1], cx + st.dx * w / 300) && near(entryRuns[i].ops[0][2], cy + st.dy * 76 / 76), "plate offset must follow state " + i);
}
const exitRuns = Array.from({ length: P.exitFrames }, (_, k) => run((k + 0.5) / P.fps, (k + 0.5) / P.fps));
const exitCounts = exitRuns.map(r => r.calls[0] && r.calls[0].s.length);
assert.equal(JSON.stringify(exitCounts), JSON.stringify(exitIndices.map(i => P.count(title.length, i))), "exit reveal must replay the entry frames in reverse");
assert.equal(exitCounts[0], title.length, "exit must start with the full title (no glyph drop on the first exit frame)");
assert(exitRuns.every(r => r.calls[0] && r.calls[0].align === "left" && near(r.calls[0].x, entryRuns[0].calls[0].x)), "exit text must keep the same left anchor");
assert.equal(run(0.5, P.exitFrames / P.fps).calls.length, 0, "plate must be gone once the exit frames finish");
assert.equal(run(-0.01).calls.length, 0, "plate must stay hidden before its entrance starts");

// ---- G5: the render gate verifies the built artifact against the source contract. ----
const contract = require("./anim_contract.cjs");
assert.equal(contract.plate.fps, P.fps, "anim_contract fps drift");
assert.equal(contract.plate.frames, P.frames, "anim_contract frames drift");
assert.equal(contract.plate.exitFrames, P.exitFrames, "anim_contract exitFrames drift");
assert.equal(contract.plate.delay, P.delay, "anim_contract delay drift");
assert.equal(JSON.stringify(contract.plate.variants), JSON.stringify(Array.from(P.variants)), "anim_contract variants drift");
assert.equal(JSON.stringify(contract.plate.steps), JSON.stringify(P.steps), "anim_contract steps drift");
assert.equal(JSON.stringify(contract.plate.states), JSON.stringify(states.map(s => ({ dx: s.dx, dy: s.dy, scale: s.scale, rot: s.rot, phase: s.phase }))), "anim_contract states drift");
assert.equal(JSON.stringify(contract.plate.counts), JSON.stringify(Array.from({ length: P.frames }, (_, i) => P.count(4, i))), "anim_contract counts drift");
assert.equal(JSON.stringify(contract.plate.exitIndices), JSON.stringify(exitIndices), "anim_contract exitIndices drift");
const renderSrc = read("scripts/render.py");
assert(renderSrc.includes("brand/theoryu.tokens.json"), "render.py must load the brand manifest for gate limits");
assert(!/typo\s*=\s*page\.evaluate/.test(renderSrc), "render.py must not read gate limits from the built artifact");
assert(renderSrc.includes("scripts/anim_contract.cjs"), "render.py must load the source runtime contract");
assert(renderSrc.includes("artifact['tokens']==runtime_tokens"), "render.py must compare artifact TOKENS with runtime/tokens.json");
assert(renderSrc.includes("Artifact PLATE_ENTRANCE") && renderSrc.includes("math.isclose"), "render.py must compare artifact PLATE_ENTRANCE and curve samples");
console.log("PASS animation presets: single-source table, registry sync, monotonic safe entrance, reverse exit, stable anchored reveal");
