const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";
const AUTH_REFRESH_PATH = "/auth/refresh";
const AUTH_SESSION_HINT_KEY = "pancontrol:auth-session";
let refreshPromise = null;

export function hasAuthSessionHint() {
  return window.localStorage.getItem(AUTH_SESSION_HINT_KEY) === "1";
}

export function markAuthSession() {
  window.localStorage.setItem(AUTH_SESSION_HINT_KEY, "1");
}

export function clearAuthSessionHint() {
  window.localStorage.removeItem(AUTH_SESSION_HINT_KEY);
}

async function sendRequest(path, options) {
  const isMultipartBody = options.body instanceof FormData;
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      credentials: "include",
      headers: {
        ...(options.body && !isMultipartBody
          ? { "Content-Type": "application/json" }
          : {}),
        ...options.headers,
      },
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        `No se pudo conectar con el backend en ${API_BASE_URL}. Verifica que esté iniciado y que CORS permita este frontend.`,
        { cause: error },
      );
    }
    throw error;
  }

  // --- INICIO DE LA MODIFICACIÓN ---
  if (!response.ok) {
    let errorMessage = `Error de API (${response.status}): ${response.statusText || "Error en la solicitud"}`;
    let errorData = null;

    try {
      // Intentar leer el JSON de error que envía el backend (NestJS/Express)
      errorData = await response.json();

      // Si el backend envía un "message", lo usamos
      if (errorData?.message) {
        // A veces el backend puede enviar un arreglo de mensajes (ej: validaciones de DTOs)
        errorMessage = Array.isArray(errorData.message)
          ? errorData.message.join(", ")
          : errorData.message;
      }
    } catch (parseError) {
      // Si la respuesta no era JSON, fallará silenciosamente y conservaremos el mensaje por defecto
    }

    const error = new Error(errorMessage);
    error.status = response.status;
    error.data = errorData; // Guardamos toda la respuesta original por si la necesitas
    throw error;
  }
  // --- FIN DE LA MODIFICACIÓN ---

  if (response.status === 204) return null;

  return response.json();
}

function dispatchAuthEvent(name, detail) {
  window.dispatchEvent(new CustomEvent(name, { detail }));
}

export async function refreshAuthSession() {
  if (!hasAuthSessionHint()) return null;

  if (!refreshPromise) {
    refreshPromise = sendRequest(AUTH_REFRESH_PATH, { method: "POST" })
      .then((session) => {
        dispatchAuthEvent("pancontrol:auth-refreshed", session);
        return session;
      })
      .catch((error) => {
        if (error.status === 401 || error.status === 403) {
          clearAuthSessionHint();
          dispatchAuthEvent("pancontrol:auth-expired");
          return null;
        }
        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export async function apiRequest(path, options = {}) {
  try {
    return await sendRequest(path, options);
  } catch (requestError) {
    const isAuthEndpoint = path.startsWith("/auth/");
    if (requestError.status !== 401 || isAuthEndpoint) throw requestError;

    try {
      const session = await refreshAuthSession();
      if (!session) throw requestError;
    } catch (refreshError) {
      if (refreshError === requestError) throw requestError;
      if (refreshError.status === 401 || refreshError.status === 403) {
        clearAuthSessionHint();
        dispatchAuthEvent("pancontrol:auth-expired");
      }
      throw requestError;
    }

    return sendRequest(path, options);
  }
}
