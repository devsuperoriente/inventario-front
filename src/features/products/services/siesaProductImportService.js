import { apiRequest } from "../../../services/apiClient.js";

const endpoint = "/siesa/consultas/productos-items";
const endpointImport = "/siesa/importaciones/productos";

export function getSiesaProducts() {
  return apiRequest(endpoint);
}

export function importSiesaProducts(data) {
  return apiRequest(endpointImport, {
    method: "POST",
    body: JSON.stringify(data),
  });
}
