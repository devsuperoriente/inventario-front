import EmptyState from "../../../components/feedback/EmptyState.jsx";
import { Pencil, Trash2 } from "lucide-react";

function ProductTable({
  items,
  categoriesById,
  unitsById,
  onEdit,
  onDelete,
  deletingId,
  canUpdate,
  canDelete,
}) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="No se encontraron productos"
        description="Prueba con otro nombre, codigo, categoria o unidad."
      />
    );
  }

  return (
    <div className="table-wrap product-table-wrap">
      <table className="product-table">
        <caption className="sr-only">
          Productos registrados con sus categorias y unidades de medida
        </caption>
        <thead>
          <tr>
            <th scope="col">Producto</th>
            <th className="product-column-code" scope="col">
              Codigo
            </th>
            <th className="product-column-category" scope="col">
              Categoria
            </th>
            <th className="product-column-unit" scope="col">
              Unidad
            </th>
            {(canUpdate || canDelete) && (
              <th className="product-column-actions" scope="col">
                Acciones
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {items.map((product) => {
            const category =
              product.category ??
              categoriesById.get(String(product.categoryId));
            const measurementUnit =
              product.unitsMeasurement ??
              unitsById.get(String(product.unitsMeasurementId));

            return (
              <tr key={product.id}>
                <td>
                  <strong>{product.name}</strong>
                </td>
                <td className="product-column-code">{product.code || "—"}</td>
                <td className="product-column-category">
                  {category?.name ?? "—"}
                </td>
                <td className="product-column-category">
                  {measurementUnit?.abbreviation ?? "—"}
                </td>
                {(canUpdate || canDelete) && (
                  <td className="product-column-actions">
                    <div className="table-actions">
                      {canUpdate && (
                        <button
                          aria-label={`Modificar producto ${product.name}`}
                          className="table-action"
                          onClick={() => onEdit(product)}
                          title="Modificar producto"
                          type="button"
                        >
                          <Pencil aria-hidden="true" />
                          <span className="action-label">Modificar</span>
                        </button>
                      )}
                      {canDelete && (
                        <button
                          aria-label={`${deletingId === product.id ? "Eliminando" : "Eliminar"} producto ${product.name}`}
                          className="table-action danger"
                          disabled={deletingId === product.id}
                          onClick={() => onDelete(product)}
                          title="Eliminar producto"
                          type="button"
                        >
                          <Trash2 aria-hidden="true" />
                          <span className="action-label">
                            {deletingId === product.id
                              ? "Eliminando..."
                              : "Eliminar"}
                          </span>
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default ProductTable;
