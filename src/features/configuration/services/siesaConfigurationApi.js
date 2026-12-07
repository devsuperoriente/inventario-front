import { apiRequest } from "../../../services/apiClient.js";

const endpoint = "/siesa/configuracion/url";

export function getSiesaApiUrl() {
  return apiRequest(endpoint);
}

export function updateSiesaApiUrl(apiUrl) {
  return apiRequest(endpoint, {
    method: "PUT",
    body: JSON.stringify({ apiUrl }),
  });
}
