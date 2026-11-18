import { useState } from "react";
import Modal from "../../../components/ui/Modal.jsx";

const permissionGroups = [
  {
    label: "Módulos",
    permissions: [
      { id: "inventory", label: "Inventario" },
      { id: "products", label: "Productos" },
      { id: "batches:manage", label: "Lotes y recepción de materia prima" },
      { id: "providers", label: "Proveedores" },
      { id: "clients", label: "Clientes" },
      { id: "recipes", label: "Recetas" },
      { id: "users", label: "Usuarios y roles" },
    ],
  },
  {
    label: "Pedidos",
    permissions: [
      { id: "orders:create", label: "Crear pedidos" },
      { id: "orders:read", label: "Consultar pedidos" },
      { id: "orders:update", label: "Modificar pedidos" },
      { id: "orders:delete", label: "Eliminar pedidos" },
    ],
  },
  {
    label: "Producción",
    permissions: [
      { id: "production-orders:read", label: "Órdenes de producción" },
      { id: "production-orders:consume", label: "Registrar dosificación" },
      { id: "dispatch", label: "Pantalla de dosificación" },
    ],
  },
  {
    label: "Configuración",
    permissions: [
      { id: "categories", label: "Categorías" },
      { id: "measurement-units", label: "Unidades de medida" },
      { id: "order-states", label: "Estados de orden" },
      { id: "types-movement", label: "Tipos de movimiento" },
    ],
  },
];

function RoleForm({ initialValues, onSubmit, onCancel, submitting, error }) {
  const [name, setName] = useState(initialValues?.name ?? "");
  const [permissions, setPermissions] = useState(() =>
    (Array.isArray(initialValues?.permissions)
      ? initialValues.permissions
      : []
    ).filter((permission) => typeof permission === "string"),
  );
  const hasAllPermissions = permissions.includes("*");

  function togglePermission(permission) {
    setPermissions((currentPermissions) =>
      currentPermissions.includes(permission)
        ? currentPermissions.filter((item) => item !== permission)
        : [...currentPermissions, permission],
    );
  }

  function toggleAllPermissions(checked) {
    setPermissions(checked ? ["*"] : []);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    await onSubmit({ name: name.trim(), permissions });
  }

  let submitButtonText;
  if (submitting) {
    submitButtonText = "Guardando...";
  } else if (initialValues) {
    submitButtonText = "Guardar cambios";
  } else {
    submitButtonText = "Guardar rol";
  }

  return (
    <Modal
      closeDisabled={submitting}
      description="Define el nombre del rol y los permisos que tendrán sus usuarios."
      onClose={onCancel}
      title={initialValues ? "Modificar rol" : "Nuevo rol"}
    >
      <form className="entity-form" onSubmit={handleSubmit}>
        <label className="entity-form-field">
          <span>
            Nombre del rol <span aria-hidden="true">*</span>
          </span>
          <input
            autoComplete="off"
            maxLength={80}
            onChange={(event) => setName(event.target.value)}
            required
            value={name}
          />
        </label>

        <fieldset className="role-permission-group">
          <legend>Acceso completo</legend>
          <label className="role-permission-option">
            <input
              checked={hasAllPermissions}
              onChange={(event) =>
                toggleAllPermissions(event.currentTarget.checked)
              }
              type="checkbox"
            />
            <span>Todos los permisos (*)</span>
          </label>
        </fieldset>

        {permissionGroups.map((group) => (
          <fieldset className="role-permission-group" key={group.label}>
            <legend>{group.label}</legend>
            <div className="role-permission-options">
              {group.permissions.map((permission) => (
                <label className="role-permission-option" key={permission.id}>
                  <input
                    checked={
                      hasAllPermissions || permissions.includes(permission.id)
                    }
                    disabled={hasAllPermissions}
                    onChange={() => togglePermission(permission.id)}
                    type="checkbox"
                  />
                  <span>{permission.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <div className="entity-form-actions">
          <button
            className="btn-secondary"
            disabled={submitting}
            onClick={onCancel}
            type="button"
          >
            Cancelar
          </button>
          <button className="btn-primary" disabled={submitting} type="submit">
            {submitButtonText}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default RoleForm;
