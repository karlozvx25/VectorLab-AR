"use client";

import { useState } from "react";
import type { Lesson } from "../../lib/lessons/types";
import LessonWorkspace from "./LessonWorkspace";

export default function LessonPlayer({
  lesson,
  onExit,
}: {
  lesson: Lesson;
  onExit?: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [presetNonce, setPresetNonce] = useState(0);

  const steps = lesson.steps;
  const total = steps.length;

  const goTo = (next: number) => {
    setIndex(next);
    setPresetNonce((n) => n + 1);
  };

  if (total === 0) {
    return (
      <section className="lessonPlayer">
        <div className="lessonEmpty">
          <span className="lessonEyebrow">
            UNIDAD {lesson.unit} · TEMA {lesson.topic}
          </span>
          <h2 className="lessonTitle">{lesson.title}</h2>
          <p className="lessonParagraph">El contenido de esta lección está en preparación.</p>
          {onExit && (
            <button type="button" className="lessonBtn primary" onClick={onExit}>
              Volver al explorador libre
            </button>
          )}
        </div>
      </section>
    );
  }

  if (index >= total) {
    return (
      <section className="lessonPlayer">
        <div className="lessonClose">
          <span className="lessonEyebrow">LECCIÓN COMPLETADA</span>
          <h2 className="lessonTitle">{lesson.title}</h2>
          <p className="lessonParagraph">
            Terminaste el recorrido paso a paso. Repásalo cuando quieras o continúa con la
            siguiente unidad.
          </p>
          <div className="lessonCloseActions">
            <button type="button" className="lessonBtn" onClick={() => goTo(0)}>
              Repetir lección
            </button>
            {onExit && (
              <button type="button" className="lessonBtn primary" onClick={onExit}>
                Volver al explorador libre
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  const step = steps[index];

  return (
    <section className="lessonPlayer" aria-label={lesson.title}>
      <div className="lessonTopbar">
        {onExit && (
          <button type="button" className="lessonExit" onClick={onExit}>
            <span aria-hidden="true">← </span>Volver al explorador libre
          </button>
        )}
      </div>

      <LessonWorkspace
        key={step.id}
        step={step}
        index={index}
        total={total}
        onPrev={() => goTo(Math.max(0, index - 1))}
        onNext={() => goTo(index + 1)}
        onTryCalculator={() => setPresetNonce((n) => n + 1)}
        preset={step.calculator ?? null}
        presetNonce={presetNonce}
      />
    </section>
  );
}
