import { apiRequest } from "../../../services/apiClient.js";

const rawMaterialsEndpoint = "/siesa/consultas/materias-primas";
const finishedProductsEndpoint = "/siesa/consultas/productos-terminados";
const rawMaterialsImportEndpoint = "/siesa/importaciones/materias-primas";
const finishedProductsImportEndpoint =
  "/siesa/importaciones/productos-terminados";

export function getSiesaRawMaterials() {
  return apiRequest(rawMaterialsEndpoint);
}

export function getSiesaFinishedProducts() {
  return apiRequest(finishedProductsEndpoint);
}

export function importSiesaProducts(data) {
  return apiRequest(rawMaterialsImportEndpoint, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function importSiesaFinishedProducts(data) {
  return apiRequest(finishedProductsImportEndpoint, {
    method: "POST",
    body: JSON.stringify(data),
  });
}
