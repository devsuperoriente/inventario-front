import EmptyState from "../../../components/feedback/EmptyState.jsx";
import {
  getMovementBatch,
  getMovementDate,
  getMovementOrderLabel,
  getMovementProduct,
} from "../utils/inventorySelectors.js";

function InventoryMovementsTable({ movements, batchesById }) {
  if (movements.length === 0) {
    return (
      <EmptyState
        title="No se encontraron movimientos"
        description="Prueba otra búsqueda o consulta nuevamente más adelante."
      />
    );
  }

  return (
    <div className="table-wrap inventory-ledger-table-wrap">
      <table className="inventory-ledger-table inventory-movements-table">
        <caption className="sr-only">
          Historial de movimientos de inventario
        </caption>
        <thead>
          <tr>
            <th scope="col">Fecha</th>
            <th scope="col">Producto / lote</th>
            <th scope="col">Tipo</th>
            <th scope="col">Cantidad</th>
            <th scope="col">Saldo anterior</th>
            <th scope="col">Saldo actual</th>
            <th scope="col">Orden de producción</th>
            <th scope="col">Observación</th>
          </tr>
        </thead>
        <tbody>
          {movements.map((movement) => {
            const batch = getMovementBatch(movement, batchesById);
            const product = getMovementProduct(movement, batch);
            const unit = product?.unitsMeasurement?.abbreviation;
            const unitSuffix = unit ? ` ${unit}` : "";
            const quantity =
              movement.quantity == null
                ? "—"
                : [movement.quantity, unit].filter(Boolean).join(" ");
            const previousBalance =
              movement.balancePrevius == null
                ? "—"
                : `${movement.balancePrevius}${unitSuffix}`;
            const currentBalance =
              movement.balanceCurrent == null
                ? "—"
                : `${movement.balanceCurrent}${unitSuffix}`;
            let batchLabel = "—";
            if (batch?.code != null) {
              batchLabel = batch.code;
            } else if (batch?.id != null) {
              batchLabel = `#${batch.id}`;
            } else if (movement.batchId == null) {
              batchLabel = "Sin lote";
            }
            return (
              <tr key={movement.id}>
                <td data-label="Fecha">{getMovementDate(movement) || "—"}</td>
                <td data-label="Producto / lote">
                  <strong>
                    {product?.name ??
                      movement.productName ??
                      batch?.productName ??
                      (movement.productId != null || movement.product?.id != null
                        ? `Producto #${movement.productId ?? movement.product.id}`
                        : "—")}
                  </strong>
                  <span className="table-subtext">
                    Lote {batchLabel}
                  </span>
                </td>
                <td data-label="Tipo">
                  {movement.typeMovement?.name ??
                    movement.typeMovementName ??
                    "—"}
                </td>
                <td data-label="Cantidad">{quantity}</td>
                <td data-label="Saldo anterior">{previousBalance}</td>
                <td data-label="Saldo actual">{currentBalance}</td>
                <td data-label="Orden de producción">
                  {getMovementOrderLabel(movement)}
                </td>
                <td data-label="Observación">{movement.observation || "—"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default InventoryMovementsTable;
