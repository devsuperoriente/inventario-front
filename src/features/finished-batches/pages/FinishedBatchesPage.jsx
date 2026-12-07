import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "../../../auth/useAuth.js";
import EmptyState from "../../../components/feedback/EmptyState.jsx";
import Toast from "../../../components/feedback/Toast.jsx";
import PageHeading from "../../../components/ui/PageHeading.jsx";
import { getProductionOrders } from "../../production-orders/services/productionOrdersApi.js";
import {
  isOrderInProductionState,
  normalizeProductionOrderStateName,
} from "../../production-orders/utils/productionOrderStates.js";
import DeleteFinishedBatchModal from "../components/DeleteFinishedBatchModal.jsx";
import FinishedBatchDetailsModal from "../components/FinishedBatchDetailsModal.jsx";
import FinishedBatchForm from "../components/FinishedBatchForm.jsx";
import FinishedBatchTable from "../components/FinishedBatchTable.jsx";
import {
  createFinishedBatch,
  deleteFinishedBatch,
  getFinishedBatches,
  updateFinishedBatch,
} from "../services/finishedBatchesApi.js";

async function requestFinishedBatches() {
  const result = await getFinishedBatches();
  if (!Array.isArray(result)) {
    throw new TypeError(
      "El endpoint de lotes terminados debe responder con una lista.",
    );
  }
  return result;
}

async function requestProductionOrders() {
  const result = await getProductionOrders();
  if (!Array.isArray(result)) {
    throw new TypeError(
      "El endpoint de órdenes de producción debe responder con una lista.",
    );
  }
  return result;
}

function getProductionOrderId(batch) {
  return batch.productionOrderId ?? batch.productionOrder?.id;
}

function getProductionOrderLabel(order) {
  return order.numberOrder ?? `#${order.id}`;
}

