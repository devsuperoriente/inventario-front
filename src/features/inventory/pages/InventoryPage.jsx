import { useCallback, useEffect, useMemo, useState } from "react";
import EmptyState from "../../../components/feedback/EmptyState.jsx";
import Toast from "../../../components/feedback/Toast.jsx";
import PageHeading from "../../../components/ui/PageHeading.jsx";
import { getBatches } from "../../batches/services/batchesApi.js";
import { getMovementTypes } from "../../types-movement/services/movementTypesApi.js";
import InventoryBalancesTable from "../components/InventoryBalancesTable.jsx";
import InventoryMovementForm from "../components/InventoryMovementForm.jsx";
import InventoryMovementsTable from "../components/InventoryMovementsTable.jsx";
import InventorySectionTabs from "../components/InventorySectionTabs.jsx";
import {
  createInventoryMovement,
  getInventoryMovements,
} from "../services/inventoryMovementsApi.js";
import { getStock } from "../services/inventoryStockApi.js";
import {
  getMovementBatch,
  getMovementDate,
  isFinishedProductMovement,
} from "../utils/inventorySelectors.js";

const INVENTORY_PAGE_SIZE = 10;

function InventoryPagination({
  label,
  currentPage,
  lastPage,
  totalItems,
  onPageChange,
}) {
  if (lastPage <= 1) return null;

  return (
    <nav
      aria-label={`Paginación de ${label}`}
      className="inventory-pagination"
    >
      <span>
        Mostrando {(currentPage - 1) * INVENTORY_PAGE_SIZE + 1}-
        {Math.min(currentPage * INVENTORY_PAGE_SIZE, totalItems)} de{" "}
        {totalItems}
      </span>
      <div>
        <button
          className="btn-secondary"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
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
          onClick={() => onPageChange(currentPage + 1)}
          type="button"
        >
          Siguiente
        </button>
      </div>
    </nav>
  );
}

function StockPanel({
  stock,
  batches,
  filteredStock,
  pageStock,
  currentPage,
  lastPage,
  stockSearch,
  stockLoading,
  stockError,
  productCount,
  refreshStock,
  setStockSearch,
  setPage,
}) {
  let stockContent;

  if (stockError) {
    stockContent = (
      <div className="feature-load-error" role="alert">
        <p>No se pudieron cargar las existencias: {stockError}</p>
        <button className="btn-secondary" onClick={refreshStock} type="button">
          Reintentar
        </button>
      </div>
    );
  } else if (stockLoading) {
    stockContent = (
      <output className="feature-loading">
        Cargando existencias...
      </output>
    );
  } else if (stock.length === 0) {
    stockContent = (
      <EmptyState
        title="Aún no hay existencias en inventario"
        description="Las existencias aparecerán cuando se registren en el sistema."
      />
    );
  } else {
    stockContent = (
      <>
        <div className="inventory-filters inventory-ledger-filters">
          <label className="search-field">
            <span className="sr-only">Buscar existencias</span>
            <span aria-hidden="true">Buscar</span>
            <input
              onChange={(event) => setStockSearch(event.target.value)}
              placeholder="Buscar producto o unidad"
              type="search"
              value={stockSearch}
            />
          </label>
        </div>
        <InventoryBalancesTable products={pageStock} batches={batches} />
        <InventoryPagination
          currentPage={currentPage}
          label="existencias"
          lastPage={lastPage}
          onPageChange={setPage}
          totalItems={filteredStock.length}
        />
      </>
    );
  }

  return (
    <section className="panel inventory-panel">
      <div className="panel-heading inventory-ledger-heading">
        <div>
          <h2>Existencias por producto</h2>
          <p>{filteredStock.length} de {productCount} productos</p>
        </div>
        <button
          className="btn-secondary"
          disabled={stockLoading}
          onClick={refreshStock}
          type="button"
        >
          {stockLoading ? "Actualizando..." : "Actualizar"}
        </button>
      </div>
      {stockContent}
    </section>
  );
}

