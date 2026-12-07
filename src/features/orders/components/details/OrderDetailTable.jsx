import EmptyState from "../../../../components/feedback/EmptyState.jsx";
import { Pencil, Trash2 } from "lucide-react";

function OrderDetailTable({
  items,
  productsById,
  onEdit,
  onDelete,
  deletingId,
}) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="Este pedido aún no tiene productos"
        description="Agrega los productos solicitados para completar el pedido."
      />
    );
  }

  return (
    <div className="table-wrap order-detail-table-wrap">
      <table className="order-detail-table">
        <caption className="sr-only">
          Productos y cantidades solicitadas en el pedido
        </caption>
        <thead>
          <tr>
            <th scope="col">Producto</th>
            <th className="order-detail-column-code" scope="col">
              Código
            </th>
            <th scope="col">Cantidad</th>
            <th className="order-detail-column-unit" scope="col">
              Unidad
            </th>
            <th className="order-detail-column-actions" scope="col">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((detail) => {
            const product =
              detail.product ??
              productsById.get(String(detail.productId ?? detail.product?.id));
            const unit = product?.unitsMeasurement;

            return (
              <tr key={detail.id}>
                <td>
                  <strong>{product?.name ?? "Producto no disponible"}</strong>
                </td>
                <td className="order-detail-column-code">
                  {product?.code || "—"}
                </td>
                <td>{detail.amount ?? "—"}</td>
                <td className="order-detail-column-unit">
                  {unit?.abbreviation ?? unit?.name ?? "—"}
                </td>
                <td className="order-detail-column-actions">
                  <div className="table-actions">
                    <button
                      aria-label={`Modificar detalle de ${product?.name ?? "producto"}`}
                      className="table-action"
                      onClick={() => onEdit(detail)}
                      title="Modificar detalle"
                      type="button"
                    >
                      <Pencil aria-hidden="true" />
                      <span className="action-label">Modificar</span>
                    </button>
                    <button
                      aria-label={`${deletingId === detail.id ? "Eliminando" : "Eliminar"} detalle de ${product?.name ?? "producto"}`}
                      className="table-action danger"
                      disabled={deletingId === detail.id}
                      onClick={() => onDelete(detail)}
                      title="Eliminar detalle"
                      type="button"
                    >
                      <Trash2 aria-hidden="true" />
                      <span className="action-label">
                        {deletingId === detail.id
                          ? "Eliminando..."
                          : "Eliminar"}
                      </span>
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default OrderDetailTable;
