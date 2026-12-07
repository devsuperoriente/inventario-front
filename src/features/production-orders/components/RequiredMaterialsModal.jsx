import { useEffect, useState } from "react";
import EmptyState from "../../../components/feedback/EmptyState.jsx";
import Modal from "../../../components/ui/Modal.jsx";
import {
  getMaterialConsumptionByOrderProduction,
  getRequiredMaterials,
  registerRawMaterialConsumption,
} from "../services/productionOrdersApi.js";

function formatDate(value, includeTime = false) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("es-CO", {
    dateStyle: "medium",
    ...(includeTime ? { timeStyle: "short" } : {}),
  }).format(date);
}

function getConsumptionUnavailableMessage(isAlreadyDosing, loading, error) {
  if (isAlreadyDosing) {
    return "La orden ya está en dosificación. No se puede iniciar ni registrar el consumo nuevamente.";
  }
  if (loading) return "Verificando si ya se registró el consumo...";
  if (error) {
    return "No se puede iniciar la dosificación porque no fue posible verificar el consumo registrado.";
  }
  return "El consumo ya está registrado para esta orden. No se puede iniciar la dosificación nuevamente.";
}

function renderConsumptionItem(consumption, index) {
  const batch = consumption.batch;
  return (
    <article
      className="required-materials-record-item"
      key={consumption.id ?? `${batch?.id ?? "batch"}-${index}`}
    >
      <h4>
        Consumo {index + 1}
        {batch?.code ? ` · Lote ${batch.code}` : ""}
      </h4>
      <dl className="required-materials-record-details">
        <div>
          <dt>Cantidad consumida</dt>
          <dd>{consumption.quantity ?? "—"}</dd>
        </div>
        <div>
          <dt>Fecha</dt>
          <dd>{formatDate(consumption.date, true)}</dd>
        </div>
        <div>
          <dt>Código del lote</dt>
          <dd>{batch?.code ?? "—"}</dd>
        </div>
        <div>
          <dt>Cantidad inicial del lote</dt>
          <dd>{batch?.quantityInitial ?? "—"}</dd>
        </div>
        <div>
          <dt>Cantidad disponible</dt>
          <dd>{batch?.quantityAvailable ?? "—"}</dd>
        </div>
        <div>
          <dt>Vencimiento del lote</dt>
          <dd>{formatDate(batch?.expirationDate)}</dd>
        </div>
        <div>
          <dt>Temperatura</dt>
          <dd>{batch?.temperature ?? "—"}</dd>
        </div>
      </dl>
      {consumption.observation && (
        <p className="required-materials-record-observation">
          <strong>Observación:</strong> {consumption.observation}
        </p>
      )}
    </article>
  );
}

function renderRecordedConsumptionContent({
  loading,
  error,
  consumptions,
  onRetry,
}) {
  if (loading) {
    return <output className="feature-loading">Consultando consumo...</output>;
  }
  if (error) {
    return (
      <div className="feature-load-error" role="alert">
        <p>No se pudo consultar el consumo: {error}</p>
        <button className="btn-secondary" onClick={onRetry} type="button">
          Reintentar consulta
        </button>
      </div>
    );
  }
  if (consumptions.length === 0) {
    return (
      <output className="required-materials-state-notice">
        No hay un consumo registrado para esta orden.
      </output>
    );
  }
  return (
    <div className="required-materials-record-list">
      {consumptions.map(renderConsumptionItem)}
    </div>
  );
}

