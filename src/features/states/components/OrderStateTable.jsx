import EmptyState from "../../../components/feedback/EmptyState.jsx";
import { Pencil, Trash2 } from "lucide-react";

function OrderStateTable({ items, onEdit, onDelete, deletingId }) {
  if (items.length === 0) {
    return <EmptyState title="No se encontraron estados" />;
  }

  return (
    <div className="table-wrap order-state-table-wrap">
      <table className="order-state-table">
        <caption className="sr-only">Estados de orden de produccion</caption>
        <thead>
          <tr>
            <th scope="col">Estado</th>
            <th className="order-state-actions" scope="col">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((state) => (
            <tr key={state.id}>
              <td>
                <strong>{state.name}</strong>
              </td>
              <td className="order-state-actions">
                <div className="table-actions">
                  <button
                    aria-label={`Modificar estado ${state.name}`}
                    className="table-action"
                    onClick={() => onEdit(state)}
                    title="Modificar estado"
                    type="button"
                  >
                    <Pencil aria-hidden="true" />
                    <span className="action-label">Modificar</span>
                  </button>
                  <button
                    aria-label={`${deletingId === state.id ? "Eliminando" : "Eliminar"} estado ${state.name}`}
                    className="table-action danger"
                    disabled={deletingId === state.id}
                    onClick={() => onDelete(state)}
                    title="Eliminar estado"
                    type="button"
                  >
                    <Trash2 aria-hidden="true" />
                    <span className="action-label">
                      {deletingId === state.id ? "Eliminando..." : "Eliminar"}
                    </span>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default OrderStateTable;
