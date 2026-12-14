// Shared zero-dependency WebGL2 + 2D Canvas procedural CAD rendering engine
// for AutoGenCAD illustrative workflow films.

export const V3 = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  scale: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
  ],
  len: (a) => Math.hypot(a[0], a[1], a[2]),
  norm: (a) => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  },
  lerp: (a, b, t) => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t
  ]
};

export const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (t) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};
export const easeInOutCubic = (t) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const easeOutQuart = (t) => 1 - Math.pow(1 - clamp(t), 4);
export const seg = (t, t0, t1, ease = easeInOutCubic) => ease(clamp((t - t0) / (t1 - t0)));

// Column-major 4x4 matrix utilities
export const M4 = {
  identity: () => new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]),
  multiply: (a, b) => {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        o[c * 4 + r] =
          a[0 * 4 + r] * b[c * 4 + 0] +
          a[1 * 4 + r] * b[c * 4 + 1] +
          a[2 * 4 + r] * b[c * 4 + 2] +
          a[3 * 4 + r] * b[c * 4 + 3];
      }
    }
    return o;
  },
  translate: (x, y, z) => new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, x,y,z,1]),
  scale: (x, y, z) => new Float32Array([x,0,0,0, 0,y,0,0, 0,0,z,0, 0,0,0,1]),
  rotateZ: (rad) => {
    const c = Math.cos(rad), s = Math.sin(rad);
    return new Float32Array([c,s,0,0, -s,c,0,0, 0,0,1,0, 0,0,0,1]);
  },
  perspective: (fovYRad, aspect, near, far) => {
    const f = 1 / Math.tan(fovYRad / 2);
    const nf = 1 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0
    ]);
  },
  lookAt: (eye, target, up = [0, 0, 1]) => {
    const zAxis = V3.norm(V3.sub(eye, target));
    let xAxis = V3.cross(up, zAxis);
    if (V3.len(xAxis) < 1e-5) {
      xAxis = V3.norm(V3.cross([0, 1, 0], zAxis));
    } else {
      xAxis = V3.norm(xAxis);
    }
    const yAxis = V3.cross(zAxis, xAxis);
    return new Float32Array([
      xAxis[0], yAxis[0], zAxis[0], 0,
      xAxis[1], yAxis[1], zAxis[1], 0,
      xAxis[2], yAxis[2], zAxis[2], 0,
      -V3.dot(xAxis, eye), -V3.dot(yAxis, eye), -V3.dot(zAxis, eye), 1
    ]);
  },
  transformPoint: (m, p) => {
    const x = p[0], y = p[1], z = p[2];
    const rx = m[0] * x + m[4] * y + m[8] * z + m[12];
    const ry = m[1] * x + m[5] * y + m[9] * z + m[13];
    const rz = m[2] * x + m[6] * y + m[10] * z + m[14];
    const rw = m[3] * x + m[7] * y + m[11] * z + m[15];
    return [rx / rw, ry / rw, rz / rw, rw];
  }
};

// Camera helper from spherical coordinates (azimuth deg, elevation deg, distance, target)
export function makeCamera({ azDeg, elDeg, dist, target = [0, 0, 0], fovDeg = 28, aspect = 16 / 9 }) {
  const az = (azDeg * Math.PI) / 180;
  const el = (elDeg * Math.PI) / 180;
  const ce = Math.cos(el);
  const eye = [
    target[0] + dist * ce * Math.cos(az),
    target[1] + dist * ce * Math.sin(az),
    target[2] + dist * Math.sin(el)
  ];
  // Use smooth up-vector blending when near top-down (el close to 90 deg)
  let up = [0, 0, 1];
  if (elDeg > 86) {
    // Normal-to top plane: keep +Y pointing straight up on screen
    up = [0, 1, 0];
  }
  const view = M4.lookAt(eye, target, up);
  const proj = M4.perspective((fovDeg * Math.PI) / 180, aspect, 20, 650);
  const vp = M4.multiply(proj, view);
  return { eye, target, view, proj, vp };
}

export function projectToScreen(vp, p, width, height) {
  const ndc = M4.transformPoint(vp, p);
  return {
    x: (ndc[0] * 0.5 + 0.5) * width,
    y: (1 - (ndc[1] * 0.5 + 0.5)) * height,
    z: ndc[2],
    w: ndc[3]
  };
}

// ---------- 2D Polygon Triangulation with Holes (Eberly bridge + ear clipping) ----------
function signedArea2D(pts) {
  let a = 0;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    a += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
  }
  return a * 0.5;
}

function cross2D(a, b, c) {
  return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}

function pointInTri2D(p, a, b, c) {
  const c1 = cross2D(a, b, p);
  const c2 = cross2D(b, c, p);
  const c3 = cross2D(c, a, p);
  return c1 >= -1e-7 && c2 >= -1e-7 && c3 >= -1e-7;
}

function ensureOrientation(pts, ccw = true) {
  const area = signedArea2D(pts);
  if ((ccw && area < 0) || (!ccw && area > 0)) return pts.slice().reverse();
  return pts.slice();
}

