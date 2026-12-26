// Reusable, original furniture and interior details for the 2026 WUUS homes.
import {
  S, M, mat, box, soft, ball, cyl, bar, torus, mesh, block, withGroup,
  flat, rnd, pick, glow, lamp, BoxGeometry,
} from "./kit.mjs";
const { sin, cos, PI, min, max, sqrt } = Math;

export function cushion(x, y, z, w, h, d, m, ry = 0, rx = 0, rz = 0) {
  soft(x, y, z, w, h, d, m, min(0.075, min(w, h, d) * 0.3), ry, rx, rz);
}
export function pillow(x, y, z, w, h, d, m, ry = 0, rx = 0, rz = 0) {
  // Gather the hem and let the centre bulge on both faces.
  mesh(new BoxGeometry(w, h, d, 10, 8, 2), x, y, z, m, ry, rx, rz, (p) => {
    const u = 2 * p.x / w, v = 2 * p.y / h;
    const loft = Math.sqrt(Math.max(0, (1 - u ** 4) * (1 - v ** 4)));
    p.z *= 0.10 + 0.96 * loft + 0.045 * sin(15 * u + 2 * v) * v ** 4;
    p.x *= 1 - 0.047 * v ** 4;
    p.y *= 1 - 0.06 * u ** 4 + 0.024 * sin(9 * u);
  });
}
// Round corners, recessed seams and short tension folds near the pillow ends.
export function linenPillow(x,y,z,w,h,d,m,ry,rx,nx=30,ny=22) {
  const g = new BoxGeometry(w,h,d,nx,ny,2);
  const xyz = g.attributes.position, local=[];
  for (let i=0;i<xyz.count;i++) {
    // Concentrate samples around the welt instead of the flat centre.
    const u=sin(xyz.getX(i)*PI/w), v=sin(xyz.getY(i)*PI/h);
    local.push([u*.5,v*.5]);
    const a=Math.abs(u), b=Math.abs(v);
    const crease=.038*sin(23*u+4*v+9*x)*b**5+.055*sin(18*v+u*7)*a**5;
    const rim=max(a,b);
    // Compress the border where the shell is stitched together.
    const fill=sqrt(max(0,(1-u**4)*(1-v**4)));
    const depth=.037+fill*(1.02+.79*crease-.24*Math.exp(-295*(rim-.944)**2));
    xyz.setXYZ(i,u*w*.5*(1-.054*b**6+.011*cos(v*6)*a**3),v*h*.5*(1-.065*a**6+.031*sin(u*6+x*11)),xyz.getZ(i)*depth);
  }
  g.computeVertexNormals();
  const first=S.vs.length;
  mesh(g,x,y,z,m,ry,rx);
  // Store local coordinates for the Oxford border and its two stitch lines.
  for (let i=0;i<xyz.count;i++) {
    S.vs[first+i].u=256+local[i][0];
    S.vs[first+i].v=local[i][1];
  }
}

export function rug(x, z, w, d, ry = 0, m = M.linenSand, border = M.terracotta, y = 0) {
  withGroup(x, z, ry, () => {
    soft(0, y + 0.014, 0, w, 0.022, d, m, 0.006);
    for (const s of [-1, 1]) {
      box(0, y + 0.028, s * (d / 2 - 0.055), w - 0.08, 0.004, 0.022, border);
      box(s * (w / 2 - 0.055), y + 0.028, 0, 0.022, 0.004, d - 0.08, border);
    }
    for (const lr of [-1, 1]) for (let j = 0; j < Math.floor(w / 0.16); j++) {
      const xx = -w / 2 + 0.08 + j * 0.16;
      box(xx, y + 0.011, lr * (d / 2 + 0.03), 0.018, 0.01, 0.055, m);
    }
  });
}

export function sofa(x, z, w, d, ry = 0, opts = {}) {
  const {
    y = 0, fabric = M.linen, leg = M.walnut, accent = M.terracotta,
    accent2 = M.olive, style = "lounge", seat = 2,
  } = opts;
  withGroup(x, z, ry, () => {
    block(0, 0, w + 0.05, d + 0.05);
    if (style === "low") {
      box(0, y + 0.075, 0, w - 0.15, 0.1, d - 0.12, M.walnut);
      for (const sx of [-1, 1]) for (const sz of [-1, 1])
        cyl(sx * (w / 2 - 0.16), y + 0.045, sz * (d / 2 - 0.17), 0.035, 0.09, M.black, 0.025);
    } else {
      box(0, y + 0.13, 0, w - 0.08, 0.16, d - 0.06, fabric);
      for (const sx of [-1, 1]) for (const sz of [-1, 1])
        box(sx * (w / 2 - 0.14), y + 0.055, sz * (d / 2 - 0.16), 0.065, 0.13, 0.065, leg);
    }
    const baseY = y + 0.25;
    box(0, baseY, 0, w - 0.18, 0.15, d - 0.16, fabric);
    const armW = style === "channel" ? 0.11 : 0.17;
    const seatW = (w - armW * 2 - 0.014 * (seat - 1)) / seat;
    for (let i = 0; i < seat; i++) {
      const sx = -w / 2 + armW + seatW / 2 + i * (seatW + 0.014);
      soft(sx, baseY + 0.158, -0.076, seatW, 0.178, d - 0.17, fabric, 0.052);
      soft(sx, baseY + 0.426, d / 2 - 0.21, seatW, 0.422, 0.216, fabric, 0.082, 0, 0.16);
    }
    soft(0, baseY + 0.295, d / 2 - 0.05, w - 2 * armW, 0.52, 0.118, fabric, 0.04);
    for (const s of [-1, 1]) {
      soft(s * (w / 2 - armW / 2), baseY + 0.16, 0.01, armW, 0.52, d - 0.01, fabric, 0.055);
      if (style === "low") {
        box(s * (w / 2 - armW / 2), baseY + 0.43, 0.01, armW + 0.025, 0.035, d - 0.04, M.walnut);
      }
    }
    if (accent) pillow(-w / 2 + armW + seatW * 0.34, baseY + 0.422, d / 2 - 0.409, 0.36, 0.36, 0.135, accent, 0.14, 0.26, 0.07);
    if (accent2) pillow(w / 2 - armW - seatW * 0.4, baseY + 0.399, d / 2 - 0.405, 0.3, 0.32, 0.12, accent2, -0.18, 0.24, -0.07);
  });
}

