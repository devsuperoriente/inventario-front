import { useCallback, useState } from "react";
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
import DosingPage from "./features/dosing/pages/DosingPage.jsx";
import ConfigurationPage from "./features/configuration/pages/ConfigurationPage.jsx";
import UsersPage from "./features/users/pages/UsersPage.jsx";

const catalogFeatureIds = [
  "measurement-units",
  "categories",
  "order-states",
  "types-movement",
];

const modules = [
  //{ id: 'dashboard', label: 'Resumen', icon: 'R' },
  { id: "inventory", label: "Inventario", icon: "I" },
  { id: "dispatch", label: "Dosificación", icon: "D" },
  { id: "products", label: "Productos", icon: "P" },
  { id: "batches", label: "Lotes", icon: "L" },
  { id: "providers", label: "Proveedores", icon: "P" },
  { id: "clients", label: "Clientes", icon: "C" },
  { id: "orders", label: "Pedidos de clientes", icon: "P" },
  { id: "recipes", label: "Recetas", icon: "F" },
  { id: "production-orders", label: "Ordenes de produccion", icon: "O" },
  { id: "configuration", label: "Configuración", icon: "C" },
  { id: "users", label: "Usuarios", icon: "U" },
];

const moduleDescriptions = {
  //providers: 'Administra los proveedores de materias primas y sus datos de contacto.',
  inventory:
    "Consulta las existencias actuales por lote y el historial de movimientos de inventario.",
  clients: "Administra los clientes y sus datos de contacto.",
  dispatch:
    "Consulta los insumos requeridos y registra la dosificación de las órdenes de producción.",
  products:
    "Administra productos relacionados con una categoria y una unidad de medida.",
  batches: "Registra y consulta lotes asociados a productos y proveedores.",
  orders:
    "Registra pedidos por número y fecha, y agrega en cada uno sus productos y cantidades.",
  recipes:
    "Consulta las recetas y las cantidades de insumos necesarias para producir.",
  "production-orders":
    "Revisa las ordenes, calcula insumos y registra su consumo durante la dosificacion.",
  configuration: "Administra los catálogos de inventario y producción.",
  users: "Crea usuarios y asigna roles de acceso.",
};

function App() {
  const { user, logout, canAccessFeature, isLoading, authError } = useAuth();
  const [activeModule, setActiveModule] = useState("dashboard");
  const [logoutError, setLogoutError] = useState("");
  const [isLogoutConfirmationOpen, setIsLogoutConfirmationOpen] =
    useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [toast, setToast] = useState(null);
  const dismissToast = useCallback(() => setToast(null), []);
  const accessibleCatalogs = catalogFeatureIds.filter(canAccessFeature);
  const availableModules = modules.filter((module) =>
    module.id === "configuration"
      ? accessibleCatalogs.length > 0
      : canAccessFeature(module.id),
  );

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

  const visibleModule = availableModules.find(
    (module) => module.id === activeModule,
  );
  const selectedModule = visibleModule ?? availableModules[0];

  function renderPage() {
    //if (selectedModule.id === 'dashboard') return <DashboardPage />
    if (selectedModule.id === "inventory") return <InventoryPage />;
    if (selectedModule.id === "configuration") {
      return <ConfigurationPage catalogs={accessibleCatalogs} />;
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
        onModuleChange={setActiveModule}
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
