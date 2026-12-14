// Extended 3D CAD geometry builders & matrix helpers for AutoGenCAD SOLIDWORKS workflow films.
// Reuses core math, triangulation, WebGL2 renderer and 2D HUD helpers from ./cad-engine.js.

import {
  V3, M4, lerp, clamp,
  triangulatePolygonWithHoles,
  circleLoop,
  buildFlangePlateMesh,
  buildRevolvedSolid
} from './cad-engine.js';

export const M4X = {
  rotateX: (rad) => {
    const c = Math.cos(rad), s = Math.sin(rad);
    return new Float32Array([1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]);
  },
  rotateY: (rad) => {
    const c = Math.cos(rad), s = Math.sin(rad);
    return new Float32Array([c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]);
  },
  translate: M4.translate,
  multiply: M4.multiply,
  scale: M4.scale,
  rotateZ: M4.rotateZ,
  identity: M4.identity
};

// Transform a mesh's positions, normals, and edges permanently by a 4x4 rigid matrix
export function transformMesh(mesh, mat) {
  const pos = new Float32Array(mesh.positions.length);
  const norm = new Float32Array(mesh.normals.length);
  const edges = new Float32Array(mesh.edges.length);

  for (let i = 0; i < mesh.positions.length; i += 3) {
    const x = mesh.positions[i], y = mesh.positions[i + 1], z = mesh.positions[i + 2];
    pos[i]     = mat[0] * x + mat[4] * y + mat[8] * z + mat[12];
    pos[i + 1] = mat[1] * x + mat[5] * y + mat[9] * z + mat[13];
    pos[i + 2] = mat[2] * x + mat[6] * y + mat[10] * z + mat[14];

    const nx = mesh.normals[i], ny = mesh.normals[i + 1], nz = mesh.normals[i + 2];
    const rnx = mat[0] * nx + mat[4] * ny + mat[8] * nz;
    const rny = mat[1] * nx + mat[5] * ny + mat[9] * nz;
    const rnz = mat[2] * nx + mat[6] * ny + mat[10] * nz;
    const rl = Math.hypot(rnx, rny, rnz) || 1;
    norm[i]     = rnx / rl;
    norm[i + 1] = rny / rl;
    norm[i + 2] = rnz / rl;
  }

  for (let i = 0; i < mesh.edges.length; i += 3) {
    const x = mesh.edges[i], y = mesh.edges[i + 1], z = mesh.edges[i + 2];
    edges[i]     = mat[0] * x + mat[4] * y + mat[8] * z + mat[12];
    edges[i + 1] = mat[1] * x + mat[5] * y + mat[9] * z + mat[13];
    edges[i + 2] = mat[2] * x + mat[6] * y + mat[10] * z + mat[14];
  }

  return {
    positions: pos,
    normals: norm,
    edges,
    vertexCount: pos.length / 3,
    edgeVertexCount: edges.length / 3
  };
}

// Merge multiple meshes into a single draw call
export function mergeMeshes(meshes) {
  let pLen = 0, nLen = 0, eLen = 0;
  for (const m of meshes) {
    pLen += m.positions.length;
    nLen += m.normals.length;
    eLen += m.edges.length;
  }
  const positions = new Float32Array(pLen);
  const normals = new Float32Array(nLen);
  const edges = new Float32Array(eLen);
  let po = 0, no = 0, eo = 0;
  for (const m of meshes) {
    positions.set(m.positions, po); po += m.positions.length;
    normals.set(m.normals, no); no += m.normals.length;
    edges.set(m.edges, eo); eo += m.edges.length;
  }
  return {
    positions,
    normals,
    edges,
    vertexCount: positions.length / 3,
    edgeVertexCount: edges.length / 3
  };
}

// Arch-top pillow-block pedestal 2D profile in XZ plane (CCW in X-Z)
// Bottom from (-halfW, zBase) -> (+halfW, zBase), vertical sides to zCenter, semicircular arch of radius halfW
export function archPedestalLoopXZ(halfW = 32, zBase = 12, zCenter = 42, archSegs = 40) {
  const pts = [
    [-halfW, zBase],
    [halfW, zBase]
  ];
  for (let i = 0; i <= archSegs; i++) {
    const a = (i / archSegs) * Math.PI; // 0 (+X) -> pi (-X)
    pts.push([halfW * Math.cos(a), zCenter + halfW * Math.sin(a)]);
  }
  return pts;
}

