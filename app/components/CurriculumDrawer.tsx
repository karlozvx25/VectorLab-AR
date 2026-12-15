"use client";

import { useEffect, useRef } from "react";
import { catalog, groupByUnit, type CatalogEntry } from "../../lib/lessons/catalog";

export default function CurriculumDrawer({
  open,
  onClose,
  onSelect,
  activeId,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (entry: CatalogEntry) => void;
  activeId?: string;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const onPointerDown = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointerDown);
    closeRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const units = groupByUnit(catalog);

  return (
    <div className="drawerOverlay">
      <div
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Temario del curso"
        ref={panelRef}
      >
        <div className="drawerHead">
          <h2 className="drawerTitle">Temario</h2>
          <button
            type="button"
            ref={closeRef}
            className="drawerClose"
            onClick={onClose}
            aria-label="Cerrar temario"
          >
            ×
          </button>
        </div>
        <div className="drawerBody">
          {units.map(({ unit, title, entries }) => (
            <section className="drawerUnit" key={unit} aria-label={`Unidad ${unit}: ${title}`}>
              <h3 className="drawerUnitTitle">
                <span>UNIDAD {unit}</span>
                {title}
              </h3>
              <ul className="drawerEntries">
                {entries.map((entry) =>
                  entry.kind === "soon" ? (
                    <li key={entry.id}>
                      <span className="drawerSoon" aria-disabled="true">
                        Próximamente
                      </span>
                    </li>
                  ) : (
                    <li key={entry.id}>
                      <button
                        type="button"
                        className={activeId === entry.id ? "active" : ""}
                        aria-current={activeId === entry.id ? "true" : undefined}
                        onClick={() => {
                          onSelect(entry);
                          onClose();
                        }}
                      >
                        <span className="drawerTopic">{entry.topic}</span>
                        <span className="drawerSubtitle">{entry.subtitle}</span>
                      </button>
                    </li>
                  ),
                )}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
