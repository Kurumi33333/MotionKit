// Project-specific pixel-grid model. Shared runtime supplies drawing,
// stepped typography, easing and the single ocean background. One persistent
// grid carries the story from noise cells to decoded pixels to a colour value.

// 12 x 12 latent picture of a sun over the sea. Digits 1..6 index PIX.
const PAT = [
  "111111112222",
  "111111222223",
  "111115552234",
  "111115652344",
  "111125553445",
  "111222223454",
  "222233334454",
  "333344444544",
  "233245543454",
  "223344544543",
  "122334454343",
  "112233444332"
];

// Palette drawn only from brand pigments: ultramarine, cobalt, cyan, frost.
const PIX = [
  TOKENS.colors.waves[0], TOKENS.colors.waves[1], TOKENS.colors.waves[2], TOKENS.colors.waves[3],
  TOKENS.colors.waves[4], aqua, paper, dim
];

function hash01(r, c) {
  const v = Math.sin(r * 12.9898 + c * 78.233) * 43758.5453;
  return v - Math.floor(v);
}
function patAt(r, c) {
  return PAT[r].charCodeAt(c) - 48;
}
// Decoder detail: every latent cell becomes 2 x 2 pixels with a small local variation.
function pixK(r2, c2) {
  const k = patAt(r2 >> 1, c2 >> 1);
  const dv = [[0, 1], [-1, 0]][r2 & 1][c2 & 1];
  return Math.max(1, Math.min(6, k + dv));
}
function noiseK(r, c, t) {
  return 1 + Math.floor(((hash01(r, c) + Math.floor(t * 6) * 0.37) % 1) * 7);
}
function settleAt(r, c) {
  // Diagonal denoise front from the top-left to the bottom-right (3.95s - 7.35s).
  return 3.95 + (((r + c) / 22) * 0.9 + hash01(r, c + 17) * 0.1) * 3.4;
}
function geomAt(t) {
  // Chapter 5 moves the finished 24 x 24 grid to the right to clear the readout area.
  const q = S(t, 16.62, 17.55);
  return { x: mix(318, 560, q), y: mix(276, 314, q), s: mix(13.5, 11, q) };
}
function splitU(r2, c2, t) {
  const p = ((r2 >> 1) + (c2 >> 1)) / 22;
  return S(t, 8.35 + p * 0.5, 9.2 + p * 0.5);
}
function hexCh(hex, i) {
  return parseInt(hex.slice(1 + 2 * i, 3 + 2 * i), 16);
}

