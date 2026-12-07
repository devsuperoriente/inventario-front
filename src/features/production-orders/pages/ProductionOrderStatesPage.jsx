import { useEffect, useState } from "react";
import PageHeading from "../../../components/ui/PageHeading.jsx";
import "../../dosing/styles.css";
import DosingOrdersList from "../../dosing/components/DosingOrdersList.jsx";
import ProductionOrderDetailsModal from "../components/ProductionOrderDetailsModal.jsx";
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

function ProductionOrderStatesPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);

  async function loadOrders() {
    setLoading(true);
    setError("");
    try {
      setOrders(await requestProductionOrders());
    } catch (requestError) {
      console.error("Error al consultar estados de órdenes:", requestError);
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let isCurrent = true;
    requestProductionOrders()
      .then((result) => {
        if (isCurrent) setOrders(result);
      })
      .catch((requestError) => {
        console.error("Error al consultar estados de órdenes:", requestError);
        if (isCurrent) setError(requestError.message);
      })
      .finally(() => {
        if (isCurrent) setLoading(false);
      });
    return () => {
      isCurrent = false;
    };
  }, []);

  return (
    <>
      <PageHeading
        className="provider-page-heading"
        description="Consulta todas las órdenes de producción agrupadas por su estado actual. La dosificación y el despacho se realizan en el módulo Dosificación."
        eyebrow="PRODUCCIÓN"
        title="Estados de órdenes"
      />

      <DosingOrdersList
        error={error}
        loading={loading}
        onRetry={loadOrders}
        onViewDetails={setSelectedOrder}
        orders={orders}
        showOrderDetails
        showOrderActions={false}
        title="Órdenes por estado"
      />

      {selectedOrder && (
        <ProductionOrderDetailsModal
          onClose={() => setSelectedOrder(null)}
          order={selectedOrder}
        />
      )}
    </>
  );
}

export default ProductionOrderStatesPage;