function renderConsumptionActionContent({
  canRegisterConsumption,
  canStartConsumption,
  unavailableMessage,
  consumptionError,
  confirmingConsumption,
  registeringConsumption,
  onCancel,
  onConfirm,
  onStart,
}) {
  if (!canRegisterConsumption) {
    return (
      <p className="required-materials-state-notice">
        Puedes consultar los insumos, pero necesitas el permiso
        production-orders:consume para iniciar la dosificación y registrar el
        consumo.
      </p>
    );
  }
  if (!canStartConsumption) {
    return (
      <output className="required-materials-state-notice">
        {unavailableMessage}
      </output>
    );
  }
  return (
    <div className="required-materials-consumption">
      <p>
        Al confirmar, el backend iniciará la dosificación y registrará el
        consumo de los lotes vigentes según FEFO en una sola operación.
      </p>
      {consumptionError && (
        <p className="form-error" role="alert">
          No se pudo registrar el consumo: {consumptionError}
        </p>
      )}
      {confirmingConsumption ? (
        <fieldset className="required-materials-confirmation">
          <legend>Confirmar consumo</legend>
          <span>
            La orden cambiará a dosificación y se descontarán las existencias
            de los lotes. ¿Deseas continuar?
          </span>
          <button
            className="btn-secondary"
            disabled={registeringConsumption}
            onClick={onCancel}
            type="button"
          >
            Cancelar
          </button>
          <button
            className="btn-primary"
            disabled={registeringConsumption}
            onClick={onConfirm}
            type="button"
          >
            {registeringConsumption
              ? "Procesando consumo..."
              : "Confirmar dosificación y consumo"}
          </button>
        </fieldset>
      ) : (
        <button
          className="btn-primary required-materials-register-button"
          onClick={onStart}
          type="button"
        >
          Iniciar dosificación y registrar consumo
        </button>
      )}
    </div>
  );
}