function drawContent(t) {

  // -- Persistent grid: latent noise, denoise, 2x2 decode, row scan, move --
  element('scene_grid', () => {
    const G = geomAt(t), cs = G.s, gx = G.x, gy = G.y, size = cs * 24;

    // Latent 12 x 12 cells: stagger in as noise, then settle to the target picture.
    if (t < 9.75) {
      for (let r = 0; r < 12; r++) for (let k = 0; k < 12; k++) {
        const p = (r + k) / 22;
        const appear = ep(t, 0.12 + p * 1.05, 0.5 + p * 1.05);
        if (appear <= 0.001) continue;
        const st = settleAt(r, k);
        let idx;
        if (t < st) idx = noiseK(r, k, t);
        else idx = t - st < 0.11 ? 7 : patAt(r, k);
        alpha(appear, () => rect(318 + k * 27, 276 + r * 27, 27.4, 27.4, PIX[idx]));
      }
    }

    // Decoded 24 x 24 pixels: each latent cell splits into 2 x 2 growing sub-pixels.
    if (t >= 8.3) {
      for (let r2 = 0; r2 < 24; r2++) for (let c2 = 0; c2 < 24; c2++) {
        const u = splitU(r2, c2, t);
        if (u <= 0.001) continue;
        const w = cs * u;
        const x = gx + c2 * cs + (cs - w) / 2, y = gy + r2 * cs + (cs - w) / 2;
        rect(x, y, w + 0.3, w + 0.3, PIX[pixK(r2, c2)]);
      }
    }

    // Latent grid lines (fade out while the fine pixel grid fades in).
    const la12 = S(t, 0.08, 0.4) * (1 - S(t, 8.6, 9.35));
    if (la12 > 0.001) alpha(la12, () => {
      for (let i = 0; i <= 12; i++) {
        line(318 + i * 27, 276, 318 + i * 27, 600, TOKENS.colors.lineDepth, 1);
        line(318, 276 + i * 27, 642, 276 + i * 27, TOKENS.colors.lineDepth, 1);
      }
      line(318, 276, 642, 276, paper, 2);
      line(318, 600, 642, 600, paper, 2);
      line(318, 276, 318, 600, paper, 2);
      line(642, 276, 642, 600, paper, 2);
    });

    // Fine 24 x 24 pixel grid.
    const la24 = S(t, 8.95, 9.75);
    if (la24 > 0.001) alpha(la24, () => {
      for (let i = 0; i <= 24; i++) {
        line(gx + i * cs, gy, gx + i * cs, gy + size, TOKENS.colors.lineDepth, 0.9);
        line(gx, gy + i * cs, gx + size, gy + i * cs, TOKENS.colors.lineDepth, 0.9);
      }
      line(gx, gy, gx + size, gy, paper, 2);
      line(gx, gy + size, gx + size, gy + size, paper, 2);
      line(gx, gy, gx, gy + size, paper, 2);
      line(gx + size, gy, gx + size, gy + size, paper, 2);
    });

    // Denoise front: a thin diagonal sweep crossing the latent grid.
    const front = S(t, 3.95, 7.55);
    if (t > 3.95 && t < 7.6 && front < 1) {
      const diag = front * 24;
      alpha(0.65, () => clip(318, 276, 324, 324, () => {
        line(318 + (diag + 1) * 27, 276, 318, 276 + (diag + 1) * 27, aqua, 2);
      }));
    }

    // Pixel-grid chapter: one row at a time is outlined as the scanner moves down.
    if (t > 12.35 && t < 16.6) {
      const row = Math.min(23, Math.floor((t - 12.35) * 5.6));
      const a = 0.9 * (1 - S(t, 16.38, 16.58));
      if (a > 0.001) alpha(a, () => {
        const sy = gy + row * cs;
        for (let k = 0; k < 24; k++) {
          const sx = gx + k * cs;
          line(sx + 1, sy + 1, sx + cs - 1, sy + 1, aqua, 1.6);
          line(sx + 1, sy + cs - 1, sx + cs - 1, sy + cs - 1, aqua, 1.6);
          line(sx + 1, sy + 1, sx + 1, sy + cs - 1, aqua, 1.6);
          line(sx + cs - 1, sy + 1, sx + cs - 1, sy + cs - 1, aqua, 1.6);
        }
      });
    }
  });

  // -- Grid label, rulers and the 24 x 24 = 576 counter --
  element('grid_metrics', () => {
    const G = geomAt(t);
    const la = ep(t, 0.55, 1.0) * (1 - S(t, 11.95, 12.15));
    if (t < 12.2 && la > 0.001) alpha(la, () => {
      small(t < 8.55 ? '隐空间 12×12' : '像素网格 24×24', 318, 262, dim);
    });
    if (t > 12.15 && t < 16.6) {
      const a = ep(t, 12.3, 12.75) * (1 - S(t, 16.35, 16.6));
      if (a > 0.001) alpha(a, () => {
        const x = G.x, y = G.y, cs = G.s, n = 24;
        for (let i = 0; i <= n; i++) {
          line(x + i * cs, y - 7, x + i * cs, y - 1, dim, 1);
          line(x - 7, y + i * cs, x - 1, y + i * cs, dim, 1);
        }
        small('24 列', x + cs * n / 2, y - 14, dim, 'center');
        small('24 行', x - 12, y + cs * n / 2 + 6, dim, 'right');
        const total = Math.round(576 * S(t, 12.38, 14.1));
        text(String(total), 66, 446, 84, white, 700);
        small('个像素格', 66, 488, paper);
      });
    }
  });

  // -- Decode magnifier: one latent cell opens into 2 x 2 pixels, drawn directly on canvas --
  element('decode_zoom', () => {
    const a = ep(t, 9.3, 9.75) * (1 - S(t, 11.8, 12.1));
    if (a <= 0.001) return;
    alpha(a, () => {
      text('1 个隐格', 66, 340, 22, white, 700);
      const bx = 66, by = 354, h = 62, bs = 2 * h;
      rect(bx, by, h, h, PIX[pixK(4, 10)]);
      rect(bx + h, by, h, h, PIX[pixK(4, 11)]);
      rect(bx, by + h, h, h, PIX[pixK(5, 10)]);
      rect(bx + h, by + h, h, h, PIX[pixK(5, 11)]);
      line(bx, by, bx + bs, by, paper, 2);
      line(bx, by + bs, bx + bs, by + bs, paper, 2);
      line(bx, by, bx, by + bs, paper, 2);
      line(bx + bs, by, bx + bs, by + bs, paper, 2);
      line(bx + h, by, bx + h, by + bs, paper, 2);
      line(bx, by + h, bx + bs, by + h, paper, 2);
      const px = 318 + 10 * 13.5, py = 276 + 4 * 13.5, pw = 27;
      line(bx + bs, 416, px - 6, py + 13.5, dim, 1.5);
      line(px - 3, py - 3, px + pw + 3, py - 3, aqua, 2);
      line(px - 3, py + pw + 3, px + pw + 3, py + pw + 3, aqua, 2);
      line(px - 3, py - 3, px - 3, py + pw + 3, aqua, 2);
      line(px + pw + 3, py - 3, px + pw + 3, py + pw + 3, aqua, 2);
    });
  });

  // -- Pixel value readout: chip, channel bars and values, drawn directly on canvas --
  element('pixel_readout', () => {
    const a = ep(t, 17.15, 17.6);
    if (a <= 0.001) return;
    const G = geomAt(t);
    alpha(a, () => {
      const cx = 64, cy = 332, cw = 118;
      rect(cx, cy, cw, cw, PIX[5]);
      line(cx, cy, cx + cw, cy, paper, 2);
      line(cx, cy + cw, cx + cw, cy + cw, paper, 2);
      line(cx, cy, cx, cy + cw, paper, 2);
      line(cx + cw, cy, cx + cw, cy + cw, paper, 2);
      const px = G.x + 10 * G.s, py = G.y + 4 * G.s;
      line(cx + cw, 388, 534, 388, dim, 1.5);
      line(534, 388, px - 5, py + G.s / 2, dim, 1.5);
      line(px - 3, py - 3, px + G.s + 3, py - 3, aqua, 2);
      line(px - 3, py + G.s + 3, px + G.s + 3, py + G.s + 3, aqua, 2);
      line(px - 3, py - 3, px - 3, py + G.s + 3, aqua, 2);
      line(px + G.s + 3, py - 3, px + G.s + 3, py + G.s + 3, aqua, 2);
      const vals = [hexCh(aqua, 0), hexCh(aqua, 1), hexCh(aqua, 2)], names = ['R', 'G', 'B'];
      const starts = [17.5, 17.85, 18.25], ends = [18.1, 18.6, 19.05];
      for (let i = 0; i < 3; i++) {
        const p = S(t, starts[i], ends[i]);
        if (p <= 0.001) continue;
        const y = 352 + i * 52;
        text(names[i] + ' ' + Math.round(vals[i] * p), 210, y + 7, 21, paper, 700);
        rect(292, y - 7, 128, 14, TOKENS.colors.waves[1]);
        rect(292, y - 7, 128 * vals[i] / 255 * p, 14, aqua);
      }
    });
  });

  // -- Subtitles: one line per beat --
  element('caption', () => {
    const seg = (parts, a) => {
      if (a <= 0.001) return;
      let tot = 0;
      for (const p of parts) tot += serifMetrics(p[0], 28, 700).width;
      let x = 480 - tot / 2;
      alpha(a, () => {
        for (const p of parts) {
          text(p[0], x, 640, 28, p[1], 700);
          x += serifMetrics(p[0], 28, 700).width;
        }
      });
    };
    if (t < 3.8) seg([['一句提示词，', paper], ['先铺开一片噪声网格', aqua]], ep(t, 0.55, 1.0) * (1 - S(t, 3.4, 3.72)));
    else if (t < 8) seg([['模型在', paper], ['低分辨率网格', aqua], ['上，一步步去噪', paper]], ep(t, 4.25, 4.7) * (1 - S(t, 7.55, 7.9)));
    else if (t < 12.2) seg([['解码器把', paper], ['1 个隐格', aqua], ['展开成 2×2 像素', paper]], ep(t, 8.55, 9.0) * (1 - S(t, 11.75, 12.08)));
    else if (t < 16.6) seg([['整张图就是一张大网格，', paper], ['每格一个像素', aqua]], ep(t, 12.65, 13.1) * (1 - S(t, 16.1, 16.45)));
    else seg([['每个像素只存', paper], ['一个颜色值', aqua], ['；格子越密，图越清晰', paper]], ep(t, 17.75, 18.2) * (1 - S(t, 21.35, 21.7)));
  });

}
