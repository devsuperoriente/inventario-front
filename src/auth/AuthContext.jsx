import { useEffect, useMemo, useState } from "react";
import {
  apiRequest,
  clearAuthSessionHint,
  markAuthSession,
  refreshAuthSession,
} from "../services/apiClient.js";
import { AuthContext } from "./authContext.js";

const featurePermissionNamespaces = {
  inventory: "movimientos-inventario",
  "production-orders": "ordenes-produccion",
  "finished-batches": "lotes-terminados",
  products: "productos",
  batches: "lotes",
  orders: "pedidos",
  recipes: "recetas",
  "siesa:manage": "siesa",
};
const crudActions = ["read", "create", "update", "delete"];
const legacyCrudFeatures = new Set([
  "movimientos-inventario",
  "ordenes-produccion",
  "lotes",
  "pedidos",
  "productos",
  "materia-prima",
  "detalle-receta",
  "detalle-pedidos",
  "recetas",
  "siesa",
  "lotes-terminados",
]);

function hasCrudPermission(permissions, namespace) {
  return crudActions.some((action) =>
    permissions.includes(`${namespace}:${action}`),
  );
}

function canAccessFeature(session, featureId) {
  const permissions = session?.permissions ?? [];

  if (isAdministrator(session) || permissions.includes("*")) return true;

  const permissionNamespace = featurePermissionNamespaces[featureId];
  if (
    permissionNamespace &&
    hasCrudPermission(permissions, permissionNamespace)
  ) {
    return true;
  }

  if (
    legacyCrudFeatures.has(featureId) &&
    hasCrudPermission(permissions, featureId)
  ) {
    return true;
  }

  return permissions.includes(featureId);
}

function parseSession(response) {
  // Si tu backend al refrescar manda el usuario plano o dentro de 'user'
  const userData = response?.user || response;
  const username = userData?.username || userData?.name;

  // Extraemos los permisos de donde vengan
  const permissions = response?.permissions || userData?.permissions || [];

  if (
    !userData ||
    typeof username !== "string" ||
    username.length === 0 ||
    !Array.isArray(permissions) ||
    !permissions.every((permission) => typeof permission === "string")
  ) {
    throw new Error(
      "La respuesta de autenticación no tiene el formato esperado.",
    );
  }

  return {
    user: {
      ...userData,
      name: username,
      permissions: permissions,
    },
    permissions: permissions,
  };
}

function isAdministrator(session) {
  const role = session?.user?.role;
  const roleName = typeof role === "string" ? role : role?.name;
  const normalizedRole = String(roleName ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLocaleLowerCase();

  return (
    normalizedRole === "admin" ||
    normalizedRole === "administrador" ||
    session?.permissions?.includes("admin")
  );
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    let isMounted = true;

    function handleRefreshed(event) {
      try {
        setSession(parseSession(event.detail));
        setAuthError("");
      } catch (error) {
        setSession(null);
        setAuthError(error.message);
      }
    }

    function handleExpired() {
      setSession(null);
    }

    window.addEventListener("pancontrol:auth-refreshed", handleRefreshed);
    window.addEventListener("pancontrol:auth-expired", handleExpired);

    refreshAuthSession()
      .then((response) => {
        if (!isMounted) return;
        if (!response) {
          setSession(null);
          setAuthError("");
          return;
        }
        setSession(parseSession(response));
      })
      .catch((error) => {
        if (isMounted && error.status !== 401 && error.status !== 403) {
          setAuthError(error.message || "No fue posible renovar la sesión.");
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
      window.removeEventListener("pancontrol:auth-refreshed", handleRefreshed);
      window.removeEventListener("pancontrol:auth-expired", handleExpired);
    };
  }, []);

  async function login(credentials) {
    const response = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
    const nextSession = parseSession(response);
    markAuthSession();
    setAuthError("");
    setSession(nextSession);
  }

  async function logout() {
    await apiRequest("/auth/logout", { method: "POST" });
    clearAuthSessionHint();
    setSession(null);
  }

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      permissions: session?.permissions ?? [],
      isLoading,
      authError,
      login,
      logout,
      hasPermission: (permissionName) => {
        const permissions = session?.permissions ?? [];
        if (isAdministrator(session) || permissions.includes("*")) return true;
        return permissions.includes(permissionName);
      },
      canAccessFeature: (featureId) => canAccessFeature(session, featureId),
      canConsumeProductionOrders: () => {
        const permissions = session?.permissions ?? [];
        return (
          isAdministrator(session) ||
          permissions.includes("*") ||
          permissions.includes("production-orders:consume")
        );
      },
      canCompleteProductionOrders: () => {
        const permissions = session?.permissions ?? [];
        return (
          isAdministrator(session) ||
          permissions.includes("*") ||
          permissions.includes("production-orders:update")
        );
      },
    }),
    [session, isLoading, authError],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
