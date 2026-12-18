// ============================================================================
// ASCII 3D / REEL — solid triangle-rasterized open-reel tape deck preset.
//
// One background per work: pure solid C.depth base, 192 x 104 glyph cells,
// 12-second seamless loop, 8 phases, twin 3-window flanged reels with asymmetric
// wound tape packs, brutalist rectangular deck chassis + lower control plinth +
// magnetic head block + center spindles + tension rollers + dynamic 3D tape
// ribbon. Uses monumental partial-crop framing paired with a single wide
// breather. All motion channels are closed-form underdamped spring steps.
//
// Zero hardcoded hex colors: consumes TOKENS.colors at draw time.
// ============================================================================
const REEL = (() => {
  const { abs, sqrt, floor, min, max, sin, cos, PI } = Math;
  const COLS = 192, ROWS = 104, N = COLS * ROWS;
  const LOOP = 12;
  const RAMP = "_-=+*ox%#";
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const GLYPHS = "_-=+*ox%#";
  const GIDX = {};
  for (let i = 0; i < GLYPHS.length; i++) GIDX[GLYPHS[i]] = i;
  const clamp = (v, a = 0, b = 1) => max(a, min(b, v));

  const WIND = 0.085, WIND_T = 0.28;
  function springStep(u, w, z) {
    if (u <= 0) return 0;
    const wd = w * sqrt(1 - z * z);
    const e = Math.exp(-z * w * u);
    return 1 - e * (cos(wd * u) + (z * w / wd) * sin(wd * u));
  }
  function springSeq(t, steps, w, z) {
    let s = 0;
    for (let i = 0; i < steps.length; i++) {
      const dt = t - steps[i][0];
      if (dt > 0) s += steps[i][1] * (dt >= 6 ? 1 : springStep(dt, w, z));
    }
    return s;
  }
  function seqScalar(v0, keys) {
    const steps = [];
    let prev = v0;
    for (let i = 0; i < keys.length; i++) {
      const t = keys[i][0], v = keys[i][1], d = v - prev;
      if (abs(d) > 1e-9) steps.push([t - WIND_T, -WIND * d], [t, (1 + WIND) * d]);
      prev = v;
    }
    if (abs(prev - v0) > 1e-9) throw new Error("REEL seqScalar not closed: " + (prev - v0));
    return steps;
  }
  function springVec(t, steps, w, z, out) {
    out[0] = 0; out[1] = 0; out[2] = 0;
    for (let i = 0; i < steps.length; i++) {
      const dt = t - steps[i][0];
      if (dt <= 0) continue;
      const k = dt >= 6 ? 1 : springStep(dt, w, z), d = steps[i];
      out[0] += d[1] * k; out[1] += d[2] * k; out[2] += d[3] * k;
    }
    return out;
  }
  function seqVec(v0, keys) {
    const steps = [];
    let px = v0[0], py = v0[1], pz = v0[2];
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const dx = k[1] - px, dy = k[2] - py, dz = k[3] - pz;
      if (abs(dx) + abs(dy) + abs(dz) > 1e-9) {
        steps.push([k[0] - WIND_T, -WIND * dx, -WIND * dy, -WIND * dz]);
        steps.push([k[0], (1 + WIND) * dx, (1 + WIND) * dy, (1 + WIND) * dz]);
      }
      px = k[1]; py = k[2]; pz = k[3];
    }
    if (abs(px - v0[0]) + abs(py - v0[1]) + abs(pz - v0[2]) > 1e-9) {
      throw new Error("REEL seqVec not closed");
    }
    return steps;
  }

  // ---------- Solid 3D mesh builders ----------
  function buildArcMesh(rIn, rOut, halfH, a0, a1, segs, baseId, frontKind = 0, backKind = 1) {
    const tris = [];
    const step = (a1 - a0) / segs;
    for (let i = 0; i < segs; i++) {
      const t0 = a0 + i * step, t1 = t0 + step;
      const c0 = cos(t0), s0 = sin(t0), c1 = cos(t1), s1 = sin(t1);
      const i0f = [rIn * c0, rIn * s0, halfH], i1f = [rIn * c1, rIn * s1, halfH];
      const o0f = [rOut * c0, rOut * s0, halfH], o1f = [rOut * c1, rOut * s1, halfH];
      const i0b = [rIn * c0, rIn * s0, -halfH], i1b = [rIn * c1, rIn * s1, -halfH];
      const o0b = [rOut * c0, rOut * s0, -halfH], o1b = [rOut * c1, rOut * s1, -halfH];
      tris.push({ a: i0f, b: o0f, c: o1f, fid: baseId + 0, kind: frontKind, nx: 0, ny: 0, nz: 1, u0: 0, v0: i / segs, u1: 1, v1: i / segs, u2: 1, v2: (i + 1) / segs });
      tris.push({ a: i0f, b: o1f, c: i1f, fid: baseId + 0, kind: frontKind, nx: 0, ny: 0, nz: 1, u0: 0, v0: i / segs, u1: 1, v1: (i + 1) / segs, u2: 0, v2: (i + 1) / segs });
      tris.push({ a: o0b, b: i0b, c: i1b, fid: baseId + 1, kind: backKind, nx: 0, ny: 0, nz: -1, u0: 1, v0: i / segs, u1: 0, v1: i / segs, u2: 0, v2: (i + 1) / segs });
      tris.push({ a: o0b, b: i1b, c: o1b, fid: baseId + 1, kind: backKind, nx: 0, ny: 0, nz: -1, u0: 1, v0: i / segs, u1: 0, v1: (i + 1) / segs, u2: 1, v2: (i + 1) / segs });
      const mx = (c0 + c1) * 0.5, my = (s0 + s1) * 0.5, ml = sqrt(mx * mx + my * my) || 1;
      const onx = mx / ml, ony = my / ml;
      tris.push({ a: o0f, b: o0b, c: o1b, fid: baseId + 2, kind: 2, nx: onx, ny: ony, nz: 0, u0: 0, v0: 0, u1: 1, v1: 0, u2: 1, v2: 1 });
      tris.push({ a: o0f, b: o1b, c: o1f, fid: baseId + 2, kind: 2, nx: onx, ny: ony, nz: 0, u0: 0, v0: 0, u1: 1, v1: 1, u2: 0, v2: 1 });
      tris.push({ a: i0b, b: i0f, c: i1f, fid: baseId + 3, kind: 2, nx: -onx, ny: -ony, nz: 0, u0: 0, v0: 0, u1: 1, v1: 0, u2: 1, v2: 1 });
      tris.push({ a: i0b, b: i1f, c: i1b, fid: baseId + 3, kind: 2, nx: -onx, ny: -ony, nz: 0, u0: 0, v0: 0, u1: 1, v1: 1, u2: 0, v2: 1 });
    }
    if (abs((a1 - a0) - PI * 2) > 0.01) {
      const ca0 = cos(a0), sa0 = sin(a0), ca1 = cos(a1), sa1 = sin(a1);
      tris.push({ a: [rIn * ca0, rIn * sa0, -halfH], b: [rOut * ca0, rOut * sa0, -halfH], c: [rOut * ca0, rOut * sa0, halfH], fid: baseId + 4, kind: 2, nx: sa0, ny: -ca0, nz: 0, u0: 0, v0: 0, u1: 1, v1: 0, u2: 1, v2: 1 });
      tris.push({ a: [rIn * ca0, rIn * sa0, -halfH], b: [rOut * ca0, rOut * sa0, halfH], c: [rIn * ca0, rIn * sa0, halfH], fid: baseId + 4, kind: 2, nx: sa0, ny: -ca0, nz: 0, u0: 0, v0: 0, u1: 1, v1: 1, u2: 0, v2: 1 });
      tris.push({ a: [rOut * ca1, rOut * sa1, -halfH], b: [rIn * ca1, rIn * sa1, -halfH], c: [rIn * ca1, rIn * sa1, halfH], fid: baseId + 5, kind: 2, nx: -sa1, ny: ca1, nz: 0, u0: 0, v0: 0, u1: 1, v1: 0, u2: 1, v2: 1 });
      tris.push({ a: [rOut * ca1, rOut * sa1, -halfH], b: [rIn * ca1, rIn * sa1, halfH], c: [rOut * ca1, rOut * sa1, halfH], fid: baseId + 5, kind: 2, nx: -sa1, ny: ca1, nz: 0, u0: 0, v0: 0, u1: 1, v1: 1, u2: 0, v2: 1 });
    }
    return tris;
  }

  function buildBoxMesh(w, h, d, baseId, frontKind = 1, backKind = 1) {
    const hw = w * 0.5, hh = h * 0.5, hd = d * 0.5;
    const v = [
      [-hw, -hh, hd], [hw, -hh, hd], [hw, hh, hd], [-hw, hh, hd],
      [-hw, -hh, -hd], [hw, -hh, -hd], [hw, hh, -hd], [-hw, hh, -hd]
    ];
    const q = [
      { idx: [0, 1, 2, 3], n: [0, 0, 1], kind: frontKind },
      { idx: [5, 4, 7, 6], n: [0, 0, -1], kind: backKind },
      { idx: [0, 4, 5, 1], n: [0, -1, 0], kind: 2 },
      { idx: [1, 5, 6, 2], n: [1, 0, 0], kind: 2 },
      { idx: [2, 6, 7, 3], n: [0, 1, 0], kind: 2 },
      { idx: [3, 7, 4, 0], n: [-1, 0, 0], kind: 2 }
    ];
    const tris = [];
    q.forEach((f, fi) => {
      const a = v[f.idx[0]], b = v[f.idx[1]], c = v[f.idx[2]], dpt = v[f.idx[3]];
      tris.push({ a, b, c, fid: baseId + fi, kind: f.kind, nx: f.n[0], ny: f.n[1], nz: f.n[2], u0: 0, v0: 0, u1: 1, v1: 0, u2: 1, v2: 1 });
      tris.push({ a, b: c, c: dpt, fid: baseId + fi, kind: f.kind, nx: f.n[0], ny: f.n[1], nz: f.n[2], u0: 0, v0: 0, u1: 1, v1: 1, u2: 0, v2: 1 });
    });
    return tris;
  }

  function buildFlangeMesh(baseId) {
    const tris = [];
    tris.push(...buildArcMesh(1.18, 1.38, 0.04, 0, PI * 2, 42, baseId));
    tris.push(...buildArcMesh(0.24, 0.56, 0.045, 0, PI * 2, 24, baseId + 8));
    for (let s = 0; s < 3; s++) {
      const ang = s * (PI * 2 / 3);
      tris.push(...buildArcMesh(0.52, 1.22, 0.04, ang - 0.30, ang + 0.30, 8, baseId + 16 + s * 6));
    }
    return tris;
  }

  function buildRibbonTris(pts, halfW, fid) {
    const tris = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i], p1 = pts[i + 1];
      const a = [p0[0], p0[1], p0[2] + halfW], b = [p0[0], p0[1], p0[2] - halfW];
      const c = [p1[0], p1[1], p1[2] - halfW], d = [p1[0], p1[1], p1[2] + halfW];
      const dx = p1[0] - p0[0], dy = p1[1] - p0[1], len = sqrt(dx * dx + dy * dy) || 1;
      const nx = -dy / len, ny = dx / len;
      tris.push({ a, b, c, fid, kind: 3, nx, ny, nz: 0, u0: i / pts.length, v0: 0, u1: i / pts.length, v1: 1, u2: (i + 1) / pts.length, v2: 1 });
      tris.push({ a, b: c, c: d, fid, kind: 3, nx, ny, nz: 0, u0: i / pts.length, v0: 0, u1: (i + 1) / pts.length, v1: 1, u2: (i + 1) / pts.length, v2: 0 });
    }
    return tris;
  }

  const FLANGE_L = buildFlangeMesh(10);
  const FLANGE_R = buildFlangeMesh(50);
  const PACK_L = buildArcMesh(0.56, 1.08, 0.085, 0, PI * 2, 32, 90, 3, 3);
  const PACK_R = buildArcMesh(0.56, 0.78, 0.085, 0, PI * 2, 28, 98, 3, 3);
  const ROLLER_L = buildArcMesh(0.06, 0.16, 0.12, 0, PI * 2, 16, 110, 3, 3);
  const ROLLER_R = buildArcMesh(0.06, 0.16, 0.12, 0, PI * 2, 16, 118, 3, 3);
  const CHASSIS = buildBoxMesh(6.20, 4.10, 0.22, 140, 1, 1);
  const PLINTH = buildBoxMesh(6.20, 0.86, 0.14, 150, 0, 1);
  const HEADBLK = buildBoxMesh(1.12, 0.44, 0.26, 160, 3, 2);
  const SPINDLE_L = buildArcMesh(0.0, 0.16, 0.30, 0, PI * 2, 12, 170, 3, 3);
  const SPINDLE_R = buildArcMesh(0.0, 0.16, 0.30, 0, PI * 2, 12, 176, 3, 3);

  // ---------- 12s Choreographed Seamless Loop ----------
  const T_ANT = 1.15, T_RUN = 1.80, T_EXP = 3.45, T_FLIP = 5.40, T_WIDE = 7.55, T_SNAP = 8.90, T_RET = 9.85;
  const PHASES = [
    { a: 0.00, b: T_ANT, id: "hero", name: "左盘巨构" },
    { a: T_ANT, b: T_RUN, id: "antic", name: "蓄力绷紧" },
    { a: T_RUN, b: T_EXP, id: "run", name: "差速走带" },
    { a: T_EXP, b: T_FLIP, id: "explode", name: "斜轴拆解" },
    { a: T_FLIP, b: T_WIDE, id: "flip", name: "贴脸反打" },
    { a: T_WIDE, b: T_SNAP, id: "wide", name: "广角喘息" },
    { a: T_SNAP, b: T_RET, id: "snap", name: "压合回绷" },
    { a: T_RET, b: LOOP, id: "settle", name: "闭环余韵" }
  ];

  const REEL_SEP = 1.56;
  const SPIN_W = 4.6, SPIN_Z = 0.64;
  const SEP_W = 5.0, SEP_Z = 0.56;
  const BODY_W = 4.0, BODY_Z = 0.68;
  const CAM_W = 3.8, CAM_Z = 0.70;

  const spinLSteps = seqScalar(0.32, [[T_ANT, 0.14], [T_RUN, 1.95], [T_EXP, 2.40], [T_FLIP, 0.90], [T_WIDE, 1.25], [T_SNAP, 0.32]]);
  const spinRSteps = seqScalar(-0.48, [[T_ANT, -0.22], [T_RUN, -3.10], [T_EXP, -3.85], [T_FLIP, -1.40], [T_WIDE, -1.95], [T_SNAP, -0.48]]);
  const chassisZSteps = seqScalar(-0.34, [[T_EXP, -1.18], [T_FLIP, -1.32], [T_WIDE, -0.58], [T_SNAP, -0.34]]);
  const zLSteps = seqScalar(0, [[T_EXP, -0.36], [T_FLIP, -0.45], [T_WIDE, -0.18], [T_SNAP, 0]]);
  const zRSteps = seqScalar(0, [[T_EXP, 0.64], [T_FLIP, 0.82], [T_WIDE, 0.34], [T_SNAP, 0]]);
  const flangeGapSteps = seqScalar(0.11, [[T_EXP, 0.26], [T_FLIP, 0.30], [T_WIDE, 0.16], [T_SNAP, 0.11]]);
  const flipRSteps = seqScalar(0, [[T_EXP, 0.22], [T_FLIP, PI * 0.92], [T_WIDE, 0.32], [T_SNAP, 0]]);
  const rollerZSteps = seqScalar(0, [[T_EXP, 0.58], [T_WIDE, 0.28], [T_SNAP, 0]]);

  const GX0 = 0.85, GY0 = -0.32, ZOOM0 = 1.28, YAW0 = 0.44, PITCH0 = 0.22, ROLL0 = -0.10;
  const gXSteps = seqScalar(GX0, [[T_ANT, 0.74], [T_RUN, -0.18], [T_EXP, 0.04], [T_FLIP, -0.82], [T_WIDE, 0.00], [T_SNAP, 0.42], [T_RET, GX0]]);
  const gYSteps = seqScalar(GY0, [[T_ANT, -0.24], [T_RUN, 0.08], [T_EXP, 0.12], [T_FLIP, -0.14], [T_WIDE, 0.06], [T_SNAP, -0.12], [T_RET, GY0]]);
  const gYawSteps = seqScalar(YAW0, [[T_ANT, 0.36], [T_RUN, -0.24], [T_EXP, 0.74], [T_FLIP, -0.68], [T_WIDE, 0.22], [T_SNAP, 0.34], [T_RET, YAW0]]);
  const gPitchSteps = seqScalar(PITCH0, [[T_ANT, 0.26], [T_RUN, 0.14], [T_EXP, 0.20], [T_FLIP, 0.16], [T_WIDE, 0.18], [T_SNAP, 0.12], [T_RET, PITCH0]]);
  const gRollSteps = seqScalar(ROLL0, [[T_ANT, -0.16], [T_RUN, 0.08], [T_EXP, -0.14], [T_FLIP, 0.14], [T_WIDE, 0.00], [T_SNAP, -0.06], [T_RET, ROLL0]]);
  const gZoomSteps = seqScalar(ZOOM0, [[T_ANT, 1.18], [T_RUN, 1.22], [T_EXP, 1.14], [T_FLIP, 1.30], [T_WIDE, 0.94], [T_SNAP, 1.20], [T_RET, ZOOM0]]);

  const CAM0 = [0.22, 0.12, 3.85];
  const camSteps = seqVec(CAM0, [
    [T_ANT, 0.30, 0.08, 4.10],
    [T_RUN, -0.28, 0.16, 4.15],
    [T_EXP, -0.78, -0.18, 4.95],
    [T_FLIP, 0.66, 0.22, 3.55],
    [T_WIDE, 0.00, 0.16, 5.75],
    [T_SNAP, 0.12, 0.06, 4.00],
    [T_RET, CAM0[0], CAM0[1], CAM0[2]]
  ]);

  const LIGHT = (() => { const x = -0.50, y = 0.78, z = 0.55, l = sqrt(x * x + y * y + z * z); return [x / l, y / l, z / l]; })();
  const FILL = (() => { const x = 0.80, y = 0.18, z = 0.50, l = sqrt(x * x + y * y + z * z); return [x / l, y / l, z / l]; })();

  const zb = new Float32Array(N);
  const pfb = new Uint16Array(N);
  const pkind = new Uint8Array(N);
  const pnx = new Float32Array(N);
  const pny = new Float32Array(N);
  const pnz = new Float32Array(N);
  const pu = new Float32Array(N);
  const pv = new Float32Array(N);
  const pfog = new Float32Array(N);
  const gidx = new Uint8Array(N);
  const gtone = new Uint8Array(N);
  const camTmp = [0, 0, 0];

  const FOV_SCALE = 2.08;
  function getAspect() {
    const w = (typeof W === "number" && W > 0) ? W : ((TOKENS && TOKENS.canvas && TOKENS.canvas.logicalWidth) || 960);
    const h = (typeof H === "number" && H > 0) ? H : ((TOKENS && TOKENS.canvas && TOKENS.canvas.logicalHeight) || 720);
    return w / h;
  }

  function makeCam(cx, cy, cz, tx, ty, tz) {
    let fx = tx - cx, fy = ty - cy, fz = tz - cz;
    const fl = sqrt(fx * fx + fy * fy + fz * fz) || 1;
    fx /= fl; fy /= fl; fz /= fl;
    let rx = -fz, ry = 0, rz = fx;
    const rl = sqrt(rx * rx + rz * rz) || 1;
    rx /= rl; rz /= rl;
    return { cx, cy, cz, fx, fy, fz, rx, ry, rz, ux: ry * fz - rz * fy, uy: rz * fx - rx * fz, uz: rx * fy - ry * fx };
  }
  function eulerMat(rx, ry, rz) {
    const cx = cos(rx), sx = sin(rx), cy = cos(ry), sy = sin(ry), cz = cos(rz), sz = sin(rz);
    return [cy * cz, cy * sz, -sy, sx * sy * cz - cx * sz, sx * sy * sz + cx * cz, sx * cy, cx * sy * cz + sx * sz, cx * sy * sz - sx * cz, cx * cy];
  }
  function mulMat(A, B) {
    return [
      A[0] * B[0] + A[1] * B[3] + A[2] * B[6], A[0] * B[1] + A[1] * B[4] + A[2] * B[7], A[0] * B[2] + A[1] * B[5] + A[2] * B[8],
      A[3] * B[0] + A[4] * B[3] + A[5] * B[6], A[3] * B[1] + A[4] * B[4] + A[5] * B[7], A[3] * B[2] + A[4] * B[5] + A[5] * B[8],
      A[6] * B[0] + A[7] * B[3] + A[8] * B[6], A[6] * B[1] + A[7] * B[4] + A[8] * B[7], A[6] * B[2] + A[7] * B[5] + A[8] * B[8]
    ];
  }
  function xformPt(p, M, ox, oy, oz, zoom, cam) {
    const lx = p[0] * zoom, ly = p[1] * zoom, lz = p[2] * zoom;
    const wx = lx * M[0] + ly * M[3] + lz * M[6] + ox;
    const wy = lx * M[1] + ly * M[4] + lz * M[7] + oy;
    const wz = lx * M[2] + ly * M[5] + lz * M[8] + oz;
    const dx = wx - cam.cx, dy = wy - cam.cy, dz = wz - cam.cz;
    const cz = dx * cam.fx + dy * cam.fy + dz * cam.fz;
    if (cz <= 0.25) return null;
    const cx = dx * cam.rx + dy * cam.ry + dz * cam.rz;
    const cy = dx * cam.ux + dy * cam.uy + dz * cam.uz;
    return [((cx / cz) * (FOV_SCALE / getAspect()) * 0.5 + 0.5) * COLS, ((-cy / cz) * FOV_SCALE * 0.5 + 0.5) * ROWS, cz];
  }
  function rasterTri(tri, M, ox, oy, oz, zoom, cam) {
    const p0 = xformPt(tri.a, M, ox, oy, oz, zoom, cam);
    const p1 = xformPt(tri.b, M, ox, oy, oz, zoom, cam);
    const p2 = xformPt(tri.c, M, ox, oy, oz, zoom, cam);
    if (!p0 || !p1 || !p2) return;
    const x0 = p0[0], y0 = p0[1], z0 = p0[2];
    const x1 = p1[0], y1 = p1[1], z1 = p1[2];
    const x2 = p2[0], y2 = p2[1], z2 = p2[2];
    const area = (x1 - x0) * (y2 - y0) - (y1 - y0) * (x2 - x0);
    if (abs(area) < 1e-4) return;
    const invA = 1 / area;
    const wnx = tri.nx * M[0] + tri.ny * M[3] + tri.nz * M[6];
    const wny = tri.nx * M[1] + tri.ny * M[4] + tri.nz * M[7];
    const wnz = tri.nx * M[2] + tri.ny * M[5] + tri.nz * M[8];
    const minX = max(0, floor(min(x0, x1, x2))), maxX = min(COLS - 1, floor(max(x0, x1, x2)));
    const minY = max(0, floor(min(y0, y1, y2))), maxY = min(ROWS - 1, floor(max(y0, y1, y2)));
    const iz0 = 1 / z0, iz1 = 1 / z1, iz2 = 1 / z2;
    for (let r = minY; r <= maxY; r++) {
      const py = r + 0.5, base = r * COLS;
      for (let q = minX; q <= maxX; q++) {
        const px = q + 0.5;
        const w0 = ((x1 - px) * (y2 - py) - (y1 - py) * (x2 - px)) * invA;
        const w1 = ((x2 - px) * (y0 - py) - (y2 - py) * (x0 - px)) * invA;
        const w2 = 1 - w0 - w1;
        if (w0 < -1e-4 || w1 < -1e-4 || w2 < -1e-4) continue;
        const z = 1 / (w0 * iz0 + w1 * iz1 + w2 * iz2);
        const idx = base + q;
        if (z < zb[idx]) {
          zb[idx] = z; pfb[idx] = tri.fid; pkind[idx] = tri.kind;
          pnx[idx] = wnx; pny[idx] = wny; pnz[idx] = wnz;
          pu[idx] = (w0 * tri.u0 * iz0 + w1 * tri.u1 * iz1 + w2 * tri.u2 * iz2) * z;
          pv[idx] = (w0 * tri.v0 * iz0 + w1 * tri.v1 * iz1 + w2 * tri.v2 * iz2) * z;
          pfog[idx] = clamp((z - 2.6) / 5.4);
        }
      }
    }
  }
  function drawMesh(tris, M, ox, oy, oz, zoom, cam) {
    for (let i = 0; i < tris.length; i++) rasterTri(tris[i], M, ox, oy, oz, zoom, cam);
  }
  function toDeckPos(lx, ly, lz, Mg, gX, gY, gZoom) {
    return [
      gX + (lx * Mg[0] + ly * Mg[3] + lz * Mg[6]) * gZoom,
      gY + (lx * Mg[1] + ly * Mg[4] + lz * Mg[7]) * gZoom,
      (lx * Mg[2] + ly * Mg[5] + lz * Mg[8]) * gZoom
    ];
  }

  function render(tRaw) {
    const t = ((tRaw % LOOP) + LOOP) % LOOP;
    zb.fill(1e9); pfb.fill(0); gidx.fill(0); gtone.fill(0);
    springVec(t, camSteps, CAM_W, CAM_Z, camTmp);
    const cam = makeCam(CAM0[0] + camTmp[0], CAM0[1] + camTmp[1], CAM0[2] + camTmp[2], 0, 0, 0);
    const gX = GX0 + springSeq(t, gXSteps, BODY_W, BODY_Z);
    const gY = GY0 + springSeq(t, gYSteps, BODY_W, BODY_Z);
    const gYaw = YAW0 + springSeq(t, gYawSteps, BODY_W, BODY_Z);
    const gPitch = PITCH0 + springSeq(t, gPitchSteps, BODY_W, BODY_Z);
    const gRoll = ROLL0 + springSeq(t, gRollSteps, BODY_W, BODY_Z);
    const gZoom = ZOOM0 + springSeq(t, gZoomSteps, 4.6, 0.60);
    const Mg = eulerMat(gPitch, gYaw, gRoll);
    const spinL = 0.32 + springSeq(t, spinLSteps, SPIN_W, SPIN_Z);
    const spinR = -0.48 + springSeq(t, spinRSteps, SPIN_W, SPIN_Z);
    const cZ = -0.34 + springSeq(t, chassisZSteps, SEP_W, SEP_Z);
    const zL = springSeq(t, zLSteps, SEP_W, SEP_Z);
    const zR = springSeq(t, zRSteps, SEP_W, SEP_Z);
    const gap = 0.11 + springSeq(t, flangeGapSteps, SEP_W, SEP_Z);
    const flipR = springSeq(t, flipRSteps, SEP_W, 0.58);
    const rZ = springSeq(t, rollerZSteps, SEP_W, SEP_Z);

    const pChas = toDeckPos(0, -0.05, cZ, Mg, gX, gY, gZoom);
    drawMesh(CHASSIS, Mg, pChas[0], pChas[1], pChas[2], gZoom, cam);
    const pPlin = toDeckPos(0, -1.66, cZ + 0.14, Mg, gX, gY, gZoom);
    drawMesh(PLINTH, Mg, pPlin[0], pPlin[1], pPlin[2], gZoom, cam);
    const pHead = toDeckPos(0, -1.26, rZ * 0.72 - 0.08, Mg, gX, gY, gZoom);
    drawMesh(HEADBLK, Mg, pHead[0], pHead[1], pHead[2], gZoom, cam);
    const pSpL = toDeckPos(-REEL_SEP, 0.24, cZ + 0.24, Mg, gX, gY, gZoom);
    const pSpR = toDeckPos(REEL_SEP, 0.24, cZ + 0.24, Mg, gX, gY, gZoom);
    drawMesh(SPINDLE_L, Mg, pSpL[0], pSpL[1], pSpL[2], gZoom, cam);
    drawMesh(SPINDLE_R, Mg, pSpR[0], pSpR[1], pSpR[2], gZoom, cam);

    const ML = mulMat(eulerMat(0, 0, spinL), Mg);
    const pLF = toDeckPos(-REEL_SEP, 0.24, zL + gap, Mg, gX, gY, gZoom);
    const pLP = toDeckPos(-REEL_SEP, 0.24, zL, Mg, gX, gY, gZoom);
    const pLB = toDeckPos(-REEL_SEP, 0.24, zL - gap, Mg, gX, gY, gZoom);
    drawMesh(FLANGE_L, ML, pLF[0], pLF[1], pLF[2], gZoom, cam);
    drawMesh(PACK_L, ML, pLP[0], pLP[1], pLP[2], gZoom, cam);
    drawMesh(FLANGE_L, ML, pLB[0], pLB[1], pLB[2], gZoom, cam);

    const MR = mulMat(eulerMat(0, flipR, spinR), Mg);
    const pRF = toDeckPos(REEL_SEP, 0.24, zR + gap, Mg, gX, gY, gZoom);
    const pRP = toDeckPos(REEL_SEP, 0.24, zR, Mg, gX, gY, gZoom);
    const pRB = toDeckPos(REEL_SEP, 0.24, zR - gap, Mg, gX, gY, gZoom);
    drawMesh(FLANGE_R, MR, pRF[0], pRF[1], pRF[2], gZoom, cam);
    drawMesh(PACK_R, MR, pRP[0], pRP[1], pRP[2], gZoom, cam);
    drawMesh(FLANGE_R, MR, pRB[0], pRB[1], pRB[2], gZoom, cam);

    const pRollL = toDeckPos(-0.78, -1.22, rZ, Mg, gX, gY, gZoom);
    const pRollR = toDeckPos(0.78, -1.22, rZ, Mg, gX, gY, gZoom);
    drawMesh(ROLLER_L, Mg, pRollL[0], pRollL[1], pRollL[2], gZoom, cam);
    drawMesh(ROLLER_R, Mg, pRollR[0], pRollR[1], pRollR[2], gZoom, cam);

    const tapePts = [[-REEL_SEP - 0.92, -0.26, zL], [-0.78, -1.36, rZ], [0.00, -1.36, rZ], [0.78, -1.36, rZ], [REEL_SEP + 0.68, -0.18, zR]];
    drawMesh(buildRibbonTris(tapePts, 0.068, 130), Mg, gX, gY, 0, gZoom, cam);

    for (let r = 0; r < ROWS; r++) {
      const base = r * COLS;
      for (let q = 0; q < COLS; q++) {
        const idx = base + q, here = pfb[idx];
        if (!here) continue;
        let nx = pnx[idx], ny = pny[idx], nz = pnz[idx];
        const nl = sqrt(nx * nx + ny * ny + nz * nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        const vx = -cam.fx, vy = -cam.fy, vz = -cam.fz;
        if (nx * vx + ny * vy + nz * vz < 0) { nx = -nx; ny = -ny; nz = -nz; }
        const facing = clamp(nx * vx + ny * vy + nz * vz);
        const diff = max(0, nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]);
        const fill = max(0, nx * FILL[0] + ny * FILL[1] + nz * FILL[2]);
        const fog = pfog[idx];
        const shade = clamp((0.46 + 0.54 * diff + 0.14 * fill + 0.30 * facing) * (1 - fog * 0.42));
        const edge = q === 0 || q === COLS - 1 || r === 0 || r === ROWS - 1 ||
          pfb[idx - 1] !== here || pfb[idx + 1] !== here ||
          pfb[idx - COLS] !== here || pfb[idx + COLS] !== here;
        const kind = pkind[idx], u = pu[idx];
        const th = (BAYER[((r & 3) << 2) | (q & 3)] + 0.5) / 16;
        let chc = "x", tone = 1;
        if (kind === 3) {
          if (edge) { chc = "#"; tone = fog < 0.45 ? 4 : 3; }
          else { chc = "="; tone = shade > 0.65 ? 3 : 2; }
        } else if (edge) {
          chc = "#"; tone = fog < 0.35 ? 4 : fog < 0.68 ? 3 : 2;
        } else if (kind === 0) {
          if (abs(u - 0.5) < 0.10) { chc = "+"; tone = 3; }
          else { chc = "x"; tone = shade > 0.78 ? 3 : 2; }
        } else if (kind === 1) {
          if (abs(u - 0.5) < 0.10) { chc = "+"; tone = 2; }
          else { chc = "o"; tone = 1; }
        } else {
          const ri = floor(clamp(shade * 8.4 + th - 0.5, 0, 8.999));
          chc = RAMP[max(0, min(8, ri))];
          tone = shade > 0.80 ? 3 : shade > 0.50 ? 2 : 1;
        }
        gidx[idx] = GIDX[chc] + 1;
        gtone[idx] = tone;
      }
    }
    return { cam, gX, gY, gYaw, gPitch, gRoll, gZoom };
  }

  function grid(t) {
    render(t);
    const chars = [];
    for (let r = 0; r < ROWS; r++) {
      const row = [], base = r * COLS;
      for (let q = 0; q < COLS; q++) {
        const gi = gidx[base + q];
        row.push(gi ? GLYPHS[gi - 1] : " ");
      }
      chars.push(row);
    }
    return { chars, cols: COLS, rows: ROWS };
  }

  function measure(frame) {
    let occ = 0;
    const set = new Set();
    for (let r = 0; r < frame.rows; r++) {
      for (let q = 0; q < frame.cols; q++) {
        const ch = frame.chars[r][q];
        if (ch !== " ") { occ++; set.add(ch); }
      }
    }
    return { coverage: occ / (frame.cols * frame.rows), uniqueGlyphs: set.size };
  }

  function difference(a, b) {
    let diff = 0;
    for (let r = 0; r < a.rows; r++) {
      for (let q = 0; q < a.cols; q++) if (a.chars[r][q] !== b.chars[r][q]) diff++;
    }
    return diff / (a.rows * a.cols);
  }

  function probe(t) {
    const s = render(t);
    return { t, gx: s.gX, gy: s.gY, zoom: s.gZoom, roll: s.gRoll, cam: [s.cam.cx, s.cam.cy, s.cam.cz] };
  }

  function draw(t) {
    const C = TOKENS.colors;
    const cw = W / COLS, ch = H / ROWS;
    const fontSize = min(ch * 1.14, cw * 1.60);
    rect(0, 0, W, H, C.depth);
    render(t);
    const toneColor = ["", C.cobaltStrong || C.blue, C.oceanMid || C.edgeBlue, C.aqua, C.paper];
    c.save();
    c.font = `700 ${fontSize.toFixed(2)}px ui-monospace, "Cascadia Mono", "SFMono-Regular", Menlo, Consolas, monospace`;
    c.textBaseline = "middle";
    c.textAlign = "left";
    const m = c.measureText("M").width;
    if ("letterSpacing" in c) c.letterSpacing = `${(cw - m).toFixed(3)}px`;
    for (let r = 0; r < ROWS; r++) {
      const base = r * COLS, y = (r + 0.52) * ch;
      let q = 0;
      while (q < COLS) {
        let gi = gidx[base + q];
        if (!gi) { q++; continue; }
        const q0 = q, tone = gtone[base + q];
        let str = "";
        while (q < COLS) {
          gi = gidx[base + q];
          if (!gi || gtone[base + q] !== tone) break;
          str += GLYPHS[gi - 1];
          q++;
        }
        c.fillStyle = toneColor[tone];
        c.fillText(str, q0 * cw, y);
      }
    }
    c.restore();
  }

  const LIMITS = { coverage: 0.14, uniqueGlyphs: 3 };
  const SCENE = {
    name: "REEL",
    framing: "partial-crop",
    grid: [COLS, ROWS],
    cycle: LOOP,
    phases: PHASES,
    windUp: WIND,
    spring: { spin: [SPIN_W, SPIN_Z], sep: [SEP_W, SEP_Z], body: [BODY_W, BODY_Z], cam: [CAM_W, CAM_Z] }
  };

  function audit() {
    const g0 = grid(0), g12 = grid(LOOP);
    const m0 = measure(g0);
    const loopDiff = difference(g0, g12);
    const issues = [];
    if (loopDiff > 1e-9) issues.push({ code: "REEL_LOOP_BREAK", value: loopDiff });
    if (m0.coverage < LIMITS.coverage) issues.push({ code: "REEL_LOW_DENSITY", value: m0.coverage, min: LIMITS.coverage });
    if (m0.uniqueGlyphs < LIMITS.uniqueGlyphs) issues.push({ code: "REEL_FEW_GLYPHS", value: m0.uniqueGlyphs, min: LIMITS.uniqueGlyphs });
    return { status: issues.length ? "BLOCK" : "PASS", issues, metrics: { ...m0, loopDifference: loopDiff } };
  }

  return { grid, draw, measure, difference, probe, audit, SCENE, LIMITS, PHASES, LOOP };
})();
