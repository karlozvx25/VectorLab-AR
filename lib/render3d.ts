export type Vec3 = [number, number, number];

export interface Camera {
  rx: number;
  rz: number;
  zoom: number;
}

export interface ProjectedPoint {
  x: number;
  y: number;
  depth: number;
}

export const AXIS_COLORS = {
  x: "#ef8354",
  y: "#78c6a3",
  z: "#f6bd60",
} as const;

/**
 * Proyector 3D reutilizable. Replica la fórmula original del graficador de
 * superficies: rotación en Z y X, escala Math.min(w,h)*0.075*zoom y offsets
 * en (w*0.55, h*0.54). El valor `depth` se usa para ordenar celdas por
 * pintor (las más lejanas se dibujan primero).
 */
export function project(p: Vec3, cam: Camera, w: number, h: number): ProjectedPoint {
  const cz = Math.cos(cam.rz);
  const sz = Math.sin(cam.rz);
  const cx = Math.cos(cam.rx);
  const sx = Math.sin(cam.rx);
  const [x, y, z] = p;
  const x1 = x * cz - y * sz;
  const y1 = x * sz + y * cz;
  const z2 = y1 * sx + z * cx;
  const scale = Math.min(w, h) * 0.095 * cam.zoom;
  return {
    x: w * 0.55 + x1 * scale,
    y: h * 0.54 - z2 * scale,
    depth: y1 * cx - z * sx,
  };
}

