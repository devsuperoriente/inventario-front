import EmptyState from "../../../components/feedback/EmptyState.jsx";
import { Eye, Pencil, Trash2 } from "lucide-react";

function BatchTable({
  items,
  onViewDetails,
  onEdit,
  onDelete,
  deletingId,
  canUpdate,
  canDelete,
}) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="No se encontraron lotes"
        description="Prueba con otro código, producto o proveedor."
      />
    );
  }

  return (
    <div className="table-wrap batch-table-wrap">
      <table className="batch-table">
        <caption className="sr-only">
          Lotes registrados con productos y proveedores
        </caption>
        <thead>
          <tr>
            <th scope="col">Código</th>
            <th scope="col">Producto</th>
            <th scope="col">Lote factura</th>
            <th scope="col">Proveedor</th>
            <th scope="col">Cantidad inicial</th>
            <th scope="col">Disponible</th>
            <th className="batch-column-dates" scope="col">
              Ingreso
            </th>
            <th className="batch-column-dates" scope="col">
              Vencimiento
            </th>
            <th className="batch-column-actions" scope="col">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((batch) => (
            <tr key={batch.id}>
              <td data-label="Código">
                <strong>{batch.code}</strong>
              </td>
              <td data-label="Producto">
                {batch.product?.name ?? batch.productName ?? "—"}
              </td>
              <td data-label="Lote factura">
                <strong>{batch.invoiceCode}</strong>
              </td>
              <td data-label="Proveedor">
                {batch.provider?.name ?? batch.providerName ?? "—"}
              </td>
              <td data-label="Cantidad inicial">
                {batch.quantityInitial != null
                  ? `${batch.quantityInitial} ${batch.product?.unitsMeasurement?.abbreviation ?? ""}`.trim()
                  : "—"}
              </td>
              <td data-label="Disponible">
                {batch.quantityInitial != null
                  ? `${batch.quantityAvailable} ${batch.product?.unitsMeasurement?.abbreviation ?? ""}`.trim()
                  : "—"}
              </td>
              <td className="batch-column-dates" data-label="Ingreso">
                {batch.entryDate?.slice(0, 10) ?? "—"}
              </td>
              <td className="batch-column-dates" data-label="Vencimiento">
                {batch.expirationDate?.slice(0, 10) ?? "—"}
              </td>
              <td className="batch-column-actions" data-label="Acciones">
                <div className="table-actions">
                  <button
                    aria-label={`Ver detalle del lote ${batch.code}`}
                    className="table-action"
                    onClick={() => onViewDetails(batch)}
                    title="Ver detalle"
                    type="button"
                  >
                    <Eye aria-hidden="true" />
                    <span className="action-label">Detalle</span>
                  </button>
                  {canUpdate && (
                    <button
                      aria-label={`Modificar lote ${batch.code}`}
                      className="table-action"
                      onClick={() => onEdit(batch)}
                      title="Modificar lote"
                      type="button"
                    >
                      <Pencil aria-hidden="true" />
                      <span className="action-label">Modificar</span>
                    </button>
                  )}
                  {canDelete && (
                    <button
                      aria-label={`${deletingId === batch.id ? "Eliminando" : "Eliminar"} lote ${batch.code}`}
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

export default BatchTable;
