import EmptyState from "../../../components/feedback/EmptyState.jsx";
import { useAuth } from "../../../auth/useAuth.js";
import { FileText, Pencil, Trash2 } from "lucide-react";

function OrderTable({ items, onEdit, onDelete, onViewDetails, deletingId }) {
  const { user, permissions = [] } = useAuth();

  // 1. Unificamos la lista de permisos
  const userPermissions =
    permissions.length > 0 ? permissions : (user?.permissions ?? []);
  const isAdmin =
    String(user?.name ?? user?.username ?? "").toUpperCase() === "ADMIN";

  // 2. Evaluamos los permisos individuales
  const canRead = isAdmin || userPermissions.includes("orders:read");
  const canUpdate = isAdmin || userPermissions.includes("orders:update");
  const canDelete = isAdmin || userPermissions.includes("orders:delete");

  const sortedItems = [...items].sort((a, b) => b.id - a.id);

  if (sortedItems.length === 0) {
    return (
      <EmptyState
        title="No se encontraron pedidos"
        description="Prueba con otro número de pedido."
      />
    );
  }

  return (
    <div className="table-wrap orders-table-wrap">
      <table className="orders-table">
        <caption className="sr-only">
          Pedidos registrados con sus fechas
        </caption>
        <thead>
          <tr>
            <th scope="col">Número de pedido</th>
            <th scope="col">Cliente</th>
            <th className="order-column-date" scope="col">
              Fecha
            </th>
            <th className="order-column-actions" scope="col">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody>
          {sortedItems.map((order) => {
            const orderLabel =
              order.numberOrder ?? order.orderNumber ?? `#${order.id}`;

            return (
              <tr key={order.id}>
                <td>
                  <strong>{orderLabel}</strong>
                </td>
                <td className="order-column-client">
                  {order.client?.name ?? order.clientName ?? "—"}
                </td>
                <td className="order-column-date">
                  {order.dateOrder?.slice(0, 10) || "—"}
                </td>
                <td className="order-column-actions">
                  <div className="table-actions">
                    {canRead && (
                      <button
                        aria-label={`Ver productos del pedido ${orderLabel}`}
                        className="table-action"
                        onClick={() => onViewDetails(order)}
                        title="Ver detalles del pedido"
                        type="button"
                      >
                        <FileText aria-hidden="true" />
                        <span className="action-label">Detalles</span>
                      </button>
                    )}
                    {canUpdate && (
                      <button
                        aria-label={`Modificar pedido ${orderLabel}`}
                        className="table-action"
                        onClick={() => onEdit(order)}
                        title="Modificar pedido"
                        type="button"
                      >
                        <Pencil aria-hidden="true" />
                        <span className="action-label">Modificar</span>
                      </button>
                    )}
                    {canDelete && (
                      <button
                        aria-label={`${deletingId === order.id ? "Eliminando" : "Eliminar"} pedido ${orderLabel}`}
                        className="table-action danger"
                        disabled={deletingId === order.id}
                        onClick={() => onDelete(order)}
                        title="Eliminar pedido"
                        type="button"
                      >
                        <Trash2 aria-hidden="true" />
                        <span className="action-label">
                          {deletingId === order.id
                            ? "Eliminando..."
                            : "Eliminar"}
                        </span>
                      </button>
                    )}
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

export default OrderTable;
