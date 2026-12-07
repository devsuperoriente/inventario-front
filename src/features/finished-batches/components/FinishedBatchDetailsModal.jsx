import { useEffect, useState } from "react";
import Modal from "../../../components/ui/Modal.jsx";
import { getFinishedBatch } from "../services/finishedBatchesApi.js";

function getOrderLabel(batch) {
  const productionOrder = batch.productionOrder;
  const orderNumber =
    productionOrder?.numberOrder ?? batch.productionOrderNumber;
  const orderId = batch.productionOrderId ?? productionOrder?.id;

  return orderNumber ?? (orderId != null ? `#${orderId}` : "—");
}

function getProductName(batch) {
  return batch.product?.name ?? batch.productName ?? "—";
}

function formatDate(value) {
  return typeof value === "string" && value.length > 0
    ? value.slice(0, 10)
    : "—";
}

function FinishedBatchDetailsModal({ batch, canUpdate, onClose, onEdit }) {
  const [details, setDetails] = useState(batch);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    getFinishedBatch(batch.id)
      .then((result) => {
        if (!result || typeof result !== "object" || Array.isArray(result)) {
          throw new TypeError(
            "El endpoint del lote terminado debe responder con un objeto.",
          );
        }
        if (isCurrent) {
          setDetails(result);
          setError("");
        }
      })
      .catch((requestError) => {
        console.error("Error al consultar el lote terminado:", requestError);
        if (isCurrent) setError(requestError.message);
      })
      .finally(() => {
        if (isCurrent) setLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [batch.id, retry]);

  const codeBatch = details.codeBatch ?? batch.codeBatch ?? "—";

  return (
    <Modal
      description={`Información del lote terminado ${codeBatch}.`}
      onClose={onClose}
      title={`Lote terminado ${codeBatch}`}
    >
      <div className="finished-batch-details">
        {loading && (
          <output aria-live="polite" className="feature-loading">
            Consultando lote...
          </output>
        )}
        {error && (
          <div className="feature-load-error" role="alert">
            <p>No se pudo consultar el detalle del lote: {error}</p>
            <button
              className="btn-secondary"
              onClick={() => {
                setError("");
                setLoading(true);
                setRetry((current) => current + 1);
              }}
              type="button"
            >
              Reintentar
            </button>
          </div>
        )}
        <dl className="finished-batch-details-grid">
          <div>
            <dt>Lote</dt>
            <dd>{codeBatch}</dd>
          </div>
          <div>
            <dt>Producto</dt>
            <dd>{getProductName(details)}</dd>
          </div>
          <div>
            <dt>Orden de producción</dt>
            <dd>{getOrderLabel(details)}</dd>
          </div>
          <div>
            <dt>Cantidad producida</dt>
            <dd>{details.quantityProduced ?? "—"}</dd>
          </div>
          <div>
            <dt>Fecha de producción</dt>
            <dd>{formatDate(details.productionDate)}</dd>
          </div>
          <div>
            <dt>Fecha de vencimiento</dt>
            <dd>{formatDate(details.expirationDate)}</dd>
          </div>
          <div className="finished-batch-details-observation">
            <dt>Observación</dt>
            <dd>{details.observation || "Sin observaciones."}</dd>
          </div>
        </dl>
        <div className="entity-form-actions">
          <button className="btn-secondary" onClick={onClose} type="button">
            Cerrar
          </button>
          {canUpdate && (
            <button
              className="btn-primary"
              disabled={loading || Boolean(error)}
              onClick={() => onEdit(details)}
              type="button"
            >
              Modificar lote
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
}

export default FinishedBatchDetailsModal;
