"use client";

import { createElement, useEffect } from "react";

/**
 * Pantalla a la que llega el QR en el celular: modelo 3D grande y un botón
 * enorme "Ver en AR". El navegador solo permite abrir la cámara tras un toque
 * del usuario, así que este botón (el slot nativo de model-viewer) es el paso final.
 */
export default function ArLanding({ modelUrl, name }: { modelUrl: string; name: string }) {
  useEffect(() => {
    void import("@google/model-viewer");
  }, []);

  return (
    <main className="arLanding">
      <header className="arLandingHead">
        <span className="mark" aria-hidden="true">
          ∿
        </span>
        <div>
          <b>SyborX</b>
          <small>Realidad aumentada</small>
        </div>
      </header>

      <section className="arLandingBody" aria-label="Modelo en realidad aumentada">
        <h1 className="arLandingTitle">{name}</h1>
        <p className="arLandingHint">Gíralo con el dedo. Toca el botón para verlo en tu mesa o en el piso.</p>
        {createElement(
          "model-viewer",
          {
            src: modelUrl,
            alt: `Modelo 3D: ${name}`,
            ar: true,
            "ar-modes": "webxr scene-viewer quick-look",
            "ar-placement": "floor",
            "ar-scale": "auto",
            "camera-controls": true,
            "auto-rotate": true,
            "shadow-intensity": "0.6",
            className: "arStage",
          },
          createElement("button", { slot: "ar-button", type: "button", className: "arBig" }, "Ver en AR ↗"),
        )}
        <p className="arLandingNote">
          Si el botón no aparece, abre esta página en <b>Safari</b> (iPhone) o en <b>Chrome</b> (Android) y no dentro de otra app.
        </p>
        <button className="arLandingBack" type="button" onClick={() => { location.hash = ""; }}>
          Ir a la plataforma
        </button>
      </section>
    </main>
  );
}
