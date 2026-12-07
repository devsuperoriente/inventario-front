import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "../../../auth/useAuth.js";
import BlockingOverlay from "../../../components/feedback/BlockingOverlay.jsx";
import EmptyState from "../../../components/feedback/EmptyState.jsx";
import Toast from "../../../components/feedback/Toast.jsx";
import PageHeading from "../../../components/ui/PageHeading.jsx";
import { getAllProducts } from "../../products/services/productsApi.js";
import { getAllProviders } from "../../providers/services/ProviderApi.js";
import BatchFilters from "../components/BatchFilters.jsx";
import BatchDetailsModal from "../components/BatchDetailsModal.jsx";
import BatchForm from "../components/BatchForm.jsx";
import BatchTable from "../components/BatchTable.jsx";
import DeleteBatchModal from "../components/DeleteBatchModal.jsx";
import {
  createBatch,
  deleteBatch,
  getBatches,
  updateBatch,
  uploadBatchImage,
} from "../services/batchesApi.js";

const BATCHES_PAGE_SIZE = 10;

function renderBatchContent({
  loadError,
  loading,
  products,
  providers,
  batches,
  filteredBatches,
  pageBatches,
  currentPage,
  lastPage,
  setPage,
  search,
  setSearch,
  setLoading,
  setLoadError,
  fetchData,
  deletingId,
  setViewingBatch,
  setBatchToDelete,
  setDeleteError,
  openEditForm,
  canRead,
  canCreate,
  canUpdate,
  canDelete,
}) {
  if (loadError) {
    return (
      <div className="feature-load-error" role="alert">
        <p>No se pudieron cargar lotes, productos o proveedores: {loadError}</p>
        <button
          className="btn-secondary"
          onClick={() => {
            setLoading(true);
            setLoadError("");
            fetchData();
          }}
          type="button"
        >
          Reintentar
        </button>
      </div>
    );
  }

  if (loading) {
    return <output className="feature-loading">Cargando lotes...</output>;
  }

  if (!canRead) {
    return (
      <p className="finished-batches-no-read" role="status">
        No tienes permiso para consultar lotes.
      </p>
    );
  }

  if ((canCreate || canUpdate) && products.length === 0) {
    return (
      <EmptyState
        title="Primero registra un producto"
        description="Cada lote debe estar relacionado con un producto."
      />
    );
  }

  if ((canCreate || canUpdate) && providers.length === 0) {
    return (
      <EmptyState
        title="Primero registra un proveedor"
        description="Cada lote debe estar relacionado con su proveedor."
      />
    );
  }

  if (batches.length === 0) {
    return (
      <EmptyState
        title="Aún no hay lotes"
        description="Crea un lote y relaciónalo con un producto y su proveedor."
      />
    );
  }

  return (
    <>
      <BatchFilters search={search} onSearchChange={setSearch} />
      <BatchTable
        canDelete={canDelete}
        canUpdate={canUpdate}
        deletingId={deletingId}
        items={pageBatches}
        onViewDetails={setViewingBatch}
        onDelete={(batch) => {
          console.log("Batch a eliminar:", batch);
          setBatchToDelete(batch);
          setDeleteError("");
        }}
        onEdit={openEditForm}
      />
      {lastPage > 1 && (
        <nav
          aria-label="Paginación de lotes"
          className="batches-pagination"
        >
          <span>
            Mostrando {(currentPage - 1) * BATCHES_PAGE_SIZE + 1}-
            {Math.min(
              (currentPage - 1) * BATCHES_PAGE_SIZE + pageBatches.length,
              filteredBatches.length,
            )}{" "}
            de {filteredBatches.length}
          </span>
          <div>
            <button
              className="btn-secondary"
              disabled={currentPage <= 1}
              onClick={() => setPage(currentPage - 1)}
              type="button"
            >
              Anterior
            </button>
            <span aria-live="polite">
              Página {currentPage} de {lastPage}
            </span>
            <button
              className="btn-secondary"
              disabled={currentPage >= lastPage}
              onClick={() => setPage(currentPage + 1)}
              type="button"
            >
              Siguiente
            </button>
          </div>
        </nav>
      )}
    </>
  );
}