// Build a watertight solid extruded along Y (y0..y1) from a CCW 2D profile in XZ,
// with optional circular through-holes along Y and optional 45° bore chamfers on BOTH y0 and y1 faces.
export function buildExtrudedXZMesh({
  outerLoopXZ,
  y0 = -12,
  y1 = 12,
  holesXZ = [] // [{ cx, cz, r, chamfer: 0..1.5, segs: 48 }]
}) {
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

  const holeFaceLoops = [];
  const depth = Math.abs(y1 - y0);

  for (const h of holesXZ) {
    const segs = h.segs || 48;
    const hc = Math.min(h.chamfer || 0, depth * 0.35);
    const boreLoop = circleLoop(h.cx, h.cz, h.r, segs);
    const faceLoop = hc > 1e-4 ? circleLoop(h.cx, h.cz, h.r + hc, segs) : boreLoop;
    holeFaceLoops.push(faceLoop);

    const yA = y0 + hc;
    const yB = y1 - hc;

    // Cylindrical bore wall (yA to yB) with smooth inward normals
    for (let i = 0; i < segs; i++) {
      const i2 = (i + 1) % segs;
      const p0 = boreLoop[i], p1 = boreLoop[i2];
      const n0 = V3.norm([h.cx - p0[0], 0, h.cz - p0[1]]);
      const n1 = V3.norm([h.cx - p1[0], 0, h.cz - p1[1]]);
      pushQuad(
        [p0[0], yA, p0[1]],
        [p1[0], yA, p1[1]],
        [p1[0], yB, p1[1]],
        [p0[0], yB, p0[1]],
        n0, n1, n1, n0
      );
    }

    if (hc > 1e-4) {
      // Front chamfer (-Y face, y0 -> yA)
      for (let i = 0; i < segs; i++) {
        const i2 = (i + 1) % segs;
        const b0 = boreLoop[i], b1 = boreLoop[i2];
        const f0 = faceLoop[i], f1 = faceLoop[i2];
        const r0 = V3.norm([h.cx - b0[0], 0, h.cz - b0[1]]);
        const r1 = V3.norm([h.cx - b1[0], 0, h.cz - b1[1]]);
        const n0 = V3.norm([r0[0], -1, r0[2]]);
        const n1 = V3.norm([r1[0], -1, r1[2]]);
        pushQuad(
          [f0[0], y0, f0[1]],
          [f1[0], y0, f1[1]],
          [b1[0], yA, b1[1]],
          [b0[0], yA, b0[1]],
          n0, n1, n1, n0
        );
      }
      // Back chamfer (+Y face, yB -> y1)
      for (let i = 0; i < segs; i++) {
        const i2 = (i + 1) % segs;
        const b0 = boreLoop[i], b1 = boreLoop[i2];
        const f0 = faceLoop[i], f1 = faceLoop[i2];
        const r0 = V3.norm([h.cx - b0[0], 0, h.cz - b0[1]]);
        const r1 = V3.norm([h.cx - b1[0], 0, h.cz - b1[1]]);
        const n0 = V3.norm([r0[0], 1, r0[2]]);
        const n1 = V3.norm([r1[0], 1, r1[2]]);
        pushQuad(
          [b0[0], yB, b0[1]],
          [b1[0], yB, b1[1]],
          [f1[0], y1, f1[1]],
          [f0[0], y1, f0[1]],
          n0, n1, n1, n0
        );
      }
      pushEdgeLoop(faceLoop.map(([x, z]) => [x, y0, z]), true);
      pushEdgeLoop(boreLoop.map(([x, z]) => [x, yA, z]), true);
      pushEdgeLoop(boreLoop.map(([x, z]) => [x, yB, z]), true);
      pushEdgeLoop(faceLoop.map(([x, z]) => [x, y1, z]), true);
    } else {
      pushEdgeLoop(boreLoop.map(([x, z]) => [x, y0, z]), true);
      pushEdgeLoop(boreLoop.map(([x, z]) => [x, y1, z]), true);
    }
  }

  // Front face (-Y, normal [0, -1, 0]) and Back face (+Y, normal [0, 1, 0])
  const faceTris = triangulatePolygonWithHoles(outerLoopXZ, holeFaceLoops);
  for (const [a, b, c] of faceTris) {
    // In XZ (CCW): cross((b-a), (c-a)) points along -Y!
    pushTri([a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y0, c[1]], [0, -1, 0], [0, -1, 0], [0, -1, 0]);
    pushTri([a[0], y1, a[1]], [c[0], y1, c[1]], [b[0], y1, b[1]], [0, 1, 0], [0, 1, 0], [0, 1, 0]);
  }

  // Outer perimeter side wall (y0..y1)
  const n = outerLoopXZ.length;
  for (let i = 0; i < n; i++) {
    const i2 = (i + 1) % n;
    const p0 = outerLoopXZ[i], p1 = outerLoopXZ[i2];
    const ex = p1[0] - p0[0], ez = p1[1] - p0[1];
    const el = Math.hypot(ex, ez) || 1;
    // Outward normal for CCW loop in XZ: (ez, 0, -ex)
    const nf = [ez / el, 0, -ex / el];
    // Use smooth radial normals on the upper semicircle (z > 42.01)
    let n0 = nf, n1 = nf;
    if (p0[1] >= 41.99 && p1[1] >= 41.99) {
      n0 = V3.norm([p0[0], 0, p0[1] - 42]);
      n1 = V3.norm([p1[0], 0, p1[1] - 42]);
    }
    pushQuad(
      [p0[0], y0, p0[1]],
      [p0[0], y1, p0[1]],
      [p1[0], y1, p1[1]],
      [p1[0], y0, p1[1]],
      n0, n0, n1, n1
    );
  }

  // Crisp CAD outline edges
  pushEdgeLoop(outerLoopXZ.map(([x, z]) => [x, y0, z]), true);
  pushEdgeLoop(outerLoopXZ.map(([x, z]) => [x, y1, z]), true);
  // Key corner vertical creases at base of pedestal
  edges.push(-32, y0, 12, -32, y1, 12);
  edges.push(32, y0, 12, 32, y1, 12);
  edges.push(-32, y0, 42, -32, y1, 42);
  edges.push(32, y0, 42, 32, y1, 42);

  return {
    positions: new Float32Array(pos),
    normals: new Float32Array(norm),
    edges: new Float32Array(edges),
    vertexCount: pos.length / 3,
    edgeVertexCount: edges.length / 3
  };
}

