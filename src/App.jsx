import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { BookOpen,Boxes,ClipboardList,Factory, FlaskConical, Package, PackageCheck, Settings, ShoppingCart, Tags, UserRound, UsersRound,} from "lucide-react";
import AppLayout from "./layouts/AppLayout.jsx";
import LoginPage from "./auth/LoginPage.jsx";
import LogoutConfirmationModal from "./auth/LogoutConfirmationModal.jsx";
import { useAuth } from "./auth/useAuth.js";
import Toast from "./components/feedback/Toast.jsx";
import InventoryPage from "./features/inventory/pages/InventoryPage.jsx";
import ModulePlaceholderPage from "./features/shared/ModulePlaceholderPage.jsx";
import ProviderPage from "./features/providers/pages/ProviderPage.jsx";
import ClientPage from "./features/clients/pages/ClientPage.jsx";
import OrdersPage from "./features/orders/pages/OrdersPage.jsx";
import ProductsPage from "./features/products/pages/ProductsPage.jsx";
import BatchesPage from "./features/batches/pages/BatchesPage.jsx";
import RecipesPage from "./features/recipes/pages/RecipesPage.jsx";
import ProductionOrdersPage from "./features/production-orders/pages/ProductionOrdersPage.jsx";
import ProductionOrderStatesPage from "./features/production-orders/pages/ProductionOrderStatesPage.jsx";
import ProductionCompletionPage from "./features/production-orders/pages/ProductionCompletionPage.jsx";
import DosingPage from "./features/dosing/pages/DosingPage.jsx";
import ConfigurationPage from "./features/configuration/pages/ConfigurationPage.jsx";
import UsersPage from "./features/users/pages/UsersPage.jsx";

const FinishedBatchesPage = lazy(
  () => import("./features/finished-batches/pages/FinishedBatchesPage.jsx"),
);

const catalogFeatureIds = [
  "measurement-units",
  "categories",
  "order-states",
  "types-movement",
];

const modules = [
  { id: "inventory", path: "/inventario", label: "Inventario", icon: Boxes },
  { id: "production-orders",  path: "/ordenes-produccion", label: "Ordenes de produccion", icon: ClipboardList,  },
  { id: "dispatch",  path: "/dosificacion", label: "Dosificación",   icon: FlaskConical,  },
  { id: "order-progress", path: "/estados-ordenes", label: "Estados de órdenes",  icon: ClipboardList,  },
  { id: "production-completion",  path: "/finalizar-produccion", label: "Finalizar producción",  icon: ClipboardList,  },
  { id: "finished-batches", path: "/lotes-terminados", label: "Inventario de producto terminado", icon: PackageCheck },
  { id: "products", path: "/productos", label: "Productos", icon: Package },
  { id: "batches", path: "/lotes", label: "Lotes", icon: Tags },
  { id: "providers",  path: "/proveedores", label: "Proveedores", icon: Factory, },
  { id: "clients", path: "/clientes", label: "Clientes", icon: UsersRound },
  { id: "orders",  path: "/pedidos",  label: "Pedidos de clientes", icon: ShoppingCart,  },
  { id: "recipes", path: "/recetas", label: "Recetas", icon: BookOpen },
  { id: "configuration",  path: "/configuracion", label: "Configuración",  icon: Settings, },
  { id: "users", path: "/usuarios", label: "Usuarios", icon: UserRound },
];

const moduleDescriptions = {
  inventory:
    "Consulta las existencias actuales por lote y el historial de movimientos de inventario.",
  clients: "Administra los clientes y sus datos de contacto.",
  dispatch:
    "Revisa las materias primas de las órdenes en dosificación paso a paso y despáchalas a producción.",
  "order-progress":
    "Consulta las órdenes de producción agrupadas por su estado actual.",
  "production-completion":
    "Registra la cantidad producida y finaliza órdenes que están en producción.",
  "finished-batches":
    "Consulta lotes terminados y registra la producción finalizada de una orden.",
  products:
    "Administra productos relacionados con una categoria y una unidad de medida.",
  batches: "Registra y consulta lotes asociados a productos y proveedores.",
  orders:
    "Registra pedidos por número y fecha, y agrega en cada uno sus productos y cantidades.",
  recipes:
    "Consulta las recetas y las cantidades de insumos necesarias para producir.",
  "production-orders":
    "Revisa las ordenes, calcula insumos y registra su consumo durante la dosificacion.",
  configuration:
    "Administra los catálogos de inventario y la conexión con SIESA.",
  users: "Crea usuarios y asigna roles de acceso.",
};

