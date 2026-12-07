import { Eye, Trash2 } from "lucide-react";

function getProductionOrderLabel(batch) {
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

function FinishedBatchTable({
  batches,
  canDelete,
  deletingId,
  onDelete,
  onView,
}) {
  return (
    <div className="table-wrap finished-batches-table-wrap">
      <table className="finished-batches-table">
        <caption className="sr-only">
          Lotes de producto terminado y sus órdenes de producción
        </caption>
        <thead>
          <tr>
            <th scope="col">Lote</th>
            <th scope="col">Producto</th>
            <th scope="col">Orden de producción</th>
            <th scope="col">Cantidad producida</th>
            <th scope="col">Fecha de producción</th>
            <th scope="col">Vencimiento</th>
            <th scope="col">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {batches.map((batch) => (
            <tr key={batch.id}>
              <td data-label="Lote">
                <strong>{batch.codeBatch ?? "—"}</strong>
              </td>
              <td data-label="Producto">{getProductName(batch)}</td>
              <td data-label="Orden de producción">
                {getProductionOrderLabel(batch)}
              </td>
              <td data-label="Cantidad producida">
                {batch.quantityProduced ?? "—"}
              </td>
              <td data-label="Fecha de producción">
                {formatDate(batch.productionDate)}
              </td>
              <td data-label="Vencimiento">
                {formatDate(batch.expirationDate)}
              </td>
              <td data-label="Acciones">
                <div className="table-actions">
                  <button
                    aria-label={`Ver lote ${batch.codeBatch ?? batch.id}`}
                    className="table-action"
                    onClick={() => onView(batch)}
                    title="Ver detalle"
                    type="button"
                  >
                    <Eye aria-hidden="true" />
                    <span className="action-label">Detalle</span>
                  </button>
                  {canDelete && (
                    <button
                      aria-label={`${deletingId === batch.id ? "Eliminando" : "Eliminar"} lote ${batch.codeBatch ?? batch.id}`}
                      className="table-action danger"
                      disabled={deletingId === batch.id}
                      onClick={() => onDelete(batch)}
                      title="Eliminar lote"
                      type="button"
                    >
                      <Trash2 aria-hidden="true" />
                      <span className="action-label">
                        {deletingId === batch.id ? "Eliminando..." : "Eliminar"}
                      </span>
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default FinishedBatchTable;
