import { apiRequest } from "../../../services/apiClient.js";

const endpoint = "/lotes-terminados";

export function getFinishedBatches() {
  return apiRequest(endpoint);
}

export function getFinishedBatch(id) {
  return apiRequest(`${endpoint}/${encodeURIComponent(id)}`);
}

export function createFinishedBatch(batchData) {
  return apiRequest(endpoint, {
    method: "POST",
    body: JSON.stringify(batchData),
  });
}

export function updateFinishedBatch(id, batchData) {
  return apiRequest(`${endpoint}/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(batchData),
  });
}

export function deleteFinishedBatch(id) {
  return apiRequest(`${endpoint}/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
