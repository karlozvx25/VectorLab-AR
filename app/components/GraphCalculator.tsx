"use client";

import { useEffect, useRef, useState } from "react";
import { compileFormula, type MathFn } from "../../lib/math";
import {
  AXIS_COLORS,
  drawArrow,
  drawAxes,
  drawAxisScale,
  drawGroundGrid,
  drawLine,
  project,
  type Camera,
  type Vec3,
} from "../../lib/render3d";
import type { CalculatorPayload } from "../../lib/lessons/types";
import ArLauncher from "./ArLauncher";
import MathKeypad from "./MathKeypad";

const FOREST = "#1E3A2F";
const INK = "#1B2622";
const GUIDE_COLOR = "rgba(107,122,114,0.55)";
const BADGE_BG = "rgba(255,255,255,0.92)";
const BADGE_BORDER = "#E7E3D8";

type Intervals = { xMin: number; xMax: number; yMin: number; yMax: number };
const DEFAULT_INTERVALS: Intervals = { xMin: -4, xMax: 4, yMin: -4, yMax: 4 };

function fmtVec(v: Vec3): string {
  return `⟨${v[0]}, ${v[1]}, ${v[2]}⟩`;
}

function parseVector(text: string): Vec3 | null {
  // Notación en base canónica: 2î + 3ĵ − k̂  (también i, j, k).
  const t = text.normalize("NFD").replace(/\u0302/g, "").replace(/[−–]/g, "-").replace(/\s+/g, "");
  if (/[ijk]/i.test(t)) {
    const v: Vec3 = [0, 0, 0];
    const rest = t.replace(/([+-]?\d*\.?\d*)([ijk])/gi, (_m, num: string, axis: string) => {
      const n = num === "" || num === "+" ? 1 : num === "-" ? -1 : Number(num);
      if (!Number.isFinite(n)) return "?";
      v["ijk".indexOf(axis.toLowerCase())] += n;
      return "";
    });
    return rest === "" ? v : null;
  }
  const cleaned = t.replace(/[⟨⟩<>]/g, "");
  const parts = cleaned
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length !== 3) return null;
  const nums = parts.map(Number);
  if (nums.some((n) => !Number.isFinite(n))) return null;
  return [nums[0], nums[1], nums[2]];
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawMagnitudeBadge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  v: Vec3,
  canvasW: number,
) {
  const coords = `⟨${v.map(fmt).join(", ").replace(/-/g, "−")}⟩`;
  const norm = `‖v‖ = ${Math.hypot(v[0], v[1], v[2]).toFixed(2)}`;
  ctx.font = "600 13px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
  const textW = Math.max(ctx.measureText(coords).width, ctx.measureText(norm).width);
  const padX = 10;
  const padY = 7;
  const boxW = textW + padX * 2;
  const boxH = 36 + padY * 2 - 8;
  const bx = Math.max(8, Math.min(x + 14, canvasW - boxW - 8));
  const by = Math.max(8, y - boxH - 10);
  ctx.fillStyle = BADGE_BG;
  roundRectPath(ctx, bx, by, boxW, boxH, 8);
  ctx.fill();
  ctx.strokeStyle = BADGE_BORDER;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.textBaseline = "middle";
  ctx.fillStyle = INK;
  ctx.fillText(coords, bx + padX, by + padY + 7);
  ctx.fillStyle = "#55645d";
  ctx.font = "500 12px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
  ctx.fillText(norm, bx + padX, by + padY + 7 + 17);
  ctx.textBaseline = "alphabetic";
}

function fmt(n: number): string {
  return String(Math.round(n * 100) / 100);
}

function drawTag(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string) {
  ctx.font = "700 12px Arial";
  const w = ctx.measureText(text).width + 12;
  ctx.fillStyle = "rgba(255,255,255,.92)";
  roundRectPath(ctx, x - w / 2, y - 11, w, 22, 6);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y);
  ctx.textAlign = "start";
  ctx.textBaseline = "alphabetic";
}