function bridgeHoleIntoPolygon(outer, hole) {
  // Find rightmost vertex in hole
  let hIdx = 0;
  for (let i = 1; i < hole.length; i++) {
    if (hole[i][0] > hole[hIdx][0] || (hole[i][0] === hole[hIdx][0] && hole[i][1] < hole[hIdx][1])) {
      hIdx = i;
    }
  }
  const M = hole[hIdx];

  // Shoot horizontal ray +X from M to find closest intersection on outer polygon edges
  let bestX = Infinity;
  let bestEdgeIdx = -1;
  const n = outer.length;
  for (let i = 0; i < n; i++) {
    const a = outer[i];
    const b = outer[(i + 1) % n];
    if ((a[1] <= M[1] && b[1] > M[1]) || (b[1] <= M[1] && a[1] > M[1])) {
      const t = (M[1] - a[1]) / (b[1] - a[1]);
      const ix = a[0] + t * (b[0] - a[0]);
      if (ix >= M[0] - 1e-7 && ix < bestX) {
        bestX = ix;
        bestEdgeIdx = i;
      }
    }
  }

  let pIdx = 0;
  if (bestEdgeIdx >= 0) {
    const a = outer[bestEdgeIdx];
    const b = outer[(bestEdgeIdx + 1) % n];
    const I = [bestX, M[1]];
    let candIdx = a[0] >= b[0] ? bestEdgeIdx : (bestEdgeIdx + 1) % n;
    let P = outer[candIdx];
    // Check if any reflex vertex of outer lies inside triangle (M, I, P)
    let bestAngle = Infinity;
    let chosenIdx = candIdx;
    const areaMIP = cross2D(M, I, P);
    const triA = M, triB = areaMIP >= 0 ? I : P, triC = areaMIP >= 0 ? P : I;
    for (let i = 0; i < n; i++) {
      if (i === candIdx) continue;
      const v = outer[i];
      if (v[0] < M[0] - 1e-7) continue;
      const prev = outer[(i - 1 + n) % n];
      const next = outer[(i + 1) % n];
      if (cross2D(prev, v, next) < 1e-7) {
        if (Math.abs(areaMIP) > 1e-7 && pointInTri2D(v, triA, triB, triC)) {
          const ang = Math.abs(Math.atan2(v[1] - M[1], v[0] - M[0]));
          if (ang < bestAngle) {
            bestAngle = ang;
            chosenIdx = i;
          }
        }
      }
    }
    pIdx = chosenIdx;
  } else {
    // Fallback: closest vertex on outer with x >= M[0]
    let bestD = Infinity;
    for (let i = 0; i < n; i++) {
      const d = Math.hypot(outer[i][0] - M[0], outer[i][1] - M[1]);
      if (d < bestD) { bestD = d; pIdx = i; }
    }
  }

  // Splice hole into outer at pIdx <-> hIdx
  const merged = [];
  for (let i = 0; i <= pIdx; i++) merged.push(outer[i]);
  for (let k = 0; k <= hole.length; k++) merged.push(hole[(hIdx + k) % hole.length]);
  for (let i = pIdx; i < n; i++) merged.push(outer[i]);
  return merged;
}

export function triangulatePolygonWithHoles(outerLoop, holeLoops = []) {
  let poly = ensureOrientation(outerLoop, true);
  // Sort holes by descending max X so outer bridges stay valid
  const sortedHoles = holeLoops
    .map((h) => {
      const cw = ensureOrientation(h, false);
      let maxX = -Infinity;
      for (const p of cw) if (p[0] > maxX) maxX = p[0];
      return { cw, maxX };
    })
    .sort((a, b) => b.maxX - a.maxX);

  for (const { cw } of sortedHoles) {
    poly = bridgeHoleIntoPolygon(poly, cw);
  }

  // Ear clipping
  const idx = poly.map((_, i) => i);
  const tris = [];
  let guard = idx.length * idx.length + 100;
  let i = 0;
  while (idx.length > 3 && guard-- > 0) {
    const m = idx.length;
    const i0 = idx[(i - 1 + m) % m];
    const i1 = idx[i % m];
    const i2 = idx[(i + 1) % m];
    const a = poly[i0], b = poly[i1], c = poly[i2];
    const area = cross2D(a, b, c);
    if (area > 1e-8) {
      let contains = false;
      for (let k = 0; k < m; k++) {
        const ik = idx[k];
        if (ik === i0 || ik === i1 || ik === i2) continue;
        const p = poly[ik];
        // Skip duplicate bridge vertices coinciding with triangle corners
        if ((Math.abs(p[0]-a[0])<1e-6 && Math.abs(p[1]-a[1])<1e-6) ||
            (Math.abs(p[0]-b[0])<1e-6 && Math.abs(p[1]-b[1])<1e-6) ||
            (Math.abs(p[0]-c[0])<1e-6 && Math.abs(p[1]-c[1])<1e-6)) continue;
        if (pointInTri2D(p, a, b, c)) {
          contains = true;
          break;
        }
      }
      if (!contains) {
        tris.push([a, b, c]);
        idx.splice(i % m, 1);
        i = Math.max(0, i - 1);
        continue;
      }
    }
    i = (i + 1) % idx.length;
  }
  if (idx.length === 3) {
    tris.push([poly[idx[0]], poly[idx[1]], poly[idx[2]]]);
  }
  return tris;
}

// ---------- 2D Loop Generators ----------
export function roundedRectLoop(w, h, r, segsPerCorner = 14) {
  const hw = w / 2, hh = h / 2;
  const rr = Math.min(r, hw - 0.1, hh - 0.1);
  const corners = [
    { cx: hw - rr, cy: hh - rr, a0: 0, a1: Math.PI / 2 },
    { cx: -hw + rr, cy: hh - rr, a0: Math.PI / 2, a1: Math.PI },
    { cx: -hw + rr, cy: -hh + rr, a0: Math.PI, a1: 1.5 * Math.PI },
    { cx: hw - rr, cy: -hh + rr, a0: 1.5 * Math.PI, a1: 2 * Math.PI }
  ];
  const pts = [];
  for (const c of corners) {
    for (let i = 0; i <= segsPerCorner; i++) {
      const a = lerp(c.a0, c.a1, i / segsPerCorner);
      pts.push([c.cx + rr * Math.cos(a), c.cy + rr * Math.sin(a)]);
    }
  }
  return pts;
}

