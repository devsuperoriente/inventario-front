import { apiRequest } from "../../../services/apiClient.js";

const endpoint = "/siesa/consultas/proveedores";
const endpointImport = "/siesa/importaciones/proveedores";

export function getSiesaProviders() {
  return apiRequest(endpoint);
}

export function importSiesaProviders(data) {
  return apiRequest(endpointImport, {
    method: "POST",
    body: JSON.stringify(data),
  });
}
