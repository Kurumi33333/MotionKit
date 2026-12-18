// Rule: a work uses exactly ONE background state for its whole duration.
// ascii-deconstruct and ocean are alternatives, never mixed or switched mid-loop.
const BRAND_BACKGROUND_STATES = ["ascii-deconstruct", "ocean", "armillary", "reel", "headphone"];
const BRAND_BACKGROUND_RULE = "single-background-per-work";
const BRAND_BACKGROUND_SEQUENCE = ["ascii-deconstruct"];
function brandBackgroundMode(job) {
  const chapters = (job && job.chapters) || [];
  const fallback = (job && job.background) || BRAND_BACKGROUND_SEQUENCE[0];
  const modes = new Set(chapters.length ? chapters.map(ch => ch.background || fallback) : [fallback]);
  if (modes.size > 1) throw Error("One background per work; do not mix: " + Array.from(modes).join(" + "));
  const mode = Array.from(modes)[0];
  if (!BRAND_BACKGROUND_STATES.includes(mode)) throw Error("Unknown theoryu background state: " + mode);
  return mode;
}
function brandGrid(t, { x = 0, y = 0, w = W, h = H, cols = 24, rows = 18, opacity = .18 } = {}) {
  c.save(); c.globalAlpha = opacity;
  for (let i = 0; i <= cols; i++) { const xx = x + w * i / cols; line(xx, y, xx, y + h, TOKENS.colors.lineDepth, .7); }
  for (let j = 0; j <= rows; j++) { const yy = y + h * j / rows; line(x, yy, x + w, yy, TOKENS.colors.lineDepth, .7); }
  c.restore();
}
function asciiDeconstructField(t) { ASCII_ART.draw(t); }
function armillaryField(t) { ARMILLARY.draw(t); }
function reelField(t) { REEL.draw(t); }
function headphoneField(t) { HEADPHONE.draw(t); }
function brandBackground(t, mode = "ascii-deconstruct", chapterIndex = 0, wavePoses = null) {
  if (mode === "ascii") mode = "ascii-deconstruct";
  const C = TOKENS.colors;
  if (!BRAND_BACKGROUND_STATES.includes(mode)) throw Error("Unknown theoryu background state: " + mode);
  if (mode === "ascii-deconstruct") {
    asciiDeconstructField(t);
  } else if (mode === "armillary") {
    armillaryField(t);
  } else if (mode === "reel") {
    reelField(t);
  } else if (mode === "headphone") {
    headphoneField(t);
  } else if (mode === "ocean") {
    rect(0, 0, W, H, C.depth); oceanRibbon(t, T, wavePoses || undefined);
  }
}
