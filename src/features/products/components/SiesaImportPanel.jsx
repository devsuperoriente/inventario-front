import { useEffect, useRef, useState } from "react";
import { CircleAlert } from "lucide-react";
import BlockingOverlay from "../../../components/feedback/BlockingOverlay.jsx";
import {
  getSiesaFinishedProducts,
  getSiesaRawMaterials,
  importSiesaFinishedProducts,
  importSiesaProducts,
} from "../services/siesaProductImportService.js";

function getFirstValue(record, fields) {
  for (const field of fields) {
    if (record[field] !== undefined && record[field] !== null) {
      return record[field];
    }
  }
  return "";
}

function normalizeSiesaProduct(product) {
  return {
    externalId: getFirstValue(product, ["externalId", "f120_id"]),
    reference: getFirstValue(product, [
      "reference",
      "f120_referencia",
      "f120_codigo",
    ]),
    name: getFirstValue(product, [
      "name",
      "f120_descripcion",
      "f120_descripcion_corta",
    ]),
    unit: getFirstValue(product, [
      "unit",
      "f120_id_unidad_inventario",
      "f120_id_unidad_empaque",
    ]),
    alreadyImported: Boolean(
      getFirstValue(product, ["alreadyImported", "already_imported"]),
    ),
  };
}

function SiesaImportPanel({ onNotify, onImportSuccess }) {
  const [products, setProducts] = useState([]);
  const [selected, setSelected] = useState([]);
  const [loadingCatalog, setLoadingCatalog] = useState(null);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState("");
  const [activeCatalog, setActiveCatalog] = useState(null);
  const selectAllCheckboxRef = useRef(null);
  const loading = loadingCatalog !== null;

  const availableProducts = products.filter(
    (product) => !product.alreadyImported,
  );
  const allSelected =
    availableProducts.length > 0 &&
    availableProducts.every((product) => selected.includes(product.reference));
  const partiallySelected = selected.length > 0 && !allSelected;

  useEffect(() => {
    if (selectAllCheckboxRef.current) {
      selectAllCheckboxRef.current.indeterminate = partiallySelected;
    }
  }, [partiallySelected]);

  async function handleSearch(catalogType) {
    try {
      setLoadingCatalog(catalogType);
      setError("");
      setSelected([]);

      const getProducts =
        catalogType === "finished"
          ? getSiesaFinishedProducts
          : getSiesaRawMaterials;
      const response = await getProducts();
      if (response?.codigo !== undefined && response.codigo !== 0) {
        throw new Error(
          response.mensaje || "Siesa no pudo consultar los productos.",
        );
      }

      const items = response?.items ?? response?.detalle?.Table;
      if (!Array.isArray(items)) {
        throw new TypeError(
          "La respuesta de Siesa no contiene productos en items ni en detalle.Table.",
        );
      }

      setProducts(items.map(normalizeSiesaProduct));
      setActiveCatalog(catalogType);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoadingCatalog(null);
    }
  }

  function handleSelect(reference) {
    setSelected((previous) =>
      previous.includes(reference)
        ? previous.filter((item) => item !== reference)
        : [...previous, reference],
    );
  }

  function handleSelectAll() {
    setSelected(
      allSelected ? [] : availableProducts.map((product) => product.reference),
    );
  }

  async function handleImport() {
    const items = products.filter(
      (product) =>
        !product.alreadyImported && selected.includes(product.reference),
    );
    if (items.length === 0) return;

    try {
      setImporting(true);
      setError("");
      const importProducts =
        activeCatalog === "finished"
          ? importSiesaFinishedProducts
          : importSiesaProducts;
      const result = await importProducts({
        items: items.map(({ externalId, reference, name, unit }) => ({
          externalId,
          reference,
          name,
          unit,
        })),
      });

      onNotify({
        type: "success",
        message: `${result.message} Nuevos: ${result.imported}. Omitidos: ${result.skipped}.`,
      });
      onImportSuccess();
      await handleSearch(activeCatalog);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setImporting(false);
    }
  }

  return (
    <>
      <section
        className={`panel provider-panel siesa-import-panel${selected.length > 0 ? " has-selection" : ""}`}
      >
      <div className="panel-heading provider-panel-heading">
        <div>
          <h2>Importar desde Siesa</h2>
          <p>
            Consulta el catálogo y selecciona los productos que deseas importar.
          </p>
        </div>
        <button
          className="btn-secondary"
          disabled={loading || importing}
          onClick={() => handleSearch("raw")}
          type="button"
        >
          {loadingCatalog === "raw"
            ? "Consultando..."
            : "Consultar en Siesa materia prima"}
        </button>
        <button
          className="btn-secondary"
          disabled={loading || importing}
          onClick={() => handleSearch("finished")}
          type="button"
        >
          {loadingCatalog === "finished"
            ? "Consultando..."
            : "Consultar en Siesa productos terminados"}
        </button>
      </div>

      {error && (
        <div className="siesa-import-alert siesa-import-error" role="alert">
          <CircleAlert aria-hidden="true" size={18} />
          <span>{error}</span>
        </div>
      )}

      <div aria-live="polite" className="siesa-import-summary">
        <span>
          Encontrados: <strong>{products.length}</strong>
        </span>
        <span>
          Disponibles: <strong>{availableProducts.length}</strong>
        </span>
        <span>
          Seleccionados: <strong>{selected.length}</strong>
        </span>
      </div>

      <div className="table-wrap">
        <table className="siesa-import-table">
          <caption className="sr-only">
            Productos disponibles para importar desde Siesa
          </caption>
          <thead>
            <tr>
              <th scope="col">
                <input
                  aria-label="Seleccionar todos los productos disponibles"
                  checked={allSelected}
                  disabled={
                    availableProducts.length === 0 || loading || importing
                  }
                  onChange={handleSelectAll}
                  ref={selectAllCheckboxRef}
                  type="checkbox"
                />
              </th>
              <th scope="col">Referencia</th>
              <th scope="col">Descripción</th>
              <th scope="col">Unidad</th>
              <th scope="col">Estado</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              // 🟢 CORRECCIÓN: Usar product.reference como llave única
              <tr key={product.reference}>
                <td>
                  <input
                    aria-label={`Seleccionar ${product.name}`}
                    checked={selected.includes(product.reference)}
                    disabled={product.alreadyImported || loading || importing}
                    onChange={() => handleSelect(product.reference)}
                    type="checkbox"
                  />
                </td>
                <td>{product.reference}</td>
                <td>{product.name}</td>
                <td>{product.unit ?? "—"}</td>
                <td>
                  <span
                    className={
                      product.alreadyImported
                        ? "siesa-import-status is-imported"
                        : "siesa-import-status"
                    }
                  >
                    {product.alreadyImported ? "Ya importado" : "Disponible"}
                  </span>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr className="siesa-import-empty-row">
                <td colSpan={5}>
                  {loading
                    ? "Consultando productos..."
                    : "No hay productos para mostrar. Consulta Siesa para cargar el catálogo."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <footer
        className={`siesa-import-footer${selected.length > 0 ? " is-sticky" : ""}`}
      >
        <span>{selected.length} productos seleccionados</span>
        <button
          className="btn-primary"
          disabled={selected.length === 0 || importing || loading}
          onClick={handleImport}
          type="button"
        >
          {importing
            ? "Importando..."
            : `Importar seleccionados (${selected.length})`}
        </button>
      </footer>
      </section>
      {loadingCatalog && (
        <BlockingOverlay
          message={
            loadingCatalog === "finished"
              ? "Consultando productos terminados en SIESA..."
              : "Consultando materias primas en SIESA..."
          }
        />
      )}
    </>
  );
}

export default SiesaImportPanel;
