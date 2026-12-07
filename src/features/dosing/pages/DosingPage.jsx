import { useCallback, useEffect, useState } from "react";
import Toast from "../../../components/feedback/Toast.jsx";
import PageHeading from "../../../components/ui/PageHeading.jsx";
import { useAuth } from "../../../auth/useAuth.js";
import "../styles.css";
import RawMaterialProgressModal from "../components/RawMaterialProgressModal.jsx";
import { getProductionOrders } from "../../production-orders/services/productionOrdersApi.js";
import DosingOrdersList from "../components/DosingOrdersList.jsx";

async function requestProductionOrders() {
  const result = await getProductionOrders();
  if (!Array.isArray(result)) {
    throw new TypeError(
      "El endpoint de órdenes de producción debe responder con una lista.",
    );
  }
  return result;
}

function DosingPage() {
  const { canConsumeProductionOrders } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [toast, setToast] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setOrders(await requestProductionOrders());
      return true;
    } catch (requestError) {
      console.error("Error al cargar órdenes para dosificación:", requestError);
      setError(requestError.message);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isCurrent = true;
    requestProductionOrders()
      .then((result) => {
        if (isCurrent) setOrders(result);
      })
      .catch((requestError) => {
        console.error(
          "Error al cargar órdenes para dosificación:",
          requestError,
        );
        if (isCurrent) setError(requestError.message);
      })
      .finally(() => {
        if (isCurrent) setLoading(false);
      });
    return () => {
      isCurrent = false;
    };
  }, []);

  async function handleOrderDispatched() {
    const refreshed = await loadOrders();
    setSelectedOrder(null);
    setToast({
      type: refreshed ? "success" : "error",
      message: refreshed
        ? "Orden despachada a producción y estado actualizado."
        : "La orden se despachó, pero no se pudo actualizar la lista. Intenta actualizarla.",
    });
  }

  return (
    <>
      <PageHeading
        className="provider-page-heading"
        description="Revisa las materias primas de cada orden en dosificación paso a paso y despáchala a producción."
        eyebrow="PRODUCCIÓN"
        title="Dosificación"
      />

      <DosingOrdersList
        error={error}
        loading={loading}
        onRetry={loadOrders}
        onViewMaterials={setSelectedOrder}
        orders={orders}
        showStateTabs={false}
        stateFilter="dosificación"
        title="Órdenes en dosificación"
      />

      {selectedOrder && (
        <RawMaterialProgressModal
          canDispatch={canConsumeProductionOrders()}
          onClose={() => setSelectedOrder(null)}
          onDispatched={handleOrderDispatched}
          order={selectedOrder}
        />
      )}

      <Toast
        duration={4500}
        key={toast?.message ?? "empty-dosing-toast"}
        message={toast?.message}
        onClose={() => setToast(null)}
        type={toast?.type ?? "success"}
      />
    </>
  );
}

export default DosingPage;
