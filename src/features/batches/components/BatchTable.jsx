import EmptyState from "../../../components/feedback/EmptyState.jsx";

function BatchTable({ items, onViewDetails, onEdit, onDelete, deletingId }) {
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
              <td data-label="Proveedor">
                {batch.provider?.name ?? batch.providerName ?? "—"}
              </td>
              <td data-label="Cantidad inicial">
                {batch.quantityInitial ?? "—"}
              </td>
              <td data-label="Disponible">{batch.quantityAvailable ?? "—"}</td>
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
                    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
                      <path d="M2.5 10s2.7-5 7.5-5 7.5 5 7.5 5-2.7 5-7.5 5-7.5-5-7.5-5Z" />
                      <circle cx="10" cy="10" r="2" />
                    </svg>
                    <span className="action-label">Detalle</span>
                  </button>
                  <button
                    aria-label={`Modificar lote ${batch.code}`}
                    className="table-action"
                    onClick={() => onEdit(batch)}
                    title="Modificar lote"
                    type="button"
                  >
                    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
                      <path d="m13.5 3.5 3 3M4 16l3.4-.7L16 6.7a2.12 2.12 0 0 0-3-3l-8.6 8.6L4 16Z" />
                    </svg>
                    <span className="action-label">Modificar</span>
                  </button>
                  <button
                    aria-label={`${deletingId === batch.id ? "Eliminando" : "Eliminar"} lote ${batch.code}`}
                    className="table-action danger"
                    disabled={deletingId === batch.id}
                    onClick={() => onDelete(batch)}
                    title="Eliminar lote"
                    type="button"
                  >
                    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
                      <path d="M3.5 5.5h13M8 5.5V3.8h4v1.7m-6.5 0 .7 10.7h7.6l.7-10.7M8.2 8.5v5m3.6-5v5" />
                    </svg>
                    <span className="action-label">
                      {deletingId === batch.id ? "Eliminando..." : "Eliminar"}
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

export default BatchTable;
