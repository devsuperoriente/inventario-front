import EmptyState from "../../../components/feedback/EmptyState.jsx";

function UserTable({ users, roles }) {
  if (users.length === 0) {
    return (
      <EmptyState
        title="Aun no hay usuarios registrados"
        description="Crea un usuario y asignale uno de los roles disponibles."
      />
    );
  }

  const rolesById = new Map(roles.map((role) => [String(role.id), role]));

  return (
    <div className="table-wrap">
      <table>
        <caption className="sr-only">Usuarios registrados</caption>
        <thead>
          <tr>
            <th scope="col">Usuario</th>
            <th scope="col">Nombre</th>
            <th scope="col">Rol</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => {
            const role =
              typeof user.role === "object" && user.role !== null
                ? user.role
                : rolesById.get(String(user.roleId ?? user.role ?? ""));
            return (
              <tr key={user.id}>
                <td>
                  <strong>{user.username}</strong>
                </td>
                <td>{user.profile?.name ?? user.name ?? "—"}</td>
                <td>{typeof role === "string" ? role : (role?.name ?? "—")}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default UserTable;
