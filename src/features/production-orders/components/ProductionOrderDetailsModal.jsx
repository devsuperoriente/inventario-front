import Modal from "../../../components/ui/Modal.jsx";
import { getOrderDate } from "../utils/consolidateOrderDetails.js";

function getOrderLabel(order) {
  return order.numberOrder ?? `#${order.id}`;
}

function getResponsible(order) {
  const responsible = order.user ?? order.createdBy;
  if (typeof responsible === "string") return responsible;
  return (
    responsible?.profile?.name ??
    responsible?.name ??
    responsible?.username ??
    responsible?.email ??
    "—"
  );
}

function getOrderDetails(order) {
  return [
    ["Número de orden", getOrderLabel(order)],
    ["Estado", order.state?.name ?? order.stateName ?? "Sin estado"],
    ["Producto", order.product?.name ?? order.productName ?? "—"],
    ["Fecha", getOrderDate(order) || "—"],
    ["Cantidad programada", order.quantitySheduled ?? "—"],
    ["Cantidad producida", order.quantityProduced ?? "Sin registrar"],
    ["Responsable", getResponsible(order)],
    ["Observación", order.observation || "—"],
  ];
}

function ProductionOrderDetailsModal({ order, onClose }) {
  return (
    <Modal
      description={`Información de la orden de producción ${getOrderLabel(order)}.`}
      onClose={onClose}
      title="Detalle de orden de producción"
    >
      <dl className="production-order-detail-grid">
        {getOrderDetails(order).map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </Modal>
  );
}

export default ProductionOrderDetailsModal;