export function armchair(x, z, ry = 0, opts = {}) {
  const { y = 0, fabric = M.linenSage, leg = M.walnut, accent = M.linenTerracotta } = opts;
  withGroup(x, z, ry, () => {
    block(0, 0, 0.85, 0.85);
    for (const sx of [-1, 1]) for (const sz of [-1, 1])
      bar(sx * 0.32, y, sz * 0.31, sx * 0.29, y + 0.31, sz * 0.27, 0.026, leg, 0.04);
    soft(0, y + 0.35, 0, 0.7, 0.24, 0.72, fabric, 0.075);
    soft(0, y + 0.52, -0.04, 0.6, 0.15, 0.57, fabric, 0.065);
    soft(0, y + 0.76, 0.265, 0.62, 0.5, 0.2, fabric, 0.09, 0, 0.18);
    for (const s of [-1, 1]) {
      soft(s * 0.35, y + 0.53, 0, 0.12, 0.4, 0.7, fabric, 0.05);
      box(s * 0.355, y + 0.68, 0, 0.135, 0.022, 0.69, leg);
    }
    if (accent) pillow(0, y + 0.71, 0.13, 0.33, 0.32, 0.12, accent, 0.04, -0.18, 0);
  });
}

export function stool(x, z, ry = 0, opts = {}) {
  const { y = 0, h = 0.68, seat = M.teak, leg = M.black, shape = "round" } = opts;
  withGroup(x, z, ry, () => {
    block(0, 0, 0.42, 0.42);
    if (shape === "round" || shape === "roundLow") {
      cyl(0, y + h - 0.035, 0, 0.19, 0.065, seat, 0.19, 24);
      for (let i = 0; i < 4; i++) {
        const a = PI / 4 + i * PI / 2;
        bar(0.135 * cos(a), y + h - 0.07, 0.135 * sin(a), 0.19 * cos(a), y, 0.19 * sin(a), 0.018, leg, 0.023);
      }
      torus(0, y + 0.24, 0, 0.17, 0.012, leg, PI / 2, 0, 0, 20);
    } else {
      box(0, y + h - 0.04, 0, 0.42, 0.08, 0.38, seat);
      for (const sx of [-1, 1]) for (const sz of [-1, 1])
        bar(sx * 0.15, y, sz * 0.13, sx * 0.19, y + h - 0.07, sz * 0.16, 0.02, leg);
    }
  });
}

export function openWardrobe(x, z, ry, opts = {}) {
  const { y = 0, w = 2.0, h = 2.3, d = 0.56, body = M.oak, count = 3 } = opts;
  withGroup(x, z, ry, () => {
    block(0, 0, w, d);
    box(0, y + 0.06, 0, w, 0.12, d, M.black);
    box(0, y + h / 2 + 0.1, 0.33 * d, w, h, 0.06, body);
    box(-w / 2 + 0.035, y + h / 2 + 0.1, 0, 0.07, h, d, body);
    box(w / 2 - 0.035, y + h / 2 + 0.1, 0, 0.07, h, d, body);
    box(0, y + h + 0.02, 0, w, 0.09, d, body);
    const cell = (w - 0.1) / count;
    for (let i = 0; i < count; i++) {
      const cx = -w / 2 + 0.05 + (i + 0.5) * cell;
      if (i) box(-w / 2 + 0.05 + i * cell, y + h / 2 + 0.1, 0.03, 0.035, h - 0.15, d - 0.05, body);
      box(cx, y + 2.08, 0.03, cell - 0.04, 0.035, d - 0.08, body);
      box(cx, y + 1.06, 0.04, cell - 0.04, 0.032, d - 0.09, M.brass);
      for (let j = 0; j < 4; j++)
        box(cx, y + 1.095 + j * 0.036, -0.03, cell - 0.12, 0.03, 0.34, [M.linen, M.linenSage, M.linenSand, M.linenTerracotta][j % 4]);
      bar(cx - cell * 0.34, y + 1.93, -0.07, cx + cell * 0.33, y + 1.93, -0.07, 0.014, M.brass);
      for (let j = 0; j < 5; j++) {
        const gx = cx - cell * 0.26 + j * cell * 0.13;
        box(gx, y + 1.6, -0.07, 0.035, 0.55 + (j % 2) * 0.16, 0.34, [M.linen, M.linenSage, M.teakLight, M.linenCharcoal, M.linenTerracotta][j % 5]);
      }
    }
  });
}

export function nightstand(x, z, ry = 0, opts = {}) {
  const { y = 0, w = 0.46, h = 0.48, d = 0.4, body = M.walnut, top = M.travertine, lampOn = true, lampMat = M.terracotta } = opts;
  withGroup(x, z, ry, () => {
    block(0, 0, w, d);
    if (opts.floating) {
      box(0, y + h - 0.14, 0, w, 0.3, d, body);
    } else {
      for (const sx of [-1, 1]) for (const sz of [-1, 1])
        cyl(sx * (w / 2 - 0.04), y + 0.07, sz * (d / 2 - 0.04), 0.018, 0.14, body, 0.026);
      box(0, y + 0.26, 0, w, 0.34, d, body);
    }
    soft(0, y + h + 0.005, 0, w + 0.025, 0.04, d + 0.02, top, 0.018);
    box(0, y + 0.265, -d / 2 - 0.015, w - 0.04, 0.26, 0.025, body);
    box(0, y + 0.295, -d / 2 - 0.037, 0.14, 0.018, 0.025, M.brass);
    if (lampOn) tableLamp(0.04, y + h + 0.025, 0.01, 0.82, { base: lampMat, shade: M.linen });
  });
}

export function desk(x, z, ry = 0, opts = {}) {
  const { y = 0, w = 1.3, d = 0.58, h = 0.75, top = M.oak, base = M.walnut, drawers = true, chair = null } = opts;
  withGroup(x, z, ry, () => {
    block(0, 0, w, d + (chair ? 0.5 : 0.06));
    soft(0, y + h - 0.03, 0, w, 0.055, d, top, 0.028);
    for (const s of [-1, 1]) box(s * (w / 2 - 0.08), y + (h - 0.06) / 2, 0, 0.055, h - 0.06, d - 0.08, base);
    if (drawers) {
      box(w * 0.23, y + h - 0.215, 0.03, w * 0.38, 0.25, d - 0.16, base);
      for (let i = 0; i < 2; i++) {
        box(w * 0.23, y + h - 0.14 - i * 0.105, -d / 2 + 0.066, w * 0.335, 0.086, 0.025, M.oakLight);
        box(w * 0.23, y + h - 0.14 - i * 0.105, -d / 2 + 0.045, 0.14, 0.018, 0.022, M.brass);
      }
    }
    if (chair) diningChair(0, -d / 2 - 0.18, PI, { y, seatMat: chair.seatMat || M.linen, frame: chair.frame || M.walnut, style: chair.style || "cane", pad: chair.pad || M.linenSage });
  });
}

