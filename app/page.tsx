"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { lesson } from "../lib/lessons/unidad1/01-vectores-espacio";
import { catalog, type CatalogEntry } from "../lib/lessons/catalog";
import ArLauncher from "./components/ArLauncher";
import ArLanding from "./components/ArLanding";
import LessonPlayer from "./components/LessonPlayer";
import Navbar from "./components/Navbar";
import CurriculumDrawer from "./components/CurriculumDrawer";
import GraphCalculator from "./components/GraphCalculator";

type Surface = { name: string; formula: string };
const surfaces: Surface[] = [
  { name: "Onda sinusoidal", formula: "sin(x) * cos(y)" },
  { name: "Paraboloide", formula: "(x^2 + y^2) / 5 - 1.7" },
  { name: "Silla de montar", formula: "(x^2 - y^2) / 5" },
  { name: "Campana", formula: "3 * exp(-(x^2+y^2)/4) - 1.2" },
  {
    name: "Ondas radiales",
    formula: "2.4*sin(2*sqrt(x^2+y^2))/(0.7*sqrt(x^2+y^2)+1)",
  },
];

function SurfaceLab() {
  const [selected, setSelected] = useState(0);
  const [surface, setSurface] = useState(surfaces[0]);
  const [surfaceNonce, setSurfaceNonce] = useState(0);
  const modelUrl = useMemo(
    () => `/api/model?f=${encodeURIComponent(surface.formula)}&model=grid-axes-v1`,
    [surface.formula],
  );

  const preset = useMemo(
    () => ({ mode: "surface" as const, expression: surface.formula }),
    [surface.formula],
  );

  const choose = (index: number) => {
    setSelected(index);
    setSurface(surfaces[index]);
    setSurfaceNonce((n) => n + 1);
  };

  const onSurfaceChange = (formula: string) => {
    setSurface({ name: "Superficie personalizada", formula });
    setSelected(-1);
  };

  return (
    <section className="hero">
      <div className="intro">
        <span className="eyebrow">CÁLCULO VECTORIAL · UNIDAD 4</span>
        <h1>
          De la ecuación al
          <br />
          <em>espacio real.</em>
        </h1>
        <p>
          Explora superficies matemáticas en tres dimensiones y prepáralas para llevarlas a
          realidad aumentada.
        </p>
      </div>

      <div className="chips surfaceChips">
        {surfaces.map((s, i) => (
          <button
            key={s.name}
            type="button"
            className={selected === i ? "active" : ""}
            onClick={() => choose(i)}
            aria-pressed={selected === i}
          >
            {s.name}
          </button>
        ))}
      </div>

      <div className="surfaceGrid">
        <GraphCalculator
          key={surfaceNonce}
          preset={preset}
          presetNonce={surfaceNonce}
          onSurfaceChange={onSurfaceChange}
        />

        <div className="arPanel">
          <div className="arPanelHead">
            <span className="live">REALIDAD AUMENTADA</span>
          </div>
          <p className="arPanelText">
            Lleva la superficie a tu espacio real: ábrela en el celular y colócala en tu mesa.
          </p>
          <ArLauncher modelUrl={modelUrl} name={surface.name} />
          <a className="download" href={modelUrl} download="superficie-syborx.glb">
            Descargar modelo 3D
          </a>
        </div>
      </div>
    </section>
  );
}

const subscribeHash = (notify: () => void) => {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
};
const readHash = () => location.hash.slice(1);

export default function Home() {
  // La sección vive en el hash (#unidad1-01): permite abrir una lección directo (p. ej. desde el QR de AR).
  const hash = useSyncExternalStore(subscribeHash, readHash, () => "");
  const section = catalog.some((e) => e.id === hash && e.kind !== "soon") ? hash : "unidad4-superficies";
  const [drawerOpen, setDrawerOpen] = useState(false);

  const currentLabel =
    section === "unidad1-01" ? "Unidad 1 · Tema 1.1: Vectores" : "Unidad 4: Superficies z=f(x,y)";

  const goTo = (id: string) => {
    location.hash = id;
  };

  const onSelect = (entry: CatalogEntry) => goTo(entry.id);

  // #ar=<modelo>&name=<nombre>: pantalla de aterrizaje del QR. Solo se aceptan modelos propios.
  const arParams = hash.startsWith("ar=") ? new URLSearchParams(hash) : null;
  const arModel = arParams?.get("ar") ?? "";
  if (arModel.startsWith("/api/model?")) {
    return <ArLanding modelUrl={arModel} name={arParams?.get("name") || "Modelo 3D"} />;
  }

  return (
    <main>
      <Navbar currentLabel={currentLabel} onOpenCurriculum={() => setDrawerOpen(true)} />
      <CurriculumDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onSelect={onSelect}
        activeId={section}
      />
      {section === "unidad1-01" ? (
        <LessonPlayer lesson={lesson} onExit={() => goTo("unidad4-superficies")} />
      ) : (
        <SurfaceLab />
      )}
      <footer>
        <span>Prototipo fase 2 · Visualización y exportación 3D</span>
        <span>Compatible con realidad aumentada móvil</span>
      </footer>
    </main>
  );
}
