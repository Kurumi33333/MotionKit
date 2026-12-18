// ============================================================================
// ASCII 3D / ARMILLARY — solid triangle-rasterized astrolabe background preset.
//
// One background per work: pure solid C.depth base, 192 x 104 glyph cells,
// 12-second seamless loop, 9 phases, 4 solid architectural layers (outer collar,
// opposing crescent arcs, triple aperture sector plates, inner dial ring) +
// faceted octahedral diamond core. Uses monumental partial-crop framing
// (deliberately pushing arcs off the frame edges) paired with a single wide
// breathing beat. All motion channels are closed-form underdamped spring steps.
//
// Zero hardcoded hex colors: consumes TOKENS.colors at draw time.
// ============================================================================
const ARMILLARY = (() => {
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
    if (abs(prev - v0) > 1e-9) throw new Error("ARMILLARY seqScalar not closed: " + (prev - v0));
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
      throw new Error("ARMILLARY seqVec not closed");
    }
    return steps;
  }

  // ---------- Solid 3D mesh builders ----------
  function buildArcMesh(rIn, rOut, halfH, a0, a1, segs, baseId) {
    const tris = [];
    const step = (a1 - a0) / segs;
    for (let i = 0; i < segs; i++) {
      const t0 = a0 + i * step, t1 = t0 + step;
      const c0 = cos(t0), s0 = sin(t0), c1 = cos(t1), s1 = sin(t1);
      const i0f = [rIn * c0, rIn * s0, halfH], i1f = [rIn * c1, rIn * s1, halfH];
      const o0f = [rOut * c0, rOut * s0, halfH], o1f = [rOut * c1, rOut * s1, halfH];
      const i0b = [rIn * c0, rIn * s0, -halfH], i1b = [rIn * c1, rIn * s1, -halfH];
      const o0b = [rOut * c0, rOut * s0, -halfH], o1b = [rOut * c1, rOut * s1, -halfH];
      tris.push({ a: i0f, b: o0f, c: o1f, fid: baseId + 0, kind: 0, nx: 0, ny: 0, nz: 1, u0: 0, v0: i / segs, u1: 1, v1: i / segs, u2: 1, v2: (i + 1) / segs });
      tris.push({ a: i0f, b: o1f, c: i1f, fid: baseId + 0, kind: 0, nx: 0, ny: 0, nz: 1, u0: 0, v0: i / segs, u1: 1, v1: (i + 1) / segs, u2: 0, v2: (i + 1) / segs });
      tris.push({ a: o0b, b: i0b, c: i1b, fid: baseId + 1, kind: 1, nx: 0, ny: 0, nz: -1, u0: 1, v0: i / segs, u1: 0, v1: i / segs, u2: 0, v2: (i + 1) / segs });
      tris.push({ a: o0b, b: i1b, c: o1b, fid: baseId + 1, kind: 1, nx: 0, ny: 0, nz: -1, u0: 1, v0: i / segs, u1: 0, v1: (i + 1) / segs, u2: 1, v2: (i + 1) / segs });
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

  function buildOctahedron(r, baseId) {
    const verts = [[0, r * 1.25, 0], [0, -r * 1.25, 0], [r, 0, 0], [0, 0, r], [-r, 0, 0], [0, 0, -r]];
    const faces = [[0, 3, 2], [0, 4, 3], [0, 5, 4], [0, 2, 5], [1, 2, 3], [1, 3, 4], [1, 4, 5], [1, 5, 2]];
    return faces.map((f, idx) => {
      const a = verts[f[0]], b = verts[f[1]], c = verts[f[2]];
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const nl = sqrt(nx * nx + ny * ny + nz * nz) || 1;
      return { a, b, c, fid: baseId + idx, kind: 3, nx: nx / nl, ny: ny / nl, nz: nz / nl, u0: 0, v0: 0, u1: 1, v1: 0, u2: 0.5, v2: 1 };
    });
  }

  const LAYERS = [
    { tris: buildArcMesh(1.42, 1.66, 0.045, 0, PI * 2, 48, 8), zExp: -1.95 },
    { tris: [...buildArcMesh(1.06, 1.32, 0.052, -1.18, 1.18, 22, 16), ...buildArcMesh(1.06, 1.32, 0.052, PI - 1.18, PI + 1.18, 22, 24)], zExp: -0.65 },
    { tris: [...buildArcMesh(0.70, 0.96, 0.056, 0, 1.32, 14, 32), ...buildArcMesh(0.70, 0.96, 0.056, PI * 2 / 3, PI * 2 / 3 + 1.32, 14, 40), ...buildArcMesh(0.70, 0.96, 0.056, PI * 4 / 3, PI * 4 / 3 + 1.32, 14, 48)], zExp: 0.65 },
    { tris: buildArcMesh(0.36, 0.60, 0.062, 0, PI * 2, 32, 56), zExp: 1.95 }
  ];
  const CORE_TRIS = buildOctahedron(0.24, 72);

  // ---------- 12s partial-crop choreography ----------
  const T_ANT = 1.10, T_ALIGN = 1.75, T_EXP = 3.15, T_FLIP = 5.20, T_H2 = 7.55, T_CLOSE = 8.85, T_TILT = 9.75;
  const PHASES = [
    { a: 0.00, b: T_ANT,   id: "hero",    name: "左缘巨弧" },
    { a: T_ANT, b: T_ALIGN, id: "antic",  name: "蓄力后拉" },
    { a: T_ALIGN, b: T_EXP, id: "align",  name: "特写斜刃" },
    { a: T_EXP, b: T_FLIP, id: "explode", name: "对角爆开" },
    { a: T_FLIP, b: T_H2,  id: "flip",    name: "贴脸翻转" },
    { a: T_H2, b: T_CLOSE, id: "hold2",   name: "广角喘息" },
    { a: T_CLOSE, b: T_TILT, id: "closeZ", name: "近景压合" },
    { a: T_TILT, b: 10.95, id: "reTilt",  name: "展开归位" },
    { a: 10.95, b: LOOP,   id: "settle",  name: "闭环余韵" }
  ];

  const REST_POSE = [
    { rx: 0.18, ry: -0.16, rz: 0.00 },
    { rx: -0.32, ry: 0.54, rz: 0.25 },
    { rx: 0.64, ry: 0.28, rz: -0.35 },
    { rx: -0.22, ry: -0.58, rz: 0.52 }
  ];
  const EXP_SPIN = [
    { rx: 0, ry: 0, rz: 0.22 },
    { rx: 0, ry: PI, rz: -0.78 },
    { rx: 0, ry: 0, rz: 1.15 },
    { rx: 0, ry: PI, rz: -0.45 }
  ];

  const RING_W = 5.6, RING_Z = 0.56;
  const Z_W = 5.2, Z_Z = 0.52;
  const BODY_W = 4.2, BODY_Z = 0.66;
  const CAM_W = 4.0, CAM_Z = 0.68;

  const lRx = [], lRy = [], lRz = [], lZ = [];
  for (let i = 0; i < 4; i++) {
    const r0 = REST_POSE[i], ex = EXP_SPIN[i];
    const stA = i * 0.08, stE = i * 0.065, stC = (3 - i) * 0.055, stT = i * 0.08;
    lRx.push(seqScalar(r0.rx, [[T_ALIGN + stA, 0], [T_TILT + stT, r0.rx]]));
    lRy.push(seqScalar(r0.ry, [[T_ALIGN + stA, 0], [T_FLIP + stE, ex.ry], [T_CLOSE + stC, 0], [T_TILT + stT, r0.ry]]));
    lRz.push(seqScalar(r0.rz, [[T_ALIGN + stA, 0], [T_EXP + stE, ex.rz], [T_FLIP + stE, -ex.rz * 1.1], [T_CLOSE + stC, 0], [T_TILT + stT, r0.rz]]));
    lZ.push(seqScalar(0, [[T_EXP + stE, LAYERS[i].zExp], [T_CLOSE + stC, 0]]));
  }

  const GX0 = -1.16, GY0 = -0.30, ZOOM0 = 1.38, YAW0 = 0.50, PITCH0 = 0.28, ROLL0 = -0.16;
  const gXSteps = seqScalar(GX0, [[T_ANT, -1.02], [T_ALIGN, -0.34], [T_EXP, 0.14], [T_FLIP, -0.24], [T_H2, -0.44], [T_CLOSE, -0.62], [T_TILT, GX0]]);
  const gYSteps = seqScalar(GY0, [[T_ANT, -0.22], [T_ALIGN, 0.10], [T_EXP, 0.12], [T_FLIP, -0.08], [T_H2, 0.00], [T_CLOSE, -0.10], [T_TILT, GY0]]);
  const gYawSteps = seqScalar(YAW0, [[T_ANT, 0.38], [T_ALIGN, 0.86], [T_EXP, 0.88], [T_FLIP, -0.74], [T_H2, -0.54], [T_CLOSE, 0.36], [T_TILT, YAW0]]);
  const gPitchSteps = seqScalar(PITCH0, [[T_ANT, 0.34], [T_ALIGN, -0.24], [T_EXP, 0.24], [T_FLIP, 0.16], [T_H2, 0.24], [T_CLOSE, -0.14], [T_TILT, PITCH0]]);
  const gRollSteps = seqScalar(ROLL0, [[T_ANT, -0.22], [T_ALIGN, 0.28], [T_EXP, -0.14], [T_FLIP, 0.14], [T_H2, 0.08], [T_CLOSE, 0.00], [T_TILT, ROLL0]]);
  const gZoomSteps = seqScalar(ZOOM0, [[T_ANT, 1.24], [T_ALIGN, 1.42], [T_EXP, 1.26], [T_FLIP, 1.40], [T_H2, 1.04], [T_CLOSE, 1.32], [T_TILT, ZOOM0]]);

  const CAM0 = [0.12, 0.10, 3.20];
  const camSteps = seqVec(CAM0, [
    [T_ANT, 0.18, 0.06, 3.55],
    [T_ALIGN, -0.45, 0.22, 2.95],
    [T_EXP, -0.82, -0.24, 4.35],
    [T_FLIP, 0.58, 0.20, 3.05],
    [T_H2, 0.64, 0.26, 4.85],
    [T_CLOSE, -0.18, 0.08, 3.20],
    [T_TILT, CAM0[0], CAM0[1], CAM0[2]]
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
    const gZoom = ZOOM0 + springSeq(t, gZoomSteps, 4.8, 0.58);
    const Mg = eulerMat(gPitch, gYaw, gRoll);
    for (let li = 0; li < LAYERS.length; li++) {
      const rx = REST_POSE[li].rx + springSeq(t, lRx[li], RING_W, RING_Z);
      const ry = REST_POSE[li].ry + springSeq(t, lRy[li], RING_W, RING_Z);
      const rz = REST_POSE[li].rz + springSeq(t, lRz[li], RING_W, RING_Z);
      const zOff = springSeq(t, lZ[li], Z_W, Z_Z);
      const M = mulMat(eulerMat(rx, ry, rz), Mg);
      const ox = gX + zOff * Mg[6] * gZoom, oy = gY + zOff * Mg[7] * gZoom, oz = zOff * Mg[8] * gZoom;
      const tris = LAYERS[li].tris;
      for (let i = 0; i < tris.length; i++) rasterTri(tris[i], M, ox, oy, oz, gZoom, cam);
    }
    const Mc = mulMat(eulerMat(0.18, 0, 0.35), Mg);
    for (let i = 0; i < CORE_TRIS.length; i++) rasterTri(CORE_TRIS[i], Mc, gX, gY, 0, gZoom, cam);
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
        const kind = pkind[idx], u = pu[idx], v = pv[idx];
        const th = (BAYER[((r & 3) << 2) | (q & 3)] + 0.5) / 16;
        let chc = "x", tone = 1;
        if (kind === 3) {
          if (edge || shade > 0.76) { chc = "#"; tone = 4; }
          else if (shade > 0.52) { chc = "%"; tone = 3; }
          else { chc = "x"; tone = 2; }
        } else if (edge) {
          chc = "#"; tone = fog < 0.35 ? 4 : fog < 0.68 ? 3 : 2;
        } else if (kind === 0) {
          const isTick = abs(u - 0.5) < 0.08 && ((v * 16) % 1 < 0.16);
          if (isTick) { chc = "#"; tone = fog < 0.5 ? 4 : 3; }
          else { chc = "x"; tone = shade > 0.78 ? 3 : 2; }
        } else if (kind === 1) {
          if (abs(u - 0.5) < 0.11) { chc = "+"; tone = 2; }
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
    name: "ARMILLARY",
    framing: "partial-crop",
    grid: [COLS, ROWS],
    cycle: LOOP,
    phases: PHASES,
    windUp: WIND,
    spring: { ring: [RING_W, RING_Z], z: [Z_W, Z_Z], body: [BODY_W, BODY_Z], cam: [CAM_W, CAM_Z] }
  };

  function audit() {
    const g0 = grid(0), g12 = grid(LOOP);
    const m0 = measure(g0);
    const loopDiff = difference(g0, g12);
    const issues = [];
    if (loopDiff > 1e-9) issues.push({ code: "ARMILLARY_LOOP_BREAK", value: loopDiff });
    if (m0.coverage < LIMITS.coverage) issues.push({ code: "ARMILLARY_LOW_DENSITY", value: m0.coverage, min: LIMITS.coverage });
    if (m0.uniqueGlyphs < LIMITS.uniqueGlyphs) issues.push({ code: "ARMILLARY_FEW_GLYPHS", value: m0.uniqueGlyphs, min: LIMITS.uniqueGlyphs });
    return { status: issues.length ? "BLOCK" : "PASS", issues, metrics: { ...m0, loopDifference: loopDiff } };
  }

  return { grid, draw, measure, difference, probe, audit, SCENE, LIMITS, PHASES, LOOP };
})();
