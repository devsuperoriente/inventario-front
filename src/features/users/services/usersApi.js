import { apiRequest } from "../../../services/apiClient.js";

export function getUsers() {
  return apiRequest("/users");
}

export function getRoles() {
  return apiRequest("/roles");
}

export function createRole(roleData) {
  return apiRequest("/roles", {
    method: "POST",
    body: JSON.stringify(roleData),
  });
}

export function updateRole(id, roleData) {
  return apiRequest(`/roles/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(roleData),
  });
}

export function createUser(userData) {
  return apiRequest("/users", {
    method: "POST",
    body: JSON.stringify(userData),
  });
}
