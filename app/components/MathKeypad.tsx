"use client";

import { useState, type RefObject } from "react";

interface MathKeypadProps {
  value: string;
  onChange: (next: string, cursor: number) => void;
  inputRef: RefObject<HTMLInputElement | null>;
  onClear?: () => void;
  /** Superficie: pestañas 123 / ƒ. Vector: un solo bloque numérico. */
  mode?: "surface" | "vector" | "scalar";
}

interface KeyDef {
  label: string;
  insert: string;
  /** Posición del cursor dentro del texto insertado. Por defecto: final. */
  cursor?: number;
  aria?: string;
}

const k = (label: string, insert = label, cursor?: number, aria?: string): KeyDef => ({
  label,
  insert,
  cursor,
  aria,
});
const fn = (label: string, name: string): KeyDef => k(label, `${name}()`, name.length + 1, `Insertar ${name}`);

const NUMBERS_SURFACE: KeyDef[] = [
  k("7"), k("8"), k("9"), k("("), k(")"),
  k("4"), k("5"), k("6"), k("×", "*", undefined, "Multiplicar"), k("÷", "/", undefined, "Dividir"),
  k("1"), k("2"), k("3"), k("+"), k("−", "-", undefined, "Restar"),
  k("0"), k("."), k("x"), k("y"), k("^", "^", undefined, "Potencia"),
];

const NUMBERS_VECTOR: KeyDef[] = [
  k("7"), k("8"), k("9"), k("⟨ ⟩", "⟨⟩", 1, "Insertar paréntesis angulares"), k(",", ", "),
  k("4"), k("5"), k("6"), k("−", "-", undefined, "Menos"), k("."),
  k("1"), k("2"), k("3"), k("0"), k("+"),
  k("î", "î", undefined, "Vector unitario i"), k("ĵ", "ĵ", undefined, "Vector unitario j"), k("k̂", "k̂", undefined, "Vector unitario k"),
];

const NUMBERS_SCALAR: KeyDef[] = [
  k("7"), k("8"), k("9"), k("−", "-", undefined, "Menos"), k("."),
  k("4"), k("5"), k("6"), k("0"), k("+"),
  k("1"), k("2"), k("3"), k(",", ","), k("e", "e", undefined, "Notación científica"),
];

const FUNCTIONS: KeyDef[] = [
  k("x²", "^2", undefined, "Al cuadrado"), k("xⁿ", "^", undefined, "Potencia"),
  fn("√", "sqrt"), fn("eˣ", "exp"), fn("ln", "ln"),
  fn("sin", "sin"), fn("cos", "cos"), fn("tan", "tan"), k("π", "pi", undefined, "Pi"), fn("|x|", "abs"),
  fn("asin", "asin"), fn("acos", "acos"), fn("atan", "atan"), fn("sinh", "sinh"), fn("cosh", "cosh"),
  k("e", "e", undefined, "Número e"), fn("tanh", "tanh"), k("(", "("), k(")", ")"),
];

// Notación vectorial: lo que no está en el teclado físico.
const VECTORIAL: KeyDef[] = [
  k("î", "î", undefined, "Vector unitario i"), k("ĵ", "ĵ", undefined, "Vector unitario j"), k("k̂", "k̂", undefined, "Vector unitario k"),
  k("⟨ ⟩", "⟨⟩", 1, "Paréntesis angulares"), k("‖ ‖", "‖‖", 1, "Norma"),
  k("a·b", " · ", undefined, "Producto punto"), k("a×b", " × ", undefined, "Producto cruz"), k("∥", "∥", undefined, "Paralelo"),
  k("∇", "∇", undefined, "Nabla (gradiente)"), k("∇·", "∇·", undefined, "Divergencia"),
  k("∇×", "∇×", undefined, "Rotacional"), k("∇²", "∇²", undefined, "Laplaciano"), k("∂", "∂", undefined, "Derivada parcial"),
  k("∂/∂x", "∂/∂x", undefined, "Derivada parcial respecto a x"), k("∂/∂y", "∂/∂y", undefined, "Derivada parcial respecto a y"),
  k("∂/∂z", "∂/∂z", undefined, "Derivada parcial respecto a z"), k("ℝ²", "ℝ²", undefined, "Plano R2"), k("ℝ³", "ℝ³", undefined, "Espacio R3"),
  k("→", "→", undefined, "Flecha"), k("⟂", "⟂", undefined, "Perpendicular"),
];

const CALCULUS: KeyDef[] = [
  k("∫", "∫", undefined, "Integral"), k("∬", "∬", undefined, "Integral doble"), k("∭", "∭", undefined, "Integral triple"),
  k("∮", "∮", undefined, "Integral de línea cerrada"), k("Σ", "Σ", undefined, "Sumatoria"),
  k("dx", "dx"), k("dy", "dy"), k("dz", "dz"), k("dA", "dA", undefined, "Elemento de área"), k("dV", "dV", undefined, "Elemento de volumen"),
  k("ds", "ds", undefined, "Elemento de arco"), k("dr", "dr"), k("∞", "∞", undefined, "Infinito"), k("lim", "lim"), k("±", "±"),
  k("≤", "≤"), k("≥", "≥"), k("≠", "≠"), k("≈", "≈"), k("∈", "∈", undefined, "Pertenece"),
];

