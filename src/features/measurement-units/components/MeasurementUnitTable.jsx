import EmptyState from "../../../components/feedback/EmptyState.jsx";
import { Pencil, Trash2 } from "lucide-react";

function MeasurementUnitTable({ items, onEdit, onDelete, deletingId }) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="No se encontraron unidades"
        description="Prueba con otro nombre, simbolo o descripcion."
      />
    );
  }

  return (
    <div className="table-wrap measurement-unit-table-wrap">
      <table className="measurement-unit-table">
        <caption className="sr-only">Unidades de medida registradas</caption>
        <thead>
          <tr>
            <th scope="col">Unidad</th>
            <th className="measurement-unit-abbreviation" scope="col">
              Simbolo
            </th>
            <th className="measurement-unit-description" scope="col">
              Descripcion
            </th>
            <th className="measurement-unit-actions" scope="col">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((unit) => (
            <tr key={unit.id}>
              <td>
                <strong>{unit.name}</strong>
              </td>
              <td className="measurement-unit-abbreviation">
                {unit.abbreviation}
              </td>
              <td className="measurement-unit-description">
                {unit.description || "—"}
              </td>
              <td className="measurement-unit-actions">
                <div className="table-actions">
                  <button
                    aria-label={`Modificar unidad ${unit.name}`}
                    className="table-action"
                    onClick={() => onEdit(unit)}
                    title="Modificar unidad"
                    type="button"
                  >
                    <Pencil aria-hidden="true" />
                    <span className="action-label">Modificar</span>
                  </button>
                  <button
                    aria-label={`${deletingId === unit.id ? "Eliminando" : "Eliminar"} unidad ${unit.name}`}
                    className="table-action danger"
                    disabled={deletingId === unit.id}
                    onClick={() => onDelete(unit)}
                    title="Eliminar unidad"
                    type="button"
                  >
                    <Trash2 aria-hidden="true" />
                    <span className="action-label">
                      {deletingId === unit.id ? "Eliminando..." : "Eliminar"}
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

export default MeasurementUnitTable;
