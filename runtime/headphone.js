// ============================================================================
// ASCII 3D / HEADPHONE — minimalist wired over-ear headphone preset.
//
// One background per work: pure solid C.depth base, 192 x 104 glyph cells,
// 12-second seamless loop, 8 phases, sculpted continuous horseshoe arch with
// inner comfort pad, coaxial oval earcup stacks (cradle, shell, domed outer
// metallic medallion + bezel ring, inner acoustic well, driver cap, thick
// contoured earpad), and a single slender smooth wire. Uses tight partial-crop
// macro framing and dynamic multi-axis orbital rotation paired with one calm
// wide breather. All motion channels are closed-form underdamped spring steps.
//
// Zero hardcoded hex colors: consumes TOKENS.colors at draw time.
// ============================================================================
const HEADPHONE = (() => {
  const { abs, sqrt, floor, min, max, sin, cos, PI } = Math;
  const COLS = 192, ROWS = 104, N = COLS * ROWS;
  const LOOP = 12;
  const RAMP = "_-=+*ox%#";
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const GLYPHS = "_-=+*ox%#";
  const GIDX = {};
  for (let i = 0; i < GLYPHS.length; i++) GIDX[GLYPHS[i]] = i;
  const clamp = (v, a = 0, b = 1) => max(a, min(b, v));
  const pow2 = v => v * v;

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
    if (abs(prev - v0) > 1e-9) throw new Error("HEADPHONE seqScalar not closed: " + (prev - v0));
    return steps;
  }

  // ---------- Solid 3D mesh builders (outward-normal oriented) ----------
  function pushOrientedTri(tris, a, b, c, fid, kind, nx, ny, nz) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
    if (cx * nx + cy * ny + cz * nz < 0) tris.push({ a, b: c, c: b, fid, kind, nx, ny, nz });
    else tris.push({ a, b, c, fid, kind, nx, ny, nz });
  }
  function addQuad(tris, a, b, c, d, fid, kind, nx, ny, nz) {
    pushOrientedTri(tris, a, b, c, fid, kind, nx, ny, nz);
    pushOrientedTri(tris, a, c, d, fid, kind, nx, ny, nz);
  }

  function buildSculptedArch(baseId, a0, a1, rx, ry, yOff, baseThick, crownThick, baseHalfZ, crownHalfZ, frontKind, backKind, sideKind) {
    const tris = [];
    const segs = 50;
    const rings = [], centers = [];
    for (let i = 0; i <= segs; i++) {
      const f = i / segs, a = a0 + (a1 - a0) * f;
      const ca = cos(a), sa = sin(a);
      const cx = ca * rx, cy = sa * ry + yOff;
      centers.push([cx, cy, 0]);
      const nx = ca / rx, ny = sa / ry, nl = sqrt(nx * nx + ny * ny) || 1;
      const ux = nx / nl, uy = ny / nl;
      const crown = pow2(sin(f * PI));
      const thick = baseThick + (crownThick - baseThick) * crown;
      const halfZ = baseHalfZ + (crownHalfZ - baseHalfZ) * crown;
      const prof = [
        [-thick, -halfZ * 0.72], [-thick * 0.72, -halfZ], [thick * 0.72, -halfZ], [thick, -halfZ * 0.72],
        [thick, halfZ * 0.72], [thick * 0.72, halfZ], [-thick * 0.72, halfZ], [-thick, halfZ * 0.72]
      ];
      rings.push(prof.map(p => [cx + ux * p[0], cy + uy * p[0], p[1]]));
    }
    const ns = rings[0].length;
    for (let i = 0; i < segs; i++) {
      const r0 = rings[i], r1 = rings[i + 1], c0 = centers[i];
      for (let s = 0; s < ns; s++) {
        const sn = (s + 1) % ns;
        const a = r0[s], b = r1[s], c = r1[sn], d = r0[sn];
        const mx = (a[0] + c[0]) * 0.5 - c0[0], my = (a[1] + c[1]) * 0.5 - c0[1], mz = (a[2] + c[2]) * 0.5 - c0[2];
        const ml = sqrt(mx * mx + my * my + mz * mz) || 1;
        const kind = (s === 0 || s === 1 || s === 7) ? backKind : ((s === 3 || s === 4 || s === 5) ? frontKind : sideKind);
        addQuad(tris, a, b, c, d, baseId, kind, mx / ml, my / ml, mz / ml);
      }
    }
    return tris;
  }

  function buildOvalTorus(Rx, Ry, rTubeX, rTubeZ, segU, segV, baseId, outerKind = 2, innerKind = 1) {
    const tris = [];
    for (let i = 0; i < segU; i++) {
      const u0 = (i / segU) * PI * 2, u1 = ((i + 1) / segU) * PI * 2;
      const cu0 = cos(u0), su0 = sin(u0), cu1 = cos(u1), su1 = sin(u1);
      for (let j = 0; j < segV; j++) {
        const v0 = (j / segV) * PI * 2, v1 = ((j + 1) / segV) * PI * 2;
        const cv0 = cos(v0), sv0 = sin(v0), cv1 = cos(v1), sv1 = sin(v1);
        const p = (cu, su, cv, sv) => [(Rx + rTubeX * cv) * cu, (Ry + rTubeX * cv) * su, rTubeZ * sv];
        const a = p(cu0, su0, cv0, sv0), b = p(cu1, su1, cv0, sv0);
        const c = p(cu1, su1, cv1, sv1), d = p(cu0, su0, cv1, sv1);
        const cm = (u0 + u1) * 0.5, vm = (v0 + v1) * 0.5;
        const kind = (sin(vm) > 0.25) ? outerKind : innerKind;
        addQuad(tris, a, b, c, d, baseId, kind, cos(vm) * cos(cm), cos(vm) * sin(cm), sin(vm));
      }
    }
    return tris;
  }

  function buildOvalCup(rx, ry, depth, segU, segV, baseId, frontKind = 0, sideKind = 2) {
    const tris = [];
    for (let i = 0; i < segU; i++) {
      const u0 = (i / segU) * PI * 2, u1 = ((i + 1) / segU) * PI * 2;
      const cu0 = cos(u0), su0 = sin(u0), cu1 = cos(u1), su1 = sin(u1);
      for (let j = 0; j < segV; j++) {
        const t0 = j / segV, t1 = (j + 1) / segV;
        const s0 = sin(t0 * PI * 0.5), s1 = sin(t1 * PI * 0.5);
        const c0 = cos(t0 * PI * 0.5), c1 = cos(t1 * PI * 0.5);
        const pt = (cu, su, s, c) => [rx * s * cu, ry * s * su, -depth * c];
        const a = pt(cu0, su0, s0, c0), b = pt(cu0, su0, s1, c1);
        const c = pt(cu1, su1, s1, c1), d = pt(cu1, su1, s0, c0);
        const sm = (s0 + s1) * 0.5, cm = (c0 + c1) * 0.5, um = (u0 + u1) * 0.5;
        let nx = sm * cos(um) / rx, ny = sm * sin(um) / ry, nz = -cm / depth;
        const nl = sqrt(nx * nx + ny * ny + nz * nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        addQuad(tris, a, d, c, b, baseId, t1 < 0.72 ? frontKind : sideKind, nx, ny, nz);
      }
    }
    return tris;
  }

  function buildDomedOvalDisc(rx, ry, zBase, domeH, segs, baseId, kind = 3) {
    const tris = [], rings = 3;
    for (let r = 0; r < rings; r++) {
      const f0 = r / rings, f1 = (r + 1) / rings;
      const z0 = zBase - domeH * cos(f0 * PI * 0.5);
      const z1 = zBase - domeH * cos(f1 * PI * 0.5);
      for (let i = 0; i < segs; i++) {
        const t0 = (i / segs) * PI * 2, t1 = ((i + 1) / segs) * PI * 2;
        const a = [rx * f0 * cos(t0), ry * f0 * sin(t0), z0];
        const b = [rx * f0 * cos(t1), ry * f0 * sin(t1), z0];
        const c = [rx * f1 * cos(t1), ry * f1 * sin(t1), z1];
        const d = [rx * f1 * cos(t0), ry * f1 * sin(t0), z1];
        if (r === 0) pushOrientedTri(tris, [0, 0, z0], c, d, baseId, kind, 0, 0, -1);
        else addQuad(tris, a, b, c, d, baseId, kind, 0, 0, -1);
      }
    }
    return tris;
  }

  function buildOvalDisc(rx, ry, zOff, segs, baseId, kind = 1, flip = false) {
    const tris = [], nz = flip ? -1 : 1;
    for (let i = 0; i < segs; i++) {
      const t0 = (i / segs) * PI * 2, t1 = ((i + 1) / segs) * PI * 2;
      const p0 = [rx * cos(t0), ry * sin(t0), zOff], p1 = [rx * cos(t1), ry * sin(t1), zOff];
      if (flip) pushOrientedTri(tris, [0, 0, zOff], p1, p0, baseId, kind, 0, 0, nz);
      else pushOrientedTri(tris, [0, 0, zOff], p0, p1, baseId, kind, 0, 0, nz);
    }
    return tris;
  }

  function buildCradleArc(rx, ry, zOff, rTube, segs, baseId, kind = 0) {
    const tris = [], a0 = 0.08 * PI, a1 = 0.92 * PI;
    for (let i = 0; i < segs; i++) {
      const u0 = a0 + (a1 - a0) * (i / segs), u1 = a0 + (a1 - a0) * ((i + 1) / segs);
      for (let j = 0; j < 6; j++) {
        const v0 = (j / 6) * PI * 2, v1 = ((j + 1) / 6) * PI * 2;
        const p = (u, v) => [(rx + rTube * cos(v)) * cos(u), (ry + rTube * cos(v)) * sin(u), zOff + rTube * 1.45 * sin(v)];
        const um = (u0 + u1) * 0.5, vm = (v0 + v1) * 0.5;
        addQuad(tris, p(u0, v0), p(u1, v0), p(u1, v1), p(u0, v1), baseId, kind, cos(vm) * cos(um), cos(vm) * sin(um), sin(vm));
      }
    }
    return tris;
  }

  function buildTubeAlong(pts, r, sides, baseId, kind = 3) {
    const tris = [], rings = [];
    for (let i = 0; i < pts.length; i++) {
      const prev = pts[max(0, i - 1)], next = pts[min(pts.length - 1, i + 1)];
      let tx = next[0] - prev[0], ty = next[1] - prev[1], tz = next[2] - prev[2];
      const tl = sqrt(tx * tx + ty * ty + tz * tz) || 1;
      tx /= tl; ty /= tl; tz /= tl;
      let ux = 0, uy = 0, uz = 1;
      if (abs(tz) > 0.85) { ux = 1; uz = 0; }
      let bx = ty * uz - tz * uy, by = tz * ux - tx * uz, bz = tx * uy - ty * ux;
      const bl = sqrt(bx * bx + by * by + bz * bz) || 1;
      bx /= bl; by /= bl; bz /= bl;
      const nx = by * tz - bz * ty, ny = bz * tx - bx * tz, nz = bx * ty - by * tx;
      const ring = [];
      for (let s = 0; s < sides; s++) {
        const a = (s / sides) * PI * 2;
        ring.push([
          pts[i][0] + (bx * cos(a) + nx * sin(a)) * r,
          pts[i][1] + (by * cos(a) + ny * sin(a)) * r,
          pts[i][2] + (bz * cos(a) + nz * sin(a)) * r
        ]);
      }
      rings.push(ring);
    }
    for (let i = 0; i < rings.length - 1; i++) {
      const r0 = rings[i], r1 = rings[i + 1];
      for (let s = 0; s < sides; s++) {
        const sn = (s + 1) % sides;
        const a = r0[s], b = r0[sn], c = r1[sn], d = r1[s];
        const mx = (a[0] + c[0]) * 0.5 - pts[i][0], my = (a[1] + c[1]) * 0.5 - pts[i][1], mz = (a[2] + c[2]) * 0.5 - pts[i][2];
        const ml = sqrt(mx * mx + my * my + mz * mz) || 1;
        addQuad(tris, a, b, c, d, baseId, kind, mx / ml, my / ml, mz / ml);
      }
    }
    return tris;
  }

  const HEADBAND     = buildSculptedArch(10, -0.10 * PI, 1.10 * PI, 1.32, 1.50, 0.18, 0.11, 0.18, 0.25, 0.34, 0, 1, 2);
  const HEADBAND_PAD = buildSculptedArch(15,  0.24 * PI, 0.76 * PI, 1.18, 1.34, 0.18, 0.06, 0.10, 0.19, 0.26, 1, 1, 1);
  const EAR_SHELL    = buildOvalCup(0.66, 0.84, 0.30, 44, 10, 20, 0, 2);
  const CRADLE       = buildCradleArc(0.67, 0.85, -0.12, 0.062, 24, 25, 0);
  const OUTER_RING   = buildOvalTorus(0.44, 0.57, 0.036, 0.030, 38, 8, 30, 2, 2);
  const OUTER_DISC   = buildDomedOvalDisc(0.41, 0.54, -0.295, 0.055, 36, 40, 3);
  const INNER_WELL   = buildOvalDisc(0.37, 0.54, 0.02, 30, 50, 1, false);
  const DRIVER_CAP   = buildOvalDisc(0.23, 0.32, 0.04, 24, 60, 3, false);
  const EARPAD       = buildOvalTorus(0.48, 0.66, 0.20, 0.19, 44, 12, 70, 2, 1);

  function makeWire(sx, sy, sz, sway) {
    const pts = [], segs = 32;
    for (let i = 0; i <= segs; i++) {
      const f = i / segs;
      pts.push([
        sx - f * 0.12 + sin(f * PI) * (0.20 + sway * 0.34),
        sy - f * 2.35,
        sz + sin(f * PI * 0.85) * (0.16 + sway * 0.18)
      ]);
    }
    return buildTubeAlong(pts, 0.028, 5, 110, 3);
  }

  const PHASES = [
    { t: 0.0, name: "01 · HERO CROP" },
    { t: 1.5, name: "02 · PAD MACRO" },
    { t: 3.0, name: "03 · EXPLODE CLOSE" },
    { t: 4.5, name: "04 · ORBIT BACK" },
    { t: 6.0, name: "05 · CROWN SWEEP" },
    { t: 7.5, name: "06 · BREATHER WIDE" },
    { t: 9.0, name: "07 · DISC MACRO" },
    { t: 10.5, name: "08 · RETURN" }
  ];

  const camZSteps = seqScalar(2.95, [[1.5, 2.45], [3.0, 4.35], [4.5, 3.45], [6.0, 2.65], [7.5, 5.55], [9.0, 3.15], [10.5, 2.95]]);
  const camXSteps = seqScalar(0.10, [[1.5, 0.42], [3.0, 0.00], [4.5, -0.26], [6.0, 0.18], [7.5, 0.00], [9.0, 0.08], [10.5, 0.10]]);
  const camYSteps = seqScalar(-0.06, [[1.5, -0.28], [3.0, 0.02], [4.5, 0.12], [6.0, 0.58], [7.5, 0.12], [9.0, -0.22], [10.5, -0.06]]);
  const yawSteps = seqScalar(-0.58, [[1.5, -1.28], [3.0, -0.42], [4.5, 1.65], [6.0, 0.86], [7.5, -0.38], [9.0, -1.18], [10.5, -0.58]]);
  const pitchSteps = seqScalar(-0.10, [[1.5, 0.14], [3.0, 0.18], [4.5, -0.22], [6.0, 0.42], [7.5, -0.04], [9.0, 0.08], [10.5, -0.10]]);
  const rollSteps = seqScalar(0.14, [[1.5, -0.12], [3.0, -0.18], [4.5, 0.20], [6.0, 0.12], [7.5, 0.04], [9.0, -0.16], [10.5, 0.14]]);
  const explodeSteps = seqScalar(0.0, [[1.5, 0.00], [3.0, 1.00], [4.5, 1.02], [6.0, 0.00], [7.5, 0.00], [9.0, 0.00], [10.5, 0.00]]);
  const swaySteps = seqScalar(0.0, [[1.5, 0.26], [3.0, -0.18], [4.5, -0.34], [6.0, 0.52], [7.5, 0.06], [9.0, 0.00], [10.5, 0.00]]);

  function sampleState(t) {
    const tt = ((t % LOOP) + LOOP) % LOOP;
    return {
      t: tt,
      camX: 0.10 + springSeq(tt, camXSteps, 6.8, 0.62),
      camY: -0.06 + springSeq(tt, camYSteps, 6.8, 0.62),
      camZ: 2.95 + springSeq(tt, camZSteps, 6.8, 0.62),
      yaw: -0.58 + springSeq(tt, yawSteps, 5.8, 0.60),
      pitch: -0.10 + springSeq(tt, pitchSteps, 6.0, 0.62),
      roll: 0.14 + springSeq(tt, rollSteps, 6.0, 0.62),
      explode: clamp(springSeq(tt, explodeSteps, 6.8, 0.58), -0.08, 1.25),
      sway: springSeq(tt, swaySteps, 5.8, 0.54)
    };
  }

  const zbuf = new Float32Array(N);
  const fbuf = new Int16Array(N);
  const kbuf = new Int8Array(N);
  const cbuf = new Float32Array(N);
  const gidx = new Uint8Array(N);
  const gtone = new Uint8Array(N);
  const LX = 0.42, LY = 0.64, LZ = 0.64;
  const LL = sqrt(LX * LX + LY * LY + LZ * LZ);
  const nlx = LX / LL, nly = LY / LL, nlz = LZ / LL;
  function getCellAspect() {
    const w = (typeof W === "number" && W > 0) ? W : ((TOKENS && TOKENS.canvas && TOKENS.canvas.logicalWidth) || 960);
    const h = (typeof H === "number" && H > 0) ? H : ((TOKENS && TOKENS.canvas && TOKENS.canvas.logicalHeight) || 720);
    return (h / ROWS) / (w / COLS);
  }

  function makeRot(yaw, pitch, roll) {
    const cy = cos(yaw), sy = sin(yaw);
    const cp = cos(pitch), sp = sin(pitch);
    const cr = cos(roll), sr = sin(roll);
    return [
      cy * cr + sy * sp * sr, -cy * sr + sy * sp * cr, sy * cp,
      cp * sr, cp * cr, -sp,
      -sy * cr + cy * sp * sr, sy * sr + cy * sp * cr, cy * cp
    ];
  }
  function rotY(ang) {
    const c = cos(ang), s = sin(ang);
    return [c, 0, s, 0, 1, 0, -s, 0, c];
  }
  function rotZ(ang) {
    const c = cos(ang), s = sin(ang);
    return [c, -s, 0, s, c, 0, 0, 0, 1];
  }
  function mulRot(a, b) {
    return [
      a[0] * b[0] + a[1] * b[3] + a[2] * b[6], a[0] * b[1] + a[1] * b[4] + a[2] * b[7], a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
      a[3] * b[0] + a[4] * b[3] + a[5] * b[6], a[3] * b[1] + a[4] * b[4] + a[5] * b[7], a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
      a[6] * b[0] + a[7] * b[3] + a[8] * b[6], a[6] * b[1] + a[7] * b[4] + a[8] * b[7], a[6] * b[2] + a[7] * b[5] + a[8] * b[8]
    ];
  }

  function rasterMesh(tris, modelPos, modelRot, cam, aspectX, projK) {
    const [m0, m1, m2, m3, m4, m5, m6, m7, m8] = modelRot;
    const [c0, c1, c2, c3, c4, c5, c6, c7, c8] = cam.rot;
    const cx = COLS * 0.5, cy = ROWS * 0.5;
    for (let i = 0; i < tris.length; i++) {
      const tr = tris[i];
      const wnx = m0 * tr.nx + m1 * tr.ny + m2 * tr.nz;
      const wny = m3 * tr.nx + m4 * tr.ny + m5 * tr.nz;
      const wnz = m6 * tr.nx + m7 * tr.ny + m8 * tr.nz;
      const gnx = c0 * wnx + c1 * wny + c2 * wnz;
      const gny = c3 * wnx + c4 * wny + c5 * wnz;
      const gnz = c6 * wnx + c7 * wny + c8 * wnz;
      const px = [0, 0, 0], py = [0, 0, 0], pz = [0, 0, 0];
      const pts = [tr.a, tr.b, tr.c];
      let behind = false;
      for (let k = 0; k < 3; k++) {
        const vx = pts[k][0], vy = pts[k][1], vz = pts[k][2];
        const wx = m0 * vx + m1 * vy + m2 * vz + modelPos[0];
        const wy = m3 * vx + m4 * vy + m5 * vz + modelPos[1];
        const wz = m6 * vx + m7 * vy + m8 * vz + modelPos[2];
        const ex = c0 * wx + c1 * wy + c2 * wz - cam.x;
        const ey = c3 * wx + c4 * wy + c5 * wz - cam.y;
        const ez = c6 * wx + c7 * wy + c8 * wz - cam.z;
        const depth = -ez;
        if (depth < 0.35) { behind = true; break; }
        const inv = projK / depth;
        px[k] = cx + ex * inv * aspectX;
        py[k] = cy - ey * inv;
        pz[k] = depth;
      }
      if (behind) continue;
      const area = (px[1] - px[0]) * (py[2] - py[0]) - (py[1] - py[0]) * (px[2] - px[0]);
      if (area >= 0) continue;
      const invA = 1 / area;
      const minX = max(0, floor(min(px[0], px[1], px[2]))), maxX = min(COLS - 1, Math.ceil(max(px[0], px[1], px[2])));
      const minY = max(0, floor(min(py[0], py[1], py[2]))), maxY = min(ROWS - 1, Math.ceil(max(py[0], py[1], py[2])));
      if (minX > maxX || minY > maxY) continue;
      const ndl = clamp(gnx * nlx + gny * nly + gnz * nlz, 0, 1);
      const rim = (1 - abs(gnz)) * (1 - abs(gnz));
      let shade = 0.24 + ndl * 0.62 + rim * 0.22;
      if (tr.kind === 1) shade = clamp(shade * 0.72, 0.16, 0.76);
      if (tr.kind === 2) shade = clamp(shade * 0.88 + 0.12, 0.26, 0.96);
      if (tr.kind === 3) shade = clamp(0.50 + ndl * 0.44 + rim * 0.22, 0.44, 0.98);
      for (let y = minY; y <= maxY; y++) {
        const sy = y + 0.5, row = y * COLS;
        for (let x = minX; x <= maxX; x++) {
          const sx = x + 0.5;
          const w0 = ((px[1] - sx) * (py[2] - sy) - (py[1] - sy) * (px[2] - sx)) * invA;
          const w1 = ((px[2] - sx) * (py[0] - sy) - (py[2] - sy) * (px[0] - sx)) * invA;
          const w2 = 1 - w0 - w1;
          if (w0 < 0 || w1 < 0 || w2 < 0) continue;
          const d = w0 * pz[0] + w1 * pz[1] + w2 * pz[2];
          const idx = row + x;
          if (d < zbuf[idx]) { zbuf[idx] = d; fbuf[idx] = tr.fid; kbuf[idx] = tr.kind; cbuf[idx] = shade; }
        }
      }
    }
  }

  const ID_ROT = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const TILT = 0.26;
  const CUP_ROT_L = mulRot(rotZ(TILT), rotY(PI * 0.5));
  const CUP_ROT_R = mulRot(rotZ(-TILT), rotY(-PI * 0.5));
  const CT = cos(TILT), ST = sin(TILT);
  const offsetAlong = (base, rot, dz) => [base[0] + rot[2] * dz, base[1] + rot[5] * dz, base[2] + rot[8] * dz];

  function render(tRaw) {
    zbuf.fill(1e9); fbuf.fill(-1); kbuf.fill(-1); cbuf.fill(0); gidx.fill(0); gtone.fill(0);
    const st = sampleState(tRaw);
    const ex = st.explode;
    const cam = { x: st.camX, y: st.camY, z: st.camZ, rot: makeRot(st.yaw, st.pitch, st.roll) };
    const cellAspect = getCellAspect();
    const projK = 122;
    const bandY = 0.08 + ex * 0.20;
    rasterMesh(HEADBAND, [0, bandY, 0], ID_ROT, cam, cellAspect, projK);
    rasterMesh(HEADBAND_PAD, [0, bandY, 0], ID_ROT, cam, cellAspect, projK);

    const cupY = -0.44, baseCupX = 1.06;
    const lBase = [-(baseCupX + ex * 0.40), cupY, 0];
    rasterMesh(OUTER_DISC, offsetAlong(lBase, CUP_ROT_L, -ex * 0.34), CUP_ROT_L, cam, cellAspect, projK);
    rasterMesh(OUTER_RING, offsetAlong(lBase, CUP_ROT_L, -0.275 - ex * 0.34), CUP_ROT_L, cam, cellAspect, projK);
    rasterMesh(CRADLE, lBase, CUP_ROT_L, cam, cellAspect, projK);
    rasterMesh(EAR_SHELL, lBase, CUP_ROT_L, cam, cellAspect, projK);
    rasterMesh(INNER_WELL, offsetAlong(lBase, CUP_ROT_L, 0.02), CUP_ROT_L, cam, cellAspect, projK);
    if (ex > 0.08) rasterMesh(DRIVER_CAP, offsetAlong(lBase, CUP_ROT_L, 0.12 + ex * 0.30), CUP_ROT_L, cam, cellAspect, projK);
    rasterMesh(EARPAD, offsetAlong(lBase, CUP_ROT_L, 0.14 + ex * 0.54), CUP_ROT_L, cam, cellAspect, projK);

    const rBase = [(baseCupX + ex * 0.40), cupY, 0];
    rasterMesh(OUTER_DISC, offsetAlong(rBase, CUP_ROT_R, -ex * 0.34), CUP_ROT_R, cam, cellAspect, projK);
    rasterMesh(OUTER_RING, offsetAlong(rBase, CUP_ROT_R, -0.275 - ex * 0.34), CUP_ROT_R, cam, cellAspect, projK);
    rasterMesh(CRADLE, rBase, CUP_ROT_R, cam, cellAspect, projK);
    rasterMesh(EAR_SHELL, rBase, CUP_ROT_R, cam, cellAspect, projK);
    rasterMesh(INNER_WELL, offsetAlong(rBase, CUP_ROT_R, 0.02), CUP_ROT_R, cam, cellAspect, projK);
    if (ex > 0.08) rasterMesh(DRIVER_CAP, offsetAlong(rBase, CUP_ROT_R, 0.12 + ex * 0.30), CUP_ROT_R, cam, cellAspect, projK);
    rasterMesh(EARPAD, offsetAlong(rBase, CUP_ROT_R, 0.14 + ex * 0.54), CUP_ROT_R, cam, cellAspect, projK);

    rasterMesh(makeWire(lBase[0] + ST * 0.74, lBase[1] - CT * 0.74, 0.02, st.sway), [0, 0, 0], ID_ROT, cam, cellAspect, projK);

    for (let y = 0; y < ROWS; y++) {
      const row = y * COLS, by = (y & 3) << 2;
      for (let x = 0; x < COLS; x++) {
        const idx = row + x, fid = fbuf[idx];
        if (fid < 0) continue;
        const kind = kbuf[idx], shade = cbuf[idx];
        const dither = (BAYER[by + (x & 3)] / 16 - 0.5) * 0.14;
        const edge = (x > 0 && fbuf[idx - 1] !== fid) || (x < COLS - 1 && fbuf[idx + 1] !== fid) ||
          (y > 0 && fbuf[idx - COLS] !== fid) || (y < ROWS - 1 && fbuf[idx + COLS] !== fid);
        let ch = "x", tone = 3;
        if (edge) {
          ch = "#"; tone = kind === 1 ? 2 : (kind === 3 ? 4 : 3);
        } else if (kind === 0) {
          const lv = clamp(shade + dither, 0, 0.99);
          ch = lv > 0.64 ? "x" : (lv > 0.36 ? "*" : "+");
          tone = lv > 0.58 ? 3 : 2;
        } else if (kind === 1) {
          const lv = clamp(shade + dither, 0, 0.99);
          ch = lv > 0.56 ? "o" : (lv > 0.32 ? "=" : "-");
          tone = lv > 0.52 ? 2 : 1;
        } else if (kind === 2) {
          const ri = floor(clamp((shade + dither) * 8.4, 0, 8.999));
          ch = RAMP[max(0, min(8, ri))];
          tone = shade > 0.72 ? 4 : (shade > 0.44 ? 3 : 2);
        } else {
          ch = shade > 0.74 ? "#" : (shade > 0.52 ? "=" : "+");
          tone = shade > 0.74 ? 4 : 3;
        }
        gidx[idx] = GIDX[ch] + 1;
        gtone[idx] = tone;
      }
    }
    return st;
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
    return { t: s.t, explode: s.explode, yaw: s.yaw, pitch: s.pitch, roll: s.roll, cam: [s.camX, s.camY, s.camZ] };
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
    name: "ASCII 3D / HEADPHONE",
    cols: COLS, rows: ROWS, loop: LOOP, phases: PHASES.length,
    framing: "partial-crop"
  };

  function audit() {
    const frames = PHASES.map(p => {
      const g = grid(p.t);
      return { t: p.t, name: p.name, metrics: measure(g) };
    });
    const loopDiff = difference(grid(0), grid(LOOP));
    const issues = [];
    if (loopDiff > 1e-4) issues.push("loop not closed: " + loopDiff);
    for (const f of frames) {
      if (f.metrics.coverage < LIMITS.coverage) issues.push("low coverage at " + f.name + ": " + f.metrics.coverage.toFixed(3));
      if (f.metrics.uniqueGlyphs < LIMITS.uniqueGlyphs) issues.push("low glyph variety at " + f.name);
    }
    return { status: issues.length ? "FAIL" : "PASS", issues, loopDifference: loopDiff, frames };
  }

  return { grid, draw, measure, difference, probe, audit, SCENE, LIMITS, PHASES, LOOP };
})();
