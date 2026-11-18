import { useCallback, useEffect, useState } from "react";
import Toast from "../../../components/feedback/Toast.jsx";
import PageHeading from "../../../components/ui/PageHeading.jsx";
import RoleForm from "../components/RoleForm.jsx";
import RoleTable from "../components/RoleTable.jsx";
import UserForm from "../components/UserForm.jsx";
import UserTable from "../components/UserTable.jsx";
import {
  createRole,
  createUser,
  getRoles,
  getUsers,
  updateRole,
} from "../services/usersApi.js";

function UsersPage() {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [activeTab, setActiveTab] = useState("users");
  const [formOpen, setFormOpen] = useState(false);
  const [roleFormOpen, setRoleFormOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const dismissToast = useCallback(() => setToast(null), []);

  const fetchData = useCallback(async () => {
    try {
      const [usersData, rolesData] = await Promise.all([
        getUsers(),
        getRoles(),
      ]);
      setUsers(usersData);
      setRoles(rolesData);
      setLoadError(null);
    } catch (error) {
      console.error("Error al cargar usuarios y roles:", error);
      setLoadError(error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isCurrent = true;

    Promise.all([getUsers(), getRoles()])
      .then(([usersData, rolesData]) => {
        if (!isCurrent) return;
        setUsers(usersData);
        setRoles(rolesData);
      })
      .catch((error) => {
        console.error("Error al cargar usuarios y roles:", error);
        if (isCurrent) setLoadError(error.message);
      })
      .finally(() => {
        if (isCurrent) setLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  async function handleCreateUser(userData) {
    setSaving(true);
    setFormError(null);
    setToast(null);

    try {
      await createUser(userData);
      setFormOpen(false);
      setLoading(true);
      await fetchData();
      setToast({ type: "success", message: "Usuario creado correctamente." });
    } catch (error) {
      console.error("Error al crear usuario:", error);
      setFormError(error.message);
    } finally {
      setSaving(false);
    }
  }

  function openCreateRoleForm() {
    setEditingRole(null);
    setFormError(null);
    setRoleFormOpen(true);
  }

  function openEditRoleForm(role) {
    setEditingRole(role);
    setFormError(null);
    setRoleFormOpen(true);
  }

  async function handleSaveRole(roleData) {
    setSaving(true);
    setFormError(null);
    setToast(null);

    try {
      if (editingRole) {
        await updateRole(editingRole.id, roleData);
      } else {
        await createRole(roleData);
      }
      setRoleFormOpen(false);
      setEditingRole(null);
      setLoading(true);
      await fetchData();
      setToast({
        type: "success",
        message: editingRole
          ? "Rol actualizado correctamente."
          : "Rol creado correctamente.",
      });
    } catch (error) {
      console.error("Error al guardar rol:", error);
      setFormError(error.message);
    } finally {
      setSaving(false);
    }
  }

  const showingUsers = activeTab === "users";

  function handleTabKeyDown(event) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const nextTab = showingUsers ? "roles" : "users";
    setActiveTab(nextTab);
    document.getElementById(`${nextTab}-management-tab`)?.focus();
  }

  return (
    <>
      <PageHeading
        className="provider-page-heading"
        eyebrow="ADMINISTRACION"
        title="Usuarios"
        description="Crea usuarios y asigna los roles disponibles en el sistema."
      />

      <nav
        aria-label="Administración de usuarios y roles"
        className="configuration-tabs"
        role="tablist"
      >
        <button
          aria-controls="users-management-panel"
          aria-selected={showingUsers}
          className="configuration-tab"
          id="users-management-tab"
          onClick={() => setActiveTab("users")}
          onKeyDown={handleTabKeyDown}
          role="tab"
          tabIndex={showingUsers ? 0 : -1}
          type="button"
        >
          Usuarios
        </button>
        <button
          aria-controls="roles-management-panel"
          aria-selected={!showingUsers}
          className="configuration-tab"
          id="roles-management-tab"
          onClick={() => setActiveTab("roles")}
          onKeyDown={handleTabKeyDown}
          role="tab"
          tabIndex={!showingUsers ? 0 : -1}
          type="button"
        >
          Roles y permisos
        </button>
      </nav>

      <section className="panel provider-panel">
        <div className="panel-heading provider-panel-heading">
          <div>
            <h2>
              {showingUsers ? "Usuarios registrados" : "Roles registrados"}
            </h2>
            <p>
              {showingUsers
                ? `${users.length} usuario${users.length === 1 ? "" : "s"}`
                : `${roles.length} rol${roles.length === 1 ? "" : "es"}`}
            </p>
          </div>
          {showingUsers ? (
            <button
              className="btn-primary"
              disabled={roles.length === 0 || loading || Boolean(loadError)}
              onClick={() => {
                setFormError(null);
                setFormOpen(true);
              }}
              type="button"
            >
              + Nuevo usuario
            </button>
          ) : (
            <button
              className="btn-primary"
              disabled={loading || Boolean(loadError)}
              onClick={openCreateRoleForm}
              type="button"
            >
              + Nuevo rol
            </button>
          )}
        </div>

        {loadError ? (
          <div className="feature-load-error" role="alert">
            <p>No se pudieron cargar los usuarios o roles: {loadError}</p>
            <button
              className="btn-secondary"
              onClick={() => {
                setLoading(true);
                setLoadError(null);
                void fetchData();
              }}
              type="button"
            >
              Reintentar
            </button>
          </div>
        ) : loading ? (
          <output aria-live="polite" className="feature-loading">
            Cargando {showingUsers ? "usuarios" : "roles"}...
          </output>
        ) : (
          <div
            aria-labelledby={`${activeTab}-management-tab`}
            id={`${activeTab}-management-panel`}
            role="tabpanel"
          >
            {showingUsers ? (
              roles.length === 0 ? (
                <div className="feature-load-error" role="status">
                  <p>
                    No hay roles disponibles. Crea un rol antes de registrar
                    usuarios.
                  </p>
                </div>
              ) : (
                <UserTable roles={roles} users={users} />
              )
            ) : (
              <RoleTable onEdit={openEditRoleForm} roles={roles} />
            )}
          </div>
        )}
      </section>

      {formOpen && (
        <UserForm
          error={formError}
          key="new-user"
          onCancel={() => setFormOpen(false)}
          onSubmit={handleCreateUser}
          roles={roles}
          submitting={saving}
        />
      )}
      {roleFormOpen && (
        <RoleForm
          error={formError}
          initialValues={editingRole}
          key={editingRole?.id ?? "new-role"}
          onCancel={() => {
            setRoleFormOpen(false);
            setEditingRole(null);
          }}
          onSubmit={handleSaveRole}
          submitting={saving}
        />
      )}
      <Toast
        key={toast?.message ?? "empty-user-toast"}
        message={toast?.message}
        onClose={dismissToast}
        type={toast?.type ?? "success"}
      />
    </>
  );
}

export default UsersPage;
