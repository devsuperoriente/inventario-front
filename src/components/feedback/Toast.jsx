import { useEffect } from "react";
import { CheckCircle2, AlertTriangle, XCircle, Info } from "lucide-react";

const TOAST_ICONS = {
  success: CheckCircle2,
  warning: AlertTriangle,
  error: XCircle,
  info: Info,
};

function Toast({ message, type = "success", onClose, duration = 4500 }) {
  const isUrgent = type === "error" || type === "warning";
  const IconComponent = TOAST_ICONS[type] ?? Info;

  useEffect(() => {
    if (!message || duration <= 0) return undefined;

    const timeoutId = window.setTimeout(onClose, duration);
    return () => window.clearTimeout(timeoutId);
  }, [duration, message, onClose]);

  if (!message) return null;

  return (
    <div
      className={`toast toast-${type}`}
      role={isUrgent ? "alert" : "status"}
      aria-live={isUrgent ? "assertive" : "polite"}
    >
      <span className="toast-icon" aria-hidden="true">
        <IconComponent size={20} className="toast-lucide-icon" />
      </span>

      <p>{message}</p>

      <button
        type="button"
        className="toast-close"
        onClick={onClose}
        aria-label="Cerrar notificación"
      >
        ×
      </button>

      {duration > 0 && (
        <span
          aria-hidden="true"
          className="toast-progress"
          style={{ "--toast-duration": `${duration}ms` }}
        />
      )}
    </div>
  );
}

export default Toast;
