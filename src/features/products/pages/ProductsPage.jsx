import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "../../../auth/useAuth.js";
import EmptyState from "../../../components/feedback/EmptyState.jsx";
import Toast from "../../../components/feedback/Toast.jsx";
import PageHeading from "../../../components/ui/PageHeading.jsx";
import { getCategories } from "../../categories/services/categoriesApi.js";
import { getMeasurementUnits } from "../../measurement-units/services/measurementUnitsApi.js";
import DeleteProductModal from "../components/DeleteProductModal.jsx";
import ProductFilters from "../components/ProductFilters.jsx";
import ProductForm from "../components/ProductForm.jsx";
import ProductTable from "../components/ProductTable.jsx";
import SiesaImportPanel from "../components/SiesaImportPanel.jsx";
import {
  createProduct,
  deleteProduct,
  getProducts,
  updateProduct,
} from "../services/productsApi.js";

const PRODUCTS_PAGE_SIZE = 10;

function loadProductsData(page, search, category) {
  return getProducts({
    page,
    limit: PRODUCTS_PAGE_SIZE,
    search,
    category: category === "all" ? undefined : category,
  });
}

function ProductsPage() {
  const { hasPermission } = useAuth();
  const canRead = hasPermission("productos:read");
  const canCreate = hasPermission("productos:create");
  const canUpdate = hasPermission("productos:update");
  const canDelete = hasPermission("productos:delete");
  const canLoadReferences = canRead || canCreate || canUpdate;

  const [products, setProducts] = useState([]);
  const [productsMeta, setProductsMeta] = useState({
    total: 0,
    page: 1,
    lastPage: 1,
  });
  const [categories, setCategories] = useState([]);
  const [measurementUnits, setMeasurementUnits] = useState([]);
  const [loadedProductsQuery, setLoadedProductsQuery] = useState("");
  const [loadedProductsFilters, setLoadedProductsFilters] = useState(null);
  const [loadedProductsPage, setLoadedProductsPage] = useState(1);
  const [referenceDataLoadedVersion, setReferenceDataLoadedVersion] =
    useState(-1);
  const [productLoadError, setProductLoadError] = useState(null);
  const [referenceLoadError, setReferenceLoadError] = useState(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [activeCategoryId, setActiveCategoryId] = useState("all");
  const [page, setPage] = useState(1);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [toast, setToast] = useState(null);
  const [activeView, setActiveView] = useState("products");

  const dismissToast = useCallback(() => setToast(null), []);
  const productsFiltersKey = JSON.stringify([
    debouncedSearch,
    activeCategoryId,
    refreshVersion,
  ]);
  const productsQueryKey = `${page}|${debouncedSearch}|${activeCategoryId}|${refreshVersion}`;
  const loading = canRead && loadedProductsQuery !== productsQueryKey;
  const isLoadingNextPage =
    loading &&
    products.length > 0 &&
    loadedProductsFilters === productsFiltersKey &&
    loadedProductsPage !== page;
  const referenceDataLoading =
    canLoadReferences && referenceDataLoadedVersion !== refreshVersion;
  const loadError = productLoadError ?? referenceLoadError;

  useEffect(() => {
    const timeoutId = window.setTimeout(
      () => setDebouncedSearch(search.trim()),
      300,
    );
    return () => window.clearTimeout(timeoutId);
  }, [search]);

  useEffect(() => {
    if (!canLoadReferences) return undefined;

    let isCurrent = true;

    Promise.all([getCategories(), getMeasurementUnits()])
      .then(([categoriesData, unitsData]) => {
        if (!isCurrent) return;
        setCategories(categoriesData);
        setMeasurementUnits(unitsData);
        setReferenceLoadError(null);
      })
      .catch((err) => {
        console.error("Error al cargar categorias o unidades:", err);
        if (isCurrent) setReferenceLoadError(err.message);
      })
      .finally(() => {
        if (isCurrent) setReferenceDataLoadedVersion(refreshVersion);
      });

    return () => {
      isCurrent = false;
    };
  }, [canLoadReferences, refreshVersion]);

  useEffect(() => {
    if (!canRead) return undefined;

    let isCurrent = true;

    loadProductsData(page, debouncedSearch, activeCategoryId)
      .then((productsResponse) => {
        if (!Array.isArray(productsResponse?.items) || !productsResponse.meta) {
          throw new Error(
            "La respuesta paginada debe incluir items y metadata.",
          );
        }
        if (!isCurrent) return;
        setProducts(productsResponse.items);
        setProductsMeta(productsResponse.meta);
        setLoadedProductsFilters(productsFiltersKey);
        setLoadedProductsPage(page);
        setProductLoadError(null);
        if (
          productsResponse.meta.lastPage > 0 &&
          page > productsResponse.meta.lastPage
        ) {
          setPage(productsResponse.meta.lastPage);
        }
      })
      .catch((err) => {
        console.error("Error al cargar productos:", err);
        if (isCurrent) setProductLoadError(err.message);
      })
      .finally(() => {
        if (isCurrent) setLoadedProductsQuery(productsQueryKey);
      });

    return () => {
      isCurrent = false;
    };
  }, [
    activeCategoryId,
    canRead,
    debouncedSearch,
    page,
    productsFiltersKey,
    productsQueryKey,
    refreshVersion,
  ]);

  const categoriesById = useMemo(
    () =>
      new Map(categories.map((category) => [String(category.id), category])),
    [categories],
  );
  const unitsById = useMemo(
    () => new Map(measurementUnits.map((unit) => [String(unit.id), unit])),
    [measurementUnits],
  );

  async function handleSaveProduct(formData) {
    setSaving(true);
    setFormError(null);
    setToast(null);

    try {
      const wasEditing = Boolean(editingProduct);
      if (editingProduct) {
        await updateProduct(editingProduct.id, formData);
      } else {
        await createProduct(formData);
      }

      setFormOpen(false);
      setEditingProduct(null);
      setPage(1);
      setRefreshVersion((current) => current + 1);
      setToast({
        type: "success",
        message: wasEditing
          ? "Producto actualizado correctamente."
          : "Producto creado correctamente.",
      });
    } catch (err) {
      console.error("Error al guardar producto:", err);
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function openCreateForm() {
    setEditingProduct(null);
    setFormError(null);
    setFormOpen(true);
  }

  function openEditForm(product) {
    setEditingProduct(product);
    setFormError(null);
    setFormOpen(true);
  }

  async function handleDeleteProduct() {
    if (!productToDelete) return;
    const product = productToDelete;

    setDeletingId(product.id);
    setDeleteError(null);
    setToast(null);

    try {
      await deleteProduct(product.id);
      setProducts((currentProducts) =>
        currentProducts.filter(
          (currentProduct) => currentProduct.id !== product.id,
        ),
      );
      setProductsMeta((currentMeta) => {
        const total = Math.max(0, currentMeta.total - 1);
        return {
          ...currentMeta,
          total,
          lastPage: Math.max(1, Math.ceil(total / PRODUCTS_PAGE_SIZE)),
        };
      });
      if (products.length === 1 && page > 1) {
        setPage((currentPage) => currentPage - 1);
      } else {
        setRefreshVersion((current) => current + 1);
      }
      setProductToDelete(null);
      setToast({
        type: "success",
        message: `Producto "${product.name}" eliminado correctamente.`,
      });
    } catch (err) {
      console.error("Error al eliminar producto:", err);
      const message = `No se pudo eliminar el producto "${product.name}". ${err.message}`;
      setDeleteError(message);
      setToast({
        type: "warning",
        message: `${message} Puede estar relacionado con inventario o movimientos.`,
      });
    } finally {
      setDeletingId(null);
    }
  }

  const referenceDataReady =
    categories.length > 0 && measurementUnits.length > 0;
  const filteredProducts = products;
  const preferredCategoryId =
    activeCategoryId === "all" ? "" : activeCategoryId;

  function renderProductPanelContent() {
    const referenceDataEmpty =
      categories.length === 0 && measurementUnits.length === 0;

    if (!canRead && !canCreate && !canUpdate) {
      return (
        <p role="status">No tienes permiso para consultar productos.</p>
      );
    }

    if (referenceDataLoading && referenceDataEmpty) {
      return (
        <output aria-live="polite" className="feature-loading">
          Cargando productos...
        </output>
      );
    }

    if (!loadError && !referenceDataLoading && categories.length === 0) {
      return (
        <EmptyState
          title="Primero registra una categoria"
          description="Cada producto pertenece a una categoria. Crea una categoria antes de agregar productos."
        />
      );
    }

    if (!loadError && !referenceDataLoading && measurementUnits.length === 0) {
      return (
        <EmptyState
          title="Primero registra una unidad de medida"
          description="Cada producto debe tener una unidad de medida. Crea una unidad antes de agregar productos."
        />
      );
    }

    function renderCategoryTabs() {
      if (categories.length === 0) return null;

      return (
        <nav
          aria-label="Filtrar productos por categoria"
          className="product-category-tabs"
        >
          <button
            aria-pressed={activeCategoryId === "all"}
            className={`product-category-tab${activeCategoryId === "all" ? " is-active" : ""}`}
            onClick={() => {
              setPage(1);
              setActiveCategoryId("all");
            }}
            type="button"
          >
            <span>Todas</span>
          </button>
          {categories.map((category) => (
            <button
              aria-pressed={activeCategoryId === String(category.id)}
              className={`product-category-tab${activeCategoryId === String(category.id) ? " is-active" : ""}`}
              key={category.id}
              onClick={() => {
                setPage(1);
                setActiveCategoryId(String(category.id));
              }}
              type="button"
            >
              <span>{category.name}</span>
            </button>
          ))}
        </nav>
      );
    }

    function renderProductDataState() {
      if (loadError) {
        return (
          <div className="feature-load-error" role="alert">
            <p>
              No se pudieron cargar los productos, categorias o unidades:{" "}
              {loadError}
            </p>
            <button
              className="btn-secondary"
              onClick={() => {
                setProductLoadError(null);
                setReferenceLoadError(null);
                setRefreshVersion((current) => current + 1);
              }}
              type="button"
            >
              Reintentar
            </button>
          </div>
        );
      }

      if ((loading && !isLoadingNextPage) || referenceDataLoading) {
        return (
          <output aria-live="polite" className="feature-loading">
            Cargando productos...
          </output>
        );
      }

      if (!canRead) {
        return (
          <p role="status">No tienes permiso para consultar productos.</p>
        );
      }

      if (products.length === 0) {
        const hasActiveFilter =
          debouncedSearch || activeCategoryId !== "all";

        return (
          <EmptyState
            title={
              hasActiveFilter
                ? "No se encontraron productos"
                : "Aun no hay productos"
            }
            description={
              hasActiveFilter
                ? "Prueba con otros términos o selecciona otra categoría."
                : "Crea un producto y asignalo a una categoria y unidad de medida."
            }
          />
        );
      }

      return (
        <ProductTable
          categoriesById={categoriesById}
          canDelete={canDelete}
          canUpdate={canUpdate}
          deletingId={deletingId}
          items={filteredProducts}
          onDelete={(product) => {
            setProductToDelete(product);
            setDeleteError(null);
          }}
          onEdit={openEditForm}
          unitsById={unitsById}
        />
      );
    }

    function renderPagination() {
      if (loadError || productsMeta.lastPage <= 1) return null;

      return (
        <nav
          aria-label="Paginación de productos"
          className="products-pagination"
          aria-busy={isLoadingNextPage}
        >
          <span>
            Mostrando {(loadedProductsPage - 1) * PRODUCTS_PAGE_SIZE + 1}-
            {Math.min(
              loadedProductsPage * PRODUCTS_PAGE_SIZE,
              productsMeta.total,
            )}{" "}
            de {productsMeta.total}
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
                ? `Cargando página ${page} de ${productsMeta.lastPage}...`
                : `Página ${loadedProductsPage} de ${productsMeta.lastPage}`}
            </span>
            <button
              className="btn-secondary"
              disabled={page >= productsMeta.lastPage || loading}
              onClick={() => setPage((currentPage) => currentPage + 1)}
              type="button"
            >
              Siguiente
            </button>
          </div>
        </nav>
      );
    }

    return (
      <>
        <ProductFilters
          search={search}
          onSearchChange={(value) => {
            setPage(1);
            setSearch(value);
          }}
        />
        {renderCategoryTabs()}
        {renderProductDataState()}
        {renderPagination()}
      </>
    );
  }

  return (
    <>
      <PageHeading
        className="provider-page-heading"
        eyebrow="CATALOGO"
        title="Productos"
        description="Administra el catálogo de productos e importa artículos desde Siesa."
      />

      <nav aria-label="Secciones de productos" className="products-view-tabs">
        <button
          aria-pressed={activeView === "products"}
          className={`products-view-tab${activeView === "products" ? " is-active" : ""}`}
          onClick={() => setActiveView("products")}
          type="button"
        >
          Productos registrados
        </button>
        {canCreate && (
          <button
            aria-pressed={activeView === "siesa"}
            className={`products-view-tab${activeView === "siesa" ? " is-active" : ""}`}
            onClick={() => setActiveView("siesa")}
            type="button"
          >
            Importar desde Siesa
          </button>
        )}
      </nav>

      {activeView === "siesa" && canCreate ? (
        <SiesaImportPanel
          onImportSuccess={() =>
            setRefreshVersion((currentVersion) => currentVersion + 1)
          }
          onNotify={setToast}
        />
      ) : (
        <section aria-busy={isLoadingNextPage} className="panel provider-panel">
          <div className="panel-heading provider-panel-heading">
            <div>
              <h2>Productos registrados</h2>
              <p>
                {canRead
                  ? `${productsMeta.total} resultado${productsMeta.total === 1 ? "" : "s"}`
                  : "Consulta no disponible"}
              </p>
            </div>
            {canCreate && (
              <button
                className="btn-primary"
                disabled={!referenceDataReady}
                onClick={openCreateForm}
                type="button"
              >
                + Nuevo producto
              </button>
            )}
          </div>

          {renderProductPanelContent()}
        </section>
      )}

      {activeView === "products" && formOpen && (
        <ProductForm
          categories={categories}
          error={formError}
          initialValues={editingProduct}
          key={editingProduct?.id ?? "new-product"}
          measurementUnits={measurementUnits}
          preferredCategoryId={preferredCategoryId}
          onCancel={() => {
            setFormOpen(false);
            setEditingProduct(null);
            setFormError(null);
          }}
          onSubmit={handleSaveProduct}
          submitting={saving}
        />
      )}

      {activeView === "products" && productToDelete && (
        <DeleteProductModal
          error={deleteError}
          deleting={deletingId === productToDelete.id}
          onCancel={() => {
            if (deletingId === null) {
              setProductToDelete(null);
              setDeleteError(null);
            }
          }}
          onConfirm={handleDeleteProduct}
          product={productToDelete}
        />
      )}

      <Toast
        duration={4500}
        key={toast?.message ?? "empty-product-toast"}
        message={toast?.message}
        onClose={dismissToast}
        type={toast?.type ?? "success"}
      />
    </>
  );
}

export default ProductsPage;
