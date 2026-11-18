import SearchableSelect from "../../../components/ui/SearchableSelect.jsx";

function InventoryFilters({ search, onSearchChange, status, onStatusChange }) {
  return (
    <div className="inventory-filters">
      <label className="search-field">
        <span className="sr-only">Buscar insumo, lote o proveedor</span>
        <span aria-hidden="true">Buscar</span>
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Insumo, lote o proveedor"
        />
      </label>
      <SearchableSelect
        fieldClassName="filter-field searchable-select-inline"
        label="Filtrar por estado"
        name="status"
        onValueChange={onStatusChange}
        options={[
          { value: "all", label: "Todos los estados" },
          { value: "available", label: "Disponible" },
          { value: "low", label: "Stock bajo" },
          { value: "expiring", label: "Por vencer" },
        ]}
        placeholder="Todos los estados"
        showLabel={false}
        value={status}
      />
    </div>
  );
}

export default InventoryFilters;
