import { useState } from "react";
import SearchableSelect from "../../../../components/ui/SearchableSelect.jsx";

function OrderDetailForm({
  products = [],
  initialValues,
  onSubmit,
  onCancel,
  submitting,
  error,
}) {
  // Filtramos para quedarnos solo con los productos de tipo final
  // (Ajusta 'product.type === "FINAL"' o la condición exacta que uses en tu base de datos)
  // Si tu producto guarda la categoría como un objeto (relación) o como un ID directo
  const finalProducts = products.filter(
    (product) => product.categoryId === 3 || product.category?.id === 3,
  );

  const [productId, setProductId] = useState(
    String(initialValues?.productId ?? initialValues?.product?.id ?? ""),
  );
  const [amount, setAmount] = useState(String(initialValues?.amount ?? "1"));

  async function handleSubmit(event) {
    event.preventDefault();
    // Buscamos dentro de los productos filtrados
    const product = finalProducts.find((item) => String(item.id) === productId);
    const numericAmount = Number(amount);

    if (!product || !Number.isFinite(numericAmount) || numericAmount <= 0)
      return;

    await onSubmit({ productId: product.id, amount: numericAmount });
  }

  let submitLabel;
  if (submitting) {
    submitLabel = "Guardando...";
  } else if (initialValues) {
    submitLabel = "Guardar cambios";
  } else {
    submitLabel = "Agregar producto";
  }

  return (
    <form className="entity-form order-detail-form" onSubmit={handleSubmit}>
      <div className="entity-form-grid order-detail-form-grid">
        <SearchableSelect
          autoFocus
          label="Producto final"
          name="productId"
          onValueChange={setProductId}
          options={finalProducts.map((product) => ({
            value: String(product.id),
            label: product.code
              ? `${product.name} · ${product.code}`
              : product.name,
            searchText: `${product.name} ${product.code ?? ""}`,
          }))}
          placeholder="Selecciona un producto final"
          required
          value={productId}
        />

        <label className="entity-form-field">
          <span>
            Cantidad <span aria-hidden="true">*</span>
          </span>
          <input
            min="0.01"
            onChange={(event) => setAmount(event.target.value)}
            required
            step="any"
            type="number"
            value={amount}
          />
        </label>
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="entity-form-actions">
        <button
          className="btn-secondary"
          disabled={submitting}
          onClick={onCancel}
          type="button"
        >
          Cancelar
        </button>
        <button className="btn-primary" disabled={submitting} type="submit">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}

export default OrderDetailForm;