export function circleLoop(cx, cy, r, segs = 48) {
  const pts = [];
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return pts;
}

// ---------- 3D Mesh Builders (Returns { positions, normals, edges }) ----------
function createMeshBuilder() {
  const pos = [];
  const norm = [];
  const edges = [];
  const pushTri = (a, b, c, na, nb, nc) => {
    if (!na) {
      const n = V3.norm(V3.cross(V3.sub(b, a), V3.sub(c, a)));
      na = nb = nc = n;
    }
    pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    norm.push(na[0], na[1], na[2], nb[0], nb[1], nb[2], nc[0], nc[1], nc[2]);
  };
  const pushQuad = (a, b, c, d, na, nb, nc, nd) => {
    pushTri(a, b, c, na, nb, nc);
    pushTri(a, c, d, na, nc, nd);
  };
  const pushEdgeLoop = (pts3D, closed = true) => {
    for (let i = 0; i < pts3D.length - (closed ? 0 : 1); i++) {
      const p0 = pts3D[i];
      const p1 = pts3D[(i + 1) % pts3D.length];
      edges.push(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2]);
    }
  };
  const pushEdge = (p0, p1) => {
    edges.push(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2]);
  };
  return {
    pushTri,
    pushQuad,
    pushEdgeLoop,
    pushEdge,
    build: () => ({
      positions: new Float32Array(pos),
      normals: new Float32Array(norm),
      edges: new Float32Array(edges),
      vertexCount: pos.length / 3,
      edgeVertexCount: edges.length / 3
    })
  };
}

// Compute outward 2D unit normals per vertex of a CCW loop
function loopOutwardNormals2D(loop) {
  const n = loop.length;
  return loop.map((p, i) => {
    const prev = loop[(i - 1 + n) % n];
    const next = loop[(i + 1) % n];
    const e1 = [p[0] - prev[0], p[1] - prev[1]];
    const e2 = [next[0] - p[0], next[1] - p[1]];
    const l1 = Math.hypot(e1[0], e1[1]) || 1;
    const l2 = Math.hypot(e2[0], e2[1]) || 1;
    const n1 = [e1[1] / l1, -e1[0] / l1];
    const n2 = [e2[1] / l2, -e2[0] / l2];
    const nx = n1[0] + n2[0], ny = n1[1] + n2[1];
    const nl = Math.hypot(nx, ny) || 1;
    return [nx / nl, ny / nl];
  });
}