// Build a horizontal cylinder along the Y axis (for translucent Cut-Extrude1 bore preview)
export function buildCylinderYMesh(cx, cz, r, y0, y1, segs = 48) {
  const pos = [];
  const norm = [];
  const edges = [];
  const loop = circleLoop(cx, cz, r, segs);
  const pushTri = (a, b, c, na, nb, nc) => {
    pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    norm.push(na[0], na[1], na[2], nb[0], nb[1], nb[2], nc[0], nc[1], nc[2]);
  };
  for (let i = 0; i < segs; i++) {
    const i2 = (i + 1) % segs;
    const p0 = loop[i], p1 = loop[i2];
    const n0 = V3.norm([p0[0] - cx, 0, p0[1] - cz]);
    const n1 = V3.norm([p1[0] - cx, 0, p1[1] - cz]);
    pushTri([p0[0], y0, p0[1]], [p0[0], y1, p0[1]], [p1[0], y1, p1[1]], n0, n0, n1);
    pushTri([p0[0], y0, p0[1]], [p1[0], y1, p1[1]], [p1[0], y0, p1[1]], n0, n1, n1);
    pushTri([cx, y0, cz], [p0[0], y0, p0[1]], [p1[0], y0, p1[1]], [0,-1,0], [0,-1,0], [0,-1,0]);
    pushTri([cx, y1, cz], [p1[0], y1, p1[1]], [p0[0], y1, p0[1]], [0,1,0], [0,1,0], [0,1,0]);
    edges.push(p0[0], y0, p0[1], p1[0], y0, p1[1]);
    edges.push(p0[0], y1, p0[1], p1[0], y1, p1[1]);
  }
  return {
    positions: new Float32Array(pos),
    normals: new Float32Array(norm),
    edges: new Float32Array(edges),
    vertexCount: pos.length / 3,
    edgeVertexCount: edges.length / 3
  };
}

