"use client";

import { useState } from "react";
import type { CalculatorPayload, LessonStep } from "../../lib/lessons/types";
import GraphCalculator from "./GraphCalculator";
import InteractiveQuizCard from "./InteractiveQuizCard";

export default function LessonWorkspace({
  step,
  index,
  total,
  onPrev,
  onNext,
  onTryCalculator,
  preset,
  presetNonce,
}: {
  step: LessonStep;
  index: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  onTryCalculator: () => void;
  preset: CalculatorPayload | null;
  presetNonce: number;
}) {
  const [reveal, setReveal] = useState(false);

  const progressPct = ((index + 1) / total) * 100;

  return (
    <div className="lessonWorkspace">
      <article className="lessonCard">
        <div
          className="stepProgress"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={index + 1}
          aria-label="Progreso de la lección"
        >
          <span className="stepProgressLabel">
            Paso {index + 1} de {total}
          </span>
          <div className="stepTrack">
            <span className="stepFill" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        <div className="lessonScroll">
        <h2 className="lessonStepTitle">{step.title}</h2>

        {step.paragraphs.map((paragraph, i) => (
          <p className="lessonParagraph" key={i}>
            {paragraph}
          </p>
        ))}

        {step.why && (
          <div className="whyBlock">
            <div className="whyBlockHead">
              <span className="whyIcon" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 18h6" />
                  <path d="M10 21h4" />
                  <path d="M12 3a6 6 0 0 1 3.6 10.8c-.6.5-.6 1.2-.6 1.7H9c0-.5 0-1.2-.6-1.7A6 6 0 0 1 12 3z" />
                </svg>
              </span>
              <span className="whyLabel">¿Por qué importa?</span>
            </div>
            <p>{step.why}</p>
          </div>
        )}

        {step.example && (
          <div className="clarify">
            <button
              type="button"
              className="clarifyBtn"
              onClick={() => setReveal((v) => !v)}
              aria-expanded={reveal}
            >
              <span>¿No me quedó claro?</span>
              <span className="clarifyIcon" aria-hidden="true">
                {reveal ? "−" : "+"}
              </span>
            </button>
            {reveal && (
              <div className="clarifyText" role="status">
                <b>Ejemplo cercano</b>
                <p>{step.example}</p>
              </div>
            )}
          </div>
        )}

        {step.check && <InteractiveQuizCard check={step.check} />}

        {step.calculator && (
          <button type="button" className="tryCalculator" onClick={onTryCalculator}>
            ▶ Probar en la calculadora
          </button>
        )}

        </div>

        <footer className="lessonCardFooter">
          <button type="button" className="lessonBtn" onClick={onPrev} disabled={index === 0}>
            ← Anterior
          </button>
          <button type="button" className="lessonBtn primary" onClick={onNext}>
            {index === total - 1 ? "Finalizar" : "Siguiente →"}
          </button>
        </footer>
      </article>

      <div className="lessonViz">
        <GraphCalculator key={presetNonce} preset={preset} />
      </div>
    </div>
  );
}