// Build extruded plate with rounded corners, optional through-holes, and optional 45° top chamfers
export function buildFlangePlateMesh({
  width = 120,
  height = 80,
  cornerRadius = 16,
  z0 = 0,
  z1 = 12,
  holes = [], // [{ cx, cy, r, chamfer: 0..1.5, segs: 40 }]
  outerChamfer = 0,
  isCircle = false,
  outerRadius = 46,
  outerSegs = 64
}) {
  const mb = createMeshBuilder();
  const cOut = Math.min(outerChamfer, (z1 - z0) * 0.4);

  const outerBase = isCircle
    ? circleLoop(0, 0, outerRadius, outerSegs)
    : roundedRectLoop(width, height, cornerRadius, 14);
  const outerTop = cOut > 1e-4
    ? (isCircle
        ? circleLoop(0, 0, outerRadius - cOut, outerSegs)
        : roundedRectLoop(width - 2 * cOut, height - 2 * cOut, Math.max(0.5, cornerRadius - cOut), 14))
    : outerBase;

  const holeTopLoops = [];
  const holeBotLoops = [];

  for (const h of holes) {
    const segs = h.segs || 40;
    const hc = Math.min(h.chamfer || 0, (z1 - z0) * 0.4);
    const baseLoop = circleLoop(h.cx, h.cy, h.r, segs);
    const topLoop = hc > 1e-4 ? circleLoop(h.cx, h.cy, h.r + hc, segs) : baseLoop;
    holeBotLoops.push(baseLoop);
    holeTopLoops.push(topLoop);

    // Cylindrical bore wall (z0 to z1 - hc) with smooth inward normals
    const zTopCyl = z1 - hc;
    for (let i = 0; i < segs; i++) {
      const i2 = (i + 1) % segs;
      const p0 = baseLoop[i], p1 = baseLoop[i2];
      const n0 = V3.norm([h.cx - p0[0], h.cy - p0[1], 0]);
      const n1 = V3.norm([h.cx - p1[0], h.cy - p1[1], 0]);
      // Winding for inward-facing wall
      mb.pushQuad(
        [p0[0], p0[1], z0],
        [p0[0], p0[1], zTopCyl],
        [p1[0], p1[1], zTopCyl],
        [p1[0], p1[1], z0],
        n0, n0, n1, n1
      );
    }

    // Optional 45-deg bore chamfer bevel
    if (hc > 1e-4) {
      for (let i = 0; i < segs; i++) {
        const i2 = (i + 1) % segs;
        const b0 = baseLoop[i], b1 = baseLoop[i2];
        const t0 = topLoop[i], t1 = topLoop[i2];
        const r0 = V3.norm([h.cx - b0[0], h.cy - b0[1], 0]);
        const r1 = V3.norm([h.cx - b1[0], h.cy - b1[1], 0]);
        const nb0 = V3.norm([r0[0], r0[1], 1]);
        const nb1 = V3.norm([r1[0], r1[1], 1]);
        mb.pushQuad(
          [b0[0], b0[1], zTopCyl],
          [t0[0], t0[1], z1],
          [t1[0], t1[1], z1],
          [b1[0], b1[1], zTopCyl],
          nb0, nb0, nb1, nb1
        );
      }
      mb.pushEdgeLoop(baseLoop.map(([x, y]) => [x, y, zTopCyl]), true);
      mb.pushEdgeLoop(topLoop.map(([x, y]) => [x, y, z1]), true);
    } else {
      mb.pushEdgeLoop(baseLoop.map(([x, y]) => [x, y, z1]), true);
    }
    mb.pushEdgeLoop(baseLoop.map(([x, y]) => [x, y, z0]), true);
  }

  // Top face
  const topTris = triangulatePolygonWithHoles(outerTop, holeTopLoops);
  for (const [a, b, c] of topTris) {
    mb.pushTri([a[0], a[1], z1], [b[0], b[1], z1], [c[0], c[1], z1], [0,0,1], [0,0,1], [0,0,1]);
  }

  // Bottom face (reversed winding, normal -Z)
  const botTris = triangulatePolygonWithHoles(outerBase, holeBotLoops);
  for (const [a, b, c] of botTris) {
    mb.pushTri([a[0], a[1], z0], [c[0], c[1], z0], [b[0], b[1], z0], [0,0,-1], [0,0,-1], [0,0,-1]);
  }

  // Outer side wall (z0 to z1 - cOut)
  const zSideTop = z1 - cOut;
  const outNormals = loopOutwardNormals2D(outerBase);
  const m = outerBase.length;
  for (let i = 0; i < m; i++) {
    const i2 = (i + 1) % m;
    const p0 = outerBase[i], p1 = outerBase[i2];
    const n0 = [outNormals[i][0], outNormals[i][1], 0];
    const n1 = [outNormals[i2][0], outNormals[i2][1], 0];
    mb.pushQuad(
      [p0[0], p0[1], z0],
      [p1[0], p1[1], z0],
      [p1[0], p1[1], zSideTop],
      [p0[0], p0[1], zSideTop],
      n0, n1, n1, n0
    );
  }

  // Outer top chamfer bevel
  if (cOut > 1e-4) {
    for (let i = 0; i < m; i++) {
      const i2 = (i + 1) % m;
      const b0 = outerBase[i], b1 = outerBase[i2];
      const t0 = outerTop[i], t1 = outerTop[i2];
      const n0 = V3.norm([outNormals[i][0], outNormals[i][1], 1]);
      const n1 = V3.norm([outNormals[i2][0], outNormals[i2][1], 1]);
      mb.pushQuad(
        [b0[0], b0[1], zSideTop],
        [b1[0], b1[1], zSideTop],
        [t1[0], t1[1], z1],
        [t0[0], t0[1], z1],
        n0, n1, n1, n0
      );
    }
    mb.pushEdgeLoop(outerBase.map(([x, y]) => [x, y, zSideTop]), true);
    mb.pushEdgeLoop(outerTop.map(([x, y]) => [x, y, z1]), true);
  } else {
    mb.pushEdgeLoop(outerBase.map(([x, y]) => [x, y, z1]), true);
  }
  mb.pushEdgeLoop(outerBase.map(([x, y]) => [x, y, z0]), true);

  return mb.build();
}

// Build a watertight revolved solid from a closed 2D (r, z) CCW profile (r >= 0)
// Also returns exact Y=0 section cap mesh (for +/-X half-sections) so 3D section cuts look solid & hatched!
export function buildRevolvedSolid(profileRZ, segments = 64) {
  const mb = createMeshBuilder();
  const n = profileRZ.length;
  for (let s = 0; s < n; s++) {
    const [r0, z0] = profileRZ[s];
    const [r1, z1] = profileRZ[(s + 1) % n];
    const dr = r1 - r0;
    const dz = z1 - z0;
    const segLen = Math.hypot(dr, dz);
    if (segLen < 1e-6) continue;
    // Outward normal in (r, z) for CCW profile: (dz, -dr)
    const nr = dz / segLen;
    const nz = -dr / segLen;

    for (let i = 0; i < segments; i++) {
      const a0 = (i / segments) * Math.PI * 2;
      const a1 = ((i + 1) / segments) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0);
      const c1 = Math.cos(a1), s1 = Math.sin(a1);

      const p00 = [r0 * c0, r0 * s0, z0];
      const p10 = [r0 * c1, r0 * s1, z0];
      const p11 = [r1 * c1, r1 * s1, z1];
      const p01 = [r1 * c0, r1 * s0, z1];

      const n0 = [nr * c0, nr * s0, nz];
      const n1 = [nr * c1, nr * s1, nz];
      mb.pushQuad(p00, p10, p11, p01, n0, n1, n1, n0);
    }

    // Crisp crease circle at each profile vertex
    if (r0 > 1e-3) {
      mb.pushEdgeLoop(circleLoop(0, 0, r0, segments).map(([x, y]) => [x, y, z0]), true);
    }
  }

  // Exact Y=0 section cap mesh (both +X and -X profiles, facing -Y so visible when clipping y < 0)
  const cap = createMeshBuilder();
  const rightPoly = profileRZ.map(([r, z]) => [r, z]);
  const leftPoly = profileRZ.map(([r, z]) => [-r, z]).reverse();
  const trisR = triangulatePolygonWithHoles(rightPoly, []);
  const trisL = triangulatePolygonWithHoles(leftPoly, []);
  for (const [a, b, c] of [...trisR, ...trisL]) {
    // Facing -Y (towards viewer in front/iso cut)
    cap.pushTri([a[0], 0, a[1]], [c[0], 0, c[1]], [b[0], 0, b[1]], [0, -1, 0], [0, -1, 0], [0, -1, 0]);
  }
  cap.pushEdgeLoop(rightPoly.map(([x, z]) => [x, 0, z]), true);
  cap.pushEdgeLoop(leftPoly.map(([x, z]) => [x, 0, z]), true);

  return {
    solid: mb.build(),
    sectionCap: cap.build()
  };
}

