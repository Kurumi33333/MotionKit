// Source-of-truth contract for the animation runtime, used by scripts/render.py to verify that the
// built HTML actually ships the approved runtime (not just that the sources look right).
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
const read = rel => fs.readFileSync(path.join(root, rel), "utf8");
const { inventory } = require("./runtime_inventory.cjs");
const tokens = JSON.parse(read("runtime/tokens.json"));

const SAMPLE_TIMES = [-0.1, 0, 0.01, 0.03, 0.05, 0.08, 0.12, 0.16, 0.2, 0.28, 0.4, 0.6, 0.9];
const ctx = {
  TOKENS: tokens, ink: tokens.colors.ink, paper: tokens.colors.paper, aqua: tokens.colors.aqua,
  blue: tokens.colors.blue, dim: tokens.colors.dim, white: tokens.colors.white,
  poly: () => {},
  serifMetrics: (value, size) => ({ width: Array.from(String(value)).length * size * 0.92 }),
  c: { save() {}, restore() {}, translate() {}, rotate() {}, scale() {} },
  JOB: { title: "motionkit", chapters: [] },
  text: () => {}
};
const api = vm.runInNewContext(
  read("runtime/geometry.js") + "\n" + read("runtime/draw.js") + "\n" + read("runtime/components.js") +
  "\n({ PLATE_ENTRANCE, springResponse, limitedSpring })",
  ctx
);
const P = api.PLATE_ENTRANCE;
const spring = tokens.motion.spring;
const contract = {
  plate: {
    fps: P.fps, frames: P.frames, exitFrames: P.exitFrames, delay: P.delay,
    variants: Array.from(P.variants), steps: P.steps,
    states: Array.from({ length: P.frames }, (_, i) => {
      const s = P.state(i);
      return { dx: s.dx, dy: s.dy, scale: s.scale, rot: s.rot, phase: s.phase };
    }),
    counts: Array.from({ length: P.frames }, (_, i) => P.count(4, i)),
    exitIndices: Array.from({ length: P.exitFrames }, (_, k) => P.exitIndex(k))
  },
  sampleTimes: SAMPLE_TIMES,
  spring: SAMPLE_TIMES.map(t => api.springResponse(t, spring.stiffness, spring.damping, spring.mass)),
  limited: SAMPLE_TIMES.map(t => api.limitedSpring(t)),
  // Component onboarding contract: registered APIs must exist, every runtime function must be registered or whitelisted.
  inventory: inventory()
};

if (require.main === module) console.log(JSON.stringify(contract));
module.exports = contract;