export function kitchenRun(x, z, ry, w, opts = {}) {
  const {
    y = 0, d = 0.61, h = 0.88, base = M.sage, baseDeep = M.sageDeep, front = M.oakLight,
    counter = M.travertine, splash = M.sageTile, upper = null, upperMat = M.oakLight,
    doors = 4, sink = null, cooktop = null, hood = true, handle = M.brass,
  } = opts;
  withGroup(x, z, ry, () => {
    block(0, 0, w, d);
    box(0, y + 0.055, 0.03, w - 0.03, 0.11, d - 0.08, M.black);
    box(0, y + 0.49, 0, w, 0.76, d - 0.04, base);
    const dw = w / doors;
    for (let i = 0; i < doors; i++) {
      const cx = -w / 2 + (i + 0.5) * dw;
      box(cx, y + 0.49, -d / 2 - 0.012, dw - 0.02, 0.72, 0.026, i % 2 ? base : front);
      box(cx, y + 0.17, -d / 2 - 0.03, dw - 0.065, 0.045, 0.025, baseDeep);
      box(cx, y + 0.76, -d / 2 - 0.034, dw - 0.13, 0.024, 0.028, handle);
    }
    soft(0, y + h, 0, w + 0.025, 0.06, d + 0.035, counter, 0.02);
    const splashTop = opts.splashTop ?? 1.56;
    box(0, y + h + 0.035 + (splashTop - h - 0.03) / 2, d / 2 - 0.02, w, splashTop - h - 0.03, 0.04, splash);
    if (sink) {
      const [sx, sw = 0.6] = Array.isArray(sink) ? sink : [sink === true ? 0 : sink, 0.6];
      soft(sx, y + h + 0.037, -0.015, sw, 0.012, 0.4, M.steel, 0.006);
      soft(sx, y + h + 0.043, -0.015, sw - 0.055, 0.008, 0.345, M.charcoal, 0.004);
      bar(sx, y + h + 0.045, d / 2 - 0.12, sx, y + h + 0.31, d / 2 - 0.12, 0.017, M.brass);
      bar(sx, y + h + 0.31, d / 2 - 0.12, sx, y + h + 0.3, d / 2 - 0.3, 0.016, M.brass);
      bar(sx, y + h + 0.3, d / 2 - 0.3, sx, y + h + 0.24, d / 2 - 0.3, 0.014, M.brass);
    }
    if (cooktop) {
      const [cx, cw = 0.62] = Array.isArray(cooktop) ? cooktop : [cooktop === true ? 0 : cooktop, 0.62];
      box(cx, y + h + 0.038, -0.005, cw, 0.012, 0.42, M.ink);
      for (const zx of [-0.095, 0.095]) for (const sx of [-cw * 0.22, cw * 0.22]) {
        cyl(cx + sx, y + h + 0.047, -0.005 + zx, 0.085, 0.005, M.charcoal, 0.085, 24);
        torus(cx + sx, y + h + 0.052, -0.005 + zx, 0.061, 0.005, M.steel);
      }
      if (hood) {
        box(cx, y + 2.04, d / 2 - 0.18, 0.48, 0.09, 0.42, M.steel);
        box(cx, y + 2.32, d / 2 - 0.015, 0.31, 0.52, 0.22, M.steel);
        box(cx, y + 1.99, d / 2 - 0.18, 0.37, 0.012, 0.29, M.glowWhite, 0, 0, 0, 0);
      }
    }
    if (upper) {
      const uw = typeof upper === "number" ? upper : w;
      const ux = typeof upper === "number" ? 0 : (upper.x ?? 0);
      box(ux, y + 2.06, d / 2 - 0.18, uw, 0.72, 0.34, upperMat);
      glow(() => box(ux, y + 1.694, d / 2 - 0.25, uw - 0.055, 0.012, 0.016, M.glowWarm));
      for (const side of [-1, 1]) lamp(ux + side * uw * 0.25, y + 1.63, d / 2 - 0.235, 0.27, 0.29);
      const ud = Math.max(1, Math.round(uw / 0.48));
      for (let i = 0; i < ud; i++) {
        const cx0 = ux - uw / 2 + (i + 0.5) * (uw / ud);
        box(cx0, y + 2.06, d / 2 - 0.355, uw / ud - 0.018, 0.68, 0.02, upperMat);
        box(cx0, y + 1.74, d / 2 - 0.355, uw / ud - 0.12, 0.022, 0.025, handle);
      }
    }
    if (opts.shelves) {
      for (const yy of [y + 1.55, y + 2.03]) {
        box(0, yy, d / 2 - 0.14, w * 0.75, 0.045, 0.27, M.oak);
        for (let j = 0; j < 4; j++) {
          const xx = -w * 0.28 + j * w * 0.19;
          if ((j + Math.round(yy * 10)) % 3 === 0) {
            cyl(xx, yy + 0.105, d / 2 - 0.15, 0.065, 0.15, j % 2 ? M.terracotta : M.cream, 0.045, 18);
          } else {
            box(xx, yy + 0.08, d / 2 - 0.15, 0.18, 0.045, 0.15, pick([M.linenTerracotta, M.linenSage, M.linenSand]), 0.05);
          }
        }
      }
    }
  });
}

