import Modal from "../components/ui/Modal.jsx";
import { LogOut } from "lucide-react";

function LogoutConfirmationModal({ isLoggingOut, error, onConfirm, onCancel }) {
  return (
    <Modal
      className="logout-confirmation-modal"
      closeDisabled={isLoggingOut}
      description="Tendrás que iniciar sesión nuevamente para volver a ingresar."
      onClose={onCancel}
      title="Cerrar sesión"
    >
      <div className="logout-confirmation-content">
        <div className="logout-confirmation-message">
          <span className="logout-confirmation-icon" aria-hidden="true">
            <LogOut size={22} strokeWidth={2} />
          </span>
          <p>¿Deseas salir de tu sesión?</p>
        </div>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="entity-form-actions">
          <button
            className="btn-secondary"
            disabled={isLoggingOut}
            onClick={onCancel}
            type="button"
          >
            Cancelar
          </button>
          <button
            className="btn-primary"
            disabled={isLoggingOut}
            onClick={onConfirm}
            type="button"
          >
            {isLoggingOut ? "Cerrando sesión..." : "Sí, cerrar sesión"}
          </button>
        </div>
      </div>
    </Modal>
  );
}

export default LogoutConfirmationModal;
