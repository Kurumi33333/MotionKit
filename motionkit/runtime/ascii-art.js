// Dense, animated ASCII artwork. The glyph field is structural content, not ambient noise.
const ASCII_ART = (() => {
  const COLS = 96, ROWS = 52;
  const RAMP = ".,:;!|/\\-_=+*ox%#@$";
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const inside = (x, y, points) => {
    let hit = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const a = points[i], b = points[j];
      if (((a[1] > y) !== (b[1] > y)) && x < (b[0] - a[0]) * (y - a[1]) / ((b[1] - a[1]) || 1e-9) + a[0]) hit = !hit;
    }
    return hit;
  };
  const polygonDistance = (x, y, points) => {
    let d = Infinity;
    for (let i = 0; i < points.length; i++) {
      const a = points[i], b = points[(i + 1) % points.length], dx = b[0] - a[0], dy = b[1] - a[1];
      const u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1));
      d = Math.min(d, Math.hypot(x - a[0] - u * dx, y - a[1] - u * dy));
    }
    return d;
  };
  function splitAt(t) {
    const p = ((t % 12) + 12) % 12;
    if (p < 3) return smooth(p / 3);
    if (p < 6) return 1;
    if (p < 9) return 1 - smooth((p - 6) / 3);
    return 0;
  }
  function grid(t, cols = COLS, rows = ROWS) {
    const time = ((t % 12) + 12) % 12, split = splitAt(time);
    const top = [[.50,.12],[.78,.26],[.50,.42],[.22,.26]];
    const left = [[.22,.26],[.50,.42],[.50,.83],[.22,.67]];
    const right = [[.50,.42],[.78,.26],[.78,.67],[.50,.83]];
    const shards = [
      [[.11,.23],[.19,.18],[.22,.22],[.14,.29]],
      [[.80,.17],[.90,.14],[.88,.22],[.79,.26]],
      [[.10,.70],[.19,.66],[.22,.72],[.13,.78]],
      [[.80,.70],[.90,.67],[.88,.75],[.79,.78]]
    ];
    const chars = [], tones = [], offsets = [];
    for (let r = 0; r < rows; r++) {
      const y = (r + .5) / rows, band = Math.min(7, Math.floor(y * 8));
      const dx = split * (Math.sin((band + 1) * 1.31) * .072 + (band % 2 ? .024 : -.024));
      const dy = split * Math.sin((band + 1) * .91) * .014;
      const rowChars = [], rowTones = [];
      for (let col = 0; col < cols; col++) {
        const x = (col + .5) / cols, sx = x - dx, sy = y - dy;
        let face = -1, points = null;
        if (inside(sx, sy, top)) { face = 0; points = top; }
        else if (inside(sx, sy, left)) { face = 1; points = left; }
        else if (inside(sx, sy, right)) { face = 2; points = right; }
        let shard = false;
        if (face < 0 && split > .2) {
          for (let i = 0; i < shards.length; i++) {
            const p = shards[i].map(([px, py]) => [px + (i % 2 ? 1 : -1) * split * (.025 + i * .006), py + (i < 2 ? -1 : 1) * split * .018]);
            if (inside(sx, sy, p)) { shard = true; face = i % 3; points = p; break; }
          }
        }
        if (face < 0) { rowChars.push(" "); rowTones.push(0); continue; }
        const edge = polygonDistance(sx, sy, points);
        const grain = .5 + .5 * Math.sin(col * .37 + r * .29 + time * .48 + face * 1.7);
        const crosshatch = ((col + r * (face + 1)) % (face === 0 ? 11 : 8)) === 0;
        const diagonal = ((col * 2 + r * 3 + face * 5) % 17) === 0;
        const faceLight = face === 0 ? .88 - sx * .18 - sy * .16 : face === 1 ? .66 - sx * .18 + sy * .08 : .43 + sx * .25 - sy * .04;
        const value = clamp(faceLight * .64 + grain * .26 + (1 - edge * 18) * .1);
        const index = 1 + Math.floor(value * (RAMP.length - 2));
        let ch = RAMP[index];
        if (edge < .012) ch = "@";
        else if (crosshatch) ch = face === 0 ? "/" : face === 1 ? "|" : "=";
        else if (diagonal) ch = face === 2 ? "\\" : "+";
        else if (shard && (col + r) % 3 === 0) ch = "#";
        const tone = edge < .018 || face === 0 && value > .72 ? 3 : face === 0 || face === 2 ? 2 : 1;
        rowChars.push(ch); rowTones.push(tone);
      }
      chars.push(rowChars); tones.push(rowTones); offsets.push({ x: dx, y: dy });
    }
    return { cols, rows, chars, tones, offsets, split, time };
  }
  function measure(frame) {
    const { chars, cols, rows } = frame;
    let occupied = 0, unique = new Set(), focal = 0, focalTotal = 0, maxWindow = 0;
    const mask = Array.from({ length: rows }, () => Array(cols).fill(false));
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const ch = chars[y][x], on = ch !== " ";
      if (on) { occupied++; unique.add(ch); mask[y][x] = true; }
      if (x >= Math.floor(cols * .15) && x < Math.ceil(cols * .85) && y >= Math.floor(rows * .08) && y < Math.ceil(rows * .90)) { focalTotal++; if (on) focal++; }
    }
    const wx = Math.max(8, Math.floor(cols * .16)), wy = Math.max(6, Math.floor(rows * .18));
    for (let y = 0; y <= rows - wy; y += Math.max(2, Math.floor(wy / 2))) for (let x = 0; x <= cols - wx; x += Math.max(2, Math.floor(wx / 2))) {
      let n = 0; for (let yy = y; yy < y + wy; yy++) for (let xx = x; xx < x + wx; xx++) if (mask[yy][xx]) n++;
      maxWindow = Math.max(maxWindow, n / (wx * wy));
    }
    let largest = 0;
    const seen = Array.from({ length: rows }, () => Array(cols).fill(false));
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (!mask[y][x] || seen[y][x]) continue;
      let count = 0, stack = [[x, y]]; seen[y][x] = true;
      while (stack.length) {
        const [cx, cy] = stack.pop(); count++;
        for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
          if (!ox && !oy) continue;
          const nx = cx + ox, ny = cy + oy;
          if (nx >= 0 && nx < cols && ny >= 0 && ny < rows && mask[ny][nx] && !seen[ny][nx]) { seen[ny][nx] = true; stack.push([nx, ny]); }
        }
      }
      largest = Math.max(largest, count);
    }
    return { coverage: occupied / (cols * rows), focalCoverage: focal / Math.max(1, focalTotal), maxWindowCoverage: maxWindow, largestCluster: largest / (cols * rows), uniqueGlyphs: unique.size, occupied, total: cols * rows };
  }
  function difference(a, b) {
    let changed = 0, total = a.cols * a.rows;
    for (let y = 0; y < a.rows; y++) for (let x = 0; x < a.cols; x++) if (a.chars[y][x] !== b.chars[y][x]) changed++;
    return changed / total;
  }
  function maskDifference(a, b) {
    let changed = 0, total = a.cols * a.rows;
    for (let y = 0; y < a.rows; y++) for (let x = 0; x < a.cols; x++) if ((a.chars[y][x] !== " ") !== (b.chars[y][x] !== " ")) changed++;
    return changed / total;
  }
  function audit() {
    const times = [0, 1.5, 3, 4.5, 6, 7.5, 9, 10.5, 12];
    const frames = times.map(t => ({ time: t, metrics: measure(grid(t)) }));
    const issues = [];
    for (const f of frames) {
      const m = f.metrics;
      if (m.coverage < .27) issues.push({ code: "ASCII_LOW_DENSITY", time: f.time, metric: "coverage", value: m.coverage, min: .27 });
      if (m.focalCoverage < .44) issues.push({ code: "ASCII_LOW_FOCAL_DENSITY", time: f.time, metric: "focalCoverage", value: m.focalCoverage, min: .44 });
      if (m.maxWindowCoverage < .56) issues.push({ code: "ASCII_NO_DENSE_REGION", time: f.time, metric: "maxWindowCoverage", value: m.maxWindowCoverage, min: .56 });
      if (m.largestCluster < .035) issues.push({ code: "ASCII_NO_COHERENT_FORM", time: f.time, metric: "largestCluster", value: m.largestCluster, min: .035 });
      if (m.uniqueGlyphs < 7) issues.push({ code: "ASCII_GLYPH_VARIETY", time: f.time, metric: "uniqueGlyphs", value: m.uniqueGlyphs, min: 7 });
    }
    for (const [a, b] of [[0, 3], [3, 6], [6, 9], [9, 12]]) {
      const d = difference(grid(a), grid(b));
      if (d < .055) issues.push({ code: "ASCII_STATIC_OR_WEAK_MOTION", from: a, to: b, value: d, min: .055 });
    }
    const deconstruct = maskDifference(grid(0), grid(3));
    const reassemble = maskDifference(grid(6), grid(9));
    if (deconstruct < .025) issues.push({ code: "ASCII_NO_DECONSTRUCTION", from: 0, to: 3, value: deconstruct, min: .025 });
    if (reassemble < .025) issues.push({ code: "ASCII_NO_REASSEMBLY", from: 6, to: 9, value: reassemble, min: .025 });
    return { status: issues.length ? "BLOCK" : "PASS", issues, frames, deconstructionMaskChange: deconstruct, reassemblyMaskChange: reassemble, motion: [[0,3],[3,6],[6,9],[9,12]].map(([a,b])=>({from:a,to:b,difference:difference(grid(a),grid(b))})) };
  }
  function draw(t) {
    const frame = grid(t), C = TOKENS.colors, cellW = W / frame.cols, cellH = H / frame.rows;
    const fontSize = Math.min(cellH * .91, cellW * 1.28);
    rect(0, 0, W, H, C.depth);
    brandLinear([[0, C.depth], [.48, C.cobaltStrong], [1, C.depth]], 0, 0, W, H);
    // Each glyph has a shallow extrusion and a restrained upper-left highlight: ASCII becomes a tactile surface.
    const runs = [];
    for (let r = 0; r < frame.rows; r++) {
      let start = -1, tone = 0, value = "";
      const flush = () => { if (value) runs.push({ r, start, tone, value, offset: frame.offsets[r] }); value = ""; start = -1; };
      for (let x = 0; x < frame.cols; x++) {
        const ch = frame.chars[r][x], nextTone = frame.tones[r][x];
        if (ch === " ") { flush(); continue; }
        if (start < 0 || nextTone !== tone) { flush(); start = x; tone = nextTone; }
        value += ch;
      }
      flush();
    }
    c.save(); c.font = '700 ' + fontSize + 'px "Cascadia Code", "Consolas", "DejaVu Sans Mono", monospace'; c.textAlign = "left"; c.textBaseline = "middle";
    for (const run of runs) {
      const x = run.start * cellW + run.offset.x * W, y = (run.r + .5) * cellH + run.offset.y * H;
      c.globalAlpha = .72; c.fillStyle = C.inkShadow; c.fillText(run.value, x + 2.2, y + 2.6);
    }
    const palette = [C.cobaltStrong, C.edgeBlue, C.aqua, C.paper];
    for (const run of runs) {
      const x = run.start * cellW + run.offset.x * W, y = (run.r + .5) * cellH + run.offset.y * H;
      c.globalAlpha = run.tone === 3 ? .98 : .86; c.fillStyle = palette[run.tone]; c.fillText(run.value, x, y);
      if (run.tone === 3) { c.globalAlpha = .22; c.fillStyle = C.paper; c.fillText(run.value, x - .8, y - .9); }
    }
    c.restore();
  }
  return { cols: COLS, rows: ROWS, grid, measure, difference, maskDifference, audit, splitAt, draw };
})();