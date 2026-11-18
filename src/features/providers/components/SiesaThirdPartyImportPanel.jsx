import { useMemo, useState } from "react";
import { CircleAlert } from "lucide-react";
import {
  getSiesaThirdParties,
  importSiesaThirdParties,
} from "../services/siesaThirdPartyImportService.js";

function getFirstValue(record, fields) {
  for (const field of fields) {
    if (record[field] !== undefined && record[field] !== null) {
      return record[field];
    }
  }
  return "";
}

function normalizeSiesaThirdParty(thirdParty, index) {
  const reference = getFirstValue(thirdParty, ["reference", "f200_nit", "nit"]);
  const name = getFirstValue(thirdParty, ["name", "f200_razon_social"]);

  return {
    selectionId: reference || index,
    reference,
    name,
    alreadyImported: Boolean(
      getFirstValue(thirdParty, ["alreadyImported", "already_imported"]),
    ),
  };
}

function SiesaThirdPartyImportPanel({ onNotify }) {
  const [thirdParties, setThirdParties] = useState([]);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const availableThirdParties = thirdParties.filter(
    (thirdParty) => !thirdParty.alreadyImported,
  );
  const filteredThirdParties = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();
    if (!normalizedSearch) return thirdParties;

    return thirdParties.filter((thirdParty) =>
      [thirdParty.reference, thirdParty.name].some((value) =>
        String(value ?? "")
          .toLocaleLowerCase()
          .includes(normalizedSearch),
      ),
    );
  }, [search, thirdParties]);
  const visibleAvailableThirdParties = filteredThirdParties.filter(
    (thirdParty) => !thirdParty.alreadyImported,
  );
  const allSelected =
    visibleAvailableThirdParties.length > 0 &&
    visibleAvailableThirdParties.every((thirdParty) =>
      selected.includes(thirdParty.selectionId),
    );

  async function handleSearch() {
    try {
      setLoading(true);
      setError("");
      setSelected([]);

      const response = await getSiesaThirdParties();
      if (response?.codigo !== undefined && response.codigo !== 0) {
        throw new Error(
          response.mensaje || "Siesa no pudo consultar los terceros.",
        );
      }

      const items =
        response?.items ?? response?.detalle?.Datos ?? response?.detalle?.Table;
      if (!Array.isArray(items)) {
        throw new Error(
          "La respuesta de Siesa no contiene terceros en items ni en detalle.Datos.",
        );
      }

      setThirdParties(items.map(normalizeSiesaThirdParty));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  function handleSelect(id) {
    setSelected((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id],
    );
  }

  function handleSelectAll() {
    const visibleIds = new Set(
      visibleAvailableThirdParties.map((thirdParty) => thirdParty.selectionId),
    );
    setSelected((previous) =>
      allSelected
        ? previous.filter((id) => !visibleIds.has(id))
        : [
            ...new Set([
              ...previous,
              ...visibleAvailableThirdParties.map(
                (thirdParty) => thirdParty.selectionId,
              ),
            ]),
          ],
    );
  }

  async function handleImport() {
    const items = thirdParties.filter(
      (thirdParty) =>
        !thirdParty.alreadyImported &&
        selected.includes(thirdParty.selectionId),
    );
    if (items.length === 0) return;

    try {
      setImporting(true);
      setError("");
      const result = await importSiesaThirdParties({
        items: items.map(({ reference, name }) => ({ nit: reference, name })),
      });

      onNotify({
        type: "success",
        message: `${result.message} Nuevos: ${result.imported}. Omitidos: ${result.skipped}.`,
      });
      await handleSearch();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setImporting(false);
    }
  }

  return (
    <section className="panel provider-panel siesa-import-panel">
      <div className="panel-heading provider-panel-heading">
        <div>
          <h2>Importar desde Siesa</h2>
          <p>
            Consulta los terceros y selecciona los proveedores que deseas
            importar.
          </p>
        </div>
        <button
          className="btn-secondary"
          disabled={loading || importing}
          onClick={handleSearch}
          type="button"
        >
          {loading ? "Consultando..." : "Consultar Siesa"}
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
          Encontrados: <strong>{thirdParties.length}</strong>
        </span>
        <span>
          Disponibles: <strong>{availableThirdParties.length}</strong>
        </span>
        <span>
          Seleccionados: <strong>{selected.length}</strong>
        </span>
      </div>

      <div className="inventory-filters siesa-import-filters">
        <label className="search-field">
          <span className="sr-only">Buscar terceros por NIT o nombre</span>
          <span aria-hidden="true">Buscar</span>
          <input
            autoComplete="off"
            onChange={(event) => setSearch(event.target.value)}
            placeholder="NIT o nombre"
            type="search"
            value={search}
          />
        </label>
      </div>

      <div className="table-wrap">
        <table className="siesa-import-table">
          <caption className="sr-only">
            Terceros disponibles para importar como proveedores desde Siesa
          </caption>
          <thead>
            <tr>
              <th scope="col">
                <input
                  aria-label="Seleccionar todos los terceros disponibles visibles"
                  checked={allSelected}
                  disabled={
                    visibleAvailableThirdParties.length === 0 ||
                    loading ||
                    importing
                  }
                  onChange={handleSelectAll}
                  type="checkbox"
                />
              </th>
              <th scope="col">NIT</th>
              <th scope="col">Nombre</th>
              <th scope="col">Estado</th>
            </tr>
          </thead>
          <tbody>
            {filteredThirdParties.map((thirdParty) => (
              <tr key={thirdParty.selectionId}>
                <td>
                  <input
                    aria-label={`Seleccionar ${thirdParty.name}`}
                    checked={selected.includes(thirdParty.selectionId)}
                    disabled={
                      thirdParty.alreadyImported || loading || importing
                    }
                    onChange={() => handleSelect(thirdParty.selectionId)}
                    type="checkbox"
                  />
                </td>
                <td>{thirdParty.reference || "—"}</td>
                <td>{thirdParty.name}</td>
                <td>
                  <span
                    className={
                      thirdParty.alreadyImported
                        ? "siesa-import-status is-imported"
                        : "siesa-import-status"
                    }
                  >
                    {thirdParty.alreadyImported ? "Ya importado" : "Disponible"}
                  </span>
                </td>
              </tr>
            ))}
            {filteredThirdParties.length === 0 && (
              <tr className="siesa-import-empty-row">
                <td colSpan={4}>
                  {loading
                    ? "Consultando terceros..."
                    : thirdParties.length > 0
                      ? "No hay terceros que coincidan con la búsqueda."
                      : "No hay terceros para mostrar. Consulta Siesa para cargar el catálogo."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <footer className="siesa-import-footer">
        <span>{selected.length} terceros seleccionados</span>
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
  );
}

export default SiesaThirdPartyImportPanel;