function MovementsContent({
  movements,
  filteredMovements,
  pageMovements,
  currentPage,
  lastPage,
  movementsLoading,
  movementsError,
  movementSearch,
  movementDate,
  batchesById,
  isFinishedProducts,
  refreshMovements,
  setMovementSearch,
  setMovementDate,
  setPage,
}) {
  if (movementsError) {
    return (
      <div className="feature-load-error" role="alert">
        <p>No se pudieron cargar los movimientos: {movementsError}</p>
        <button
          className="btn-secondary"
          onClick={refreshMovements}
          type="button"
        >
          Reintentar
        </button>
      </div>
    );
  }

  if (movementsLoading) {
    return <output className="feature-loading">Cargando movimientos...</output>;
  }

  if (movements.length === 0) {
    return (
      <EmptyState
        title={
          isFinishedProducts
            ? "Aún no hay movimientos de producto terminado"
            : "Aún no hay movimientos registrados"
        }
        description={
          isFinishedProducts
            ? "Los movimientos asociados a un producto aparecerán aquí."
            : "Los movimientos registrados por el backend aparecerán aquí."
        }
      />
    );
  }

  return (
    <>
      <div className="inventory-filters inventory-ledger-filters">
        <label className="search-field">
          <span className="sr-only">
            {isFinishedProducts
              ? "Buscar movimientos de producto terminado"
              : "Buscar movimientos"}
          </span>
          <span aria-hidden="true">Buscar</span>
          <input
            onChange={(event) => setMovementSearch(event.target.value)}
            placeholder={
              isFinishedProducts
                ? "Producto, tipo u observación"
                : "Producto, lote, tipo u observación"
            }
            type="search"
            value={movementSearch}
          />
        </label>
        <label className="filter-field">
          <span className="sr-only">Filtrar movimientos por fecha</span>
          <input
            aria-label="Filtrar movimientos por fecha"
            onChange={(event) => setMovementDate(event.target.value)}
            type="date"
            value={movementDate}
          />
        </label>
      </div>
      <InventoryMovementsTable
        batchesById={batchesById}
        movements={pageMovements}
      />
      <InventoryPagination
        currentPage={currentPage}
        label="movimientos"
        lastPage={lastPage}
        onPageChange={setPage}
        totalItems={filteredMovements.length}
      />
    </>
  );
}

function MovementOptionsNotice({
  isFinishedProducts,
  batchOptionsError,
  movementTypesError,
  movementOptionsLoading,
  refreshMovementOptions,
  missingPrerequisites,
}) {
  if (isFinishedProducts) return null;

  return (
    <>
      {(batchOptionsError || movementTypesError) && (
        <div className="feature-load-error" role="alert">
          <p>
            No se pudieron cargar los datos para crear movimientos:{" "}
            {[batchOptionsError, movementTypesError].filter(Boolean).join(" ")}
          </p>
          <button
            className="btn-secondary"
            disabled={movementOptionsLoading}
            onClick={refreshMovementOptions}
            type="button"
          >
            {movementOptionsLoading ? "Cargando..." : "Reintentar"}
          </button>
        </div>
      )}
      {missingPrerequisites && (
        <output className="inventory-movement-prerequisite">
          Para crear un movimiento, registra al menos un lote y un tipo de movimiento.
        </output>
      )}
    </>
  );
}