function FinishedBatchesPage() {
  const { hasPermission } = useAuth();
  const canRead = hasPermission("finished-batches:read");
  const canCreate = hasPermission("finished-batches:create");
  const canUpdate = hasPermission("finished-batches:update");
  const canDelete = hasPermission("finished-batches:delete");

  const [batches, setBatches] = useState([]);
  const [orders, setOrders] = useState([]);
  const [listLoading, setListLoading] = useState(canRead);
  const [ordersLoading, setOrdersLoading] = useState(canCreate);
  const [listError, setListError] = useState("");
  const [ordersError, setOrdersError] = useState("");
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingBatch, setEditingBatch] = useState(null);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [viewingBatch, setViewingBatch] = useState(null);
  const [batchToDelete, setBatchToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!canRead) return undefined;

    let isCurrent = true;
    requestFinishedBatches()
      .then((result) => {
        if (isCurrent) {
          setBatches(result);
          setListError("");
        }
      })
      .catch((error) => {
        console.error("Error al cargar lotes terminados:", error);
        if (isCurrent) setListError(error.message);
      })
      .finally(() => {
        if (isCurrent) setListLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [canRead]);

  useEffect(() => {
    if (!canCreate) return undefined;

    let isCurrent = true;
    requestProductionOrders()
      .then((result) => {
        if (isCurrent) {
          setOrders(result);
          setOrdersError("");
        }
      })
      .catch((error) => {
        console.error(
          "Error al cargar órdenes para registrar lotes terminados:",
          error,
        );
        if (isCurrent) setOrdersError(error.message);
      })
      .finally(() => {
        if (isCurrent) setOrdersLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [canCreate]);

  const refreshFinishedBatches = useCallback(async () => {
    if (!canRead) {
      return {
        ok: false,
        error: new Error("No tienes permiso para consultar lotes terminados."),
      };
    }

    setListLoading(true);
    setListError("");
    try {
      const result = await requestFinishedBatches();
      setBatches(result);
      return { ok: true, batches: result };
    } catch (error) {
      console.error("Error al actualizar lotes terminados:", error);
      setListError(error.message);
      return { ok: false, error };
    } finally {
      setListLoading(false);
    }
  }, [canRead]);

  const refreshProductionOrders = useCallback(async () => {
    if (!canCreate) {
      return {
        ok: false,
        error: new Error(
          "No tienes permiso para cargar órdenes de producción.",
        ),
      };
    }

    setOrdersLoading(true);
    setOrdersError("");
    try {
      const result = await requestProductionOrders();
      setOrders(result);
      return { ok: true };
    } catch (error) {
      console.error("Error al actualizar órdenes de producción:", error);
      setOrdersError(error.message);
      return { ok: false, error };
    } finally {
      setOrdersLoading(false);
    }
  }, [canCreate]);

  const productionOrders = useMemo(
    () =>
      orders.filter((order) => {
        const stateName = normalizeProductionOrderStateName(
          order.state?.name ?? order.stateName,
        );
        return (
          isOrderInProductionState(order, [], "producción") &&
          !stateName.includes("preproduccion") &&
          !stateName.includes("finaliz") &&
          !stateName.includes("terminad")
        );
      }),
    [orders],
  );
  const filteredBatches = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return batches.filter((batch) => {
      const productionOrder =
        batch.productionOrder?.numberOrder ??
        batch.productionOrderNumber ??
        getProductionOrderId(batch);
      const values = [
        batch.codeBatch,
        batch.product?.name,
        batch.productName,
        productionOrder,
        batch.quantityProduced,
        batch.observation,
      ];

      return values.some((value) =>
        String(value ?? "")
          .toLocaleLowerCase()
          .includes(query),
      );
    });
  }, [batches, search]);

  function openCreateForm() {
    setEditingBatch(null);
    setFormError("");
    setFormOpen(true);
  }

  function handleEditBatch(batch) {
    setViewingBatch(null);
    setEditingBatch(batch);
    setFormError("");
    setFormOpen(true);
  }

  async function handleSaveBatch(payload) {
    setSaving(true);
    setFormError("");
    setToast(null);

    try {
      if (editingBatch) {
        const updatedBatch = await updateFinishedBatch(
          editingBatch.id,
          payload,
        );
        setFormOpen(false);
        setEditingBatch(null);

        const refreshResult = canRead
          ? await refreshFinishedBatches()
          : { ok: true };
        const codeBatch =
          updatedBatch?.codeBatch ?? editingBatch.codeBatch ?? "lote";
        setToast({
          type: refreshResult.ok ? "success" : "warning",
          message: refreshResult.ok
            ? `El lote ${codeBatch} se actualizó correctamente.`
            : `El lote ${codeBatch} se actualizó, pero no se pudo refrescar la lista: ${refreshResult.error.message}`,
        });
        return;
      }

      const createdBatch = await createFinishedBatch(payload);
      setFormOpen(false);
      setEditingBatch(null);
      setSearch("");
      const [listResult, ordersResult] = await Promise.all([
        canRead ? refreshFinishedBatches() : Promise.resolve({ ok: true }),
        refreshProductionOrders(),
      ]);
      const generatedBatch =
        (createdBatch &&
        typeof createdBatch === "object" &&
        createdBatch.codeBatch != null
          ? createdBatch
          : null) ??
        listResult.batches?.find(
          (batch) =>
            String(getProductionOrderId(batch)) ===
            String(payload.productionOrderId),
        );
      const codeBatch = generatedBatch?.codeBatch;
      const selectedOrder = orders.find(
        (order) => String(order.id) === String(payload.productionOrderId),
      );
      const orderLabel = selectedOrder
        ? getProductionOrderLabel(selectedOrder)
        : `#${payload.productionOrderId}`;
      const confirmationMessage = codeBatch
        ? `Se generó el lote ${codeBatch}. La orden ${orderLabel} quedó finalizada.`
        : `El lote se registró y la orden ${orderLabel} quedó finalizada, pero no se recibió el código del lote.`;
      const refreshMessages = [
        !listResult.ok &&
          `No se pudo actualizar la lista: ${listResult.error.message}`,
        !ordersResult.ok &&
          `No se pudo actualizar las órdenes: ${ordersResult.error.message}`,
      ].filter(Boolean);

      setToast({
        type:
          codeBatch && listResult.ok && ordersResult.ok ? "success" : "warning",
        message: [confirmationMessage, ...refreshMessages].join(" "),
      });
    } catch (error) {
      console.error("Error al guardar el lote terminado:", error);
      setFormError(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteBatch() {
    if (!batchToDelete) return;

    const batch = batchToDelete;
    setDeletingId(batch.id);
    setDeleteError("");
    setToast(null);

    try {
      await deleteFinishedBatch(batch.id);
      setBatchToDelete(null);
      const refreshResult = canRead
        ? await refreshFinishedBatches()
        : { ok: true };
      setToast({
        type: refreshResult.ok ? "success" : "warning",
        message: refreshResult.ok
          ? `El lote ${batch.codeBatch} se eliminó correctamente.`
          : `El lote se eliminó, pero no se pudo refrescar la lista: ${refreshResult.error.message}`,
      });
    } catch (error) {
      console.error("Error al eliminar lote terminado:", error);
      const message = `No se pudo eliminar el lote ${batch.codeBatch}: ${error.message}`;
      setDeleteError(message);
      setToast({ type: "warning", message });
    } finally {
      setDeletingId(null);
    }
  }

  const createDisabled =
    !canCreate ||
    ordersLoading ||
    Boolean(ordersError) ||
    productionOrders.length === 0;
  const panelContent = !canRead ? (
    <p className="finished-batches-no-read" role="status">
      No tienes permiso para consultar lotes terminados. Puedes registrar
      producción si tienes el permiso correspondiente.
    </p>
  ) : listError ? (
    <div className="feature-load-error" role="alert">
      <p>No se pudieron cargar los lotes terminados: {listError}</p>
      <button
        className="btn-secondary"
        disabled={listLoading}
        onClick={refreshFinishedBatches}
        type="button"
      >
        {listLoading ? "Actualizando..." : "Reintentar"}
      </button>
    </div>
  ) : listLoading && batches.length === 0 ? (
    <output aria-live="polite" className="feature-loading">
      Cargando lotes terminados...
    </output>
  ) : batches.length === 0 ? (
    <EmptyState
      title="Aún no hay lotes de producto terminado"
      description="Registra la producción de una orden para crear el primer lote."
    />
  ) : (
    <>
      <div className="inventory-filters finished-batches-filters">
        <label className="search-field">
          <span className="sr-only">
            Buscar por lote, producto u orden de producción
          </span>
          <span aria-hidden="true">Buscar</span>
          <input
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Lote, producto u orden"
            type="search"
            value={search}
          />
        </label>
      </div>
      {filteredBatches.length === 0 ? (
        <EmptyState
          title="No se encontraron lotes"
          description="Prueba con otro lote, producto u orden de producción."
        />
      ) : (
        <FinishedBatchTable
          batches={filteredBatches}
          canDelete={canDelete}
          deletingId={deletingId}
          onDelete={setBatchToDelete}
          onView={setViewingBatch}
        />
      )}
    </>
  );

  return (
    <>
      <PageHeading
        className="provider-page-heading"
        description="Consulta los lotes producidos y registra la finalización de órdenes de producción."
        eyebrow="INVENTARIO"
        title="Inventario de producto terminado"
      />

      <section className="panel provider-panel finished-batches-panel">
        <div className="panel-heading provider-panel-heading">
          <div>
            <h2>Lotes de producto terminado</h2>
            <p>
              {canRead
                ? `${filteredBatches.length} de ${batches.length} lotes`
                : "Consulta y registro según los permisos asignados"}
            </p>
          </div>
          {canCreate && (
            <button
              className="btn-primary"
              disabled={createDisabled}
              onClick={openCreateForm}
              type="button"
            >
              + Registrar producción
            </button>
          )}
        </div>

        {canCreate && ordersError && (
          <div className="feature-load-error" role="alert">
            <p>
              No se pudieron cargar las órdenes de producción: {ordersError}
            </p>
            <button
              className="btn-secondary"
              disabled={ordersLoading}
              onClick={refreshProductionOrders}
              type="button"
            >
              {ordersLoading ? "Cargando..." : "Reintentar"}
            </button>
          </div>
        )}
        {canCreate &&
          !ordersLoading &&
          !ordersError &&
          productionOrders.length === 0 && (
            <p className="finished-batch-form-hint">
              No hay órdenes en producción disponibles para finalizar.
            </p>
          )}
        {panelContent}
        {canRead && listLoading && batches.length > 0 && (
          <output
            aria-live="polite"
            className="finished-batches-refresh-status"
          >
            Actualizando lotes...
          </output>
        )}
      </section>

      {formOpen && (
        <FinishedBatchForm
          error={formError}
          initialBatch={editingBatch}
          key={editingBatch?.id ?? "new-finished-batch"}
          onCancel={() => {
            setFormOpen(false);
            setEditingBatch(null);
            setFormError("");
          }}
          onClearError={() => setFormError("")}
          onSubmit={handleSaveBatch}
          orders={productionOrders}
          ordersLoading={ordersLoading}
          submitting={saving}
        />
      )}

      {viewingBatch && (
        <FinishedBatchDetailsModal
          batch={viewingBatch}
          canUpdate={canUpdate}
          key={viewingBatch.id}
          onClose={() => setViewingBatch(null)}
          onEdit={handleEditBatch}
        />
      )}

      {batchToDelete && (
        <DeleteFinishedBatchModal
          batch={batchToDelete}
          deleting={deletingId === batchToDelete.id}
          error={deleteError}
          onCancel={() => {
            if (deletingId === null) {
              setBatchToDelete(null);
              setDeleteError("");
            }
          }}
          onConfirm={handleDeleteBatch}
        />
      )}

      <Toast
        duration={5000}
        key={toast?.message ?? "empty-finished-batches-toast"}
        message={toast?.message}
        onClose={() => setToast(null)}
        type={toast?.type ?? "success"}
      />
    </>
  );
}

export default FinishedBatchesPage;
