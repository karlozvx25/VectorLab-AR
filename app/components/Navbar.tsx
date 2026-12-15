"use client";

export default function Navbar({
  currentLabel,
  onOpenCurriculum,
}: {
  currentLabel: string;
  onOpenCurriculum: () => void;
}) {
  return (
    <header>
      <div className="brand">
        <span className="mark" aria-hidden="true">
          ∿
        </span>
        <div>
          <b>SyborX</b>
          <small>Laboratorio de Cálculo</small>
        </div>
      </div>
      <button
        type="button"
        className="navbarPill"
        onClick={onOpenCurriculum}
        aria-haspopup="dialog"
        aria-label="Abrir temario del curso"
      >
        {currentLabel} <span className="navbarCaret" aria-hidden="true">▾</span>
      </button>
    </header>
  );
}
