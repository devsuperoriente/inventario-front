import { apiRequest } from "../../../services/apiClient.js";

const providersEndpoint = "/proveedores";

function assertPaginatedProviders(response) {
  const total = Number(response?.meta?.total);
  const lastPage = Number(response?.meta?.lastPage);
  if (
    !Array.isArray(response?.items) ||
    !response.meta ||
    !Number.isInteger(total) ||
    total < 0 ||
    !Number.isInteger(lastPage) ||
    lastPage < 0
  ) {
    throw new Error(
      "La respuesta paginada de proveedores debe incluir items y metadata válida (total y lastPage).",
    );
  }
}

export async function getProviders({ page = 1, limit = 50 } = {}) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  const response = await apiRequest(
    `${providersEndpoint}?${params.toString()}`,
  );
  assertPaginatedProviders(response);
  return response;
}

export async function getAllProviders(limit = 500) {
  const firstPage = await getProviders({ page: 1, limit });
  const providers = [...firstPage.items];
  const lastPage = Number(firstPage.meta.lastPage);
  const remainingPages = await Promise.all(
    Array.from({ length: Math.max(0, lastPage - 1) }, (_, index) =>
      getProviders({ page: index + 2, limit }),
    ),
  );
  providers.push(...remainingPages.flatMap((response) => response.items));

  return providers;
}

export function getProviderById(id) {
  return apiRequest(`/proveedores/${encodeURIComponent(id)}`);
}

export function createProvider(supplierData) {
  return apiRequest("/proveedores", {
    method: "POST",
    body: JSON.stringify(supplierData),
  });
}

export function updateProvider(id, supplierData) {
  return apiRequest(`/proveedores/${encodeURIComponent(id)}`, {
    method: "PUT", // o PATCH según lo maneje tu backend
    body: JSON.stringify(supplierData),
  });
}

export function deleteProvider(id) {
  return apiRequest(`/proveedores/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