// Build a watertight hexagonal prism along X (for M8 hex bolt head / hex nut)
export function buildHexPrismX({ x0, x1, acrossFlats = 13, boreR = 0 }) {
  const R = acrossFlats / Math.sqrt(3); // across-corners radius
  const outer = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    outer.push([R * Math.cos(a), R * Math.sin(a)]);
  }
  // Build along Z using ear clipping, then rotate +90° around Y so Z -> +X
  const pos = [], norm = [], edges = [];
  const pushTri = (a, b, c, na, nb, nc) => {
    pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    norm.push(na[0], na[1], na[2], nb[0], nb[1], nb[2], nc[0], nc[1], nc[2]);
  };
  const holes = boreR > 0.1 ? [circleLoop(0, 0, boreR, 24)] : [];
  const tris = triangulatePolygonWithHoles(outer, holes);
  for (const [a, b, c] of tris) {
    pushTri([a[0], a[1], x1], [b[0], b[1], x1], [c[0], c[1], x1], [0,0,1], [0,0,1], [0,0,1]);
    pushTri([a[0], a[1], x0], [c[0], c[1], x0], [b[0], b[1], x0], [0,0,-1], [0,0,-1], [0,0,-1]);
  }
  for (let i = 0; i < 6; i++) {
    const p0 = outer[i], p1 = outer[(i + 1) % 6];
    const ex = p1[0] - p0[0], ey = p1[1] - p0[1];
    const el = Math.hypot(ex, ey) || 1;
    const nf = [ey / el, -ex / el, 0];
    pushTri([p0[0], p0[1], x0], [p1[0], p1[1], x0], [p1[0], p1[1], x1], nf, nf, nf);
    pushTri([p0[0], p0[1], x0], [p1[0], p1[1], x1], [p0[0], p0[1], x1], nf, nf, nf);
    edges.push(p0[0], p0[1], x0, p1[0], p1[1], x0);
    edges.push(p0[0], p0[1], x1, p1[0], p1[1], x1);
    edges.push(p0[0], p0[1], x0, p0[0], p0[1], x1);
  }
  if (boreR > 0.1) {
    const bLoop = holes[0];
    for (let i = 0; i < bLoop.length; i++) {
      const p0 = bLoop[i], p1 = bLoop[(i + 1) % bLoop.length];
      const n0 = V3.norm([-p0[0], -p0[1], 0]);
      const n1 = V3.norm([-p1[0], -p1[1], 0]);
      pushTri([p0[0], p0[1], x0], [p0[0], p0[1], x1], [p1[0], p1[1], x1], n0, n0, n1);
      pushTri([p0[0], p0[1], x0], [p1[0], p1[1], x1], [p1[0], p1[1], x0], n0, n1, n1);
      edges.push(p0[0], p0[1], x0, p1[0], p1[1], x0);
      edges.push(p0[0], p0[1], x1, p1[0], p1[1], x1);
    }
  }
  const meshZ = {
    positions: new Float32Array(pos),
    normals: new Float32Array(norm),
    edges: new Float32Array(edges),
    vertexCount: pos.length / 3,
    edgeVertexCount: edges.length / 3
  };
  return transformMesh(meshZ, M4X.rotateY(Math.PI / 2));
}

