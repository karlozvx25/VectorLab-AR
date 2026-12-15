"use client";

import { useState } from "react";
import type { CheckItem } from "../../lib/lessons/types";

export default function InteractiveQuizCard({ check }: { check: CheckItem }) {
  const [chosen, setChosen] = useState<number | null>(null);
  const [status, setStatus] = useState<"idle" | "correct" | "wrong">("idle");

  const choose = (i: number) => {
    if (status === "correct") return;
    setChosen(i);
    setStatus(i === check.correct ? "correct" : "wrong");
  };

  return (
    <fieldset className="checkBlock" disabled={status === "correct"}>
      <legend>Comprueba lo aprendido</legend>
      <p className="checkQuestion">{check.question}</p>
      <div className="checkOptions" role="group" aria-label="Opciones de respuesta">
        {check.options.map((option, i) => {
          const isCorrect = status === "correct" && i === check.correct;
          const isWrong = status === "wrong" && chosen === i;
          const classes = [
            "checkOption",
            chosen === i ? "chosen" : "",
            isCorrect ? "correct" : "",
            isWrong ? "wrong" : "",
          ]
            .filter(Boolean)
            .join(" ");
          return (
            <button
              key={i}
              type="button"
              className={classes}
              onClick={() => choose(i)}
              aria-pressed={chosen === i}
            >
              {isCorrect && (
                <span className="checkMark" aria-hidden="true">
                  ✓
                </span>
              )}
              {option}
            </button>
          );
        })}
      </div>
      <div className="checkFeedback" role="status" aria-live="polite">
        {status === "correct" && <p className="feedback success">{check.success}</p>}
        {status === "wrong" && (
          <div className="feedback wrong">
            <p>{check.retry}</p>
            {check.hint && <p className="feedbackHint">Pista: {check.hint}</p>}
          </div>
        )}
      </div>
    </fieldset>
  );
}