export function drawLine(
  ctx: CanvasRenderingContext2D,
  from: Vec3,
  to: Vec3,
  cam: Camera,
  w: number,
  h: number,
  color: string,
  width = 1,
): void {
  const a = project(from, cam, w, h);
  const b = project(to, cam, w, h);
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

export function drawAxes(
  ctx: CanvasRenderingContext2D,
  cam: Camera,
  w: number,
  h: number,
): void {
  const axes: { from: Vec3; to: Vec3; color: string; label: string }[] = [
    { from: [-5, 0, 0], to: [5, 0, 0], color: AXIS_COLORS.x, label: "X" },
    { from: [0, -5, 0], to: [0, 5, 0], color: AXIS_COLORS.y, label: "Y" },
    { from: [0, 0, -2.5], to: [0, 0, 3.5], color: AXIS_COLORS.z, label: "Z" },
  ];
  ctx.font = "600 13px Arial";
  for (const axis of axes) {
    drawLine(ctx, axis.from, axis.to, cam, w, h, axis.color, 2);
    const tip = project(axis.to, cam, w, h);
    ctx.fillStyle = axis.color;
    ctx.fillText(axis.label, tip.x + 5, tip.y);
  }
}

/** Vector (en coordenadas de mundo) que apunta hacia el observador. */
export function viewVector(cam: Camera): Vec3 {
  const cx = Math.cos(cam.rx);
  const sx = Math.sin(cam.rx);
  const cz = Math.cos(cam.rz);
  const sz = Math.sin(cam.rz);
  // Gradiente de `depth` en `project` (mayor depth = más cerca del observador).
  return [sz * cx, cz * cx, -sx];
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const normalize = (a: Vec3): Vec3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

/**
 * Dibuja una flecha 3D: tallo + punta cónica sombreada. El cono se construye
 * como facetas triangulares (más la tapa de la base); se descartan las caras
 * que miran hacia atrás y el resto se ordena por profundidad, de modo que la
 * punta se lee como volumen desde cualquier ángulo.
 */
export function drawArrow(
  ctx: CanvasRenderingContext2D,
  from: Vec3,
  to: Vec3,
  cam: Camera,
  w: number,
  h: number,
  color: string,
  width = 4,
): void {
  const d = sub(to, from);
  const len = Math.hypot(d[0], d[1], d[2]);
  if (len < 1e-6) return;
  const u = normalize(d);

  const coneLen = Math.min(len * 0.28, 1.4);
  const coneRadius = coneLen * 0.42;
  const base: Vec3 = [to[0] - u[0] * coneLen, to[1] - u[1] * coneLen, to[2] - u[2] * coneLen];

  // El tallo llega hasta la base del cono para que la punta no lo atraviese.
  drawLine(ctx, from, base, cam, w, h, color, width);

  // Base ortonormal (a, b) perpendicular a la dirección del vector.
  const seed: Vec3 = Math.abs(u[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
  const a = normalize(cross(u, seed));
  const b = cross(u, a);

  const segments = 20;
  const ring: Vec3[] = [];
  for (let i = 0; i < segments; i++) {
    const th = (i / segments) * Math.PI * 2;
    const ca = Math.cos(th) * coneRadius;
    const cb = Math.sin(th) * coneRadius;
    ring.push([
      base[0] + a[0] * ca + b[0] * cb,
      base[1] + a[1] * ca + b[1] * cb,
      base[2] + a[2] * ca + b[2] * cb,
    ]);
  }

  const view = normalize(viewVector(cam));
  const light = normalize([-0.45, -0.35, 0.85]);
  const [r, g, bl] = hexToRgb(color);

  type Facet = { pts: Vec3[]; normal: Vec3 };
  const facets: Facet[] = [];
  for (let i = 0; i < segments; i++) {
    const p0 = ring[i];
    const p1 = ring[(i + 1) % segments];
    let n = normalize(cross(sub(p0, to), sub(p1, to)));
    // Orienta la normal hacia afuera del eje del cono.
    const mid: Vec3 = [(p0[0] + p1[0]) / 2 - base[0], (p0[1] + p1[1]) / 2 - base[1], (p0[2] + p1[2]) / 2 - base[2]];
    if (dot(n, mid) < 0) n = [-n[0], -n[1], -n[2]];
    facets.push({ pts: [to, p0, p1], normal: n });
  }
  facets.push({ pts: ring, normal: [-u[0], -u[1], -u[2]] });

  const visible = facets
    .filter((f) => dot(f.normal, view) > 0)
    .map((f) => {
      const proj = f.pts.map((p) => project(p, cam, w, h));
      return { f, proj, depth: proj.reduce((sum, p) => sum + p.depth, 0) / proj.length };
    })
    .sort((m, n) => m.depth - n.depth);

  for (const { f, proj } of visible) {
    // Más luz → se mezcla el color de la flecha con blanco (hasta 38 %).
    const t = 0.38 * Math.max(0, dot(f.normal, light));
    const mix = (c: number) => Math.round(c + (255 - c) * t);
    const fill = `rgb(${mix(r)},${mix(g)},${mix(bl)})`;
    ctx.beginPath();
    ctx.moveTo(proj[0].x, proj[0].y);
    for (let i = 1; i < proj.length; i++) ctx.lineTo(proj[i].x, proj[i].y);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = fill; // cierra la costura entre facetas
    ctx.lineWidth = 0.8;
    ctx.lineJoin = "round";
    ctx.stroke();
  }
}

/**
 * Dibuja una rejilla suave en el plano XY (z=0) como referencia de lectura.
 * Líneas paralelas a X e Y en el rango [-5, 5] con paso 1.
 */
export function drawGroundGrid(
  ctx: CanvasRenderingContext2D,
  cam: Camera,
  w: number,
  h: number,
  color = "rgba(27,38,34,0.08)",
): void {
  ctx.save();
  for (let i = -5; i <= 5; i++) {
    drawLine(ctx, [-5, i, 0], [5, i, 0], cam, w, h, color, 1);
    drawLine(ctx, [i, -5, 0], [i, 5, 0], cam, w, h, color, 1);
  }
  ctx.restore();
}

/**
 * Marcas numéricas discretas sobre los ejes. La densidad se adapta al zoom
 * (cada 1, 2 o 5 unidades según los píxeles disponibles por unidad) y el texto
 * lleva un halo claro para que se lea sobre la rejilla y las superficies.
 */
export function drawAxisScale(
  ctx: CanvasRenderingContext2D,
  cam: Camera,
  w: number,
  h: number,
): void {
  const pxPerUnit = Math.min(w, h) * 0.095 * cam.zoom;
  const step = pxPerUnit >= 30 ? 1 : pxPerUnit >= 15 ? 2 : 5;
  const axes: { dir: Vec3; from: number; to: number; color: string; dx: number; dy: number; align: CanvasTextAlign }[] = [
    { dir: [1, 0, 0], from: -4, to: 4, color: "#b8532e", dx: 0, dy: 14, align: "center" },
    { dir: [0, 1, 0], from: -4, to: 4, color: "#3f8f6c", dx: 0, dy: 14, align: "center" },
    { dir: [0, 0, 1], from: -2, to: 3, color: "#b07d12", dx: -8, dy: 0, align: "right" },
  ];
  ctx.save();
  ctx.font = "600 11px Arial";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  for (const axis of axes) {
    for (let n = axis.from; n <= axis.to; n++) {
      if (n === 0 || n % step !== 0) continue;
      const p = project([axis.dir[0] * n, axis.dir[1] * n, axis.dir[2] * n], cam, w, h);
      // marca
      ctx.fillStyle = axis.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
      ctx.fill();
      // número con halo
      ctx.textAlign = axis.align;
      const label = String(n).replace("-", "−");
      ctx.strokeStyle = "rgba(255,255,255,.9)";
      ctx.lineWidth = 3.5;
      ctx.strokeText(label, p.x + axis.dx, p.y + axis.dy);
      ctx.fillStyle = axis.color;
      ctx.fillText(label, p.x + axis.dx, p.y + axis.dy);
    }
  }
  ctx.restore();
}
