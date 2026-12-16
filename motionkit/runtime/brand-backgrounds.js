const BRAND_BACKGROUND_STATES = ["split", "spectrum", "converge", "rebuild", "ascii-deconstruct", "ocean"];
const BRAND_BACKGROUND_SEQUENCE = ["split", "converge", "spectrum", "rebuild", "ascii-deconstruct"];
function brandLinear(stops, x1 = 0, y1 = 0, x2 = W, y2 = H) {
  const g = c.createLinearGradient(x1, y1, x2, y2);
  for (const [at, color] of stops) g.addColorStop(at, color);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}
function brandGrid(t, { x = 0, y = 0, w = W, h = H, cols = 24, rows = 18, opacity = .18, perspective = false } = {}) {
  c.save(); c.globalAlpha = opacity;
  if (perspective) {
    const horizon = y + h * .32, v = x + w * .5;
    for (let i = 0; i <= cols; i++) { const edge = x + w * i / cols; line(v, horizon, edge, y + h, TOKENS.colors.lineDepth, .8); }
    for (let j = 0; j <= rows; j++) { const q = j / rows, yy = horizon + (y + h - horizon) * q * q; line(x, yy, x + w, yy, TOKENS.colors.lineDepth, .8); }
  } else {
    for (let i = 0; i <= cols; i++) { const xx = x + w * i / cols; line(xx, y, xx, y + h, TOKENS.colors.lineDepth, .7); }
    for (let j = 0; j <= rows; j++) { const yy = y + h * j / rows; line(x, yy, x + w, yy, TOKENS.colors.lineDepth, .7); }
  }
  c.restore();
}
function asciiDeconstructField(t) { ASCII_ART.draw(t); }
function brandBackground(t, mode = "split", chapterIndex = 0, wavePoses = null) {
  if (mode === "ascii") mode = "ascii-deconstruct";
  const C = TOKENS.colors, phase = t * .18 + chapterIndex * .29, pulse = .5 + .5 * Math.sin(phase), q = .5 + .5 * Math.sin(t * .34 + chapterIndex);
  if (!BRAND_BACKGROUND_STATES.includes(mode)) throw Error("Unknown theoryu background state: " + mode);
  if (mode === "split") {
    rect(0, 0, W, H, C.depth);
    poly([[0, 0], [W * (.53 + q * .03), 0], [W * .39, H], [0, H * .86]], C.blue);
    poly([[W * (.53 + q * .03), 0], [W, 0], [W, H * .49], [W * .67, H * .69]], C.cobaltStrong);
    poly([[0, H * .86], [W * .39, H], [W, H * .72], [W, H]], C.surface);
    line(W * (.53 + q * .03), 0, W * .67, H * .69, C.plateSignal, 2);
    brandGrid(t, { x: W * .53, y: 0, w: W * .47, h: H, cols: 12, rows: 14, opacity: .12 });
  } else if (mode === "spectrum") {
    rect(0, 0, W, H, C.depth); brandGrid(t, { cols: 24, rows: 12, opacity: .14 });
    const n = 25, bw = 18, gap = 17, base = H * .78;
    for (let i = 0; i < n; i++) {
      const wave = .5 + .5 * Math.sin(i * .71 + t * .62), wave2 = .5 + .5 * Math.sin(i * .23 - t * .38), height = 55 + wave * 270 + wave2 * 80, x = 78 + i * (bw + gap), color = i % 5 === 0 ? C.aqua : i % 3 === 0 ? C.plateCut : C.blue;
      c.save(); c.globalAlpha = .48 + wave * .5; rect(x, base - height, bw, height, color); rect(x, base - height, bw, 5, C.paper); c.restore();
    }
    line(58, base, W - 58, base, C.edgeBlue, 2);
  } else if (mode === "converge") {
    rect(0, 0, W, H, C.depth); const dx = (1 - q) * 115, dy = (1 - q) * 90;
    poly([[-80, -40], [W * .47 - dx, 0], [W * .52, H * .46 - dy], [W * .18, H * .62]], C.blue);
    poly([[W + 80, -30], [W * .58 + dx, 0], [W * .52, H * .46 - dy], [W * .84, H * .61]], C.cobaltStrong);
    poly([[-60, H + 40], [W * .18, H * .63], [W * .52, H * .46 + dy], [W * .43, H + 20]], C.plateCut);
    poly([[W + 50, H + 40], [W * .84, H * .61], [W * .52, H * .46 + dy], [W * .59, H + 20]], C.surface);
    circ(W * .52, H * .46, 10 + q * 18, C.paper);
  } else if (mode === "rebuild") {
    brandLinear([[0, C.surface], [.46, C.blue], [1, C.depth]], 0, H, W, 0); const gap = (1 - pulse) * 46;
    poly([[W * .13 - gap, H * .18], [W * .49 - gap * .25, H * .12], [W * .44, H * .46], [W * .09, H * .51]], C.cobaltStrong);
    poly([[W * .51 + gap * .25, H * .12], [W * .88 + gap, H * .2], [W * .91, H * .54], [W * .48, H * .46]], C.plateFace);
    poly([[W * .09, H * .55], [W * .44, H * .49], [W * .5, H * .88 + gap], [W * .13, H * .83]], C.plateCut);
    poly([[W * .48, H * .49], [W * .91, H * .57], [W * .87, H * .84], [W * .5, H * .88 + gap]], C.aqua);
    brandGrid(t, { x: W * .12, y: H * .13, w: W * .76, h: H * .74, cols: 8, rows: 6, opacity: .10 });
  } else if (mode === "ascii-deconstruct") {
    asciiDeconstructField(t);
  } else if (mode === "ocean") {
    rect(0, 0, W, H, C.depth); oceanRibbon(t, T, wavePoses || undefined);
  }
}