function MovementsPanel({
  movements,
  batches,
  movementTypes,
  filteredMovements,
  pageMovements,
  currentPage,
  lastPage,
  movementsLoading,
  movementsError,
  movementOptionsLoading,
  batchOptionsError,
  movementTypesError,
  movementSearch,
  movementDate,
  batchesById,
  isFinishedProducts,
  refreshMovements,
  refreshMovementOptions,
  setMovementSearch,
  setMovementDate,
  setPage,
  openMovementForm,
}) {
  const canCreateMovement =
    !isFinishedProducts &&
    !movementOptionsLoading &&
    batches.length > 0 &&
    movementTypes.length > 0 &&
    !batchOptionsError &&
    !movementTypesError;
  const missingPrerequisites =
    !movementOptionsLoading &&
    !batchOptionsError &&
    !movementTypesError &&
    (batches.length === 0 || movementTypes.length === 0);

  return (
    <section className="panel inventory-panel">
      <div className="panel-heading inventory-ledger-heading">
        <div>
          <h2>
            {isFinishedProducts
              ? "Movimientos de producto terminado"
              : "Historial de movimientos"}
          </h2>
          <p>{filteredMovements.length} de {movements.length} movimientos</p>
        </div>
        <div className="inventory-ledger-actions">
          {!isFinishedProducts && (
            <button
              className="btn-primary"
              disabled={!canCreateMovement}
              onClick={openMovementForm}
              type="button"
            >
              + Crear movimiento
            </button>
          )}
          <button
            className="btn-secondary"
            disabled={movementsLoading}
            onClick={refreshMovements}
            type="button"
          >
            {movementsLoading ? "Actualizando..." : "Actualizar"}
          </button>
        </div>
      </div>
      <MovementOptionsNotice
        batchOptionsError={batchOptionsError}
        isFinishedProducts={isFinishedProducts}
        missingPrerequisites={missingPrerequisites}
        movementOptionsLoading={movementOptionsLoading}
        movementTypesError={movementTypesError}
        refreshMovementOptions={refreshMovementOptions}
      />
      <MovementsContent
        batchesById={batchesById}
        currentPage={currentPage}
        filteredMovements={filteredMovements}
        isFinishedProducts={isFinishedProducts}
        lastPage={lastPage}
        movementDate={movementDate}
        movementSearch={movementSearch}
        movements={movements}
        movementsError={movementsError}
        movementsLoading={movementsLoading}
        pageMovements={pageMovements}
        refreshMovements={refreshMovements}
        setMovementDate={setMovementDate}
        setMovementSearch={setMovementSearch}
        setPage={setPage}
      />
    </section>
  );
}

