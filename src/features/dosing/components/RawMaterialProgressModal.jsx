import { useEffect, useState } from "react";
import EmptyState from "../../../components/feedback/EmptyState.jsx";
import Modal from "../../../components/ui/Modal.jsx";
import { getOrderStates } from "../../states/services/orderStatesApi.js";
import {
  getMaterialConsumptionByOrderProduction,
  getRequiredMaterials,
  updateProductionOrder,
} from "../../production-orders/services/productionOrdersApi.js";
import { normalizeProductionOrderStateName } from "../../production-orders/utils/productionOrderStates.js";

const currencyFormatter = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatCost(value) {
  if (value === null || value === undefined || value === "") {
    return "No disponible";
  }
  const cost = Number(value);
  return Number.isFinite(cost)
    ? currencyFormatter.format(cost)
    : "No disponible";
}

function findProductionState(states) {
  return states.find((state) => {
    const name = normalizeProductionOrderStateName(state.name);
    return (
      state.isActive !== false && ["en produccion", "produccion"].includes(name)
    );
  });
}

function getConsumptionCost(consumption) {
  const rawCost = consumption.priceTotalInGrOrMl;
  if (rawCost === null || rawCost === undefined || rawCost === "") {
    return null;
  }
  const cost = Number(rawCost);
  return Number.isFinite(cost) && cost >= 0 ? cost : null;
}

function getTotalConsumptionCost(consumptions) {
  const costs = consumptions.map(getConsumptionCost);
  if (costs.length === 0 || costs.includes(null)) {
    return null;
  }
  const total = costs.reduce((sum, cost) => sum + cost, 0);
  return Math.round((total + Number.EPSILON) * 100) / 100;
}

function hasDispatchData({
  productId,
  scheduledQuantity,
  orderDate,
  productionState,
}) {
  return (
    productId !== undefined &&
    scheduledQuantity !== undefined &&
    Boolean(orderDate) &&
    Number.isFinite(Number(productId)) &&
    Number.isFinite(Number(scheduledQuantity)) &&
    Number.isFinite(Number(productionState.id))
  );
}

function ConsumptionCostsSection({
  consumptions,
  loading,
  error,
  totalCost,
  onRetry,
}) {
  let content;
  if (loading) {
    content = (
      <output className="feature-loading">
        Consultando costos registrados...
      </output>
    );
  } else if (error) {
    content = (
      <div className="feature-load-error" role="alert">
        <p>No se pudieron consultar los costos: {error}</p>
        <button className="btn-secondary" onClick={onRetry} type="button">
          Reintentar consulta
        </button>
      </div>
    );
  } else if (consumptions.length === 0) {
    content = (
      <p className="required-materials-state-notice">
        No hay consumos registrados para esta orden.
      </p>
    );
  } else {
    content = (
      <>
        <div className="raw-material-cost-list">
          {consumptions.map((consumption, index) => (
            <div
              key={consumption.id ?? `consumption-${index}`}
              className="raw-material-cost-item"
            >
              <span>
                Consumo {index + 1}
                {consumption.batch?.code
                  ? ` · Lote ${consumption.batch.code}`
                  : ""}
              </span>
              <strong>{formatCost(consumption.priceTotalInGrOrMl)}</strong>
            </div>
          ))}
        </div>
        <div className="raw-material-cost-total">
          <span>
            Total de {consumptions.length} consumo
            {consumptions.length === 1 ? "" : "s"}
          </span>
          <strong>
            {totalCost === null
              ? "No disponible: faltan costos registrados"
              : currencyFormatter.format(totalCost)}
          </strong>
        </div>
      </>
    );
  }

  return (
    <section
      aria-label="Costo de consumos de materia prima"
      className="raw-material-costs"
    >
      <h3>Costos de consumo de materia prima</h3>
      {content}
    </section>
  );
}

function RawMaterialStep({ materials, currentMaterialIndex }) {
  const currentMaterial = materials[currentMaterialIndex];
  if (!currentMaterial) {
    return (
      <EmptyState
        title="La receta no tiene materias primas"
        description="No hay insumos que revisar. Puedes continuar con el despacho a producción."
      />
    );
  }

  return (
    <section
      aria-live="polite"
      className="raw-material-progress-step"
      aria-label={`Materia prima ${currentMaterialIndex + 1} de ${materials.length}`}
    >
      <p>
        Materia prima {currentMaterialIndex + 1} de {materials.length}
      </p>
      <h3>{currentMaterial.nombre}</h3>
      <span className="raw-material-progress-quantity">
        {currentMaterial.cantidadRequerida}{" "}
        {currentMaterial.unidadMedida?.abreviatura ??
          currentMaterial.unidadMedida?.nombre ??
          ""}
      </span>
      <p>Cantidad requerida para esta orden.</p>
    </section>
  );
}

