import EmptyState from "../../../components/feedback/EmptyState.jsx";
import { Pencil, Trash2 } from "lucide-react";

function MovementTypeTable({ items, onEdit, onDelete, deletingId }) {
  if (items.length === 0) {
    return <EmptyState title="No se encontraron tipos de movimiento" />;
  }

  return (
    <div className="table-wrap movement-type-table-wrap">
      <table className="movement-type-table">
        <caption className="sr-only">Tipos de movimiento registrados</caption>
        <thead>
          <tr>
            <th scope="col">Tipo de movimiento</th>
            <th className="movement-type-actions" scope="col">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((movementType) => (
            <tr key={movementType.id}>
              <td>
                <strong>{movementType.name}</strong>
              </td>
              <td className="movement-type-actions">
                <div className="table-actions">
                  <button
                    aria-label={`Modificar tipo de movimiento ${movementType.name}`}
                    className="table-action"
                    onClick={() => onEdit(movementType)}
                    title="Modificar tipo"
                    type="button"
                  >
                    <Pencil aria-hidden="true" />
                    <span className="action-label">Modificar</span>
                  </button>
                  <button
                    aria-label={`${deletingId === movementType.id ? "Eliminando" : "Eliminar"} tipo ${movementType.name}`}
                    className="table-action danger"
                    disabled={deletingId === movementType.id}
                    onClick={() => onDelete(movementType)}
                    title="Eliminar tipo"
                    type="button"
                  >
                    <Trash2 aria-hidden="true" />
                    <span className="action-label">
                      {deletingId === movementType.id
                        ? "Eliminando..."
                        : "Eliminar"}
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

export default MovementTypeTable;
