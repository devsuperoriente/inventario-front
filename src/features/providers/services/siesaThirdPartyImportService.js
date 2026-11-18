import { apiRequest } from "../../../services/apiClient.js";

const endpoint = "/siesa/consultas/terceros";
const endpointImport = "/siesa/importaciones/terceros";

export function getSiesaThirdParties() {
  return apiRequest(endpoint);
}

export function importSiesaThirdParties(data) {
  return apiRequest(endpointImport, {
    method: "POST",
    body: JSON.stringify(data),
  });
}
