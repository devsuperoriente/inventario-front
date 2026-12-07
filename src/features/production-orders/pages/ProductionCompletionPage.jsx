import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../../auth/useAuth.js";
import Toast from "../../../components/feedback/Toast.jsx";
import PageHeading from "../../../components/ui/PageHeading.jsx";
import DosingOrdersList from "../../dosing/components/DosingOrdersList.jsx";
import "../../dosing/styles.css";
import ProductionCompletionModal from "../components/ProductionCompletionModal.jsx";
import { getProductionOrders } from "../services/productionOrdersApi.js";

async function requestProductionOrders() {
  const result = await getProductionOrders();
  if (!Array.isArray(result)) {
    throw new TypeError(
      "El endpoint de órdenes de producción debe responder con una lista.",
    );
  }
  return result;
}

function ProductionCompletionPage() {
  const { canCompleteProductionOrders } = useAuth();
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
      console.error(
        "Error al cargar órdenes para finalizar producción:",
        requestError,
      );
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
          "Error al cargar órdenes para finalizar producción:",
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

  async function handleOrderCompleted() {
    const refreshed = await loadOrders();
    setSelectedOrder(null);
    setToast({
      type: refreshed ? "success" : "error",
      message: refreshed
        ? "Producción registrada y orden finalizada."
        : "La producción se registró, pero no se pudo actualizar la lista. Intenta actualizarla.",
    });
  }

  return (
    <>
      <PageHeading
        className="provider-page-heading"
        description="Registra la cantidad total realmente producida y finaliza cada orden en producción."
        eyebrow="PRODUCCIÓN"
        title="Finalizar producción"
      />

      <DosingOrdersList
        actionLabel="Registrar producción finalizada"
        error={error}
        loading={loading}
        onRetry={loadOrders}
        onViewMaterials={setSelectedOrder}
        orders={orders}
        showStateTabs={false}
        stateFilter="producción"
        stateFilterLabel="En producción"
        title="Órdenes en producción"
      />

      {selectedOrder && (
        <ProductionCompletionModal
          canComplete={canCompleteProductionOrders()}
          onClose={() => setSelectedOrder(null)}
          onCompleted={handleOrderCompleted}
          order={selectedOrder}
        />
      )}

      <Toast
        duration={4500}
        key={toast?.message ?? "empty-production-completion-toast"}
        message={toast?.message}
        onClose={() => setToast(null)}
        type={toast?.type ?? "success"}
      />
    </>
  );
}

export default ProductionCompletionPage;
