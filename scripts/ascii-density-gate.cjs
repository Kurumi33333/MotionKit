#!/usr/bin/env node
// Hard gate for the ASCII 3D background preset (DECK). Two layers:
//   1) glyph-field metrics (density, structure, motion, loop closure)
//   2) scene self-check (composition, spatial channels, spring curve, continuity)
// Sparse, static, off-composition or hard-cut fields are BLOCK.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'runtime/ascii-art.js'), 'utf8');
const sandbox = { W: 960, H: 720, TOKENS: { colors: {} }, c: null, rect() {} };
const ASCII_ART = vm.runInNewContext(source + '\n;ASCII_ART', sandbox);
const LIMITS = ASCII_ART.LIMITS;
const SCENE_LIMITS = ASCII_ART.SCENE_LIMITS;
function auditGrid(rows) {
  const chars = rows.map(row => typeof row === 'string' ? Array.from(row) : row.slice());
  if (!chars.length || !chars[0].length || chars.some(row => row.length !== chars[0].length)) return { status: 'BLOCK', issues: [{ code: 'ASCII_INVALID_GRID', message: 'ASCII grid must be a non-empty rectangular character matrix.' }] };
  const metrics = ASCII_ART.measure({ chars, cols: chars[0].length, rows: chars.length });
  const issues = [];
  for (const key of ['coverage', 'focalCoverage', 'maxWindowCoverage', 'largestCluster', 'uniqueGlyphs']) {
    if (metrics[key] < LIMITS[key]) issues.push({ code: key === 'coverage' ? 'ASCII_LOW_DENSITY' : 'ASCII_' + key.replace(/[A-Z]/g, m => '_' + m.toUpperCase()).toUpperCase(), metric: key, value: metrics[key], min: LIMITS[key] });
  }
  return { status: issues.length ? 'BLOCK' : 'PASS', issues, metrics };
}
// separating-axis gap between two card OBBs (8 corners each, local frame):
// positive = air between the cards, negative = penetration depth
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit3 = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
function boxSeparation(ca, cb) {
  const frameOf = c => {
    const centre = [0, 1, 2].map(k => c.reduce((s, p) => s + p[k], 0) / 8);
    const ex = sub3(c[1], c[0]), ey = sub3(c[3], c[0]), ez = sub3(c[4], c[0]);
    return { c: centre, e: [unit3(ex), unit3(ey), unit3(ez)], h: [Math.hypot(...ex) / 2, Math.hypot(...ey) / 2, Math.hypot(...ez) / 2] };
  };
  const A = frameOf(ca), B = frameOf(cb);
  const d = sub3(B.c, A.c);
  const axes = [...A.e, ...B.e];
  for (const a of A.e) for (const b of B.e) {
    const cr = cross3(a, b);
    if (Math.hypot(cr[0], cr[1], cr[2]) > 1e-6) axes.push(unit3(cr));
  }
  let best = -Infinity;
  for (const ax of axes) {
    let rA = 0, rB = 0;
    for (let i = 0; i < 3; i++) {
      rA += A.h[i] * Math.abs(dot3(A.e[i], ax));
      rB += B.h[i] * Math.abs(dot3(B.e[i], ax));
    }
    best = Math.max(best, Math.abs(dot3(d, ax)) - rA - rB);
  }
  return best;
}
function bbox(frame) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let r = 0; r < frame.rows; r++) for (let q = 0; q < frame.cols; q++) if (frame.chars[r][q] !== ' ') { if (q < x0) x0 = q; if (q > x1) x1 = q; if (r < y0) y0 = r; if (r > y1) y1 = r; }
  return { cx: ((x0 + x1) / 2) / frame.cols, height: (y1 - y0 + 1) / frame.rows, x0, x1, y0, y1 };
}
function auditScene() {
  const issues = [], values = {};
  const g0 = ASCII_ART.grid(0), g12 = ASCII_ART.grid(12);
  values.loopDifference = ASCII_ART.difference(g0, g12);
  if (values.loopDifference > 1e-9) issues.push({ code: 'ASCII_LOOP_BREAK', value: values.loopDifference, max: 0 });
  const b = bbox(g0);
  values.centroidX = b.cx; values.fanHeight = b.height;
  if (b.cx > SCENE_LIMITS.centroidXMax) issues.push({ code: 'ASCII_NOT_LEFT_BIASED', metric: 'centroidX', value: b.cx, max: SCENE_LIMITS.centroidXMax });
  if (b.height < SCENE_LIMITS.fanHeightMin) issues.push({ code: 'ASCII_SUBJECT_TOO_SMALL', metric: 'fanHeight', value: b.height, min: SCENE_LIMITS.fanHeightMin });

  let zoomMin = Infinity, zoomMax = -Infinity, camZMin = Infinity, camZMax = -Infinity;
  let prev = ASCII_ART.probe(0), maxCamDelta = 0, maxCardDelta = 0;
  for (let k = 1; k <= 720; k++) {
    const t = k / 60, p = ASCII_ART.probe(t % 12);
    if (p.zoom < zoomMin) zoomMin = p.zoom;
    if (p.zoom > zoomMax) zoomMax = p.zoom;
    if (p.cam[2] < camZMin) camZMin = p.cam[2];
    if (p.cam[2] > camZMax) camZMax = p.cam[2];
    maxCamDelta = Math.max(maxCamDelta, Math.hypot(p.cam[0] - prev.cam[0], p.cam[1] - prev.cam[1], p.cam[2] - prev.cam[2]));
    for (let i = 0; i < p.cards.length; i++) {
      const a = prev.cards[i], c = p.cards[i];
      maxCardDelta = Math.max(maxCardDelta, Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]));
    }
    prev = p;
  }
  values.zoomMin = zoomMin; values.zoomMax = zoomMax; values.camZMin = camZMin; values.camZMax = camZMax;

  // card clipping: sweep at 240 Hz, no two cards may touch and all keep a small air gap
  let penetration = 0, clearance = Infinity, clearAt = 0, clearPair = '', penAt = 0, penPair = '';
  for (let k = 0; k < 240 * ASCII_ART.SCENE.loop; k++) {
    const t = k / 240, boxes = ASCII_ART.boxesAt(t);
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const gap = boxSeparation(boxes[i], boxes[j]);
      if (gap < 0 && -gap > penetration) { penetration = -gap; penAt = t; penPair = i + '-' + j; }
      if (gap < clearance) { clearance = gap; clearAt = t; clearPair = i + '-' + j; }
    }
  }
  values.cardPenetration = penetration; values.cardClearance = clearance;
  if (penetration > SCENE_LIMITS.penetrationMax) issues.push({ code: 'ASCII_CARD_CLIPPING', metric: 'penetration', value: penetration, max: SCENE_LIMITS.penetrationMax, at: penAt, pair: penPair });
  if (clearance < SCENE_LIMITS.clearanceMin) issues.push({ code: 'ASCII_CARD_NEAR_MISS', metric: 'clearance', value: clearance, min: SCENE_LIMITS.clearanceMin, at: clearAt, pair: clearPair });
  values.maxCamDelta = maxCamDelta; values.maxCardDelta = maxCardDelta;
  if (zoomMin > SCENE_LIMITS.zoomMinMax || zoomMax < SCENE_LIMITS.zoomMaxMin) issues.push({ code: 'ASCII_NO_ZOOM_RANGE', min: zoomMin, max: zoomMax, needMinAtMost: SCENE_LIMITS.zoomMinMax, needMaxAtLeast: SCENE_LIMITS.zoomMaxMin });
  if (camZMax - camZMin < SCENE_LIMITS.camZRangeMin) issues.push({ code: 'ASCII_NO_DOLLY', range: camZMax - camZMin, min: SCENE_LIMITS.camZRangeMin });

  // stack moment: sample the frame in the first half-loop where the group is
  // most upright (the fan at t=0 is rolled ~-95°). Timeline changes move when
  // the stack settles, so derive it from the motion instead of a fixed time.
  const p0 = ASCII_ART.probe(0);
  let pStack = p0;
  for (let k = 1; k <= 360; k++) {
    const p = ASCII_ART.probe(k / 60);
    if (Math.abs(p.roll) < Math.abs(pStack.roll)) pStack = p;
  }
  values.rollFan = p0.roll; values.rollStack = pStack.roll; values.stackAt = pStack.time;
  values.slideX = Math.abs(p0.gx - pStack.gx);
  if (Math.abs(p0.roll - SCENE_LIMITS.rollFan) > SCENE_LIMITS.rollFanTol) issues.push({ code: 'ASCII_NO_FAN_ROLL', value: p0.roll, expected: SCENE_LIMITS.rollFan });
  if (Math.abs(pStack.roll) > SCENE_LIMITS.rollStackAbsMax) issues.push({ code: 'ASCII_STACK_NOT_UPRIGHT', value: pStack.roll, max: SCENE_LIMITS.rollStackAbsMax });
  if (values.slideX < SCENE_LIMITS.slideXMin) issues.push({ code: 'ASCII_NO_SLIDE', value: values.slideX, min: SCENE_LIMITS.slideXMin });

  const spring = Object.values(ASCII_ART.SCENE.spring), windUp = ASCII_ART.SCENE.windUp;
  values.windUp = windUp;
  if (spring.some(([, z]) => z < SCENE_LIMITS.zetaMin || z > SCENE_LIMITS.zetaMax)) issues.push({ code: 'ASCII_OFF_SPEC_SPRING', value: spring });
  if (windUp < SCENE_LIMITS.windUpMin || windUp > SCENE_LIMITS.windUpMax) issues.push({ code: 'ASCII_NO_ANTICIPATION', value: windUp });
  if (maxCamDelta > SCENE_LIMITS.frameDeltaMax) issues.push({ code: 'ASCII_HARD_CUT', metric: 'camDelta', value: maxCamDelta, max: SCENE_LIMITS.frameDeltaMax });
  if (maxCardDelta > SCENE_LIMITS.frameDeltaMax) issues.push({ code: 'ASCII_HARD_CUT', metric: 'cardDelta', value: maxCardDelta, max: SCENE_LIMITS.frameDeltaMax });
  return { status: issues.length ? 'BLOCK' : 'PASS', issues, metrics: values };
}
function auditRuntime() {
  const base = ASCII_ART.audit();
  const scene = auditScene();
  const fmt = issue => {
    const where = issue.pair ? 't=' + issue.at.toFixed(2) + 's (' + issue.pair + ')' : 't=' + (issue.time ?? (issue.from !== undefined ? issue.from + '→' + issue.to : 'scene'));
    const need = issue.min !== undefined ? 'required >= ' + issue.min : issue.max !== undefined ? 'required <= ' + issue.max : '';
    return { ...issue, message: issue.code + ' at ' + where + ': ' + (issue.metric || 'change') + '=' + (issue.value ?? issue.deconstructionMaskChange) + (need ? ', ' + need : '') };
  };
  const issues = [...base.issues, ...scene.issues].map(fmt);
  return { ...base, scene, limits: LIMITS, status: issues.length ? 'BLOCK' : 'PASS', issues };
}
module.exports = { LIMITS, SCENE_LIMITS, auditGrid, auditRuntime, auditScene, boxSeparation };
if (require.main === module) {
  const result = auditRuntime();
  console.log(JSON.stringify({ status: result.status, issues: result.issues, scene: result.scene, limits: result.limits }, null, 2));
  if (result.status === 'BLOCK') process.exitCode = 1;
}
