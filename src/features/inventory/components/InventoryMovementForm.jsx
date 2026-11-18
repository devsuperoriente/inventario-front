import { useState } from "react";
import Modal from "../../../components/ui/Modal.jsx";
import SearchableSelect from "../../../components/ui/SearchableSelect.jsx";

function getLocalDate() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

function getBatchLabel(batch) {
  const productName = batch.product?.name ?? batch.productName ?? "Producto";
  const code = batch.code ?? batch.codigo ?? `#${batch.id}`;
  return `${productName} · Lote ${code}`;
}

function InventoryMovementForm({
  batches,
  movementTypes,
  onSubmit,
  onCancel,
  submitting,
  error,
}) {
  const [formData, setFormData] = useState({
    batchId: "",
    typeMovementId: "",
    quantity: "",
    date: getLocalDate(),
    observation: "",
  });

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((currentData) => ({ ...currentData, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const batch = batches.find((item) => String(item.id) === formData.batchId);
    const movementType = movementTypes.find(
      (item) => String(item.id) === formData.typeMovementId,
    );
    if (!batch || !movementType) return;

    await onSubmit({
      batchId: batch.id,
      typeMovementId: movementType.id,
      quantity: Number(formData.quantity),
      date: formData.date,
      observation: formData.observation.trim() || null,
    });
  }

  return (
    <Modal
      closeDisabled={submitting}
      description="Registra un movimiento asociado a un lote y a un tipo de movimiento."
      onClose={onCancel}
      title="Crear movimiento"
    >
      <form className="entity-form" onSubmit={handleSubmit}>
        <div className="entity-form-grid">
          <SearchableSelect
            autoFocus
            label="Tipo de movimiento"
            name="typeMovementId"
            onValueChange={(value) =>
              setFormData((currentData) => ({
                ...currentData,
                typeMovementId: value,
              }))
            }
            options={movementTypes.map((movementType) => ({
              value: String(movementType.id),
              label: movementType.name,
            }))}
            placeholder="Selecciona un tipo"
            required
            value={formData.typeMovementId}
          />

          <SearchableSelect
            label="Lote"
            name="batchId"
            onValueChange={(value) =>
              setFormData((currentData) => ({ ...currentData, batchId: value }))
            }
            options={batches.map((batch) => ({
              value: String(batch.id),
              label: getBatchLabel(batch),
            }))}
            placeholder="Selecciona un lote"
            required
            value={formData.batchId}
          />

          <label className="entity-form-field">
            <span>
              Cantidad <span aria-hidden="true">*</span>
            </span>
            <input
              min="0.01"
              name="quantity"
              onChange={handleChange}
              required
              step="0.01"
              type="number"
              value={formData.quantity}
            />
          </label>

          <label className="entity-form-field">
            <span>
              Fecha <span aria-hidden="true">*</span>
            </span>
            <input
              name="date"
              onChange={handleChange}
              required
              type="date"
              value={formData.date}
            />
          </label>

          <label className="entity-form-field">
            <span>Observación</span>
            <textarea
              name="observation"
              onChange={handleChange}
              rows="3"
              value={formData.observation}
            />
          </label>
        </div>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <div className="entity-form-actions">
          <button
            className="btn-secondary"
            disabled={submitting}
            onClick={onCancel}
            type="button"
          >
            Cancelar
          </button>
          <button className="btn-primary" disabled={submitting} type="submit">
            {submitting ? "Guardando..." : "Crear movimiento"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default InventoryMovementForm;
