import { useState } from "react";
import SearchableSelect from "../../../../components/ui/SearchableSelect.jsx";

function RecipeDetailForm({
  products,
  initialValues,
  onSubmit,
  onCancel,
  submitting,
  error,
}) {
  const finalProducts = products.filter(
    (product) => product.categoryId === 1 || product.category?.id === 1,
  );

  const [productId, setProductId] = useState(
    String(initialValues?.productId ?? initialValues?.product?.id ?? ""),
  );
  const [amount, setAmount] = useState(
    initialValues?.amount == null ? "" : String(initialValues.amount),
  );
  const [observation, setObservation] = useState(
    initialValues?.observation ?? "",
  );

  async function handleSubmit(event) {
    event.preventDefault();
    const product = finalProducts.find((item) => String(item.id) === productId);
    if (!product) return;

    await onSubmit({
      productId: product.id,
      amount: amount === "" ? null : Number(amount),
      observation: observation.trim() || null,
    });
  }

  let submitButtonLabel = "Agregar producto";
  if (submitting) {
    submitButtonLabel = "Guardando...";
  } else if (initialValues) {
    submitButtonLabel = "Guardar cambios";
  }

  return (
    <form className="entity-form" onSubmit={handleSubmit}>
      <div className="entity-form-grid">
        <SearchableSelect
          autoFocus
          label="Producto"
          name="productId"
          onValueChange={setProductId}
          options={finalProducts.map((product) => ({
            value: String(product.id),
            label:
              product.name + (product.code ? " · " + product.code : ""),
            searchText: `${product.name} ${product.code ?? ""}`,
          }))}
          placeholder="Selecciona un producto"
          required
          value={productId}
        />
        <label className="entity-form-field">
          <span>Cantidad</span>
          <input
            min="0.01"
            onChange={(event) => setAmount(event.target.value)}
            step="0.01"
            type="number"
            value={amount}
          />
        </label>
        <label className="entity-form-field">
          <span>Observación</span>
          <textarea
            maxLength={30}
            onChange={(event) => setObservation(event.target.value)}
            rows="2"
            value={observation}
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
          {submitButtonLabel}
        </button>
      </div>
    </form>
  );
}

export default RecipeDetailForm;