function InventoryPage() {
  const [activeTab, setActiveTab] = useState("stock");
  const [stock, setStock] = useState([]);
  const [batches, setBatches] = useState([]);
  const [movementTypes, setMovementTypes] = useState([]);
  const [movements, setMovements] = useState([]);
  const [stockSearch, setStockSearch] = useState("");
  const [stockPage, setStockPage] = useState(1);
  const [movementSearch, setMovementSearch] = useState("");
  const [movementDate, setMovementDate] = useState("");
  const [movementPage, setMovementPage] = useState(1);
  const [stockLoading, setStockLoading] = useState(true);
  const [movementsLoading, setMovementsLoading] = useState(true);
  const [stockError, setStockError] = useState("");
  const [movementsError, setMovementsError] = useState("");
  const [batchOptionsError, setBatchOptionsError] = useState("");
  const [movementTypesError, setMovementTypesError] = useState("");
  const [movementOptionsLoading, setMovementOptionsLoading] = useState(true);
  const [movementFormOpen, setMovementFormOpen] = useState(false);
  const [movementFormError, setMovementFormError] = useState("");
  const [movementSaving, setMovementSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const refreshStock = useCallback(async () => {
    setStockLoading(true);
    setStockError("");
    try {
      const result = await getStock();
      setStock(Array.isArray(result) ? result : (result?.stock ?? []));
    } catch (error) {
      console.error("Error al cargar existencias:", error);
      setStockError(error.message);
    } finally {
      setStockLoading(false);
    }
  }, []);

  const refreshMovements = useCallback(async () => {
    setMovementsLoading(true);
    setMovementsError("");
    try {
      const result = await getInventoryMovements();
      if (!Array.isArray(result)) {
        throw new TypeError("El endpoint de movimientos debe responder con una lista.");
      }
      setMovements(result);
    } catch (error) {
      console.error("Error al cargar movimientos de inventario:", error);
      setMovementsError(error.message);
    } finally {
      setMovementsLoading(false);
    }
  }, []);

  const refreshBatches = useCallback(async () => {
    setBatchOptionsError("");
    try {
      const result = await getBatches();
      if (!Array.isArray(result)) {
        throw new TypeError("El endpoint de lotes debe responder con una lista.");
      }
      setBatches(result);
    } catch (error) {
      console.error("Error al cargar lotes para movimientos:", error);
      setBatchOptionsError(error.message);
    }
  }, []);

  const refreshMovementTypes = useCallback(async () => {
    setMovementTypesError("");
    try {
      const result = await getMovementTypes();
      if (!Array.isArray(result)) {
        throw new TypeError("El endpoint de tipos de movimiento debe responder con una lista.");
      }
      setMovementTypes(result);
    } catch (error) {
      console.error("Error al cargar tipos de movimiento:", error);
      setMovementTypesError(error.message);
    }
  }, []);

  const refreshMovementOptions = useCallback(async () => {
    setMovementOptionsLoading(true);
    await Promise.all([refreshBatches(), refreshMovementTypes()]);
    setMovementOptionsLoading(false);
  }, [refreshBatches, refreshMovementTypes]);

  useEffect(() => {
    void refreshStock();
    void refreshMovements();
  }, [refreshMovements, refreshStock]);

  useEffect(() => {
    void refreshMovementOptions();
  }, [refreshMovementOptions]);

  const handleCreateMovement = useCallback(
    async (movementData) => {
      setMovementSaving(true);
      setMovementFormError("");
      setToast(null);

      try {
        await createInventoryMovement(movementData);
        setMovementFormOpen(false);
        await Promise.all([
          refreshMovements(),
          refreshStock(),
          refreshMovementOptions(),
        ]);
        setToast({ type: "success", message: "Movimiento creado correctamente." });
      } catch (error) {
        console.error("Error al crear movimiento de inventario:", error);
        setMovementFormError(error.message);
      } finally {
        setMovementSaving(false);
      }
    },
    [refreshMovementOptions, refreshMovements, refreshStock],
  );

  const batchesById = useMemo(
    () => new Map(batches.map((batch) => [String(batch.id), batch])),
    [batches],
  );

  const filteredStock = useMemo(() => {
    const query = stockSearch.trim().toLowerCase();
    return stock
      .filter((item) =>
        [item.product, item.unitMeasurement].some((value) =>
          String(value ?? "").toLowerCase().includes(query),
        ),
      )
      .sort((a, b) =>
        String(a.product ?? "").localeCompare(String(b.product ?? "")),
      );
  }, [stock, stockSearch]);

  const filteredMovements = useMemo(() => {
    const query = movementSearch.trim().toLowerCase();
    return [...movements]
      .filter((movement) =>
        !movementDate || getMovementDate(movement) === movementDate,
      )
      .filter((movement) => {
        const batch = getMovementBatch(movement, batchesById);
        const values = [
          movement.typeMovement?.name,
          movement.typeMovementName,
          movement.observation,
          movement.product?.name,
          movement.productName,
          movement.productId,
          movement.ordersProduction?.numberOrder,
          movement.orderProduction?.numberOrder,
          batch?.code,
          batch?.product?.name,
          batch?.productName,
          movement.quantity,
          movement.balancePrevius,
          movement.balanceCurrent,
        ];
        return values.some((value) =>
          String(value ?? "").toLowerCase().includes(query),
        );
      })
      .sort((first, second) =>
        String(second.date ?? "").localeCompare(String(first.date ?? "")),
      );
  }, [batchesById, movementDate, movementSearch, movements]);
  const finishedProductMovements = useMemo(
    () => movements.filter(isFinishedProductMovement),
    [movements],
  );
  const filteredFinishedProductMovements = useMemo(
    () =>
      filteredMovements.filter(isFinishedProductMovement),
    [filteredMovements],
  );

  const stockLastPage = Math.max(
    1,
    Math.ceil(filteredStock.length / INVENTORY_PAGE_SIZE),
  );
  const currentStockPage = Math.min(stockPage, stockLastPage);
  const pageStock = filteredStock.slice(
    (currentStockPage - 1) * INVENTORY_PAGE_SIZE,
    currentStockPage * INVENTORY_PAGE_SIZE,
  );
  const movementsLastPage = Math.max(
    1,
    Math.ceil(filteredMovements.length / INVENTORY_PAGE_SIZE),
  );
  const currentMovementsPage = Math.min(movementPage, movementsLastPage);
  const pageMovements = filteredMovements.slice(
    (currentMovementsPage - 1) * INVENTORY_PAGE_SIZE,
    currentMovementsPage * INVENTORY_PAGE_SIZE,
  );
  const finishedMovementsLastPage = Math.max(
    1,
    Math.ceil(filteredFinishedProductMovements.length / INVENTORY_PAGE_SIZE),
  );
  const currentFinishedMovementsPage = Math.min(
    movementPage,
    finishedMovementsLastPage,
  );
  const pageFinishedProductMovements = filteredFinishedProductMovements.slice(
    (currentFinishedMovementsPage - 1) * INVENTORY_PAGE_SIZE,
    currentFinishedMovementsPage * INVENTORY_PAGE_SIZE,
  );

  function handleStockSearch(value) {
    setStockPage(1);
    setStockSearch(value);
  }

  function handleMovementSearch(value) {
    setMovementPage(1);
    setMovementSearch(value);
  }

  function handleMovementDateChange(value) {
    setMovementPage(1);
    setMovementDate(value);
  }

  const productCount = stock.length;

  const openMovementForm = useCallback(() => {
    setMovementFormError("");
    setMovementFormOpen(true);
  }, []);

  return (
    <>
      <PageHeading
        className="provider-page-heading"
        eyebrow="INVENTARIO"
        title="Inventario y movimientos"
        description="Consulta el disponible total por producto y explora el historial de movimientos."
      />

      <div className="inventory-summary-grid">
        <article className="inventory-summary-card">
          <span>Productos en inventario</span>
          <strong>{productCount}</strong>
        </article>
        <article className="inventory-summary-card">
          <span>Lotes registrados</span>
          <strong>{batches.length}</strong>
        </article>
        <article className="inventory-summary-card">
          <span>Movimientos registrados</span>
          <strong>{movements.length}</strong>
        </article>
      </div>

      <InventorySectionTabs
        activeTab={activeTab}
        counts={{
          products: productCount,
          movements: movements.length,
          finishedProducts: finishedProductMovements.length,
        }}
        onTabChange={(tab) => {
          setActiveTab(tab);
          if (tab !== activeTab) setMovementPage(1);
        }}
      />

      {activeTab === "stock" ? (
        <StockPanel
          stock={stock}
          batches={batches}
          filteredStock={filteredStock}
          pageStock={pageStock}
          currentPage={currentStockPage}
          lastPage={stockLastPage}
          stockSearch={stockSearch}
          stockLoading={stockLoading}
          stockError={stockError}
          productCount={productCount}
          refreshStock={refreshStock}
          setStockSearch={handleStockSearch}
          setPage={setStockPage}
        />
      ) : (
        <MovementsPanel
          movements={
            activeTab === "finishedProducts"
              ? finishedProductMovements
              : movements
          }
          batches={batches}
          movementTypes={movementTypes}
          filteredMovements={
            activeTab === "finishedProducts"
              ? filteredFinishedProductMovements
              : filteredMovements
          }
          pageMovements={
            activeTab === "finishedProducts"
              ? pageFinishedProductMovements
              : pageMovements
          }
          currentPage={
            activeTab === "finishedProducts"
              ? currentFinishedMovementsPage
              : currentMovementsPage
          }
          lastPage={
            activeTab === "finishedProducts"
              ? finishedMovementsLastPage
              : movementsLastPage
          }
          movementsLoading={movementsLoading}
          movementsError={movementsError}
          movementOptionsLoading={movementOptionsLoading}
          batchOptionsError={batchOptionsError}
          movementTypesError={movementTypesError}
          movementSearch={movementSearch}
          movementDate={movementDate}
          batchesById={batchesById}
          isFinishedProducts={activeTab === "finishedProducts"}
          refreshMovements={refreshMovements}
          refreshMovementOptions={refreshMovementOptions}
          setMovementSearch={handleMovementSearch}
          setMovementDate={handleMovementDateChange}
          setPage={setMovementPage}
          openMovementForm={openMovementForm}
        />
      )}

      {movementFormOpen && (
        <InventoryMovementForm
          batches={batches}
          error={movementFormError}
          movementTypes={movementTypes}
          onCancel={() => {
            setMovementFormOpen(false);
            setMovementFormError("");
          }}
          onSubmit={handleCreateMovement}
          submitting={movementSaving}
        />
      )}
      <Toast
        duration={4500}
        key={toast?.message ?? "empty-inventory-toast"}
        message={toast?.message}
        onClose={() => setToast(null)}
        type={toast?.type ?? "success"}
      />
    </>
  );
}

export default InventoryPage;
