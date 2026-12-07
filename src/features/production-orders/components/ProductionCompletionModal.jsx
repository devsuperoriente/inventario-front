import { useState } from "react";
import Modal from "../../../components/ui/Modal.jsx";
import { finalizeProductionOrder } from "../services/productionOrdersApi.js";

function ProductionCompletionModal({
  order,
  canComplete,
  onClose,
  onCompleted,
}) {
  const [quantityProduced, setQuantityProduced] = useState(
    order.quantityProduced ?? "",
  );
  const [expirationDate, setExpirationDate] = useState("");
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const quantityScheduled = order.quantitySheduled;
  const quantityValue = Number(quantityProduced);
  const isQuantityValid =
    quantityProduced !== "" &&
    Number.isFinite(quantityValue) &&
    quantityValue >= 0 &&
    /^\d+(\.\d{1,2})?$/.test(String(quantityProduced));

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError("");

    if (!isQuantityValid) {
      setSubmitError(
        "Ingresa una cantidad producida válida, con máximo dos decimales.",
      );
      return;
    }

    if (!expirationDate) {
      setSubmitError("La fecha de vencimiento es obligatoria.");
      return;
    }

    setSaving(true);
    try {
      await finalizeProductionOrder(order.id, {
        quantityProduced: quantityValue,
        expirationDate,
      });
      await onCompleted();
    } catch (requestError) {
      console.error(
        "Error al registrar la producción finalizada:",
        requestError,
      );
      setSubmitError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  const orderNumber = order.numberOrder ?? `#${order.id}`;

  return (
    <Modal
      closeDisabled={saving}
      description={`Registra la cantidad producida y el vencimiento para la orden ${orderNumber}.`}
      onClose={onClose}
      title="Registrar producción finalizada"
    >
      <form className="entity-form" onSubmit={handleSubmit}>
        <div className="production-completion-summary">
          <div>
            <span>Producto</span>
            <strong>{order.product?.name ?? order.productName ?? "—"}</strong>
          </div>
          <div>
            <span>Cantidad programada</span>
            <strong>{quantityScheduled ?? "—"}</strong>
          </div>
        </div>

        <label className="entity-form-field">
          <span>
            Cantidad total producida <span aria-hidden="true">*</span>
          </span>
          <input
            disabled={saving}
            min="0"
            name="quantityProduced"
            onChange={(event) => {
              setQuantityProduced(event.target.value);
              setSubmitError("");
            }}
            required
            step="0.01"
            type="number"
            value={quantityProduced}
          />
        </label>

        <label className="entity-form-field">
          <span>
            Fecha de vencimiento <span aria-hidden="true">*</span>
          </span>
          <input
            disabled={saving}
            onChange={(event) => {
              setExpirationDate(event.target.value);
              setSubmitError("");
            }}
            required
            type="date"
            value={expirationDate}
          />
        </label>

        {!canComplete && (
          <p className="required-materials-state-notice">
            Necesitas el permiso production-orders:update para registrar la
            producción finalizada.
          </p>
        )}
        {submitError && (
          <p className="form-error" role="alert">
            {submitError}
          </p>
        )}

        <div className="entity-form-actions">
          <button
            className="btn-secondary"
            disabled={saving}
            onClick={onClose}
            type="button"
          >
            Cancelar
          </button>
          <button
            className="btn-primary"
            disabled={
              saving ||
              !canComplete
            }
            type="submit"
          >
            {saving ? "Guardando..." : "Registrar y finalizar orden"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default ProductionCompletionModal;
