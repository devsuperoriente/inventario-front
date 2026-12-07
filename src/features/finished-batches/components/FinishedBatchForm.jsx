import { useState } from "react";
import Modal from "../../../components/ui/Modal.jsx";
import SearchableSelect from "../../../components/ui/SearchableSelect.jsx";

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getOrderLabel(order) {
  return order.numberOrder ?? `#${order.id}`;
}

function getOrderProductId(order) {
  return order.productId ?? order.product?.id;
}

function getBatchOrderLabel(batch) {
  const productionOrder = batch.productionOrder;
  const orderNumber =
    productionOrder?.numberOrder ?? batch.productionOrderNumber;
  const orderId = batch.productionOrderId ?? productionOrder?.id;

  return orderNumber ?? (orderId != null ? `#${orderId}` : "—");
}

function FinishedBatchForm({
  initialBatch,
  orders,
  ordersLoading,
  submitting,
  error,
  onClearError,
  onCancel,
  onSubmit,
}) {
  const isEditing = Boolean(initialBatch);
  const [productionOrderId, setProductionOrderId] = useState(
    String(
      initialBatch?.productionOrderId ??
        initialBatch?.productionOrder?.id ??
        "",
    ),
  );
  const [quantityProduced, setQuantityProduced] = useState(
    String(initialBatch?.quantityProduced ?? ""),
  );
  const [productionDate, setProductionDate] = useState(
    typeof initialBatch?.productionDate === "string"
      ? initialBatch.productionDate.slice(0, 10)
      : isEditing
        ? ""
        : getTodayDate(),
  );
  const [expirationDate, setExpirationDate] = useState(
    typeof initialBatch?.expirationDate === "string"
      ? initialBatch.expirationDate.slice(0, 10)
      : "",
  );
  const [observation, setObservation] = useState(
    initialBatch?.observation ?? "",
  );
  const [validationError, setValidationError] = useState("");

  const selectedOrder = orders.find(
    (order) => String(order.id) === productionOrderId,
  );
  const productId = isEditing
    ? (initialBatch.productId ?? initialBatch.product?.id)
    : selectedOrder
      ? getOrderProductId(selectedOrder)
      : undefined;
  const productName = isEditing
    ? (initialBatch.product?.name ?? initialBatch.productName ?? "—")
    : (selectedOrder?.product?.name ?? selectedOrder?.productName ?? "—");
  const orderLabel = isEditing
    ? getBatchOrderLabel(initialBatch)
    : selectedOrder
      ? getOrderLabel(selectedOrder)
      : "—";
  const orderOptions = orders.map((order) => {
    const product = order.product?.name ?? order.productName ?? "Producto";
    const label = `${getOrderLabel(order)} · ${product}`;

    return {
      value: order.id,
      label,
      searchText: `${label} ${order.id}`,
    };
  });

  function clearErrors() {
    setValidationError("");
    onClearError();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    clearErrors();

    const normalizedQuantity = quantityProduced.trim().replace(",", ".");
    if (
      !/^\d+(?:\.\d{1,2})?$/.test(normalizedQuantity) ||
      !Number.isFinite(Number(normalizedQuantity)) ||
      Number(normalizedQuantity) <= 0
    ) {
      setValidationError(
        "Ingresa una cantidad producida mayor que cero y con máximo dos decimales.",
      );
      return;
    }

    if (!expirationDate) {
      setValidationError("La fecha de vencimiento es obligatoria.");
      return;
    }

    if (!isEditing && !selectedOrder) {
      setValidationError("Selecciona una orden de producción.");
      return;
    }

    if (productId === undefined || productId === null || productId === "") {
      setValidationError(
        "La orden seleccionada no tiene un producto asociado válido.",
      );
      return;
    }

    const payload = {
      quantityProduced: Number(normalizedQuantity),
      productionDate: productionDate || null,
      expirationDate,
      observation: observation.trim(),
    };

    if (!isEditing) {
      payload.productionOrderId = selectedOrder.id;
      payload.productId = productId;
      if (!productionDate) delete payload.productionDate;
    }

    await onSubmit(payload);
  }

  function handleValueChange(setter, value) {
    setter(value);
    clearErrors();
  }

  return (
    <Modal
      closeDisabled={submitting}
      description={
        isEditing
          ? `Actualiza los datos del lote ${initialBatch.codeBatch ?? ""}.`
          : "Registra el producto obtenido y finaliza la orden de producción seleccionada."
      }
      onClose={onCancel}
      title={
        isEditing ? "Modificar lote terminado" : "Registrar producto terminado"
      }
    >
      <form className="entity-form" noValidate onSubmit={handleSubmit}>
        {isEditing ? (
          <div className="finished-batch-order-summary">
            <div>
              <span>Orden de producción</span>
              <strong>{orderLabel}</strong>
            </div>
            <div>
              <span>Producto asociado</span>
              <strong>{productName}</strong>
            </div>
          </div>
        ) : (
          <>
            <SearchableSelect
              disabled={ordersLoading || orders.length === 0 || submitting}
              label="Orden de producción"
              name="productionOrderId"
              onValueChange={(value) =>
                handleValueChange(setProductionOrderId, value)
              }
              options={orderOptions}
              placeholder={
                ordersLoading
                  ? "Cargando órdenes..."
                  : "Selecciona una orden en producción"
              }
              required
              value={productionOrderId}
            />
            {orders.length === 0 && !ordersLoading && (
              <p className="finished-batch-form-hint">
                No hay órdenes en producción disponibles para finalizar.
              </p>
            )}
            <div className="finished-batch-order-summary">
              <div>
                <span>Producto asociado</span>
                <strong>{productName}</strong>
              </div>
            </div>
          </>
        )}

        <label className="entity-form-field">
          <span>
            Cantidad producida <span aria-hidden="true">*</span>
          </span>
          <input
            disabled={submitting}
            inputMode="decimal"
            onChange={(event) =>
              handleValueChange(setQuantityProduced, event.target.value)
            }
            pattern="[0-9]+([.,][0-9]{1,2})?"
            placeholder="Ej. 25.50"
            required
            type="text"
            value={quantityProduced}
          />
        </label>

        <label className="entity-form-field">
          <span>Fecha de producción</span>
          <input
            disabled={submitting}
            onChange={(event) =>
              handleValueChange(setProductionDate, event.target.value)
            }
            type="date"
            value={productionDate}
          />
        </label>

        <label className="entity-form-field">
          <span>
            Fecha de vencimiento <span aria-hidden="true">*</span>
          </span>
          <input
            disabled={submitting}
            onChange={(event) =>
              handleValueChange(setExpirationDate, event.target.value)
            }
            required
            type="date"
            value={expirationDate}
          />
        </label>

        <label className="entity-form-field entity-form-field-wide">
          <span>Observación</span>
          <textarea
            disabled={submitting}
            onChange={(event) =>
              handleValueChange(setObservation, event.target.value)
            }
            rows={3}
            value={observation}
          />
        </label>

        {(validationError || error) && (
          <p className="form-error" role="alert">
            {validationError || error}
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
            {submitting
              ? "Guardando..."
              : isEditing
                ? "Guardar cambios"
                : "Registrar y finalizar orden"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default FinishedBatchForm;
