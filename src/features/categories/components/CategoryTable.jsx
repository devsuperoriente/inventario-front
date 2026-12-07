import EmptyState from "../../../components/feedback/EmptyState.jsx";
import { Pencil, Trash2 } from "lucide-react";

function CategoryTable({ items, onEdit, onDelete, deletingId }) {
  if (items.length === 0) {
    return <EmptyState title="No se encontraron categorias" />;
  }

  return (
    <div className="table-wrap category-table-wrap">
      <table className="category-table">
        <caption className="sr-only">Categorias registradas</caption>
        <thead>
          <tr>
            <th scope="col">Categoria</th>
            <th className="category-actions" scope="col">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((category) => (
            <tr key={category.id}>
              <td>
                <strong>{category.name}</strong>
              </td>
              <td className="category-actions">
                <div className="table-actions">
                  <button
                    aria-label={`Modificar categoria ${category.name}`}
                    className="table-action"
                    onClick={() => onEdit(category)}
                    title="Modificar categoria"
                    type="button"
                  >
                    <Pencil aria-hidden="true" />
                    <span className="action-label">Modificar</span>
                  </button>
                  <button
                    aria-label={`${deletingId === category.id ? "Eliminando" : "Eliminar"} categoria ${category.name}`}
                    className="table-action danger"
                    disabled={deletingId === category.id}
                    onClick={() => onDelete(category)}
                    title="Eliminar categoria"
                    type="button"
                  >
                    <Trash2 aria-hidden="true" />
                    <span className="action-label">
                      {deletingId === category.id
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

export default CategoryTable;