export function kitchenIsland(x, z, ry = 0, opts = {}) {
  const {
    y = 0, w = 1.9, d = 0.83, h = 0.9, base = M.oak, side = M.travertine,
    counter = M.marble, stools = 2, stoolSide = -1, sink = false, cooktop = false, overhang = 0.28,
  } = opts;
  withGroup(x, z, ry, () => {
    block(0, 0, w, d + overhang * 0.6);
    box(0, y + 0.07, 0.2, w - 0.08, 0.13, d - 0.4, M.black);
    box(0, y + (h - 0.07) / 2, 0.23, w - 0.08, h - 0.12, d - 0.5, base);
    for (let i = 0; i < 4; i++) {
      const cx = -w / 2 + 0.1 + (i + 0.5) * ((w - 0.2) / 4);
      box(cx, y + 0.47, 0.23 - (d - 0.5) / 2 - 0.01, (w - 0.2) / 4 - 0.018, 0.7, 0.026, base);
      box(cx, y + 0.76, 0.23 - (d - 0.5) / 2 - 0.033, 0.16, 0.022, 0.026, M.brass);
    }
    soft(0, y + h - 0.035, stoolSide * (overhang * 0.35), w, 0.07, d, counter, 0.02);
    for (const s of [-1, 1]) box(s * (w / 2 - 0.035), y + (h - 0.07) / 2, 0, 0.07, h - 0.03, d, side);
    if (sink) {
      soft(w * 0.18, y + h + 0.006, 0, 0.55, 0.012, 0.4, M.steel, 0.005);
      soft(w * 0.18, y + h + 0.012, 0, 0.49, 0.008, 0.34, M.charcoal, 0.004);
      bar(w * 0.18, y + h + 0.01, 0.14, w * 0.18, y + h + 0.29, 0.14, 0.015, M.brass);
      bar(w * 0.18, y + h + 0.29, 0.14, w * 0.18, y + h + 0.27, -0.015, 0.014, M.brass);
    }
    if (cooktop) {
      box(-w * 0.2, y + h + 0.008, 0, 0.58, 0.012, 0.4, M.ink);
      for (const sx of [-0.1, 0.1]) for (const sz of [-0.085, 0.085]) {
        cyl(-w * 0.2 + sx, y + h + 0.016, sz, 0.075, 0.005, M.charcoal, 0.075, 20);
        torus(-w * 0.2 + sx, y + h + 0.02, sz, 0.052, 0.005, M.steel);
      }
    }
    for (let i = 0; i < stools; i++) {
      const sx = -w / 2 + 0.32 + (i * (w - 0.64)) / Math.max(1, stools - 1);
      stool(sx, stoolSide * (d / 2 + 0.05), 0, { y, h: 0.67, seat: opts.stoolSeat || M.teak, leg: M.black });
    }
  });
}

export function tvConsole(x, z, ry, w, opts = {}) {
  const { y = 0, body = M.walnut, front = M.rattan, top = M.travertine, screenW = null, screenY = 1.42, tv = true, h = 0.46, d = 0.42 } = opts;
  withGroup(x, z, ry, () => {
    block(0, 0, w, d + 0.04);
    for (const s of [-1, 1]) box(s * (w / 2 - 0.1), y + 0.065, 0, 0.07, 0.13, d - 0.07, M.black);
    box(0, y + h / 2 + 0.045, 0, w, h - 0.11, d, body);
    for (let i = 0; i < 3; i++) {
      const dx = -w / 2 + (i + 0.5) * (w / 3);
      box(dx, y + h / 2 + 0.045, -d / 2 - 0.018, w / 3 - 0.035, h - 0.17, 0.028, body);
      box(dx, y + h / 2 + 0.045, -d / 2 - 0.038, w / 3 - 0.13, h - 0.27, 0.028, front);
      box(dx, y + h / 2 + 0.06, -d / 2 - 0.055, 0.03, 0.12, 0.03, M.brass);
    }
    soft(0, y + h + 0.01, 0, w + 0.03, 0.04, d + 0.04, top, 0.02);
    if (tv) {
      const W = screenW || w * 0.8, H = W * 0.565;
      const sy = y + screenY, sz = d / 2 - 0.05;
      box(0, sy, sz, W + 0.024, H + 0.024, 0.044, M.ink);
      box(0, sy, sz - 0.024, W, H, 0.008, flat("191e24"));
      soft(0, y + h + 0.042, 0, W * 0.66, 0.074, 0.088, M.charcoal, 0.016);
    }
  });
}

export function diningChair(x, z, ry = 0, opts = {}) {
  const {
    y = 0, seatMat = M.rattan, frame = M.teak, pad = M.linen, style = "spindle", seatW = 0.44, seatD = 0.43,
    seatH = 0.46, backH = 0.92,
  } = opts;
  withGroup(x, z, ry, () => {
    block(0, 0, 0.47, 0.47);
    for (const sx of [-1, 1]) for (const sz of [-1, 1])
      bar(sx * (seatW / 2 - 0.025), y, sz * (seatD / 2 - 0.02), sx * (seatW / 2 - 0.045), y + seatH, sz * (seatD / 2 - 0.035), 0.021, frame, 0.027);
    soft(0, y + seatH - 0.03, 0, seatW, 0.085, seatD, pad, 0.036);
    if (style === "spindle") {
      for (const sx of [-1, 1]) bar(sx * 0.17, y + seatH, seatD / 2 - 0.03, sx * 0.19, y + backH, seatD / 2 - 0.035, 0.023, frame, 0.024);
      soft(0, y + backH - 0.02, 0, 0.42, 0.16, 0.045, frame, 0.045, 0, 0, 0.04);
      for (let i = 0; i < 5; i++) bar(-0.14 + i * 0.07, y + seatH + 0.02, seatD / 2 - 0.02, -0.15 + i * 0.075, y + backH - 0.04, seatD / 2 - 0.025, 0.009, frame);
    } else if (style === "wishbone" || style === "cane") {
      for (const sx of [-1, 1]) bar(sx * 0.17, y + seatH, seatD / 2 - 0.03, sx * 0.12, y + backH, seatD / 2, 0.024, frame, 0.03);
      bar(0.12, y + backH, seatD / 2, -0.12, y + backH, seatD / 2, 0.035, frame, 0.035);
      box(0, y + (seatH + backH) / 2 + 0.02, seatD / 2 - 0.015, 0.37, 0.28, 0.028, seatMat);
      box(0, y + backH - 0.03, seatD / 2 - 0.015, 0.38, 0.04, 0.045, frame);
    } else {
      box(0, y + (seatH + backH) / 2 + 0.03, seatD / 2 - 0.02, seatW, backH - seatH - 0.08, 0.05, frame, 0, 0, 0);
      soft(0, y + (seatH + backH) / 2 + 0.03, seatD / 2 - 0.055, seatW - 0.09, backH - seatH - 0.18, 0.035, pad, 0.035);
    }
  });
}