const GREEK: KeyDef[] = [
  k("θ"), k("φ"), k("ρ"), k("r"), k("t"),
  k("α"), k("β"), k("γ"), k("δ"), k("λ"),
  k("μ"), k("ω"), k("σ"), k("τ"), k("Δ"),
  k("Ω"), k("₀", "₀", undefined, "Subíndice 0"), k("₁", "₁", undefined, "Subíndice 1"), k("₂", "₂", undefined, "Subíndice 2"), k("³", "³", undefined, "Al cubo"),
];

type TabId = "num" | "fn" | "vec" | "calc" | "greek";
const TAB_LABEL: Record<TabId, string> = { num: "123", fn: "ƒ(x)", vec: "∇", calc: "∫", greek: "θ" };
const TAB_NAME: Record<TabId, string> = {
  num: "Números",
  fn: "Funciones",
  vec: "Vectorial",
  calc: "Cálculo e integrales",
  greek: "Letras griegas y subíndices",
};
const TAB_HINT: Partial<Record<TabId, string>> = {
  vec: "Notación para escribir: la calculadora evalúa î ĵ k̂ y ⟨x, y, z⟩.",
  calc: "Símbolos de notación: aún no se evalúan en la calculadora.",
  greek: "Letras de notación: aún no se evalúan en la calculadora.",
};

function restoreFocus(input: HTMLInputElement | null, cursor: number) {
  requestAnimationFrame(() => {
    if (!input) return;
    input.focus();
    input.setSelectionRange(cursor, cursor);
  });
}

export default function MathKeypad({
  value,
  onChange,
  inputRef,
  onClear,
  mode = "surface",
}: MathKeypadProps) {
  const [tab, setTab] = useState<TabId>("num");
  const tabs: TabId[] =
    mode === "scalar" ? ["num"] : mode === "vector" ? ["num", "vec", "calc", "greek"] : ["num", "fn", "vec", "calc", "greek"];

  const insert = (def: KeyDef) => {
    const input = inputRef.current;
    const start = input?.selectionStart ?? value.length;
    const end = input?.selectionEnd ?? value.length;
    const next = value.slice(0, start) + def.insert + value.slice(end);
    const cursor = start + (def.cursor ?? def.insert.length);
    onChange(next, cursor);
    restoreFocus(input, cursor);
  };

  const backspace = () => {
    const input = inputRef.current;
    const start = input?.selectionStart ?? value.length;
    const end = input?.selectionEnd ?? value.length;
    let next: string;
    let cursor: number;
    if (start !== end) {
      next = value.slice(0, start) + value.slice(end);
      cursor = start;
    } else if (start > 0) {
      // Borra el carácter completo, incluida una marca combinante (k̂).
      let n = 1;
      if (/[\u0300-\u036f\u20d7]/.test(value[start - 1]) && start > 1) n = 2;
      next = value.slice(0, start - n) + value.slice(end);
      cursor = start - n;
    } else {
      return;
    }
    onChange(next, cursor);
    restoreFocus(input, cursor);
  };

  const clear = () => {
    onClear?.();
    restoreFocus(inputRef.current, 0);
  };

  const keys =
    tab === "num" ? (mode === "scalar" ? NUMBERS_SCALAR : mode === "vector" ? NUMBERS_VECTOR : NUMBERS_SURFACE)
    : tab === "fn" ? FUNCTIONS
    : tab === "vec" ? VECTORIAL
    : tab === "calc" ? CALCULUS
    : GREEK;
  const hint = TAB_HINT[tab];

  return (
    <div className="keypadPanel" id="math-keypad" role="group" aria-label="Teclado matemático">
      {tabs.length > 1 && (
      <div className="keypadTabs" role="tablist" aria-label="Tipo de teclas">
        {tabs.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            aria-label={TAB_NAME[id]}
            title={TAB_NAME[id]}
            className={tab === id ? "on" : ""}
            onClick={() => setTab(id)}
          >
            {TAB_LABEL[id]}
          </button>
        ))}
      </div>
      )}
      <div className="keypadKeys">
        {keys.map((def, i) => (
          <button
            key={`${def.label}-${i}`}
            type="button"
            className="keypadKey"
            onClick={() => insert(def)}
            aria-label={def.aria ?? `Insertar ${def.label}`}
          >
            {def.label}
          </button>
        ))}
      </div>
      <div className="keypadFoot">
        <span className="keypadHint">{hint ?? TAB_NAME[tab]}</span>
        <div className="keypadActions">
          <button type="button" className="keypadKey keypadIcon" onClick={backspace} aria-label="Borrar carácter anterior">
            ⌫
          </button>
          <button type="button" className="keypadKey keypadClear" onClick={clear} aria-label="Limpiar todo">
            Limpiar
          </button>
        </div>
      </div>
    </div>
  );
}
