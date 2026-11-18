import { apiRequest } from "../../../services/apiClient.js";

const endpoint = "/movimientos-inventario";

export function getInventoryMovements() {
  return apiRequest(endpoint);
}

export function createInventoryMovement(movementData) {
  return apiRequest(endpoint, {
    method: "POST",
    body: JSON.stringify(movementData),
  });
}