export function diningSet(x, z, ry, opts = {}) {
  const {
    y = 0, w = 1.8, d = 0.88, h = 0.76, tableMat = M.oak, legMat = M.walnut, topThick = 0.055,
    chairs = 4, chairOpts = {}, bench = false, benchMat = M.teak,
  } = opts;
  withGroup(x, z, ry, () => {
    block(0, 0, w + 0.08, d + 0.08);
    soft(0, y + h - topThick / 2, 0, w, topThick, d, tableMat, 0.04);
    if (opts.trestle) {
      for (const s of [-1, 1]) {
        box(s * w * 0.31, y + h / 2 - 0.02, 0, 0.09, h - 0.05, d - 0.16, legMat);
        box(s * w * 0.31, y + 0.06, 0, 0.15, 0.08, d - 0.06, legMat);
      }
      box(0, y + h - 0.12, 0, w * 0.72, 0.07, 0.08, legMat);
    } else {
      for (const sx of [-1, 1]) for (const sz of [-1, 1])
        box(sx * (w / 2 - 0.13), y + (h - 0.05) / 2, sz * (d / 2 - 0.1), 0.065, h - 0.05, 0.065, legMat);
      if (opts.stretcher) box(0, y + 0.2, 0, w - 0.3, 0.045, 0.055, legMat);
    }
    if (bench) {
      const count = Math.max(1, Math.floor(w / 0.52) - 1);
      for (let i = 0; i < count; i++)
        soft(-w / 2 + 0.12 + (i + 0.5) * ((w - 0.24) / count), y + 0.45, -d / 2 - 0.37, (w - 0.24) / count - 0.02, 0.085, 0.38, benchMat, 0.035);
      for (const s of [-1, 1]) box(s * w * 0.31, y + 0.225, -d / 2 - 0.37, 0.07, 0.45, 0.34, legMat);
    }
    // Count places along the long edges, including the two-seat studio table.
    const count = Math.ceil(chairs / 2);
    for (let i = 0; i < count; i++) {
      const px = w * ((i + .5) / count - .5);
      for (const side of [1,-1]) {
        if (side < 0 && (bench || 2*i+1 >= chairs)) continue;
        diningChair(px, side * (d/2 + .19), side === 1 ? 0 : PI,
          { y, seatW: .398, seatD: .396, ...chairOpts });
      }
    }
  });
}

export function coffeeTable(x, z, ry = 0, opts = {}) {
  const { y = 0, w = 0.9, d = 0.62, h = 0.4, shape = "round", top = M.travertine, base = M.walnut } = opts;
  withGroup(x, z, ry, () => {
    block(0, 0, w + 0.02, d + 0.02);
    if (shape === "round") {
      cyl(0, y + 0.035, 0, w * 0.29, 0.07, base, w * 0.31, 28);
      for (let i = 0; i < 20; i++) {
        const a = (i * 2 * PI) / 20;
        bar((w * 0.23) * cos(a), y + 0.07, (w * 0.23) * sin(a), (w * 0.19) * cos(a), y + h - 0.06, (w * 0.19) * sin(a), 0.013, base, 0.017, 5);
      }
      cyl(0, y + h - 0.035, 0, w / 2, 0.065, top, w / 2, 44);
    } else {
      soft(0, y + h - 0.035, 0, w, 0.065, d, top, 0.025);
      for (const sx of [-1, 1]) for (const sz of [-1, 1])
        box(sx * (w / 2 - 0.08), y + (h - 0.06) / 2, sz * (d / 2 - 0.07), 0.045, h - 0.06, 0.045, base);
      box(0, y + 0.15, 0, w - 0.16, 0.035, d - 0.13, base);
    }
  });
}

export function sideTable(x, z, ry = 0, opts = {}) {
  const { y = 0, w = 0.44, h = 0.5, top = M.travertine, base = M.walnut, shape = "round" } = opts;
  withGroup(x, z, ry, () => {
    if (shape === "round") {
      cyl(0, y + h - 0.025, 0, w / 2, 0.045, top, w / 2, 28);
      cyl(0, y + h / 2 - 0.02, 0, 0.035, h - 0.05, base);
      cyl(0, y + 0.025, 0, w * 0.26, 0.045, base);
    } else {
      box(0, y + h - 0.025, 0, w, 0.045, w, top);
      for (const sx of [-1, 1]) for (const sz of [-1, 1])
        box(sx * (w / 2 - 0.035), y + (h - 0.04) / 2, sz * (w / 2 - 0.035), 0.035, h - 0.04, 0.035, base);
      box(0, y + 0.15, 0, w - 0.08, 0.03, w - 0.08, base);
    }
  });
}

export function floorLamp(x, z, opts = {}) {
  const { y = 0, h = 1.55, shade = M.rattan, power = 0.7, base = M.brass } = opts;
  withGroup(x, z, 0, () => {
    cyl(0, y + 0.028, 0, 0.155, 0.045, base, 0.145, 28);
    cyl(0, y + h / 2, 0, 0.015, h, M.brass);
    cyl(0, y + h + 0.15, 0, 0.22, 0.32, shade, 0.13, 30);
    glow(() => cyl(0, y + h + 0.06, 0, 0.115, 0.028, M.glowWarm, 0.115, 18));
    lamp(0, y + h + 0.02, 0, power, 0.3, 1);
  });
}
export function tableLamp(x, y, z, s = 1, opts = {}) {
  const { base = M.terracotta, shade = M.linen, power = 0.5 } = opts;
  cyl(x, y + 0.11 * s, z, 0.075 * s, 0.2 * s, base, 0.055 * s, 20);
  cyl(x, y + 0.27 * s, z, 0.014 * s, 0.17 * s, M.brass);
  glow(() => cyl(x, y + 0.43 * s, z, 0.145 * s, 0.19 * s, shade, 0.105 * s, 24));
  lamp(x, y + 0.4 * s, z, power, 0.23 * s, 0);
}

export function bedroomBench(x, z, ry = 0, opts = {}) {
  const { y = 0, w = 1.3, d = 0.42, fabric = M.linenSand, frame = M.walnut } = opts;
  withGroup(x, z, ry, () => {
    block(0, 0, w, d);
    soft(0, y + 0.42, 0, w, 0.16, d, fabric, 0.055);
    for (const s of [-1, 1]) {
      box(s * (w / 2 - 0.16), y + 0.19, 0, 0.055, 0.36, d - 0.1, frame);
      box(s * (w / 2 - 0.16), y + 0.03, 0, 0.09, 0.055, d, frame);
    }
  });
}

