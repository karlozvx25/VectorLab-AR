"use client";

import { createElement, useEffect, useRef, useState } from "react";
import QRCode from "qrcode";

type ModelViewerEl = HTMLElement & { activateAR?: () => Promise<void>; canActivateAR?: boolean };
type Notice = { kind: "msg"; text: string } | { kind: "qr" } | null;

const isMobileDevice = () =>
  typeof navigator !== "undefined" &&
  (/iPhone|iPad|iPod|Android/i.test(navigator.userAgent) ||
    (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1));

// Enlace que abre directamente la pantalla de AR con este modelo (se usa en el QR).
const arLink = (modelUrl: string, name: string) =>
  `${location.origin}${location.pathname}#ar=${encodeURIComponent(modelUrl)}&name=${encodeURIComponent(name)}`;

const isLocalHost = () =>
  typeof location !== "undefined" && /^(localhost|127\.|\[::1\]|0\.0\.0\.0)/.test(location.hostname);

/**
 * Botón "Ver en AR" para cualquier modelo GLB.
 * - Celular: abre la cámara con el visor nativo (Quick Look en iPhone, Scene Viewer / WebXR en Android).
 * - Escritorio: muestra un código QR que abre esta misma página en el celular.
 */
export default function ArLauncher({
  modelUrl,
  name,
  buttonClassName = "arButton",
  label = "Ver en AR",
}: {
  modelUrl: string;
  name: string;
  buttonClassName?: string;
  label?: string;
}) {
  const viewerRef = useRef<ModelViewerEl | null>(null);
  const started = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const [mobile] = useState(isMobileDevice);
  const [notice, setNotice] = useState<Notice>(null);
  const [qr, setQr] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    void import("@google/model-viewer");
  }, []);

  useEffect(() => {
    const model = viewerRef.current;
    if (!model) return;
    const status = (event: Event) => {
      const value = (event as CustomEvent<{ status?: string }>).detail?.status;
      if (value === "session-started" || value === "object-placed") {
        started.current = true;
        setNotice(null);
      }
      if (value === "failed-session-start") {
        setNotice({
          kind: "msg",
          text: "El navegador rechazó la sesión de cámara. En iPhone, usa Compartir → “Abrir en Safari”; en Android, abre el enlace directamente en Chrome.",
        });
      }
    };
    model.addEventListener("ar-status", status);
    return () => model.removeEventListener("ar-status", status);
  }, [modelUrl]);

  // Cierra el aviso al tocar fuera o con Escape.
  useEffect(() => {
    if (!notice) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setNotice(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setNotice(null);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [notice]);

  const showQr = async () => {
    setCopied(false);
    setNotice({ kind: "qr" });
    try {
      setQr(
        await QRCode.toDataURL(arLink(modelUrl, name), {
          margin: 1,
          width: 220,
          color: { dark: "#1E3A2F", light: "#FFFFFF" },
        }),
      );
    } catch {
      setQr("");
    }
  };

  const open = async () => {
    started.current = false;
    const model = viewerRef.current;
    if (!model?.activateAR) {
      setNotice({ kind: "msg", text: "El visor 3D todavía está cargando. Espera un momento y vuelve a intentarlo." });
      return;
    }
    if (!mobile && !model.canActivateAR) {
      void showQr();
      return;
    }
    setNotice({ kind: "msg", text: "Preparando el modelo y solicitando acceso a la cámara…" });
    try {
      await model.activateAR();
      setTimeout(() => {
        if (!started.current && document.visibilityState === "visible") {
          setNotice({
            kind: "msg",
            text: "El visor no pudo abrirse dentro de este navegador. En iPhone, usa Compartir → “Abrir en Safari” y pulsa de nuevo Ver en AR.",
          });
        }
      }, 2800);
    } catch {
      setNotice({ kind: "msg", text: "No fue posible iniciar la RA. Comprueba los permisos de cámara e inténtalo de nuevo." });
    }
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(arLink(modelUrl, name));
    setCopied(true);
  };

  return (
    <div className="arLauncher" ref={rootRef}>
      <button type="button" className={buttonClassName} onClick={open}>
        {label} <span aria-hidden="true">↗</span>
      </button>
      {createElement("model-viewer", {
        ref: viewerRef,
        src: modelUrl,
        alt: `Modelo 3D: ${name}`,
        ar: true,
        "ar-modes": "webxr scene-viewer quick-look",
        "ar-placement": "floor",
        "ar-scale": "auto",
        "camera-controls": true,
        className: "arModel",
      })}
      {notice && <div className="arScrim" onClick={() => setNotice(null)} aria-hidden="true" />}
      {notice && (
        <div className="arNotice arModal" role="dialog" aria-modal="true" aria-label="Realidad aumentada">
          <button type="button" className="closeMessage" aria-label="Cerrar" onClick={() => setNotice(null)}>
            ×
          </button>
          {notice.kind === "qr" ? (
            <>
              <b>Ábrelo en tu celular</b>
              {qr && (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="arQr" src={qr} width={160} height={160} alt="Código QR para abrir esta página en el celular" />
              )}
              <span>Escanea el código con la cámara del celular. Se abrirá una pantalla con el modelo y un botón «Ver en AR».</span>
              {isLocalHost() && (
                <span className="arWarn">
                  Estás en <code>localhost</code>: el celular no podrá abrirlo. Publica la página con HTTPS (por ejemplo con un túnel) y vuelve a escanear.
                </span>
              )}
              <button type="button" className="copyLink" onClick={copyLink}>
                {copied ? "Enlace copiado ✓" : "Copiar enlace"}
              </button>
            </>
          ) : (
            <>
              <b>Realidad aumentada</b>
              <span>{notice.text}</span>
              <button type="button" className="copyLink" onClick={copyLink}>
                {copied ? "Enlace copiado ✓" : "Copiar enlace para el celular"}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