function renderMaterialsContent({
  loading,
  error,
  materials,
  productionOrder,
  order,
  recipe,
  consumptionActionContent,
  onRetry,
}) {
  if (loading) {
    return <output className="feature-loading">Calculando insumos...</output>;
  }
  if (error) {
    return (
      <div className="feature-load-error" role="alert">
        <p>No se pudieron calcular los insumos: {error}</p>
        <button className="btn-secondary" onClick={onRetry} type="button">
          Reintentar
        </button>
      </div>
    );
  }
  if (!Array.isArray(materials) || materials.length === 0) {
    return (
      <EmptyState
        title="La receta no tiene insumos"
        description="La orden no tiene materiales requeridos para mostrar."
      />
    );
  }
  return (
    <>
      <div className="required-materials-summary">
        <div>
          <span>Producto final</span>
          <strong>
            {productionOrder.product?.name ?? order.product?.name ?? "—"}
          </strong>
        </div>
        <div>
          <span>Cantidad programada</span>
          <strong>
            {productionOrder.quantitySheduled ?? order.quantitySheduled ?? "—"}
          </strong>
        </div>
        <div>
          <span>Receta</span>
          <strong>
            {recipe?.name ?? "—"}
            {recipe?.version ? ` · ${recipe.version}` : ""}
          </strong>
        </div>
      </div>
      <div className="table-wrap required-materials-table-wrap">
        <table className="required-materials-table">
          <caption className="sr-only">
            Materiales requeridos para la orden de producción
          </caption>
          <thead>
            <tr>
              <th scope="col">Insumo</th>
              <th scope="col">Cantidad requerida</th>
              <th scope="col">Unidad</th>
            </tr>
          </thead>
          <tbody>
            {materials.map((material) => (
              <tr key={material.id}>
                <td data-label="Insumo">
                  <strong>{material.nombre}</strong>
                </td>
                <td data-label="Cantidad requerida">
                  {material.cantidadRequerida}
                </td>
                <td data-label="Unidad">
                  {material.unidadMedida?.abreviatura ??
                    material.unidadMedida?.nombre ??
                    "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {consumptionActionContent}
    </>
  );
}

function RequiredMaterialsModal({
  order,
  onClose,
  onConsumptionRegistered,
  canRegisterConsumption = true,
  showRecordedConsumption = false,
  isAlreadyDosing = false,
}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [consumptions, setConsumptions] = useState([]);
  const [consumptionLoading, setConsumptionLoading] = useState(true);
  const [consumptionQueryError, setConsumptionQueryError] = useState("");
  const [consumptionRetryCount, setConsumptionRetryCount] = useState(0);
  const [confirmingConsumption, setConfirmingConsumption] = useState(false);
  const [registeringConsumption, setRegisteringConsumption] = useState(false);
  const [consumptionError, setConsumptionError] = useState("");

  useEffect(() => {
    let isCurrent = true;
    getRequiredMaterials(order.id)
      .then((result) => {
        if (isCurrent) setData(result);
      })
      .catch((requestError) => {
        console.error("Error al calcular insumos requeridos:", requestError);
        if (isCurrent) setError(requestError.message);
      })
      .finally(() => {
        if (isCurrent) setLoading(false);
      });
    return () => {
      isCurrent = false;
    };
  }, [order.id, retryCount]);

  useEffect(() => {
    if (!showRecordedConsumption) return undefined;
    let isCurrent = true;
    getMaterialConsumptionByOrderProduction(order.id)
      .then((result) => {
        if (!Array.isArray(result)) {
          throw new TypeError(
            "El endpoint de consumo debe responder con una lista.",
          );
        }
        if (isCurrent) setConsumptions(result);
      })
      .catch((requestError) => {
        console.error(
          "Error al consultar el consumo de la orden:",
          requestError,
        );
        if (isCurrent) setConsumptionQueryError(requestError.message);
      })
      .finally(() => {
        if (isCurrent) setConsumptionLoading(false);
      });
    return () => {
      isCurrent = false;
    };
  }, [order.id, consumptionRetryCount, showRecordedConsumption]);

  const recipe = data?.receta;
  const materials = data?.insumos;
  const productionOrder = data?.orden ?? order;
  const hasRecordedConsumption = consumptions.length > 0;
  const canStartConsumption =
    !isAlreadyDosing &&
    (!showRecordedConsumption ||
      (!consumptionLoading &&
        !consumptionQueryError &&
        !hasRecordedConsumption));

  async function handleRegisterConsumption() {
    setRegisteringConsumption(true);
    setConsumptionError("");
    try {
      await registerRawMaterialConsumption(order.id);
      await onConsumptionRegistered();
    } catch (requestError) {
      console.error(
        "Error al registrar el consumo de materia prima:",
        requestError,
      );
      setConsumptionError(requestError.message);
      setConfirmingConsumption(false);
    } finally {
      setRegisteringConsumption(false);
    }
  }

  const consumptionUnavailableMessage = getConsumptionUnavailableMessage(
    isAlreadyDosing,
    consumptionLoading,
    consumptionQueryError,
  );
  const recordedConsumptionContent = renderRecordedConsumptionContent({
    loading: consumptionLoading,
    error: consumptionQueryError,
    consumptions,
    onRetry: () => {
      setConsumptionLoading(true);
      setConsumptionQueryError("");
      setConsumptionRetryCount((current) => current + 1);
    },
  });
  const consumptionActionContent = renderConsumptionActionContent({
    canRegisterConsumption,
    canStartConsumption,
    unavailableMessage: consumptionUnavailableMessage,
    consumptionError,
    confirmingConsumption,
    registeringConsumption,
    onCancel: () => setConfirmingConsumption(false),
    onConfirm: handleRegisterConsumption,
    onStart: () => {
      setConsumptionError("");
      setConfirmingConsumption(true);
    },
  });
  const materialsContent = renderMaterialsContent({
    loading,
    error,
    materials,
    productionOrder,
    order,
    recipe,
    consumptionActionContent,
    onRetry: () => {
      setLoading(true);
      setError("");
      setRetryCount((current) => current + 1);
    },
  });
  const orderNumber = order.numberOrder ?? `#${order.id}`;

  return (
    <Modal
      className="required-materials-modal"
      closeDisabled={registeringConsumption}
      description={`Insumos requeridos para la orden ${orderNumber}.`}
      onClose={onClose}
      title="Consumo de materia prima"
    >
      <div className="required-materials-content">
        {showRecordedConsumption && (
          <section
            aria-label="Consumo registrado"
            className="required-materials-record"
          >
            <h3>Consumo registrado</h3>
            {recordedConsumptionContent}
          </section>
        )}

        {materialsContent}
      </div>
    </Modal>
  );
}

export default RequiredMaterialsModal;