export function bed(x, z, ry = 0, opts = {}) {
  const {
    y = 0, w = 1.6, d = 2.0, sheet = M.linen, duvet = M.linenSand, accent = M.terracotta,
    frame = M.teak, headMat = M.rattan, headStyle = "upholstered", headH = 1.12, headExtra = 0.48,
    throwMat = null, canopy = false,
  } = opts;
  withGroup(x, z, ry, () => {
    block(0, 0, w + 0.3, d + 0.2);
    box(0, y + 0.17, 0, w + 0.24, 0.18, d + 0.05, frame);
    for (const sx of [-1, 1]) for (const sz of [-1, 1])
      box(sx * (w / 2 - 0.15), y + 0.045, sz * (d / 2 - 0.2), 0.08, 0.09, 0.08, M.black);
    if (opts.upholstery) opts.upholstery(0,y+.32,0,w,.23,d,sheet,.084,7);
    else soft(0, y + 0.32, 0, w, 0.23, d, sheet, 0.055);
    // Quilt, turned sheet and runner share the same drape at the mattress edges.
    const cover = (length, depth, offset, thickness, textile, slices) => {
      const span = w + 0.39;
      mesh(new BoxGeometry(span, thickness, length, 28, 2, slices), 0, y + depth, offset, textile, 0, 0, 0, (p) => {
        const over = Math.max(0, Math.abs(p.x) - w / 2 + 0.056);
        const fold = over / 0.251;
        const ripple = sin(18 * p.x + 3 * p.z) + 0.45 * sin(34 * p.z + p.x * 5);
        p.x += Math.sign(p.x) * (0.112 * Math.sin(fold * 1.56) - over + fold * (p.y + depth - 0.48) * 0.64);
        p.y = p.y * (1 - 0.86 * fold) - 0.185 * fold ** 1.65 + 0.006 * ripple;
      });
    };
    if (opts.covers) opts.covers(y);
    else {
      cover(d - 0.48, 0.476, -0.233, 0.104, sheet, 16);
      cover(0.24, 0.546, d / 2 - 0.62, 0.043, sheet, 5);
      cover(0.44, 0.544, -d / 2 + 0.35, 0.038, throwMat || duvet, 8);
    }
    const bolster = opts.compactPillows ? (...args)=>linenPillow(...args,18,14) : opts.loft ? linenPillow : pillow;
    const pair = w >= 1.2;
    for (const sx of pair ? [-1, 1] : [0]) {
      const pw = pair ? w * 0.454 : w * 0.74;
      bolster(sx * w * 0.24, y + 0.66, d / 2 - 0.154, pw, 0.46, 0.21, sheet, sx * 0.026, 0.24);
      bolster(sx * w * 0.227, y + 0.609, d / 2 - 0.346, pw * 0.95, 0.34, 0.196, sheet, -sx * 0.04, 0.34);
    }
    bolster(0, y + 0.66, d / 2 - 0.539, w * 0.44, 0.212, 0.15, accent, 0, 0.23);
    if (headStyle === "upholstered") {
      for (let i = 0; i < 4; i++) {
        const x0 = -w / 2 - 0.1 + (i + 0.5) * ((w + 0.2) / 4);
        if (opts.upholstery) opts.upholstery(x0,y+.34+headH/2,d/2+.08,(w+.16)/4,headH,.16,headMat,.057,6);
        else soft(x0, y + 0.34 + headH / 2, d / 2 + 0.08, (w + 0.1) / 4, headH, 0.16, headMat, 0.05);
      }
    } else if (headStyle === "arch") {
      box(0, y + 0.34 + headH / 2, d / 2 + 0.08, w + 0.26, headH, 0.11, headMat);
      for (let i = 0; i < 7; i++) box(-w / 2 + i * (w / 6), y + 0.34 + headH / 2, d / 2 + 0.15, 0.028, headH - 0.12, 0.035, M.teak);
    } else if (headStyle === "slatted") {
      box(0, y + 0.34 + headH / 2, d / 2 + 0.075, w + headExtra, headH + 0.12, 0.085, M.teak);
      for (let i = 0; i < 16; i++) box(-w / 2 - 0.1 + i * ((w + 0.2) / 15), y + 0.34 + headH / 2, d / 2 + 0.13, 0.032, headH, 0.045, M.walnut);
    } else if (headStyle === "panel") {
      box(0, y + 0.34 + headH / 2, d / 2 + 0.075, w + 0.42, headH + 0.15, 0.08, headMat);
      soft(0, y + 0.34 + headH * 0.56, d / 2 + 0.03, w + 0.1, headH * 0.6, 0.06, sheet, 0.035);
    }
    if (canopy) {
      for (const sx of [-1, 1]) box(sx * (w / 2 + 0.14), y + 1.35, d / 2 + 0.02, 0.06, 2.7, 0.06, M.teak);
      box(0, y + 2.68, d / 2 + 0.02, w + 0.34, 0.065, 0.065, M.teak);
    }
  });
}

export function wardrobe(x, z, ry, opts = {}) {
  const {
    y = 0, w = 1.8, h = 2.35, d = 0.58, body = M.oak, front = M.rattan, doors = 4, style = "cane",
    handle = M.brass,
  } = opts;
  withGroup(x, z, ry, () => {
    block(0, 0, w, d);
    box(0, y + 0.045, 0, w, 0.09, d - 0.04, M.black);
    box(0, y + h / 2 + 0.03, 0, w, h, d, body);
    const dw = w / doors;
    for (let i = 0; i < doors; i++) {
      const cx = -w / 2 + (i + 0.5) * dw;
      if (style === "cane") {
        box(cx, y + h / 2 + 0.03, -d / 2 - 0.022, dw - 0.035, h - 0.04, 0.028, body);
        box(cx, y + h / 2 + 0.03, -d / 2 - 0.044, dw - 0.13, h - 0.26, 0.026, front);
        for (const s of [-1, 1]) box(cx + s * (dw / 2 - 0.075), y + h / 2 + 0.03, -d / 2 - 0.057, 0.025, h - 0.29, 0.018, body);
        for (const y0 of [y + 0.16, y + h - 0.13]) box(cx, y0, -d / 2 - 0.057, dw - 0.17, 0.025, 0.018, body);
        bar(cx + (i % 2 ? -1 : 1) * (dw / 2 - 0.065), y + 1.05, -d / 2 - 0.085, cx + (i % 2 ? -1 : 1) * (dw / 2 - 0.065), y + 1.25, -d / 2 - 0.085, 0.011, handle);
      } else if (style === "fluted") {
        box(cx, y + h / 2 + 0.03, -d / 2 - 0.02, dw - 0.012, h - 0.045, 0.028, body);
        for (let j = 0; j < 7; j++)
          box(cx - dw / 2 + 0.07 + j * ((dw - 0.14) / 6), y + h / 2 + 0.03, -d / 2 - 0.05, 0.042, h - 0.14, 0.045, body);
        bar(cx + (i % 2 ? -1 : 1) * (dw / 2 - 0.075), y + 1.02, -d / 2 - 0.085, cx + (i % 2 ? -1 : 1) * (dw / 2 - 0.075), y + 1.28, -d / 2 - 0.085, 0.012, handle);
      }
    }
  });
}

export function books(x, y, z, count = 3, ry = 0, w = 0.23, d = 0.3) {
  withGroup(x, z, ry, () => {
    let yy = y;
    for (let j = 0; j < count; j++) {
      const m = flat(pick(["c7a478", "eee2cb", "677465", "8c5944", "434b49", "b7825a"]));
      const a = rnd() * 0.3 - 0.15;
      box(0, yy + 0.019, 0, w, 0.035, d, m, a);
      box(0.003, yy + 0.02, 0, w - 0.023, 0.03, d - 0.022, M.cream, a);
      yy += 0.037;
    }
  });
}

