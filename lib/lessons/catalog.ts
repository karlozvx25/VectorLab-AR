export type CatalogKind = "lesson" | "tool" | "soon";

export interface CatalogEntry {
  id: string;
  unit: number;
  topic: string;
  title: string;
  kind: CatalogKind;
  subtitle: string;
}

export interface UnitGroup {
  unit: number;
  title: string;
  entries: CatalogEntry[];
}

// Temario oficial de la asignatura TecNM ACF-0904 (Cálculo Vectorial).
export const catalog: CatalogEntry[] = [
  {
    id: "unidad1-01",
    unit: 1,
    topic: "1.1",
    title: "Vectores en el espacio",
    kind: "lesson",
    subtitle:
      "Definición de un vector en el plano y en el espacio y su interpretación geométrica",
  },
  {
    id: "unidad2",
    unit: 2,
    topic: "2",
    title: "Curvas planas, ecuaciones paramétricas y coordenadas polares",
    kind: "soon",
    subtitle: "",
  },
  {
    id: "unidad3",
    unit: 3,
    topic: "3",
    title: "Funciones vectoriales de una variable real",
    kind: "soon",
    subtitle: "",
  },
  {
    id: "unidad4-superficies",
    unit: 4,
    topic: "4",
    title: "Funciones reales de varias variables",
    kind: "tool",
    subtitle: "Superficies z=f(x,y)",
  },
  {
    id: "unidad5",
    unit: 5,
    topic: "5",
    title: "Integración múltiple",
    kind: "soon",
    subtitle: "",
  },
];

export function groupByUnit(entries: CatalogEntry[] = catalog): UnitGroup[] {
  const map = new Map<number, UnitGroup>();
  for (const entry of entries) {
    const group = map.get(entry.unit);
    if (group) {
      group.entries.push(entry);
    } else {
      map.set(entry.unit, { unit: entry.unit, title: entry.title, entries: [entry] });
    }
  }
  return Array.from(map.values());
}