function BatchesPage() {
  const { hasPermission } = useAuth();
  const canRead = hasPermission("lotes:read");
  const canCreate = hasPermission("lotes:create");
  const canUpdate = hasPermission("lotes:update");
  const canDelete = hasPermission("lotes:delete");
  const canLoadReferences = canCreate || canUpdate;

  const [batches, setBatches] = useState([]);
  const [products, setProducts] = useState([]);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(canRead || canLoadReferences);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editingBatch, setEditingBatch] = useState(null);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [batchToDelete, setBatchToDelete] = useState(null);
  const [viewingBatch, setViewingBatch] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [toast, setToast] = useState(null);

  const dismissToast = useCallback(() => setToast(null), []);

  const fetchData = useCallback(async () => {
    try {
      const [batchData, productData, providerData] = await Promise.all([
        canRead ? getBatches() : Promise.resolve([]),
        canLoadReferences ? getAllProducts() : Promise.resolve([]),
        canLoadReferences ? getAllProviders() : Promise.resolve([]),
      ]);
      setBatches(batchData);
      setProducts(productData);
      setProviders(providerData);
      setLoadError("");
    } catch (error) {
      console.error("Error al cargar lotes, productos o proveedores:", error);
      setLoadError(error.message);
    } finally {
      setLoading(false);
    }
  }, [canRead, canLoadReferences]);

  useEffect(() => {
    let isCurrent = true;

    Promise.all([
      canRead ? getBatches() : Promise.resolve([]),
      canLoadReferences ? getAllProducts() : Promise.resolve([]),
      canLoadReferences ? getAllProviders() : Promise.resolve([]),
    ])
      .then(([batchData, productData, providerData]) => {
        if (!isCurrent) return;
        setBatches(batchData);
        setProducts(productData);
        setProviders(providerData);
        setLoadError("");
      })
      .catch((error) => {
        console.error("Error al cargar lotes, productos o proveedores:", error);
        if (isCurrent) setLoadError(error.message);
      })
      .finally(() => {
        if (isCurrent) setLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [canRead, canLoadReferences]);

  const filteredBatches = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();
    return batches.filter((batch) =>
      [
        batch.product?.name,
        batch.productName,
        batch.provider?.name,
        batch.providerName,
        batch.observation,
      ].some((value) =>
        String(value ?? "")
          .toLocaleLowerCase()
          .includes(normalizedSearch),
      ),
    );
  }, [batches, search]);
  const lastPage = Math.max(
    1,
    Math.ceil(filteredBatches.length / BATCHES_PAGE_SIZE),
  );
  const currentPage = Math.min(page, lastPage);
  const pageBatches = filteredBatches.slice(
    (currentPage - 1) * BATCHES_PAGE_SIZE,
    currentPage * BATCHES_PAGE_SIZE,
  );

  function handleSearchChange(value) {
    setPage(1);
    setSearch(value);
  }

  async function handleSave({ batchData, productsData, registerInSiesa }) {
    setSaving(true);
    setFormError("");
    setToast(null);
    try {
      const wasEditing = Boolean(editingBatch);
      if (editingBatch) {
        const { productData, imageFile } = productsData[0];
        const imageUrl = imageFile
          ? await uploadBatchImage(imageFile)
          : productData.imageUrl;
        await updateBatch(editingBatch.id, {
          ...productData,
          ...batchData,
          ...(imageUrl ? { imageUrl } : {}),
        });
      } else {
        const products = await Promise.all(
          productsData.map(async ({ productData, imageFile }) => {
            const imageUrl = imageFile
              ? await uploadBatchImage(imageFile)
              : productData.imageUrl;
            return imageUrl ? { ...productData, imageUrl } : productData;
          }),
        );

        await createBatch({ ...batchData, products }, { registerInSiesa });
      }
      setFormOpen(false);
      setEditingBatch(null);
      setLoading(true);
      await fetchData();
      let successMessage = `Lote creado con ${productsData.length} productos correctamente.`;
      if (wasEditing) {
        successMessage = "Lote actualizado correctamente.";
      } else if (productsData.length === 1) {
        successMessage = "Lote creado correctamente.";
      }
      setToast({
        type: "success",
        message: successMessage,
      });
    } catch (error) {
      console.error("Error al guardar lote:", error);
      setFormError(error.message);
    } finally {
      setSaving(false);
    }
  }

  function openCreateForm() {
    setEditingBatch(null);
    setFormError("");
    setFormOpen(true);
  }

  function openEditForm(batch) {
    setEditingBatch(batch);
    setFormError("");
    setFormOpen(true);
  }

  async function handleDelete() {
    if (!batchToDelete) return;
    const batch = batchToDelete;
    setDeletingId(batch.id);
    setDeleteError("");
    setToast(null);
    try {
      await deleteBatch(batch.id);
      setBatches((current) => current.filter((item) => item.id !== batch.id));
      setBatchToDelete(null);
      setToast({
        type: "success",
        message: `Lote "${batch.code}" eliminado correctamente.`,
      });
    } catch (error) {
      console.error("Error al eliminar lote:", error);
      const message = `No se pudo eliminar el lote "${batch.code}". ${error.message}`;
      setDeleteError(message);
      setToast({ type: "warning", message });
    } finally {
      setDeletingId(null);
    }
  }

  const referencesReady =
    canLoadReferences && products.length > 0 && providers.length > 0;
  const isBlocking = loading || saving || deletingId !== null;
  let blockingMessage;
  if (saving) {
    blockingMessage = "Guardando lote y productos...";
  } else if (deletingId !== null) {
    blockingMessage = "Eliminando lote...";
  } else {
    blockingMessage = "Cargando lotes...";
  }

  return (
    <>
      <PageHeading
        className="provider-page-heading"
        eyebrow="INVENTARIO"
        title="Lotes"
        description="Registra lotes con productos y proveedores del catálogo, ya sean creados manualmente o importados desde SIESA."
      />

      <section className="panel provider-panel">
        <div className="panel-heading provider-panel-heading">
          <div>
            <h2>Lotes registrados</h2>
            <p>
              {canRead
                ? `${filteredBatches.length} de ${batches.length} lotes`
                : "Consulta no disponible"}
            </p>
          </div>
          {canCreate && (
            <button
              className="btn-primary"
              disabled={!referencesReady}
              onClick={openCreateForm}
              type="button"
            >
              + Nuevo lote
            </button>
          )}
        </div>

        {renderBatchContent({
          loadError,
          loading,
          products,
          providers,
          batches,
          filteredBatches,
          pageBatches,
          currentPage,
          lastPage,
          setPage,
          search,
          setSearch: handleSearchChange,
          setLoading,
          setLoadError,
          fetchData,
          deletingId,
          setViewingBatch,
          setBatchToDelete,
          setDeleteError,
          openEditForm,
          canRead,
          canCreate,
          canUpdate,
          canDelete,
        })}
      </section>

      {formOpen && (
        <BatchForm
          error={formError}
          initialValues={editingBatch}
          key={editingBatch?.id ?? "new-batch"}
          onCancel={() => {
            setFormOpen(false);
            setEditingBatch(null);
            setFormError("");
          }}
          onSubmit={handleSave}
          products={products}
          providers={providers}
          submitting={saving}
        />
      )}

      {viewingBatch && (
        <BatchDetailsModal
          batch={viewingBatch}
          onClose={() => setViewingBatch(null)}
        />
      )}

      {batchToDelete && (
        <DeleteBatchModal
          batch={batchToDelete}
          deleting={deletingId === batchToDelete.id}
          error={deleteError}
          onCancel={() => {
            if (deletingId === null) {
              setBatchToDelete(null);
              setDeleteError("");
            }
          }}
          onConfirm={handleDelete}
        />
      )}

      {isBlocking && <BlockingOverlay message={blockingMessage} />}

      <Toast
        duration={4500}
        key={toast?.message ?? "empty-batch-toast"}
        message={toast?.message}
        onClose={dismissToast}
        type={toast?.type ?? "success"}
      />
    </>
  );
}

export default BatchesPage;
