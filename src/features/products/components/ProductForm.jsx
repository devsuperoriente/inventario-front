import { useState } from "react";
import Modal from "../../../components/ui/Modal.jsx";
import SearchableSelect from "../../../components/ui/SearchableSelect.jsx";

const emptyFormData = {
  name: "",
  code: "",
  categoryId: "",
  unitsMeasurementId: "",
  quantityInGrams: 0,
};

function ProductForm({
  categories,
  measurementUnits,
  preferredCategoryId = "",
  initialValues,
  onSubmit,
  onCancel,
  submitting,
  error,
}) {
  const [formData, setFormData] = useState(() => ({
    ...emptyFormData,
    ...initialValues,
    name: initialValues?.name ?? "",
    code: initialValues?.code ?? "",
    quantityInGrams: initialValues?.quantityInGrams ?? 0,
    categoryId: String(
      initialValues?.categoryId ??
        initialValues?.category?.id ??
        preferredCategoryId,
    ),
    unitsMeasurementId: String(
      initialValues?.unitsMeasurementId ??
        initialValues?.unitsMeasurement?.id ??
        "",
    ),
  }));

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((currentData) => ({ ...currentData, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const category = categories.find(
      (item) => String(item.id) === formData.categoryId,
    );
    const measurementUnit = measurementUnits.find(
      (item) => String(item.id) === formData.unitsMeasurementId,
    );

    if (!category || !measurementUnit) return;

    await onSubmit({
      name: formData.name.trim(),
      code: formData.code.trim(),
      quantityInGrams: Number(formData.quantityInGrams),
      categoryId: category.id,
      unitsMeasurementId: measurementUnit.id,
    });
  }

  let submitButtonText;
  if (submitting) {
    submitButtonText = "Guardando...";
  } else if (initialValues) {
    submitButtonText = "Guardar cambios";
  } else {
    submitButtonText = "Guardar producto";
  }

  return (
    <Modal
      closeDisabled={submitting}
      description="Asocia el producto a una categoria y una unidad de medida."
      onClose={onCancel}
      title={initialValues ? "Modificar producto" : "Nuevo producto"}
    >
      <form className="entity-form" onSubmit={handleSubmit}>
        <div className="entity-form-grid product-form-grid">
          <label className="entity-form-field">
            <span>
              Nombre <span aria-hidden="true">*</span>
            </span>
            <input
              autoComplete="off"
              maxLength={120}
              name="name"
              onChange={handleChange}
              placeholder="Harina de trigo"
              required
              value={formData.name}
            />
          </label>

          <label className="entity-form-field">
            <span>Codigo / SKU</span>
            <input
              autoComplete="off"
              maxLength={40}
              name="code"
              onChange={handleChange}
              placeholder="HAR-001"
              value={formData.code}
            />
          </label>

          <label className="entity-form-field">
            <span>Valor en gramos o mililitros</span>
            <input
              autoComplete="off"
              maxLength={40}
              name="quantityInGrams"
              onChange={handleChange}
              placeholder="1000"
              value={formData.quantityInGrams}
            />
          </label>

          <SearchableSelect
            label="Categoria"
            name="categoryId"
            onValueChange={(value) =>
              setFormData((currentData) => ({
                ...currentData,
                categoryId: value,
              }))
            }
            options={categories.map((category) => ({
              value: String(category.id),
              label: category.name,
            }))}
            placeholder="Selecciona una categoria"
            required
            value={formData.categoryId}
          />

          <SearchableSelect
            label="Unidad de medida"
            name="unitsMeasurementId"
            onValueChange={(value) =>
              setFormData((currentData) => ({
                ...currentData,
                unitsMeasurementId: value,
              }))
            }
            options={measurementUnits.map((unit) => {
              const abbreviation = unit.abbreviation
                ? " (" + unit.abbreviation + ")"
                : "";

              return {
                value: String(unit.id),
                label: unit.name + abbreviation,
                searchText: unit.name + " " + (unit.abbreviation ?? ""),
              };
            })}
            placeholder="Selecciona una unidad"
            required
            value={formData.unitsMeasurementId}
          />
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
            {submitButtonText}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default ProductForm;
