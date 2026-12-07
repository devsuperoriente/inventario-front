import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

function BlockingOverlay({ message }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const appRoot = document.getElementById("root");
    const previousInert = appRoot?.inert ?? false;
    const previousOverflow = document.documentElement.style.overflow;
    const previousActiveElement = document.activeElement;

    if (appRoot) appRoot.inert = true;
    document.documentElement.style.overflow = "hidden";
    dialogRef.current?.focus();

    function keepFocusInDialog(event) {
      if (event.key === "Tab" || event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        dialogRef.current?.focus();
      }
    }

    document.addEventListener("keydown", keepFocusInDialog, true);

    return () => {
      document.removeEventListener("keydown", keepFocusInDialog, true);
      if (appRoot) appRoot.inert = previousInert;
      document.documentElement.style.overflow = previousOverflow;

      if (
        previousActiveElement instanceof HTMLElement &&
        previousActiveElement.isConnected
      ) {
        previousActiveElement.focus();
      }
    };
  }, []);

  return createPortal(
    <div className="blocking-overlay">
      <dialog
        aria-busy="true"
        aria-labelledby="blocking-overlay-message"
        aria-modal="true"
        className="blocking-overlay-card"
        open
        ref={dialogRef}
        tabIndex={-1}
      >
        <span aria-hidden="true" className="blocking-overlay-spinner" />
        <p aria-live="polite" id="blocking-overlay-message" role="status">
          {message}
        </p>
      </dialog>
    </div>,
    document.body,
  );
}

export default BlockingOverlay;