// Build exact Y=0 section cap mesh in the XZ plane for a revolved/flanged part along X!
// profileXR: CCW 2D polygon in (x, r) for the +Z half; mirrored cleanly to -Z as well.
export function buildSectionCapXZ(polygonsXR) {
  const pos = [], norm = [], edges = [];
  for (const poly of polygonsXR) {
    const tris = triangulatePolygonWithHoles(poly, []);
    for (const [a, b, c] of tris) {
      // Facing -Y (towards viewer when clipping y < 0)
      pos.push(a[0], 0, a[1], b[0], 0, b[1], c[0], 0, c[1]);
      norm.push(0, -1, 0, 0, -1, 0, 0, -1, 0);
    }
    for (let i = 0; i < poly.length; i++) {
      const p0 = poly[i], p1 = poly[(i + 1) % poly.length];
      edges.push(p0[0], 0, p0[1], p1[0], 0, p1[1]);
    }
  }
  return {
    positions: new Float32Array(pos),
    normals: new Float32Array(norm),
    edges: new Float32Array(edges),
    vertexCount: pos.length / 3,
    edgeVertexCount: edges.length / 3
  };
}

// Build complete Flanged Shaft Coupling parts oriented along X axis:
// Bolt holes placed at 0°, 90°, 180°, 270° around X (so Y=0 section cuts directly through top & bottom bolts!)
export function buildCouplingParts() {
  const rotZtoX = M4X.rotateY(Math.PI / 2); // maps local (x, y, z) -> (z, y, -x) so local Z -> world +X, local X -> world -Z, local Y -> world +Y!
  // Check: bolt holes at local (+34, 0), (-34, 0), (0, +34), (0, -34) ->
  // Under rotY(+90°): (34, 0, z) -> (z, 0, -34) [Y=0, Z=-34!], (-34, 0, z) -> (z, 0, +34) [Y=0, Z=+34!],
  // (0, 34, z) -> (z, +34, 0), (0, -34, z) -> (z, -34, 0). Exact match!
  const boltHolesLocal = [
    { cx:  34, cy:   0, r: 4.5, segs: 28 },
    { cx: -34, cy:   0, r: 4.5, segs: 28 },
    { cx:   0, cy:  34, r: 4.5, segs: 28 },
    { cx:   0, cy: -34, r: 4.5, segs: 28 }
  ];

  // 1. DriveFlange <1>:
  // Hub: X = -32..-10 (OD 46 / R23, bore 20 / R10)
  // Flange disk: X = -10..0 (OD 92 / R46, bore 20 / R10, 4x Ø9 holes on Ø68 BCD)
  // Alignment spigot: X = 0..+4.0 (OD 36.0 / R18.0, bore 20 / R10)
  const driveHubZ = buildRevolvedSolid([
    [10, -32], [22, -32], [23, -31], [23, -10], [10, -10]
  ], 64).solid;
  const driveDiskZ = buildFlangePlateMesh({
    isCircle: true, outerRadius: 46, outerSegs: 64,
    z0: -10, z1: 0, outerChamfer: 0.8,
    holes: [{ cx: 0, cy: 0, r: 10, segs: 48 }, ...boltHolesLocal]
  });
  const driveSpigotZ = buildRevolvedSolid([
    [10, 0], [18, 0], [18, 3.4], [17.4, 4.0], [10, 4.0]
  ], 56).solid;
  const driveSolid = transformMesh(mergeMeshes([driveHubZ, driveDiskZ, driveSpigotZ]), rotZtoX);

  // Exact Y=0 section cap polygons for DriveFlange (with bolt holes at Z = ±34 split into inner + outer islands!)
  const driveCap = buildSectionCapXZ([
    // +Z upper section (below bolt hole Z=29.5)
    [[-32, 10], [4, 10], [4, 17.4], [3.4, 18], [0, 18], [0, 29.5], [-10, 29.5], [-10, 23], [-31, 23], [-32, 22]],
    // +Z upper outer rim (above bolt hole Z=38.5..46)
    [[-10, 38.5], [0, 38.5], [0, 45.2], [-0.8, 46], [-10, 46]],
    // -Z lower section (above bolt hole Z=-29.5)
    [[-32, -22], [-31, -23], [-10, -23], [-10, -29.5], [0, -29.5], [0, -18], [3.4, -18], [4, -17.4], [4, -10], [-32, -10]],
    // -Z lower outer rim (below bolt hole Z=-46..-38.5)
    [[-10, -46], [-0.8, -46], [0, -45.2], [0, -38.5], [-10, -38.5]]
  ]);

  // 2. DrivenFlange <1>:
  // Recess flange section: X = 0..+4.5 (OD 92 / R46, recess bore Ø36.2 / R18.1, 4x Ø9 holes)
  // Solid flange section:  X = +4.5..+10.0 (OD 92 / R46, bore Ø20 / R10, 4x Ø9 holes)
  // Hub barrel:            X = +10..+32 (OD 46 / R23, bore Ø20 / R10)
  const drivenFrontZ = buildFlangePlateMesh({
    isCircle: true, outerRadius: 46, outerSegs: 64,
    z0: 0, z1: 4.5, outerChamfer: 0,
    holes: [{ cx: 0, cy: 0, r: 18.1, segs: 56 }, ...boltHolesLocal]
  });
  const drivenBackZ = buildFlangePlateMesh({
    isCircle: true, outerRadius: 46, outerSegs: 64,
    z0: 4.5, z1: 10.0, outerChamfer: 0.8,
    holes: [{ cx: 0, cy: 0, r: 10.0, segs: 48 }, ...boltHolesLocal]
  });
  const drivenHubZ = buildRevolvedSolid([
    [10, 10], [23, 10], [23, 31], [22, 32], [10, 32]
  ], 64).solid;
  const drivenSolid = transformMesh(mergeMeshes([drivenFrontZ, drivenBackZ, drivenHubZ]), rotZtoX);

  const drivenCap = buildSectionCapXZ([
    // +Z upper section (recess R=18.1 for X=0..4.5, bore R=10 for X=4.5..32)
    [[4.5, 10], [32, 10], [32, 22], [31, 23], [10, 23], [10, 29.5], [0, 29.5], [0, 18.1], [4.5, 18.1]],
    // +Z outer rim
    [[0, 38.5], [10, 38.5], [10, 45.2], [9.2, 46], [0, 46]],
    // -Z lower section
    [[0, -29.5], [10, -29.5], [10, -23], [31, -23], [32, -22], [32, -10], [4.5, -10], [4.5, -18.1], [0, -18.1]],
    // -Z outer rim
    [[0, -46], [9.2, -46], [10, -45.2], [10, -38.5], [0, -38.5]]
  ]);

  // 3. CenteringSleeve <1> (SAE 660 Bronze, X = -24..+24, OD 19.8 / R9.9, ID 12.0 / R6.0)
  const sleeveZ = buildRevolvedSolid([
    [6.0, -24], [9.3, -24], [9.9, -23.4], [9.9, 23.4], [9.3, 24], [6.0, 24]
  ], 56).solid;
  const sleeveSolid = transformMesh(sleeveZ, rotZtoX);
  const sleeveCap = buildSectionCapXZ([
    [[-24, 6.0], [24, 6.0], [24, 9.3], [23.4, 9.9], [-23.4, 9.9], [-24, 9.3]],
    [[-24, -9.3], [-23.4, -9.9], [23.4, -9.9], [24, -9.3], [24, -6.0], [-24, -6.0]]
  ]);

  // 4. M8x26 Hex Bolt (head X = -15.5..-10, shank X = -10..+18, OD 8.0 / R4.0)
  const boltHead = buildHexPrismX({ x0: -15.5, x1: -10.0, acrossFlats: 13.0, boreR: 0 });
  const boltShankZ = buildRevolvedSolid([
    [0.01, -10], [4.0, -10], [4.0, 17.2], [3.2, 18.0], [0.01, 18.0]
  ], 28).solid;
  const boltSolid = mergeMeshes([boltHead, transformMesh(boltShankZ, rotZtoX)]);

  // 5. M8 Hex Nut (X = +10..+16.5, across flats 13.0, bore R4.0)
  const nutSolid = buildHexPrismX({ x0: 10.0, x1: 16.5, acrossFlats: 13.0, boreR: 4.0 });

  return {
    drive: { solid: driveSolid, cap: driveCap },
    driven: { solid: drivenSolid, cap: drivenCap },
    sleeve: { solid: sleeveSolid, cap: sleeveCap },
    bolt: { solid: boltSolid },
    nut: { solid: nutSolid }
  };
}