function drawScalarGauge(ctx: CanvasRenderingContext2D, w: number, h: number, value: number) {
  const lo = Math.min(0, Math.floor(value / 10) * 10);
  let hi = Math.max(lo + 10, Math.ceil(value / 10) * 10);
  if (hi - lo < 20) hi = lo + 20;
  const pct = Math.max(0, Math.min(1, (value - lo) / (hi - lo)));

  const bulbR = 28;
  const tubeW = 30;
  const tubeH = Math.max(70, Math.min(h - 120, 340));
  const top = Math.max(14, (h - tubeH - bulbR * 2) / 2);
  const bottom = top + tubeH;
  const cx = w >= 520 ? w * 0.38 : w * 0.3;

  // Escala
  ctx.font = "600 12px Arial";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  for (let i = 0; i <= 5; i++) {
    const y = bottom - (tubeH * i) / 5;
    ctx.strokeStyle = "rgba(27,38,34,.25)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - tubeW / 2 - 10, y);
    ctx.lineTo(cx - tubeW / 2 - 3, y);
    ctx.stroke();
    ctx.fillStyle = "#55645d";
    ctx.fillText(fmt(lo + ((hi - lo) * i) / 5), cx - tubeW / 2 - 16, y);
  }

  // Tubo + bulbo
  ctx.fillStyle = "rgba(27,38,34,.10)";
  roundRectPath(ctx, cx - tubeW / 2, top, tubeW, tubeH + 10, tubeW / 2);
  ctx.fill();
  ctx.fillStyle = FOREST;
  const fillTop = bottom - tubeH * pct;
  roundRectPath(ctx, cx - tubeW / 2 + 5, fillTop, tubeW - 10, bottom - fillTop + 12, (tubeW - 10) / 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, bottom + bulbR - 2, bulbR, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(27,38,34,.10)";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, bottom + bulbR - 2, bulbR - 6, 0, Math.PI * 2);
  ctx.fillStyle = FOREST;
  ctx.fill();

  // Lectura grande
  const tx = cx + tubeW / 2 + 36;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = INK;
  ctx.font = "400 56px Georgia, serif";
  const my = top + tubeH / 2;
  ctx.fillText(fmt(value), tx, my);
  ctx.font = "700 11px Arial";
  ctx.fillStyle = "#55645d";
  ctx.fillText("ESCALAR · SOLO MAGNITUD", tx, my - 70);
  ctx.font = "400 14px Georgia, serif";
  ctx.fillText("Un número basta:", tx, my + 30);
  ctx.fillText("no apunta hacia ningún lado.", tx, my + 50);
  ctx.textAlign = "start";
}

function drawNormPanel(ctx: CanvasRenderingContext2D, v: Vec3) {
  const [x, y, z] = v;
  const sum = x * x + y * y + z * z;
  const lines = [
    "‖v‖ = √(x² + y² + z²)",
    `= √(${fmt(x)}² + ${fmt(y)}² + ${fmt(z)}²) = √${fmt(sum)}`,
    `≈ ${Math.sqrt(sum).toFixed(2)}`,
  ];
  ctx.font = "600 14px Georgia, serif";
  const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 28;
  const h = lines.length * 22 + 18;
  ctx.fillStyle = "rgba(255,255,255,.94)";
  roundRectPath(ctx, 16, 16, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = BADGE_BORDER;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = FOREST;
  lines.forEach((l, i) => ctx.fillText(l, 30, 40 + i * 22));
}

export default function GraphCalculator({
  preset = null,
  onSurfaceChange,
}: {
  preset?: CalculatorPayload | null;
  presetNonce?: number;
  onSurfaceChange?: (formula: string) => void;
}) {
  // `presetNonce` se consume en el componente padre vía la prop `key` para
  // forzar un remount limpio al re-inyectar el preset. Aquí no es necesario.
  const mode: "surface" | "vector" = preset?.mode ?? "surface";
  const scalarToggle = Boolean(preset?.scalarToggle);
  const [expression, setExpression] = useState(
    preset?.mode === "surface" ? (preset.expression ?? "sin(x)*cos(y)") : "sin(x)*cos(y)",
  );
  const [vector, setVector] = useState<Vec3>(
    preset?.mode === "vector" ? (preset.vector ?? [1, 1, 1]) : [2, 3, 1],
  );
  const [vectorText, setVectorText] = useState(
    preset?.mode === "vector" ? fmtVec(preset.vector ?? [1, 1, 1]) : "⟨2, 3, 1⟩",
  );
  const [scalarMode, setScalarMode] = useState<"scalar" | "vector">("vector");
  const [scalarText, setScalarText] = useState("25");
  const isScalar = scalarToggle && scalarMode === "scalar";
  const scalarParsed = Number(scalarText.replace(",", ".").replace("−", "-"));
  const scalarValue = Number.isFinite(scalarParsed) && scalarText.trim() !== "" ? scalarParsed : null;
  const [surfaceFn, setSurfaceFn] = useState<MathFn | null>(() => {
    if (preset?.mode === "surface") {
      try {
        return compileFormula(preset.expression ?? "sin(x)*cos(y)");
      } catch {
        return null;
      }
    }
    return null;
  });
  const [surfaceError, setSurfaceError] = useState("");
  const [vectorError, setVectorError] = useState("");
  const [flash, setFlash] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [keypadOpen, setKeypadOpen] = useState(false);
  const [showComponents, setShowComponents] = useState(Boolean(preset?.showComponents));
  const [showNorm, setShowNorm] = useState(Boolean(preset?.showNorm));
  const [showScale, setShowScale] = useState(true);

  const keypadAnchorRef = useRef<HTMLDivElement>(null);
  const formulaInputRef = useRef<HTMLInputElement>(null);
  const vectorInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const camRef = useRef<Camera>({ rx: -0.62, rz: -0.72, zoom: 1 });
  const dragging = useRef(false);
  const last = useRef({ x: 0, y: 0 });
  const [version, setVersion] = useState(0);

  const intervals: Intervals =
    preset?.mode === "surface" && preset.intervals ? preset.intervals : DEFAULT_INTERVALS;

  // El "flash" del campo se dispara en cada montaje (equivalente a un cambio
  // de preset, porque el padre remonta con una `key` nueva).
  useEffect(() => {
    const timer = setTimeout(() => setFlash(false), 700);
    return () => clearTimeout(timer);
  }, []);

  const generate = () => {
    try {
      const fn = compileFormula(expression);
      // Envuelta en una función: si se pasa `fn` directo, React la ejecuta como "updater".
      setSurfaceFn(() => fn);
      setSurfaceError("");
      onSurfaceChange?.(expression.trim());
    } catch (e) {
      setSurfaceError(e instanceof Error ? e.message : "Revisa la ecuación.");
    }
  };

  const onExpressionChange = (next: string) => {
    setExpression(next);
    if (surfaceError) setSurfaceError("");
  };

  const onVectorChange = (next: string) => {
    setVectorText(next);
    const parsed = parseVector(next);
    if (parsed) {
      setVector(parsed);
      setVectorError("");
    } else {
      setVectorError(
        next.trim() === ""
          ? "Escribe tres componentes separadas por comas."
          : "Usa ⟨2, 3, 1⟩ o 2î + 3ĵ + k̂.",
      );
    }
  };

  const loadVector = (v: Vec3) => {
    setVector(v);
    setVectorText(fmtVec(v));
    setVectorError("");
  };

  const handleKeypadChange = (next: string, cursor: number) => {
    if (mode === "surface") {
      setExpression(next);
      setSurfaceError("");
      requestAnimationFrame(() => {
        const el = formulaInputRef.current;
        if (el) {
          el.focus();
          el.setSelectionRange(cursor, cursor);
        }
      });
    } else {
      if (isScalar) setScalarText(next);
      else {
        setVectorText(next);
        const parsed = parseVector(next);
        if (parsed) {
          setVector(parsed);
          setVectorError("");
        }
      }
      requestAnimationFrame(() => {
        const el = vectorInputRef.current;
        if (el) {
          el.focus();
          el.setSelectionRange(cursor, cursor);
        }
      });
    }
  };

  // El teclado es un popover: se cierra con Escape o al tocar fuera.
  useEffect(() => {
    if (!keypadOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!keypadAnchorRef.current?.contains(e.target as Node)) setKeypadOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setKeypadOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [keypadOpen]);

  // Redibuja el canvas ante cualquier cambio de estado relevante.
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const w = rect.width;
    const h = rect.height;
    ctx.clearRect(0, 0, w, h);
    const cam = camRef.current;

    if (mode === "surface") {
      drawGroundGrid(ctx, cam, w, h);
      if (!surfaceFn) {
        drawAxes(ctx, cam, w, h);
        if (showScale) drawAxisScale(ctx, cam, w, h);
        return;
      }
      const n = 34;
      const { xMin, xMax, yMin, yMax } = intervals;
      const cells: { pts: ReturnType<typeof project>[]; z: number; depth: number }[] = [];
      for (let j = 0; j < n - 1; j++) {
        for (let i = 0; i < n - 1; i++) {
          const coords = [
            [i, j],
            [i + 1, j],
            [i + 1, j + 1],
            [i, j + 1],
          ].map(([a, b]) => {
            const x = xMin + (a * (xMax - xMin)) / (n - 1);
            const y = yMin + (b * (yMax - yMin)) / (n - 1);
            const z = surfaceFn(x, y);
            return { ...project([x, y, z], cam, w, h), z };
          });
          cells.push({
            pts: coords,
            z: coords.reduce((s, p) => s + p.z, 0) / 4,
            depth: coords.reduce((s, p) => s + p.depth, 0) / 4,
          });
        }
      }
      cells.sort((a, b) => a.depth - b.depth);
      for (const cell of cells) {
        const hue = 152 + Math.max(-2.5, Math.min(2.5, cell.z)) * 9;
        ctx.beginPath();
        ctx.moveTo(cell.pts[0].x, cell.pts[0].y);
        cell.pts.slice(1).forEach((p) => ctx.lineTo(p.x, p.y));
        ctx.closePath();
        ctx.fillStyle = `hsla(${hue}, 46%, ${47 + cell.z * 2.5}%, .94)`;
        ctx.fill();
        if (showGrid) {
          ctx.strokeStyle = "rgba(27,38,34,.30)";
          ctx.lineWidth = 0.55;
          ctx.stroke();
        }
      }
      drawAxes(ctx, cam, w, h);
      if (showScale) drawAxisScale(ctx, cam, w, h);
      return;
    }

    if (isScalar) {
      if (scalarValue !== null) drawScalarGauge(ctx, w, h, scalarValue);
      return;
    }

    // Modo vector.
    const [vx, vy, vz] = vector;
    drawGroundGrid(ctx, cam, w, h);
    drawAxes(ctx, cam, w, h);
    if (showScale) drawAxisScale(ctx, cam, w, h);


    // Guías perpendiculares punteadas hacia cada eje.
    ctx.save();
    ctx.setLineDash([5, 5]);
    const guides: [Vec3, Vec3][] = [
      [[vx, vy, vz], [vx, 0, 0]],
      [[vx, vy, vz], [0, vy, 0]],
      [[vx, vy, vz], [0, 0, vz]],
    ];
    for (const [a, b] of guides) {
      drawLine(ctx, a, b, cam, w, h, GUIDE_COLOR, 1);
    }
    ctx.restore();

    if (showNorm) {
      // Pitágoras en dos pasos: diagonal en el plano XY y luego hacia arriba (z).
      ctx.save();
      ctx.setLineDash([2, 5]);
      ctx.lineCap = "round";
      drawLine(ctx, [0, 0, 0], [vx, vy, 0], cam, w, h, "#B3472F", 2.5);
      ctx.restore();
      const m = project([vx / 2, vy / 2, 0], cam, w, h);
      drawTag(ctx, `√(${fmt(vx)}² + ${fmt(vy)}²) = ${fmt(Math.hypot(vx, vy))}`, m.x, m.y + 22, "#B3472F");
    }

    if (showComponents) {
      // Camino por los ejes: x, luego y, luego z.
      const path: [Vec3, Vec3, string, string][] = [
        [[0, 0, 0], [vx, 0, 0], AXIS_COLORS.x, `x = ${fmt(vx)}`],
        [[vx, 0, 0], [vx, vy, 0], AXIS_COLORS.y, `y = ${fmt(vy)}`],
        [[vx, vy, 0], [vx, vy, vz], AXIS_COLORS.z, `z = ${fmt(vz)}`],
      ];
      ctx.lineCap = "round";
      for (const [a, b, c] of path) drawLine(ctx, a, b, cam, w, h, c, 4);
      for (const [a, b, c, label] of path) {
        const m = project([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], cam, w, h);
        drawTag(ctx, label, m.x, m.y - 16, c);
      }
      ctx.lineCap = "butt";
    }

    drawArrow(ctx, [0, 0, 0], [vx, vy, vz], cam, w, h, FOREST, 4);

    const tip = project([vx, vy, vz], cam, w, h);
    if (showNorm) drawNormPanel(ctx, vector);
    else drawMagnitudeBadge(ctx, tip.x, tip.y, vector, w);
  }, [mode, surfaceFn, vector, isScalar, scalarValue, intervals, showGrid, showComponents, showNorm, showScale, version]);

  // El canvas crece con el layout (flex:1); redibuja al cambiar su tamaño real.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setVersion((v) => v + 1));
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  // React registra `wheel` como pasivo: preventDefault no funcionaría y la
  // página se desplazaría mientras se hace zoom. Se usa un listener nativo.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      camRef.current.zoom = Math.max(0.55, Math.min(1.8, camRef.current.zoom - e.deltaY * 0.001));
      setVersion((v) => v + 1);
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, []);

  const onKeyDown = (e: React.KeyboardEvent<HTMLCanvasElement>) => {
    const cam = camRef.current;
    const step = 0.08;
    switch (e.key) {
      case "ArrowLeft": cam.rz -= step; break;
      case "ArrowRight": cam.rz += step; break;
      case "ArrowUp": cam.rx -= step; break;
      case "ArrowDown": cam.rx += step; break;
      case "+": case "=": cam.zoom = Math.min(1.8, cam.zoom + 0.1); break;
      case "-": case "_": cam.zoom = Math.max(0.55, cam.zoom - 0.1); break;
      default: return;
    }
    e.preventDefault();
    setVersion((v) => v + 1);
  };

  const pointerHandlers = {
    onPointerDown: (e: React.PointerEvent<HTMLCanvasElement>) => {
      dragging.current = true;
      last.current = { x: e.clientX, y: e.clientY };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!dragging.current) return;
      camRef.current.rz += (e.clientX - last.current.x) * 0.009;
      camRef.current.rx += (e.clientY - last.current.y) * 0.009;
      last.current = { x: e.clientX, y: e.clientY };
      setVersion((v) => v + 1);
    },
    onPointerUp: () => {
      dragging.current = false;
    },
    onPointerCancel: () => {
      dragging.current = false;
    },
  };

  return (
    <section className="calc" aria-label="Calculadora gráfica">
      <div className="calcControls">
        <div className="calcBarLeft">
          <span className="live">
            {mode === "surface" ? "CALCULADORA · SUPERFICIE" : "CALCULADORA · VECTOR"}
          </span>

          {mode === "surface" ? (
            <>
              <label htmlFor="surface-formula" className="calcLabel">
                ECUACIÓN · z = f(x,y)
              </label>
              <div className={`calcInput ${flash ? "flash" : ""}`}>
                <span aria-hidden="true">ƒ</span>
                <input
                  id="surface-formula"
                  ref={formulaInputRef}
                  value={expression}
                  onChange={(e) => onExpressionChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") generate();
                  }}
                  spellCheck={false}
                  autoComplete="off"
                />
              </div>
              {surfaceError && <p className="error">{surfaceError}</p>}
              <button type="button" className="generate" onClick={generate}>
                Generar superficie <span aria-hidden="true">→</span>
              </button>
            </>
          ) : (
            <>
              {scalarToggle && (
                <div className="scalarToggle" role="group" aria-label="Tipo de cantidad">
                  <button
                    type="button"
                    className={scalarMode === "scalar" ? "active" : ""}
                    onClick={() => setScalarMode("scalar")}
                    aria-pressed={scalarMode === "scalar"}
                  >
                    Escalar
                  </button>
                  <button
                    type="button"
                    className={scalarMode === "vector" ? "active" : ""}
                    onClick={() => setScalarMode("vector")}
                    aria-pressed={scalarMode === "vector"}
                  >
                    Vector
                  </button>
                </div>
              )}
              {isScalar ? (
                <>
                  <label htmlFor="vector-input" className="calcLabel">
                    VALOR · un solo número
                  </label>
                  <div className={`calcInput ${flash ? "flash" : ""}`}>
                    <span aria-hidden="true">#</span>
                    <input
                      id="vector-input"
                      ref={vectorInputRef}
                      inputMode="decimal"
                      value={scalarText}
                      onChange={(e) => setScalarText(e.target.value)}
                      spellCheck={false}
                      autoComplete="off"
                    />
                  </div>
                  {scalarValue === null && <p className="error">Escribe un número, por ejemplo 25.</p>}
                </>
              ) : (
                <>
                  <label htmlFor="vector-input" className="calcLabel">
                    COMPONENTES · ⟨x, y, z⟩
                  </label>
                  <div className={`calcInput ${flash ? "flash" : ""}`}>
                    <span aria-hidden="true">⟨⟩</span>
                    <input
                      id="vector-input"
                      ref={vectorInputRef}
                      value={vectorText}
                      onChange={(e) => onVectorChange(e.target.value)}
                      spellCheck={false}
                      autoComplete="off"
                    />
                  </div>
                  {vectorError && <p className="error">{vectorError}</p>}
                </>
              )}
            </>
          )}

          <div className="keypadAnchor" ref={keypadAnchorRef}>
            <button
              type="button"
              className="keypadToggle"
              onClick={() => setKeypadOpen((v) => !v)}
              aria-expanded={keypadOpen}
              aria-controls="math-keypad"
            >
              ⌨ Teclado
            </button>
            {keypadOpen && (
              <div className="keypadPopover">
                <MathKeypad
                  mode={isScalar ? "scalar" : mode}
                  value={mode === "surface" ? expression : isScalar ? scalarText : vectorText}
                  onChange={handleKeypadChange}
                  inputRef={mode === "surface" ? formulaInputRef : vectorInputRef}
                  onClear={() => {
                    if (mode === "surface") setExpression("");
                    else if (isScalar) setScalarText("");
                    else setVectorText("");
                  }}
                />
              </div>
            )}
          </div>
        </div>

        <div className="calcBarRight">
          {mode === "surface" ? (
            <>
              <button type="button" className="calcTool" onClick={() => setShowScale((v) => !v)}>
                {showScale ? "Ocultar números" : "Mostrar números"}
              </button>
              <button type="button" className="calcTool" onClick={() => setShowGrid((v) => !v)}>
                {showGrid ? "Ocultar malla" : "Mostrar malla"}
              </button>
            </>
          ) : isScalar ? null : (
            <>
              <span className="magBadge">
                ‖v‖ = {Math.hypot(vector[0], vector[1], vector[2]).toFixed(2)}
              </span>
              <div className="exampleChips">
                <button type="button" onClick={() => loadVector([2, 3, 1])}>
                  Ej. 1: (2,3,1)
                </button>
                <button type="button" onClick={() => loadVector([-3, 2, 4])}>
                  Ej. 2: (-3,2,4)
                </button>
              </div>
              <div className="exampleChips" role="group" aria-label="Capas de la gráfica">
                <button
                  type="button"
                  className={showComponents ? "on" : ""}
                  aria-pressed={showComponents}
                  onClick={() => setShowComponents((v) => !v)}
                >
                  Componentes
                </button>
                <button
                  type="button"
                  className={showNorm ? "on" : ""}
                  aria-pressed={showNorm}
                  onClick={() => setShowNorm((v) => !v)}
                >
                  Norma
                </button>
                <button
                  type="button"
                  className={showScale ? "on" : ""}
                  aria-pressed={showScale}
                  onClick={() => setShowScale((v) => !v)}
                >
                  Escala
                </button>
              </div>
              <ArLauncher
                modelUrl={`/api/model?v=${vector.map((n) => encodeURIComponent(String(n))).join(",")}`}
                name={`vector ${fmtVec(vector)}`}
                buttonClassName="calcAr"
              />
              <a
                className="calcDownload"
                href={`/api/model?v=${vector.map((n) => encodeURIComponent(String(n))).join(",")}`}
                download="vector-syborx.glb"
              >
                ⬇ Descargar modelo 3D
              </a>
            </>
          )}
        </div>
      </div>

      <div className={`calcCanvasWrap ${flash ? "dim" : ""}`}>
        <canvas
          ref={canvasRef}
          className="calcCanvas"
          aria-label={
            mode === "surface"
              ? "Gráfica tridimensional de la superficie"
              : isScalar
                ? "Termómetro que muestra un valor escalar"
                : "Vector tridimensional interactivo"
          }
          tabIndex={0}
          role="img"
          onKeyDown={onKeyDown}
          {...pointerHandlers}
        />
        {!isScalar && <div className="hint">Arrastra para girar · Rueda para acercar · Flechas del teclado</div>}
      </div>
    </section>
  );
}