function App() {
  const { user, logout, canAccessFeature, isLoading, authError } = useAuth();
  const [activeModule, setActiveModule] = useState(
    () =>
      modules.find((module) => module.path === window.location.pathname)?.id ??
      "dashboard",
  );
  const [logoutError, setLogoutError] = useState("");
  const [isLogoutConfirmationOpen, setIsLogoutConfirmationOpen] =
    useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [toast, setToast] = useState(null);
  const dismissToast = useCallback(() => setToast(null), []);
  const accessibleCatalogs = catalogFeatureIds.filter((catalog) =>
    canAccessFeature(catalog),
  );
  const canManageSiesa = canAccessFeature("siesa:manage");
  const availableModules = modules.filter((module) =>
    module.id === "configuration"
      ? accessibleCatalogs.length > 0 || canManageSiesa
      : canAccessFeature(module.id),
  );
  const visibleModule = availableModules.find(
    (module) => module.id === activeModule,
  );
  const selectedModule = visibleModule ?? availableModules[0];

  useEffect(() => {
    function handlePopState() {
      const module = modules.find(
        (candidate) => candidate.path === window.location.pathname,
      );
      setActiveModule(module?.id ?? "dashboard");
    }

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    if (isLoading || !user || !selectedModule) return;
    if (window.location.pathname !== selectedModule.path) {
      window.history.replaceState(null, "", selectedModule.path);
    }
  }, [isLoading, selectedModule, user]);

  function handleModuleChange(moduleId) {
    const module = modules.find((candidate) => candidate.id === moduleId);
    if (!module) return;

    if (window.location.pathname !== module.path) {
      window.history.pushState(null, "", module.path);
    }
    setActiveModule(module.id);
  }

  function requestLogout() {
    setLogoutError("");
    setIsLogoutConfirmationOpen(true);
  }

  function cancelLogout() {
    if (isLoggingOut) return;
    setLogoutError("");
    setIsLogoutConfirmationOpen(false);
  }

  async function confirmLogout() {
    if (isLoggingOut) return;

    setIsLoggingOut(true);
    setLogoutError("");
    try {
      await logout();
      setIsLogoutConfirmationOpen(false);
      setToast({ message: "Has salido con éxito.", type: "success" });
    } catch (error) {
      setLogoutError(error.message || "No fue posible cerrar la sesión.");
    } finally {
      setIsLoggingOut(false);
    }
  }

  if (isLoading) {
    return <output className="auth-loading">Verificando sesión...</output>;
  }

  function renderPage() {
    //if (selectedModule.id === 'dashboard') return <DashboardPage />
    if (selectedModule.id === "inventory") return <InventoryPage />;
    if (selectedModule.id === "configuration") {
      return (
        <ConfigurationPage
          canManageSiesa={canManageSiesa}
          catalogs={accessibleCatalogs}
        />
      );
    }
    if (selectedModule.id === "users") return <UsersPage />;
    if (selectedModule.id === "products") return <ProductsPage />;
    if (selectedModule.id === "batches") return <BatchesPage />;
    if (selectedModule.id === "recipes") return <RecipesPage />;
    if (selectedModule.id === "providers") return <ProviderPage />;
    if (selectedModule.id === "clients") return <ClientPage />;
    if (selectedModule.id === "orders") return <OrdersPage />;
    if (selectedModule.id === "production-orders")
      return <ProductionOrdersPage />;
    if (selectedModule.id === "dispatch") return <DosingPage />;
    if (selectedModule.id === "order-progress")
      return <ProductionOrderStatesPage />;
    if (selectedModule.id === "production-completion")
      return <ProductionCompletionPage />;
    if (selectedModule.id === "finished-batches")
      return (
        <Suspense
          fallback={
            <output className="feature-loading">
              Cargando inventario de producto terminado...
            </output>
          }
        >
          <FinishedBatchesPage />
        </Suspense>
      );
    return (
      <ModulePlaceholderPage
        title={selectedModule.label}
        description={moduleDescriptions[selectedModule.id]}
      />
    );
  }

  let content;

  if (!user) {
    content = <LoginPage connectionError={authError} />;
  } else if (availableModules.length === 0) {
    content = (
      <div className="no-feature-access">
        <div>
          <p className="eyebrow">ACCESO RESTRINGIDO</p>
          <h1>No tienes funcionalidades asignadas</h1>
          <p>Solicita al administrador que asigne permisos a tu usuario.</p>
          <button
            className="btn-secondary"
            type="button"
            onClick={requestLogout}
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    );
  } else {
    content = (
      <AppLayout
        modules={availableModules}
        activeModule={selectedModule.id}
        onModuleChange={handleModuleChange}
        user={user}
        onLogout={requestLogout}
      >
        {renderPage()}
      </AppLayout>
    );
  }

  return (
    <>
      {content}
      {user && isLogoutConfirmationOpen && (
        <LogoutConfirmationModal
          error={logoutError}
          isLoggingOut={isLoggingOut}
          onCancel={cancelLogout}
          onConfirm={confirmLogout}
        />
      )}
      <Toast
        key={toast?.message ?? "empty-logout-toast"}
        message={toast?.message}
        onClose={dismissToast}
        type={toast?.type ?? "success"}
      />
    </>
  );
}

export default App;