// Build a simple vertical cylinder/prism preview (e.g. translucent cut volume or envelope)
export function buildCylinderMesh(r, z0, z1, segs = 48, cx = 0, cy = 0) {
  const mb = createMeshBuilder();
  const loop = circleLoop(cx, cy, r, segs);
  for (let i = 0; i < segs; i++) {
    const i2 = (i + 1) % segs;
    const p0 = loop[i], p1 = loop[i2];
    const n0 = V3.norm([p0[0] - cx, p0[1] - cy, 0]);
    const n1 = V3.norm([p1[0] - cx, p1[1] - cy, 0]);
    mb.pushQuad(
      [p0[0], p0[1], z0],
      [p1[0], p1[1], z0],
      [p1[0], p1[1], z1],
      [p0[0], p0[1], z1],
      n0, n1, n1, n0
    );
  }
  // Top and bottom caps
  for (let i = 0; i < segs; i++) {
    const p0 = loop[i], p1 = loop[(i + 1) % segs];
    mb.pushTri([cx, cy, z1], [p0[0], p0[1], z1], [p1[0], p1[1], z1], [0,0,1], [0,0,1], [0,0,1]);
    mb.pushTri([cx, cy, z0], [p1[0], p1[1], z0], [p0[0], p0[1], z0], [0,0,-1], [0,0,-1], [0,0,-1]);
  }
  mb.pushEdgeLoop(loop.map(([x, y]) => [x, y, z0]), true);
  mb.pushEdgeLoop(loop.map(([x, y]) => [x, y, z1]), true);
  return mb.build();
}

// Build flat translucent quad (for datum planes / highlight overlays)
export function buildPlaneQuadMesh(w, h, z = 0) {
  const mb = createMeshBuilder();
  const hw = w / 2, hh = h / 2;
  mb.pushQuad([-hw, -hh, z], [hw, -hh, z], [hw, hh, z], [-hw, hh, z], [0,0,1], [0,0,1], [0,0,1], [0,0,1]);
  mb.pushEdgeLoop([[-hw,-hh,z],[hw,-hh,z],[hw,hh,z],[-hw,hh,z]], true);
  return mb.build();
}

// ---------- WebGL2 CAD Renderer ----------
const SOLID_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNorm;
uniform mat4 uVP;
uniform mat4 uModel;
out vec3 vWorldPos;
out vec3 vWorldNorm;
void main() {
  vec4 wp = uModel * vec4(aPos, 1.0);
  vWorldPos = wp.xyz;
  vWorldNorm = mat3(uModel) * aNorm;
  gl_Position = uVP * wp;
}`;

const SOLID_FS = `#version 300 es
precision highp float;
in vec3 vWorldPos;
in vec3 vWorldNorm;
uniform vec3 uEye;
uniform vec4 uColor;
uniform vec3 uHighlight;
uniform float uHighlightAmt;
uniform float uMetallic;
uniform float uShininess;
uniform vec4 uClipPlane; // dot(vec4(worldPos,1), uClipPlane) < 0 -> discard
uniform int uHatchMode;  // 0=none, 1=+45 deg, 2=-45 deg, 3=dense +45, 4=dense -45
uniform vec3 uHatchColor;
out vec4 outColor;

void main() {
  if (uClipPlane.w < 900.0 && dot(vec4(vWorldPos, 1.0), uClipPlane) < -0.001) {
    discard;
  }

  vec3 N = normalize(vWorldNorm);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(uEye - vWorldPos);

  // Studio 3-point CAD lighting
  vec3 L1 = normalize(vec3(0.58, -0.52, 0.78));   // key upper-front-right
  vec3 L2 = normalize(vec3(-0.72, 0.45, 0.48));   // cool fill left
  vec3 L3 = normalize(vec3(0.15, 0.85, -0.35));   // subtle rim/bounce

  float diff1 = max(dot(N, L1), 0.0);
  float diff2 = max(dot(N, L2), 0.0);
  float diff3 = max(dot(N, L3), 0.0);

  // Hemisphere ambient (cool studio sky top, grounded floor bounce)
  float hemi = N.z * 0.5 + 0.5;
  vec3 amb = mix(vec3(0.32, 0.36, 0.40), vec3(0.56, 0.61, 0.66), hemi);

  vec3 base = uColor.rgb;
  vec3 lit = base * (amb * 0.78 + vec3(1.00, 0.99, 0.96) * diff1 * 0.62 + vec3(0.84, 0.91, 1.00) * diff2 * 0.30 + vec3(0.82, 0.86, 0.90) * diff3 * 0.14);

  // Crisp metallic CAD specular
  vec3 H1 = normalize(L1 + V);
  vec3 H2 = normalize(L2 + V);
  float spec1 = pow(max(dot(N, H1), 0.0), uShininess);
  float spec2 = pow(max(dot(N, H2), 0.0), uShininess * 0.65);
  vec3 specTint = mix(vec3(1.0), base * 1.18 + vec3(0.15), uMetallic);
  lit += specTint * (spec1 * 0.38 + spec2 * 0.14);

  // Subtle Fresnel rim for cylindrical clarity
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  lit += vec3(0.14, 0.18, 0.22) * fresnel * (0.4 + 0.4 * uMetallic);

  // Procedural CAD section hatching on cross-section caps
  if (uHatchMode > 0) {
    float freq = (uHatchMode >= 3) ? 0.58 : 0.38;
    float coord = (uHatchMode == 1 || uHatchMode == 3)
      ? (vWorldPos.x + vWorldPos.z) * freq
      : (vWorldPos.x - vWorldPos.z) * freq;
    float stripe = abs(fract(coord) - 0.5);
    float line = 1.0 - smoothstep(0.055, 0.105, stripe);
    lit = mix(base * 1.04, uHatchColor, line * 0.82);
  }

  lit = mix(lit, uHighlight, uHighlightAmt);
  // Subtle tone compression
  lit = clamp(lit, 0.0, 1.0);
  outColor = vec4(lit, uColor.a);
}`;

const LINE_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
uniform mat4 uVP;
uniform mat4 uModel;
uniform float uDepthBias;
out vec3 vWorldPos;
void main() {
  vec4 wp = uModel * vec4(aPos, 1.0);
  vWorldPos = wp.xyz;
  vec4 clip = uVP * wp;
  clip.z -= uDepthBias * clip.w;
  gl_Position = clip;
}`;

