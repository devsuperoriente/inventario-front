import EmptyState from "../../../components/feedback/EmptyState.jsx";

const permissionLabels = {
  "*": "Todos los permisos",
  inventory: "Inventario",
  products: "Productos",
  "batches:manage": "Lotes y recepción",
  providers: "Proveedores",
  clients: "Clientes",
  recipes: "Recetas",
  users: "Usuarios y roles",
  "orders:create": "Crear pedidos",
  "orders:read": "Consultar pedidos",
  "orders:update": "Modificar pedidos",
  "orders:delete": "Eliminar pedidos",
  "production-orders:read": "Órdenes de producción",
  "production-orders:consume": "Registrar dosificación",
  dispatch: "Pantalla de dosificación",
  categories: "Categorías",
  "measurement-units": "Unidades de medida",
  "order-states": "Estados de orden",
  "types-movement": "Tipos de movimiento",
};

function RoleTable({ roles, onEdit }) {
  if (roles.length === 0) {
    return (
      <EmptyState
        title="Aun no hay roles registrados"
        description="Crea un rol y selecciona manualmente los permisos que necesita."
      />
    );
  }

  return (
    <div className="table-wrap">
      <table>
        <caption className="sr-only">Roles y sus permisos</caption>
        <thead>
          <tr>
            <th scope="col">Rol</th>
            <th scope="col">Permisos</th>
            <th scope="col">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {roles.map((role) => {
            const permissions = Array.isArray(role.permissions)
              ? role.permissions
              : [];
            return (
              <tr key={role.id}>
                <td>
                  <strong>{role.name}</strong>
                </td>
                <td className="role-permission-list">
                  {permissions.length > 0
                    ? permissions
                        .map(
                          (permission) =>
                            permissionLabels[permission] ?? permission,
                        )
                        .join(", ")
                    : "Sin permisos"}
                </td>
                <td>
                  <div className="table-actions">
                    <button
                      aria-label={`Modificar permisos del rol ${role.name}`}
                      className="table-action"
                      onClick={() => onEdit(role)}
                      title="Modificar rol"
                      type="button"
                    >
                      <span className="action-label">Modificar</span>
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

export default RoleTable;