function RawMaterialProgressModal({
  order,
  canDispatch,
  onClose,
  onDispatched,
}) {
  const [data, setData] = useState(null);
  const [productionState, setProductionState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [currentMaterialIndex, setCurrentMaterialIndex] = useState(0);
  const [dispatching, setDispatching] = useState(false);
  const [dispatchError, setDispatchError] = useState("");
  const [consumptions, setConsumptions] = useState([]);
  const [consumptionLoading, setConsumptionLoading] = useState(true);
  const [consumptionError, setConsumptionError] = useState("");
  const [consumptionRetryCount, setConsumptionRetryCount] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    Promise.all([getRequiredMaterials(order.id), getOrderStates()])
      .then(([materialsResult, statesResult]) => {
        if (!Array.isArray(materialsResult?.insumos)) {
          throw new TypeError(
            "El cálculo de materias primas debe incluir una lista de insumos.",
          );
        }
        if (!Array.isArray(statesResult)) {
          throw new TypeError(
            "El endpoint de estados debe responder con una lista.",
          );
        }
        if (!isCurrent) return;
        setData(materialsResult);
        setProductionState(findProductionState(statesResult));
      })
      .catch((requestError) => {
        console.error("Error al preparar el despacho de la orden:", requestError);
        if (isCurrent) setLoadError(requestError.message);
      })
      .finally(() => {
        if (isCurrent) setLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [order.id, retryCount]);

  useEffect(() => {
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
          "Error al consultar costos de consumo de materia prima:",
          requestError,
        );
        if (isCurrent) setConsumptionError(requestError.message);
      })
      .finally(() => {
        if (isCurrent) setConsumptionLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [order.id, consumptionRetryCount]);

  const materials = data?.insumos ?? [];
  const productionOrder = data?.orden ?? order;
  const totalConsumptionCost = getTotalConsumptionCost(consumptions);
  const currentMaterial = materials[currentMaterialIndex];
  const isLastMaterial = currentMaterialIndex === materials.length - 1;
  const productId = productionOrder.productId ?? productionOrder.product?.id;
  const scheduledQuantity =
    productionOrder.quantitySheduled ?? order.quantitySheduled;
  const orderDate =
    productionOrder.date ??
    productionOrder.dateOrder ??
    order.date ??
    order.dateOrder;
  const canSubmitDispatch =
    canDispatch && Boolean(productionState) && !dispatching;

  async function handleDispatch() {
    if (!canSubmitDispatch) return;

    const dispatchData = {
      productId,
      scheduledQuantity,
      orderDate,
      productionState,
    };
    if (!hasDispatchData(dispatchData)) {
      setDispatchError(
        "La orden no tiene todos los datos necesarios para actualizar su estado.",
      );
      return;
    }

    setDispatching(true);
    setDispatchError("");
    try {
      await updateProductionOrder(order.id, {
        productId: Number(productId),
        stateId: Number(productionState.id),
        date: orderDate,
        quantitySheduled: Number(scheduledQuantity),
        observation: productionOrder.observation ?? order.observation ?? null,
      });
      await onDispatched();
    } catch (requestError) {
      console.error("Error al despachar la orden a producción:", requestError);
      setDispatchError(requestError.message);
    } finally {
      setDispatching(false);
    }
  }

  let content;
  if (loading) {
    content = (
      <output className="feature-loading">Cargando materias primas...</output>
    );
  } else if (loadError) {
    content = (
      <div className="feature-load-error" role="alert">
        <p>No se pudo preparar el despacho: {loadError}</p>
        <button
          className="btn-secondary"
          onClick={() => {
            setLoading(true);
            setLoadError("");
            setRetryCount((current) => current + 1);
          }}
          type="button"
        >
          Reintentar
        </button>
      </div>
    );
  } else {
    content = (
      <>
        <div className="raw-material-progress-summary">
          <span>
            Producto final:{" "}
            <strong>
              {productionOrder.product?.name ??
                order.product?.name ??
                order.productName ??
                "—"}
            </strong>
          </span>
          <span>
            Cantidad programada: <strong>{scheduledQuantity ?? "—"}</strong>
          </span>
          {data.receta?.name && (
            <span>
              Receta: <strong>{data.receta.name}</strong>
            </span>
          )}
        </div>

        <ConsumptionCostsSection
          consumptions={consumptions}
          loading={consumptionLoading}
          error={consumptionError}
          totalCost={totalConsumptionCost}
          onRetry={() => {
            setConsumptionLoading(true);
            setConsumptionError("");
            setConsumptionRetryCount((current) => current + 1);
          }}
        />

        <RawMaterialStep
          materials={materials}
          currentMaterialIndex={currentMaterialIndex}
        />

        {!canDispatch && (
          <p className="required-materials-state-notice">
            Necesitas el permiso production-orders:consume para despachar esta
            orden.
          </p>
        )}
        {canDispatch && !productionState && (
          <p className="form-error" role="alert">
            No se encontró un estado activo llamado “En producción” o
            “Producción”. Configura ese estado antes de despachar.
          </p>
        )}
        {dispatchError && (
          <p className="form-error" role="alert">
            No se pudo despachar la orden: {dispatchError}
          </p>
        )}

        <div className="raw-material-progress-actions">
          <button
            className="btn-secondary"
            disabled={currentMaterialIndex === 0 || dispatching}
            onClick={() =>
              setCurrentMaterialIndex((current) => Math.max(0, current - 1))
            }
            type="button"
          >
            Anterior
          </button>
          <div>
            {currentMaterial && !isLastMaterial && (
              <button
                className="btn-primary"
                onClick={() =>
                  setCurrentMaterialIndex((current) =>
                    Math.min(materials.length - 1, current + 1),
                  )
                }
                type="button"
              >
                Siguiente
              </button>
            )}
            {(!currentMaterial || isLastMaterial) && (
              <button
                className="btn-primary"
                disabled={!canSubmitDispatch}
                onClick={handleDispatch}
                type="button"
              >
                {dispatching ? "Despachando..." : "Despachar a producción"}
              </button>
            )}
          </div>
        </div>
      </>
    );
  }

  return (
    <Modal
      className="required-materials-modal"
      closeDisabled={dispatching}
      description={`Revisa las materias primas de la orden ${order.numberOrder ?? "#" + order.id} antes de despacharla.`}
      onClose={onClose}
      title="Materias primas de la orden"
    >
      <div className="raw-material-progress">{content}</div>
    </Modal>
  );
}

export default RawMaterialProgressModal;
