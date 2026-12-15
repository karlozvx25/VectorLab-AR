export type VizKind = "vector3d" | "none";

export interface CalculatorPayload {
  mode: "surface" | "vector";
  expression?: string;                 // ej. "sin(x)*cos(y)"
  vector?: [number, number, number];   // ej. [2,3,1]
  intervals?: { xMin: number; xMax: number; yMin: number; yMax: number };
  showComponents?: boolean;            // dibuja la caja de componentes x, y, z
  showNorm?: boolean;                  // dibuja el desarrollo de ‖v‖ (Pitágoras 3D)
  scalarToggle?: boolean;              // true => activar alternador escalar/vector (paso 0)
}

export interface CheckItem {
  question: string;
  options: string[];   // 3 opciones
  correct: number;     // índice 0-based de la correcta
  hint?: string;       // pista suave si falla
  success: string;     // mensaje alentador al acertar
  retry: string;       // mensaje sin juicio si falla
}

export interface LessonStep {
  id: string;
  title: string;
  paragraphs: string[];  // 2-4 párrafos cortos (el "qué")
  why?: string;          // bloque "por qué" destacado
  example?: string;      // ejemplo cercano
  viz: VizKind;
  vizParams?: Record<string, unknown>;
  check?: CheckItem;
  calculator?: CalculatorPayload;
}

export interface Lesson {
  id: string;
  unit: number;
  topic: string;    // ej. "1.1"
  title: string;
  subtitle: string;
  steps: LessonStep[];
}