const LINE_FS = `#version 300 es
precision highp float;
in vec3 vWorldPos;
uniform vec4 uColor;
uniform vec4 uClipPlane;
out vec4 outColor;
void main() {
  if (uClipPlane.w < 900.0 && dot(vec4(vWorldPos, 1.0), uClipPlane) < -0.02) {
    discard;
  }
  outColor = uColor;
}`;

function compileProgram(gl, vsSrc, fsSrc) {
  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(s));
    }
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSrc));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSrc));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(prog));
  }
  return prog;
}

export class CadGL {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl2', {
      antialias: true,
      alpha: true,
      premultipliedAlpha: false,
      preserveDrawingBuffer: true
    });
    if (!gl) throw new Error('WebGL2 unavailable');
    this.gl = gl;
    this.solidProg = compileProgram(gl, SOLID_VS, SOLID_FS);
    this.lineProg = compileProgram(gl, LINE_VS, LINE_FS);
    this.posBuf = gl.createBuffer();
    this.normBuf = gl.createBuffer();
    this.edgeBuf = gl.createBuffer();

    this.sLoc = {
      uVP: gl.getUniformLocation(this.solidProg, 'uVP'),
      uModel: gl.getUniformLocation(this.solidProg, 'uModel'),
      uEye: gl.getUniformLocation(this.solidProg, 'uEye'),
      uColor: gl.getUniformLocation(this.solidProg, 'uColor'),
      uHighlight: gl.getUniformLocation(this.solidProg, 'uHighlight'),
      uHighlightAmt: gl.getUniformLocation(this.solidProg, 'uHighlightAmt'),
      uMetallic: gl.getUniformLocation(this.solidProg, 'uMetallic'),
      uShininess: gl.getUniformLocation(this.solidProg, 'uShininess'),
      uClipPlane: gl.getUniformLocation(this.solidProg, 'uClipPlane'),
      uHatchMode: gl.getUniformLocation(this.solidProg, 'uHatchMode'),
      uHatchColor: gl.getUniformLocation(this.solidProg, 'uHatchColor')
    };
    this.lLoc = {
      uVP: gl.getUniformLocation(this.lineProg, 'uVP'),
      uModel: gl.getUniformLocation(this.lineProg, 'uModel'),
      uColor: gl.getUniformLocation(this.lineProg, 'uColor'),
      uDepthBias: gl.getUniformLocation(this.lineProg, 'uDepthBias'),
      uClipPlane: gl.getUniformLocation(this.lineProg, 'uClipPlane')
    };
  }

  beginFrame(camera) {
    const gl = this.gl;
    this.camera = camera;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  }

  drawMesh(mesh, opts = {}) {
    const gl = this.gl;
    const {
      model = M4.identity(),
      color = [0.76, 0.81, 0.86, 1.0],
      edgeColor = [0.16, 0.21, 0.26, 0.92],
      drawEdges = true,
      metallic = 0.35,
      shininess = 38.0,
      highlight = [0.18, 0.52, 0.88],
      highlightAmt = 0.0,
      clipPlane = [0, 0, 0, 999],
      hatchMode = 0,
      hatchColor = [0.22, 0.29, 0.34],
      depthWrite = true,
      edgeBias = 0.00018
    } = opts;

    gl.depthMask(depthWrite);

    if (mesh.vertexCount > 0) {
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1.1, 1.5);
      gl.useProgram(this.solidProg);
      gl.uniformMatrix4fv(this.sLoc.uVP, false, this.camera.vp);
      gl.uniformMatrix4fv(this.sLoc.uModel, false, model);
      gl.uniform3fv(this.sLoc.uEye, this.camera.eye);
      gl.uniform4fv(this.sLoc.uColor, color);
      gl.uniform3fv(this.sLoc.uHighlight, highlight);
      gl.uniform1f(this.sLoc.uHighlightAmt, highlightAmt);
      gl.uniform1f(this.sLoc.uMetallic, metallic);
      gl.uniform1f(this.sLoc.uShininess, shininess);
      gl.uniform4fv(this.sLoc.uClipPlane, clipPlane);
      gl.uniform1i(this.sLoc.uHatchMode, hatchMode);
      gl.uniform3fv(this.sLoc.uHatchColor, hatchColor);

      gl.bindBuffer(gl.ARRAY_BUFFER, this.posBuf);
      gl.bufferData(gl.ARRAY_BUFFER, mesh.positions, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, this.normBuf);
      gl.bufferData(gl.ARRAY_BUFFER, mesh.normals, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);

      gl.drawArrays(gl.TRIANGLES, 0, mesh.vertexCount);
      gl.disable(gl.POLYGON_OFFSET_FILL);
    }

    if (drawEdges && mesh.edgeVertexCount > 0) {
      gl.useProgram(this.lineProg);
      gl.uniformMatrix4fv(this.lLoc.uVP, false, this.camera.vp);
      gl.uniformMatrix4fv(this.lLoc.uModel, false, model);
      gl.uniform4fv(this.lLoc.uColor, edgeColor);
      gl.uniform1f(this.lLoc.uDepthBias, edgeBias);
      gl.uniform4fv(this.lLoc.uClipPlane, clipPlane);

      gl.bindBuffer(gl.ARRAY_BUFFER, this.edgeBuf);
      gl.bufferData(gl.ARRAY_BUFFER, mesh.edges, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      gl.disableVertexAttribArray(1);

      gl.drawArrays(gl.LINES, 0, mesh.edgeVertexCount);
    }
    gl.depthMask(true);
  }

  drawLines(verticesFloat32, { color = [0.1, 0.4, 0.8, 1], model = M4.identity(), clipPlane = [0,0,0,999], edgeBias = 0.002 } = {}) {
    const gl = this.gl;
    gl.useProgram(this.lineProg);
    gl.uniformMatrix4fv(this.lLoc.uVP, false, this.camera.vp);
    gl.uniformMatrix4fv(this.lLoc.uModel, false, model);
    gl.uniform4fv(this.lLoc.uColor, color);
    gl.uniform1f(this.lLoc.uDepthBias, edgeBias);
    gl.uniform4fv(this.lLoc.uClipPlane, clipPlane);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.edgeBuf);
    gl.bufferData(gl.ARRAY_BUFFER, verticesFloat32, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.disableVertexAttribArray(1);
    gl.drawArrays(gl.LINES, 0, verticesFloat32.length / 3);
  }
}

