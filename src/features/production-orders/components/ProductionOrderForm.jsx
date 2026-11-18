import SearchableSelect from "../../../components/ui/SearchableSelect.jsx";

function ProductionOrderForm({
  states,
  stateId,
  onStateChange,
  observation,
  onObservationChange,
  creating,
  dateChanged,
  invalidQuantities,
  createError,
  pendingCount,
  onCreate,
}) {
  let createButtonLabel;
  if (creating) {
    createButtonLabel = "Creando órdenes...";
  } else if (pendingCount === 0) {
    createButtonLabel = "Órdenes creadas";
  } else {
    createButtonLabel = `Crear ${pendingCount} orden${pendingCount === 1 ? "" : "es"} de producción`;
  }

  return (
    <div className="entity-form production-order-controls">
      <div className="entity-form-grid">
        <SearchableSelect
          disabled={creating}
          label="Estado inicial"
          name="stateId"
          onValueChange={onStateChange}
          options={states.map((state) => ({
            value: String(state.id),
            label: state.name,
          }))}
          placeholder="Selecciona un estado"
          required
          value={stateId}
        />
        <label className="entity-form-field">
          <span>Observación (opcional)</span>
          <input
            disabled={creating}
            maxLength={255}
            onChange={(event) => onObservationChange(event.target.value)}
            value={observation}
          />
        </label>
      </div>
      {invalidQuantities && (
        <p className="form-error" role="alert">
          Cada cantidad debe ser mayor que cero y tener máximo dos decimales.
        </p>
      )}
      {dateChanged && (
        <output className="form-error">
          La fecha cambió. Consolida los pedidos nuevamente antes de crear
          órdenes.
        </output>
      )}
      {createError && (
        <p className="form-error" role="alert">
          {createError}
        </p>
      )}
      <div className="entity-form-actions">
        <button
          className="btn-primary"
          disabled={
            creating ||
            dateChanged ||
            pendingCount === 0 ||
            invalidQuantities ||
            !stateId
          }
          onClick={onCreate}
          type="button"
        >
          {createButtonLabel}
        </button>
      </div>
    </div>
  );
}

export default ProductionOrderForm;
