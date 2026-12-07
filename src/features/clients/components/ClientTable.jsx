import EmptyState from "../../../components/feedback/EmptyState.jsx";
import { Pencil, Trash2 } from "lucide-react";

function ClientTable({ items, onEdit, onDelete, deletingId }) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="No se encontraron clientes"
        description="Prueba con otro nombre, documento, correo o telefono."
      />
    );
  }

  return (
    <div className="table-wrap client-table-wrap">
      <table className="client-table">
        <caption className="sr-only">Lista de clientes registrados</caption>
        <thead>
          <tr>
            <th scope="col">Nombre</th>
            <th className="client-column-document" scope="col">
              Documento
            </th>
            <th className="client-column-address" scope="col">
              Direccion
            </th>
            <th className="client-column-phone" scope="col">
              Telefono
            </th>
            <th className="client-column-email" scope="col">
              Correo
            </th>
            <th className="client-column-actions" scope="col">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((client) => (
            <tr key={client.id}>
              <td>
                <strong>{client.name}</strong>
              </td>
              <td className="client-column-document">{client.nit || "—"}</td>
              <td className="client-column-address">{client.address || "—"}</td>
              <td className="client-column-phone">{client.phone || "—"}</td>
              <td className="client-column-email">{client.email || "—"}</td>
              <td className="client-column-actions">
                <div className="table-actions">
                  <button
                    aria-label={`Modificar cliente ${client.name}`}
                    className="table-action"
                    onClick={() => onEdit(client)}
                    title="Modificar cliente"
                    type="button"
                  >
                    <Pencil aria-hidden="true" />
                    <span className="action-label">Modificar</span>
                  </button>
                  <button
                    aria-label={`${deletingId === client.id ? "Eliminando" : "Eliminar"} cliente ${client.name}`}
                    className="table-action danger"
                    disabled={deletingId === client.id}
                    onClick={() => onDelete(client)}
                    title="Eliminar cliente"
                    type="button"
                  >
                    <Trash2 aria-hidden="true" />
                    <span className="action-label">
                      {deletingId === client.id ? "Eliminando..." : "Eliminar"}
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

export default ClientTable;