export function vase(x, y, z, s = 1, m = M.cream) {
  cyl(x, y + 0.045 * s, z, 0.065 * s, 0.09 * s, m, 0.095 * s, 18);
  cyl(x, y + 0.125 * s, z, 0.095 * s, 0.075 * s, m, 0.039 * s, 18);
  cyl(x, y + 0.175 * s, z, 0.039 * s, 0.036 * s, m, 0.039 * s, 18);
  cyl(x, y + 0.194 * s, z, 0.032 * s, 0.005, M.charcoal, 0.032 * s, 18);
}
export function sprig(x, y, z, s = 1, lim = 12, colors = ["7e8c61", "405138", "5c693d", "acac73"]) {
  for (let i = 0; i < lim; i++) {
    const a = i * 2.4 + rnd() * 0.6, r = (0.07 + 0.17 * rnd()) * s, h = (0.13 + rnd() * 0.34) * s;
    const X = x + r * cos(a), Z = z + r * sin(a);
    bar(x, y, z, X, y + h, Z, 0.0022 * s, M.sageDeep, 0.0012 * s, 4);
    for (let j = 0; j < 3; j++) {
      const t = (j + 2) / 4, ang = a + j * 1.5;
      ball(
        x + (X - x) * t + 0.025 * s * sin(ang), y + t * h + 0.016 * s,
        z + (Z - z) * t + 0.025 * s * cos(ang), 0.021 * s, 0.006 * s, 0.047 * s,
        flat(pick(colors)), ang, -0.51, 0, 5,
      );
    }
  }
}
export function pottedPlant(x, z, opts = {}) {
  const { y = 0, s = 1, pot = M.terracotta, leaves = 18, colors = undefined, style = "sprigs" } = opts;
  withGroup(x, z, 0, () => {
    block(0, 0, 0.34 * s, 0.34 * s);
    cyl(0, y + 0.14 * s, 0, 0.12 * s, 0.28 * s, pot, 0.155 * s, 22);
    cyl(0, y + 0.285 * s, 0, 0.16 * s, 0.025 * s, pot, 0.16 * s, 22);
    cyl(0, y + 0.3 * s, 0, 0.142 * s, 0.007, M.soil, 0.142 * s, 18);
    if (style === "tall") {
      for (let i = 0; i < 3; i++) {
        const a = i * 2.1;
        bar(0, y + 0.27 * s, 0, 0.03 * s * cos(a), y + (0.8 + i * 0.22) * s, 0.03 * s * sin(a), 0.009 * s, M.walnut);
        for (let j = 0; j < 4; j++) {
          const yy = y + (0.45 + j * 0.16 + i * 0.09) * s;
          ball(0.09 * s * (1 + j * 0.25) * cos(a + j), yy, 0.09 * s * (1 + j * 0.25) * sin(a + j), 0.06 * s, 0.07 * s, 0.085 * s,
            flat(pick(colors || ["58715a", "718467", "3d5749", "94a380"])), a + j, -0.25, 0, 5);
        }
      }
    } else {
      sprig(0, y + 0.275 * s, 0, s * 1.24, leaves, colors);
    }
  });
}

export function fruitBowl(x, y, z, s = 1) {
  cyl(x, y + 0.03 * s, z, 0.15 * s, 0.055 * s, M.travertine, 0.2 * s, 28);
  cyl(x, y + 0.06 * s, z, 0.178 * s, 0.012 * s, M.walnut, 0.19 * s, 28);
  for (let i = 0; i < 5; i++) {
    const a = i * 1.7;
    ball(x + 0.09 * s * cos(a), y + 0.095 * s, z + 0.09 * s * sin(a), 0.05 * s, 0.046 * s, 0.05 * s, i % 2 ? M.sun : M.olive, 0, 0, 0, 12);
  }
}

export function vanity(x, z, ry = 0, opts = {}) {
  const { y = 0, w = 0.95, d = 0.48, base = M.teak, top = M.travertine, h = 0.82, mirror = true, mirrorH = 0.9, mirrorW = null } = opts;
  withGroup(x, z, ry, () => {
    block(0, 0, w, d);
    box(0, y + 0.07, 0, w - 0.15, 0.14, d - 0.16, M.black);
    box(0, y + h / 2 - 0.02, 0, w, h - 0.14, d, base);
    for (let i = 0; i < 2; i++) {
      box(-w / 4 + i * w / 2, y + h / 2 - 0.02, -d / 2 - 0.016, w / 2 - 0.025, h - 0.2, 0.028, base);
      box(-w / 4 + i * w / 2, y + h - 0.16, -d / 2 - 0.04, 0.22, 0.022, 0.025, M.brass);
    }
    soft(0, y + h + 0.01, 0, w + 0.03, 0.055, d + 0.035, top, 0.02);
    cyl(0, y + h + 0.1, -0.02, 0.16, 0.12, M.white, 0.2, 30);
    cyl(0, y + h + 0.165, -0.02, 0.18, 0.018, M.white, 0.19, 30);
    cyl(0, y + h + 0.177, -0.02, 0.135, 0.008, flat("b9c1bd"), 0.135, 24);
    cyl(0, y + h + 0.183, -0.02, 0.025, 0.004, M.charcoal, 0.025, 12);
    bar(0, y + h + 0.03, d / 2 - 0.1, 0, y + h + 0.38, d / 2 - 0.1, 0.018, M.brass);
    bar(0, y + h + 0.38, d / 2 - 0.1, 0, y + h + 0.34, d / 2 - 0.26, 0.016, M.brass);
    bar(0, y + h + 0.34, d / 2 - 0.26, 0, y + h + 0.27, d / 2 - 0.26, 0.013, M.brass);
    if (mirror) {
      const mw = mirrorW || w * 0.95, mh = mirrorH, my = y + 1.22 + mh / 2 - 0.15;
      box(0, my, d / 2 + 0.035, mw + 0.06, mh + 0.06, 0.035, M.black);
      box(0, my, d / 2 + 0.011, mw - 0.045, mh - 0.045, 0.02, flat("bfd3d1"));
      box(0, my, d / 2 - 0.005, mw - 0.05, 0.006, 0.008, M.white, 0, 0, 0, 0);
    }
  });
}