// ---------- Crisp 2D CAD Annotation Overlay Helpers ----------
export function drawTriad(ctx, camera, cx, cy, len = 32) {
  const axes = [
    { dir: [1, 0, 0], col: '#c94335', label: 'X' },
    { dir: [0, 1, 0], col: '#2d8a56', label: 'Y' },
    { dir: [0, 0, 1], col: '#2b6cb8', label: 'Z' }
  ];
  // Extract view rotation (upper 3x3 of view matrix)
  const v = camera.view;
  const projAxes = axes.map((a) => {
    const vx = v[0] * a.dir[0] + v[4] * a.dir[1] + v[8] * a.dir[2];
    const vy = v[1] * a.dir[0] + v[5] * a.dir[1] + v[9] * a.dir[2];
    const vz = v[2] * a.dir[0] + v[6] * a.dir[1] + v[10] * a.dir[2];
    return { ...a, sx: vx * len, sy: -vy * len, sz: vz };
  }).sort((a, b) => a.sz - b.sz);

  ctx.save();
  ctx.lineWidth = 2.1;
  ctx.lineCap = 'round';
  for (const a of projAxes) {
    ctx.strokeStyle = a.col;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + a.sx, cy + a.sy);
    ctx.stroke();

    // Small arrowhead
    const ang = Math.atan2(a.sy, a.sx);
    ctx.fillStyle = a.col;
    ctx.beginPath();
    ctx.moveTo(cx + a.sx, cy + a.sy);
    ctx.lineTo(cx + a.sx - 6 * Math.cos(ang - 0.45), cy + a.sy - 6 * Math.sin(ang - 0.45));
    ctx.lineTo(cx + a.sx - 6 * Math.cos(ang + 0.45), cy + a.sy - 6 * Math.sin(ang + 0.45));
    ctx.closePath();
    ctx.fill();

    ctx.font = '600 11px "Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(a.label, cx + a.sx * 1.28, cy + a.sy * 1.28);
  }
  ctx.fillStyle = '#33414a';
  ctx.beginPath();
  ctx.arc(cx, cy, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawArrowHead(ctx, x, y, ang, size = 7, color = '#222d36') {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - size * Math.cos(ang - 0.36), y - size * Math.sin(ang - 0.36));
  ctx.lineTo(x - size * Math.cos(ang + 0.36), y - size * Math.sin(ang + 0.36));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawSmartDimension(ctx, pA, pB, offsetVec, text, {
  color = '#1e2c38',
  bg = '#f8fafc',
  border = '#5b6f7e',
  alpha = 1,
  font = '600 12px "Plex Mono", monospace'
} = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const dA = { x: pA.x + offsetVec.x, y: pA.y + offsetVec.y };
  const dB = { x: pB.x + offsetVec.x, y: pB.y + offsetVec.y };

  // Extension lines
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.1;
  const extLen = Math.hypot(offsetVec.x, offsetVec.y) || 1;
  const ux = offsetVec.x / extLen, uy = offsetVec.y / extLen;
  ctx.beginPath();
  ctx.moveTo(pA.x + ux * 4, pA.y + uy * 4);
  ctx.lineTo(dA.x + ux * 6, dA.y + uy * 6);
  ctx.moveTo(pB.x + ux * 4, pB.y + uy * 4);
  ctx.lineTo(dB.x + ux * 6, dB.y + uy * 6);
  ctx.stroke();

  // Dimension line
  ctx.beginPath();
  ctx.moveTo(dA.x, dA.y);
  ctx.lineTo(dB.x, dB.y);
  ctx.stroke();

  const ang = Math.atan2(dB.y - dA.y, dB.x - dA.x);
  drawArrowHead(ctx, dA.x, dA.y, ang + Math.PI, 7.5, color);
  drawArrowHead(ctx, dB.x, dB.y, ang, 7.5, color);

  // Label pill
  const mx = (dA.x + dB.x) / 2;
  const my = (dA.y + dB.y) / 2;
  ctx.font = font;
  const tw = ctx.measureText(text).width;
  const pw = tw + 12, ph = 20;
  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.1;
  roundRect(ctx, mx - pw / 2, my - ph / 2, pw, ph, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, mx, my + 0.5);
  ctx.restore();
}

export function drawVerticalDimension(ctx, pBot, pTop, dimX, text, {
  color = '#1e2c38',
  bg = '#f8fafc',
  border = '#5b6f7e',
  alpha = 1,
  font = '600 12px "Plex Mono", monospace'
} = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const dirBot = Math.sign(dimX - pBot.x) || -1;
  const dirTop = Math.sign(dimX - pTop.x) || dirBot;

  ctx.strokeStyle = color;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  // Horizontal extension lines from each actual geometry point to the vertical dimension line
  ctx.moveTo(pBot.x + dirBot * 4, pBot.y);
  ctx.lineTo(dimX + dirBot * 6, pBot.y);
  ctx.moveTo(pTop.x + dirTop * 4, pTop.y);
  ctx.lineTo(dimX + dirTop * 6, pTop.y);
  // Vertical dimension line
  ctx.moveTo(dimX, pBot.y);
  ctx.lineTo(dimX, pTop.y);
  ctx.stroke();

  const ang = Math.atan2(pTop.y - pBot.y, 0);
  drawArrowHead(ctx, dimX, pBot.y, ang + Math.PI, 7.5, color);
  drawArrowHead(ctx, dimX, pTop.y, ang, 7.5, color);

  const my = (pBot.y + pTop.y) / 2;
  ctx.font = font;
  const tw = ctx.measureText(text).width;
  const pw = tw + 12, ph = 20;
  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.1;
  roundRect(ctx, dimX - pw / 2, my - ph / 2, pw, ph, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, dimX, my + 0.5);
  ctx.restore();
}

export function drawLeaderCallout(ctx, anchor, elbow, text, {
  color = '#1e2c38',
  bg = '#f8fafc',
  border = '#5b6f7e',
  alpha = 1,
  alignRight = false
} = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = '600 12px "Plex Mono", monospace';
  const tw = ctx.measureText(text).width;
  const shelf = Math.max(tw + 14, 54);
  const endX = alignRight ? elbow.x - shelf : elbow.x + shelf;

  ctx.strokeStyle = color;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(anchor.x, anchor.y);
  ctx.lineTo(elbow.x, elbow.y);
  ctx.lineTo(endX, elbow.y);
  ctx.stroke();

  const ang = Math.atan2(anchor.y - elbow.y, anchor.x - elbow.x);
  drawArrowHead(ctx, anchor.x, anchor.y, ang, 7.5, color);

  const bx = alignRight ? endX : elbow.x + 2;
  const pw = tw + 12, ph = 21;
  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.1;
  roundRect(ctx, bx, elbow.y - ph - 3, pw, ph, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, bx + 6, elbow.y - ph / 2 - 2.5);
  ctx.restore();
}

export function drawRelationBadge(ctx, x, y, symbol, alpha = 1) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#2d8a56';
  ctx.strokeStyle = '#1e633c';
  ctx.lineWidth = 1;
  roundRect(ctx, x - 8, y - 8, 16, 16, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 10px "Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(symbol, x, y + 0.5);
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawProjectedPolyline(ctx, vp, pts3D, width, height, {
  stroke = '#151c22',
  lineWidth = 2,
  dash = [],
  progress = 1,
  closed = false,
  alpha = 1
} = {}) {
  if (progress <= 0.001 || alpha <= 0.01) return;
  const screen = pts3D.map((p) => projectToScreen(vp, p, width, height));
  if (closed) screen.push(screen[0]);

  // Compute total path length for smooth progressive drawing
  const segLens = [];
  let total = 0;
  for (let i = 0; i < screen.length - 1; i++) {
    const l = Math.hypot(screen[i + 1].x - screen[i].x, screen[i + 1].y - screen[i].y);
    segLens.push(l);
    total += l;
  }
  const targetLen = total * clamp(progress);

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(screen[0].x, screen[0].y);
  let acc = 0;
  let tip = screen[0];
  for (let i = 0; i < segLens.length; i++) {
    if (acc + segLens[i] <= targetLen) {
      ctx.lineTo(screen[i + 1].x, screen[i + 1].y);
      acc += segLens[i];
      tip = screen[i + 1];
    } else {
      const rem = segLens[i] > 1e-5 ? (targetLen - acc) / segLens[i] : 0;
      tip = {
        x: lerp(screen[i].x, screen[i + 1].x, rem),
        y: lerp(screen[i].y, screen[i + 1].y, rem)
      };
      ctx.lineTo(tip.x, tip.y);
      break;
    }
  }
  ctx.stroke();
  ctx.restore();
  return tip;
}
