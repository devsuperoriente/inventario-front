import { apiRequest } from "../../../services/apiClient.js";

const endpoint = "/productos";

async function getProductsPage({
  page = 1,
  limit = 50,
  search = "",
  category,
  unit,
} = {}) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (search.trim()) params.set("search", search.trim());
  if (category != null && category !== "") {
    params.set("category", String(category));
  }
  if (unit != null && unit !== "") params.set("unit", String(unit));

  const response = await apiRequest(`${endpoint}?${params.toString()}`);
  assertPaginatedProducts(response);
  return response;
}

function assertPaginatedProducts(response) {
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
      "La respuesta paginada de productos debe incluir items y metadata válida (total y lastPage).",
    );
  }
}

export function getProducts(options) {
  return options ? getProductsPage(options) : getAllProducts();
}

export async function getAllProducts(limit = 500) {
  const firstPage = await getProductsPage({ page: 1, limit });

  const remainingPages = Array.from(
    { length: Math.max(0, Number(firstPage.meta.lastPage) - 1) },
    (_, index) => getProductsPage({ page: index + 2, limit }),
  );
  const responses = await Promise.all(remainingPages);

  return responses.reduce(
    (products, response) => [...products, ...response.items],
    [...firstPage.items],
  );
}

export function getProductByName(name) {
  return apiRequest(`${endpoint}/search/${encodeURIComponent(name)}`);
}

export function createProduct(productData) {
  return apiRequest(endpoint, {
    method: "POST",
    body: JSON.stringify(productData),
  });
}

export function updateProduct(id, productData) {
  return apiRequest(`${endpoint}/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(productData),
  });
}

export function deleteProduct(id) {
  return apiRequest(`${endpoint}/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