export function toilet(x, z, ry = 0, opts = {}) {
  const { y = 0, m = M.white } = opts;
  withGroup(x, z, ry, () => {
    block(0, 0, 0.45, 0.68);
    box(0, y + 0.43, 0.25, 0.42, 0.78, 0.17, m);
    soft(0, y + 0.825, 0.25, 0.43, 0.035, 0.21, m, 0.015);
    cyl(0, y + 0.2, 0.07, 0.15, 0.36, m, 0.19, 26);
    soft(0, y + 0.4, -0.09, 0.39, 0.075, 0.5, m, 0.06);
    soft(0, y + 0.442, -0.06, 0.36, 0.024, 0.45, M.warmWhite, 0.035);
    box(0, y + 0.86, 0.25, 0.12, 0.02, 0.06, M.chrome);
  });
}

export function shower(x, z, ry = 0, opts = {}) {
  const { y = 0, w = 1.0, d = 1.3, floorMat = M.terrazzo, headMat = M.brass, glass = true } = opts;
  withGroup(x, z, ry, () => {
    block(0, 0, w, d);
    box(0, y + 0.035, 0, w, 0.07, d, floorMat);
    box(0, y + 0.079, -d / 2 + 0.16, w - 0.12, 0.012, 0.045, M.steel);
    bar(0, y + 2.2, d / 2 - 0.05, 0, y + 2.2, d / 2 - 0.37, 0.018, headMat);
    cyl(0, y + 2.17, d / 2 - 0.38, 0.165, 0.035, headMat, 0.14, 28);
    box(0, y + 1.08, d / 2 - 0.055, 0.16, 0.25, 0.045, headMat);
    bar(0, y + 1.12, d / 2 - 0.08, 0, y + 1.12, d / 2 - 0.16, 0.022, headMat);
    box(-w * 0.25, y + 1.32, d / 2 - 0.07, 0.37, 0.46, 0.035, M.charcoal);
    box(-w * 0.25, y + 1.13, d / 2 - 0.10, 0.39, 0.035, 0.13, M.travertine);
    cyl(-w * 0.25 - 0.07, y + 1.25, d / 2 - 0.105, 0.035, 0.2, M.linenWhite, 0.035, 16);
    cyl(-w * 0.25 + 0.035, y + 1.21, d / 2 - 0.105, 0.04, 0.14, M.olive, 0.04, 16);
    if (glass) {
      box(-w / 2 + 0.01, y + 1.08, -d / 4, 0.026, 2.1, d * 0.5, M.black);
      box(-w / 2 + 0.02, y + 1.08, -d / 4, 0.018, 2.04, d * 0.46, mat(23, "c6d6d5", 0.9));
    }
  });
}

export function bathtub(x, z, ry = 0, opts = {}) {
  const { y = 0, w = 1.65, d = 0.78, surround = M.travertine, basin = M.white, water = true } = opts;
  withGroup(x, z, ry, () => {
    block(0, 0, w, d + 0.05);
    box(0, y + 0.28, 0, w, 0.56, d, surround);
    soft(0, y + 0.575, 0, w - 0.07, 0.035, d - 0.07, surround, 0.015);
    soft(0, y + 0.598, 0, w - 0.02, 0.028, d - 0.02, M.warmWhite, 0.012);
    soft(0, y + 0.607, 0, w - 0.23, 0.022, d - 0.22, basin, 0.01);
    if (water) box(0, y + 0.623, 0, w - 0.28, 0.008, d - 0.27, mat(23, "b8ded9", 0.8));
    bar(w - 0.16, y + 0.58, d / 2 - 0.1, w - 0.16, y + 0.98, d / 2 - 0.1, 0.022, M.brass);
    bar(w - 0.16, y + 0.98, d / 2 - 0.1, w - 0.25, y + 0.94, d / 2 - 0.2, 0.018, M.brass);
  });
}

export function mirrorPanel(x, y, z, w, h, dir = "z-", frameMat = M.brass) {
  if (dir === "z-" || dir === "z+") {
    const s = dir === "z-" ? -1 : 1;
    withGroup(x, z, 0, () => {
      box(0, y, s * 0.018, w + 0.06, h + 0.06, 0.035, frameMat);
      box(0, y, s * 0.042, w - 0.02, h - 0.02, 0.012, flat("bed3d0"));
    });
  } else {
    const s = dir === "x-" ? -1 : 1;
    withGroup(x, z, 0, () => {
      box(s * 0.018, y, 0, 0.035, h + 0.06, w + 0.06, frameMat);
      box(s * 0.042, y, 0, 0.012, h - 0.02, w - 0.02, flat("bed3d0"));
    });
  }
}

export function ceilingFan(x, y, z, s = 1) {
  cyl(x, y - 0.12, z, 0.025, 0.25, M.black);
  cyl(x, y - 0.25, z, 0.12, 0.12, M.charcoal, 0.1, 24);
  for (let i = 0; i < 3; i++) {
    const a = (i * PI * 2) / 3;
    box(x + 0.48 * s * cos(a), y - 0.27, z + 0.48 * s * sin(a), 0.9 * s, 0.025, 0.13, M.teak, -a);
  }
}

export function kitchenTowel(x, y, z) {
  bar(x - 0.22, y, z, x + 0.22, y, z, 0.012, M.brass);
  box(x - 0.06, y - 0.2, z - 0.02, 0.25, 0.42, 0.025, M.linen);
}

export function shoeBench(x, z, ry = 0, opts = {}) {
  const { y = 0, w = 1.05, d = 0.4, body = M.oak, seat = M.linenSage, slats = 8 } = opts;
  withGroup(x, z, ry, () => {
    block(0, 0, w, d);
    box(0, y + 0.24, 0, w, 0.48, d, body);
    for (let i = 0; i < slats; i++) {
      const sx = -w / 2 + 0.075 + i * ((w - 0.15) / (slats - 1));
      box(sx, y + 0.25, -d / 2 - 0.032, 0.055, 0.41, 0.035, body);
    }
    soft(0, y + 0.515, 0, w + 0.02, 0.085, d + 0.02, seat, 0.035);
  });
}

export function roundMirror(x, y, z, r, dir = "z-") {
  withGroup(x, y, 0, () => {
    if (dir === "z-") {
      cyl(0, 0, z, r, 0.035, M.brass, r, 40, PI / 2, 0);
      cyl(0, 0, z - 0.02, r - 0.035, 0.02, flat("c4d6d4"), r - 0.035, 40, PI / 2, 0);
      torus(0, 0, z - 0.04, r, 0.018, M.brass);
    } else {
      cyl(0, 0, z, r, 0.035, M.brass, r, 40, PI / 2, 0);
      cyl(0, 0, z + 0.02, r - 0.035, 0.02, flat("c4d6d4"), r - 0.035, 40, PI / 2, 0);
      torus(0, 0, z + 0.04, r, 0.018, M.brass);
    }
  });
}
