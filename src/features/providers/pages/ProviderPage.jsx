import { useCallback, useEffect, useMemo, useState } from "react";
import EmptyState from "../../../components/feedback/EmptyState.jsx";
import PageHeading from "../../../components/ui/PageHeading.jsx";
import DeleteProviderModal from "../components/DeleteProviderModal.jsx";
import ProviderFilters from "../components/ProviderFilters.jsx";
import ProviderForm from "../components/ProviderForm.jsx";
import ProviderTable from "../components/ProviderTable.jsx";
import SiesaThirdPartyImportPanel from "../components/SiesaThirdPartyImportPanel.jsx";
import Toast from "../../../components/feedback/Toast.jsx";
import {
  createProvider,
  deleteProvider,
  getProviders,
  updateProvider,
} from "../services/ProviderApi.js";

const PROVIDERS_PAGE_SIZE = 10;

function ProviderPage() {
  const [providers, setProviders] = useState([]);
  const [providersMeta, setProvidersMeta] = useState({
    total: 0,
    page: 1,
    lastPage: 1,
  });
  const [page, setPage] = useState(1);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [loadedProvidersQuery, setLoadedProvidersQuery] = useState("");
  const [loadedProvidersRefreshVersion, setLoadedProvidersRefreshVersion] =
    useState(-1);
  const [loadedProvidersPage, setLoadedProvidersPage] = useState(1);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProvider, setEditingProvider] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createError, setCreateError] = useState(null);
  const [providerToDelete, setProviderToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [activeView, setActiveView] = useState("providers");
  const [toast, setToast] = useState(null);

  const dismissToast = useCallback(() => setToast(null), []);
  const providersQueryKey = `${page}|${refreshVersion}`;
  const loading = loadedProvidersQuery !== providersQueryKey;
  const isLoadingNextPage =
    loading &&
    providers.length > 0 &&
    loadedProvidersRefreshVersion === refreshVersion &&
    loadedProvidersPage !== page;

  useEffect(() => {
    let isCurrent = true;

    getProviders({ page, limit: PROVIDERS_PAGE_SIZE })
      .then((response) => {
        if (!isCurrent) return;
        setProviders(response.items);
        setProvidersMeta(response.meta);
        setLoadedProvidersRefreshVersion(refreshVersion);
        setLoadedProvidersPage(page);
        setError(null);
        if (response.meta.lastPage > 0 && page > response.meta.lastPage) {
          setPage(response.meta.lastPage);
        }
      })
      .catch((err) => {
        console.error("Error al cargar proveedores:", err);
        if (isCurrent) setError(err.message);
      })
      .finally(() => {
        if (isCurrent) setLoadedProvidersQuery(providersQueryKey);
      });

    return () => {
      isCurrent = false;
    };
  }, [page, providersQueryKey, refreshVersion]);

  const filteredProviders = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();

    return providers.filter((provider) =>
      [provider.name, provider.nit, provider.email, provider.phone].some(
        (value) =>
          String(value ?? "")
            .toLocaleLowerCase()
            .includes(normalizedSearch),
      ),
    );
  }, [providers, search]);

  let providersContent;
  if (error) {
    providersContent = (
      <div className="feature-load-error" role="alert">
        <p>No se pudieron cargar los proveedores: {error}</p>
        <button
          className="btn-secondary"
          onClick={() => {
            setError(null);
            setRefreshVersion((current) => current + 1);
          }}
          type="button"
        >
          Reintentar
        </button>
      </div>
    );
  } else if (loading && !isLoadingNextPage) {
    providersContent = (
      <output className="feature-loading" aria-live="polite">
        Cargando proveedores...
      </output>
    );
  } else if (filteredProviders.length === 0) {
    let emptyStateTitle;
    let emptyStateDescription;
    if (search.trim()) {
      emptyStateTitle = "No se encontraron proveedores en esta página";
      emptyStateDescription = "Prueba con otro nombre, NIT, correo o teléfono.";
    } else if (providersMeta.total === 0) {
      emptyStateTitle = "Aun no hay proveedores";
      emptyStateDescription =
        "Agrega el primer proveedor para empezar a gestionar tus contactos.";
    } else {
      emptyStateTitle = "No hay proveedores en esta página";
      emptyStateDescription =
        "Agrega el primer proveedor para empezar a gestionar tus contactos.";
    }

    providersContent = (
      <EmptyState title={emptyStateTitle} description={emptyStateDescription} />
    );
  } else {
    providersContent = (
      <ProviderTable
        deletingId={deletingId}
        items={filteredProviders}
        onDelete={openDeleteModal}
        onEdit={openEditForm}
      />
    );
  }

  async function handleSaveProvider(formData) {
    setIsSubmitting(true);
    setCreateError(null);
    setToast(null);

    try {
      const wasEditing = Boolean(editingProvider);
      if (editingProvider) {
        await updateProvider(editingProvider.id, formData);
      } else {
        await createProvider(formData);
      }
      setIsFormOpen(false);
      setEditingProvider(null);
      setError(null);
      setPage(1);
      setRefreshVersion((current) => current + 1);
      setToast({
        type: "success",
        message: wasEditing
          ? "Proveedor actualizado correctamente."
          : "Proveedor creado correctamente.",
      });
    } catch (err) {
      console.error("Error al guardar proveedor:", err);
      setCreateError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  function openCreateForm() {
    setEditingProvider(null);
    setCreateError(null);
    setIsFormOpen(true);
  }

  function openEditForm(provider) {
    setEditingProvider(provider);
    setCreateError(null);
    setIsFormOpen(true);
  }

  function openDeleteModal(provider) {
    setProviderToDelete(provider);
    setDeleteError(null);
  }

  function handleProvidersImported() {
    setPage(1);
    setSearch("");
    setError(null);
    setRefreshVersion((currentVersion) => currentVersion + 1);
  }

  async function handleDeleteProvider() {
    if (!providerToDelete) return;

    const provider = providerToDelete;

    setDeletingId(provider.id);
    setDeleteError(null);
    setToast(null);

    try {
      await deleteProvider(provider.id);

      setProviders((currentProviders) =>
        currentProviders.filter(
          (currentProvider) => currentProvider.id !== provider.id,
        ),
      );
      setProvidersMeta((currentMeta) => {
        const total = Math.max(0, currentMeta.total - 1);
        return {
          ...currentMeta,
          total,
          lastPage: Math.max(1, Math.ceil(total / PROVIDERS_PAGE_SIZE)),
        };
      });
      if (providers.length === 1 && page > 1) {
        setPage((currentPage) => currentPage - 1);
      } else {
        setRefreshVersion((current) => current + 1);
      }

      setProviderToDelete(null);
      setToast({
        type: "success",
        message: `Proveedor "${provider.name}" eliminado correctamente.`,
      });
    } catch (err) {
      console.error("Error al eliminar proveedor:", err);
      const message = `No se pudo eliminar a "${provider.name}". ${err.message}`;
      setDeleteError(message);
      setToast({
        type: "warning",
        message: `${message} Verifica si está asociado a otros registros e inténtalo de nuevo.`,
      });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <>
      <PageHeading
        className="provider-page-heading"
        eyebrow="GESTION"
        title="Proveedores"
        description="Administra la informacion de tus proveedores y contactos."
      />

      <nav aria-label="Secciones de proveedores" className="provider-view-tabs">
        <button
          aria-pressed={activeView === "providers"}
          className={`provider-view-tab${activeView === "providers" ? " is-active" : ""}`}
          onClick={() => setActiveView("providers")}
          type="button"
        >
          Proveedores registrados
        </button>
        <button
          aria-pressed={activeView === "siesa"}
          className={`provider-view-tab${activeView === "siesa" ? " is-active" : ""}`}
          onClick={() => setActiveView("siesa")}
          type="button"
        >
          Importar desde Siesa
        </button>
      </nav>

      {activeView === "siesa" ? (
        <SiesaThirdPartyImportPanel
          onImportSuccess={handleProvidersImported}
          onNotify={setToast}
        />
      ) : (
        <section
          aria-busy={isLoadingNextPage}
          className="panel inventory-panel provider-panel"
        >
          <div className="panel-heading provider-panel-heading">
            <div>
              <h2>Proveedores registrados</h2>
              <p>
                {filteredProviders.length} visibles en esta página ·{" "}
                {providersMeta.total} proveedores en total
              </p>
            </div>
            <button
              className="btn-primary"
              onClick={openCreateForm}
              type="button"
            >
              + Nuevo proveedor
            </button>
          </div>

          <ProviderFilters search={search} onSearchChange={setSearch} />
          <p className="provider-search-hint">
            La búsqueda filtra los proveedores de esta página.
          </p>
          {providersContent}
          {!error && providersMeta.lastPage > 1 && (
            <nav
              aria-label="Paginación de proveedores"
              className="providers-pagination"
              aria-busy={isLoadingNextPage}
            >
              <span>
                Mostrando {(loadedProvidersPage - 1) * PROVIDERS_PAGE_SIZE + 1}-
                {Math.min(
                  (loadedProvidersPage - 1) * PROVIDERS_PAGE_SIZE +
                    providers.length,
                  providersMeta.total,
                )}{" "}
                de {providersMeta.total}
              </span>
              <div>
                <button
                  className="btn-secondary"
                  disabled={page <= 1 || loading}
                  onClick={() => setPage((currentPage) => currentPage - 1)}
                  type="button"
                >
                  Anterior
                </button>
                <span aria-live="polite">
                  {isLoadingNextPage
                    ? `Cargando página ${page} de ${providersMeta.lastPage}...`
                    : `Página ${loadedProvidersPage} de ${providersMeta.lastPage}`}
                </span>
                <button
                  className="btn-secondary"
                  disabled={page >= providersMeta.lastPage || loading}
                  onClick={() => setPage((currentPage) => currentPage + 1)}
                  type="button"
                >
                  Siguiente
                </button>
              </div>
            </nav>
          )}
        </section>
      )}

      {activeView === "providers" && isFormOpen && (
        <ProviderForm
          key={editingProvider?.id ?? "new-provider"}
          error={createError}
          initialValues={editingProvider}
          onCancel={() => {
            setIsFormOpen(false);
            setEditingProvider(null);
            setCreateError(null);
          }}
          onSubmit={handleSaveProvider}
          submitting={isSubmitting}
        />
      )}

      {activeView === "providers" && providerToDelete && (
        <DeleteProviderModal
          deleting={deletingId === providerToDelete.id}
          error={deleteError}
          onCancel={() => {
            if (deletingId === null) {
              setProviderToDelete(null);
              setDeleteError(null);
            }
          }}
          onConfirm={handleDeleteProvider}
          provider={providerToDelete}
        />
      )}

      <Toast
        duration={4500}
        key={toast?.message ?? "empty-toast"}
        message={toast?.message}
        onClose={dismissToast}
        type={toast?.type ?? "success"}
      />
    </>
  );
}

export default ProviderPage;
