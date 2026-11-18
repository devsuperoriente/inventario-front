import { useState } from "react";
import Modal from "../../../components/ui/Modal.jsx";
import SearchableSelect from "../../../components/ui/SearchableSelect.jsx";

function UserForm({ roles, onSubmit, onCancel, submitting, error }) {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    name: "",
    roleId: "",
  });

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((currentData) => ({ ...currentData, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const role = roles.find((item) => String(item.id) === formData.roleId);
    if (!role) return;

    await onSubmit({
      username: formData.username.trim(),
      password: formData.password,
      profile: { name: formData.name.trim() },
      roleId: role.id,
    });
  }

  return (
    <Modal
      closeDisabled={submitting}
      description="Crea una cuenta y asigna uno de los roles disponibles."
      onClose={onCancel}
      title="Nuevo usuario"
    >
      <form className="entity-form" onSubmit={handleSubmit}>
        <div className="entity-form-grid">
          <label className="entity-form-field">
            <span>
              Nombre de usuario <span aria-hidden="true">*</span>
            </span>
            <input
              autoComplete="username"
              maxLength={80}
              name="username"
              onChange={handleChange}
              required
              value={formData.username}
            />
          </label>
          <label className="entity-form-field">
            <span>
              Nombre completo <span aria-hidden="true">*</span>
            </span>
            <input
              autoComplete="name"
              maxLength={120}
              name="name"
              onChange={handleChange}
              required
              value={formData.name}
            />
          </label>
          <label className="entity-form-field">
            <span>
              Contraseña <span aria-hidden="true">*</span>
            </span>
            <input
              autoComplete="new-password"
              name="password"
              onChange={handleChange}
              required
              type="password"
              value={formData.password}
            />
          </label>
          <SearchableSelect
            label="Rol"
            name="roleId"
            onValueChange={(value) =>
              setFormData((currentData) => ({ ...currentData, roleId: value }))
            }
            options={roles.map((role) => ({
              value: String(role.id),
              label: role.name,
            }))}
            placeholder="Selecciona un rol"
            required
            value={formData.roleId}
          />
        </div>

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
            {submitting ? "Creando..." : "Crear usuario"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default UserForm;
