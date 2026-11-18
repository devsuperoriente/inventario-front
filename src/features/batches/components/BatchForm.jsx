import { useEffect, useState } from "react";
import Modal from "../../../components/ui/Modal.jsx";
import SearchableSelect from "../../../components/ui/SearchableSelect.jsx";

const emptyForm = {
  code: "",
  quantityInitial: "",
  priceUnitInGrOrMl: "",
  priceTotal: "",
  entryDate: "",
  expirationDate: "",
  conservationMethod: "",
  temperature1: "",
  temperature2: "",
  temperature3: "",
  organolepticCharacteristics: false,
  qualityCertificate: false,
  packagingCharacteristics: false,
  transportCharacteristics: false,
  qualityStatus: "",
  observation: "",
  productId: "",
  providerId: "",
};

const conservationMethods = ["REFRIGERACION", "AMBIENTE", "CONGELADO"];
const qualityStatuses = ["ACEPTADO", "SEGREGADO", "RECHAZADO"];

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getAverageTemperature(formData) {
  const temperatures = [
    formData.temperature1,
    formData.temperature2,
    formData.temperature3,
  ]
    .filter((value) => value !== "")
    .map(Number);

  if (temperatures.length === 0) return null;

  return Number(
    (
      temperatures.reduce((total, value) => total + value, 0) /
      temperatures.length
    ).toFixed(2),
  );
}

function getPriceCalculations(formData, priceEntryMode, quantityInGrams) {
  const totalQuantityInGrOrMl =
    Number(formData.quantityInitial) * Number(quantityInGrams);

  if (priceEntryMode === "total") {
    if (formData.priceTotal === "") {
      return {
        priceUnitInGrOrMl: null,
        priceUnitInKgOrL: null,
        priceTotal: null,
      };
    }

    const priceTotal = Number(formData.priceTotal);
    if (!Number.isFinite(totalQuantityInGrOrMl) || totalQuantityInGrOrMl <= 0) {
      return { priceUnitInGrOrMl: null, priceUnitInKgOrL: null, priceTotal };
    }
    const priceUnitInGrOrMl = Number(
      (priceTotal / totalQuantityInGrOrMl).toFixed(9),
    );
    const priceUnitInKgOrL = Number((priceUnitInGrOrMl * 1000).toFixed(6));

    return { priceUnitInGrOrMl, priceUnitInKgOrL, priceTotal };
  }

  if (formData.priceUnitInGrOrMl === "") {
    return {
      priceUnitInGrOrMl: null,
      priceUnitInKgOrL: null,
      priceTotal: null,
    };
  }

  const priceUnitInGrOrMl = Number(formData.priceUnitInGrOrMl);
  const priceUnitInKgOrL = Number((priceUnitInGrOrMl * 1000).toFixed(6));
  const priceTotal =
    !Number.isFinite(totalQuantityInGrOrMl) || totalQuantityInGrOrMl <= 0
      ? null
      : Number((priceUnitInGrOrMl * totalQuantityInGrOrMl).toFixed(2));

  return { priceUnitInGrOrMl, priceUnitInKgOrL, priceTotal };
}

function BatchForm({
  initialValues,
  products,
  providers,
  onSubmit,
  onCancel,
  submitting,
  error,
}) {
  const [formData, setFormData] = useState(() => ({
    ...emptyForm,
    code: initialValues?.code ?? "",
    quantityInitial: String(initialValues?.quantityInitial ?? ""),
    priceUnitInGrOrMl: String(initialValues?.priceUnitInGrOrMl ?? ""),
    priceTotal: String(initialValues?.priceTotal ?? ""),
    entryDate: initialValues?.entryDate?.slice(0, 10) ?? getTodayDate(),
    expirationDate: initialValues?.expirationDate?.slice(0, 10) ?? "",
    conservationMethod: initialValues?.conservationMethod ?? "",
    temperature1: String(
      initialValues?.temperature1 ?? initialValues?.temperature ?? "",
    ),
    temperature2: String(initialValues?.temperature2 ?? ""),
    temperature3: String(initialValues?.temperature3 ?? ""),
    organolepticCharacteristics: Boolean(
      initialValues?.organolepticCharacteristics,
    ),
    qualityCertificate: Boolean(initialValues?.qualityCertificate),
    packagingCharacteristics: Boolean(initialValues?.packagingCharacteristics),
    transportCharacteristics: Boolean(initialValues?.transportCharacteristics),
    qualityStatus: initialValues?.qualityStatus ?? "",
    observation: initialValues?.observation ?? "",
    productId: String(
      initialValues?.productId ?? initialValues?.product?.id ?? "",
    ),
    providerId: String(
      initialValues?.providerId ?? initialValues?.provider?.id ?? "",
    ),
  }));
  const [priceEntryMode, setPriceEntryMode] = useState(() =>
    initialValues?.priceTotal != null ? "total" : "unit",
  );

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(
    initialValues?.imageUrl ?? "",
  );
  const [selectionError, setSelectionError] = useState("");
  const selectedProduct = products.find(
    (product) => String(product.id) === formData.productId,
  );
  const quantityInGrams = Number(selectedProduct?.quantityInGrams);
  const hasInvalidQuantityInGrams =
    selectedProduct &&
    (!Number.isFinite(quantityInGrams) || quantityInGrams <= 0);
  const pricingContextClassName = hasInvalidQuantityInGrams
    ? "batch-pricing-context has-error"
    : "batch-pricing-context";

  let pricingContextMessage =
    "Selecciona un producto para calcular el contenido total.";

  if (selectedProduct) {
    if (!Number.isFinite(quantityInGrams) || quantityInGrams <= 0) {
      pricingContextMessage = `El producto "${selectedProduct.name}" no tiene un contenido válido en gramos o mililitros. Configúralo en el producto para calcular los precios.`;
    } else {
      pricingContextMessage = `Contenido por unidad: ${quantityInGrams} g/ml · Contenido total: ${
        Number(formData.quantityInitial || 0) * quantityInGrams
      } g/ml`;
    }
  }

  const productOptions = products
    .filter(
      (product) => product.category?.name?.toLowerCase() === "materia prima",
    )
    .map((product) => ({
      value: String(product.id),
      label: product.code ? `${product.name} · ${product.code}` : product.name,
      searchText: `${product.name} ${product.code ?? ""}`,
    }));
  const providerOptions = providers.map((provider) => ({
    value: String(provider.id),
    label: provider.name,
  }));
  const averageTemperature = getAverageTemperature(formData);
  const priceCalculations = getPriceCalculations(
    formData,
    priceEntryMode,
    quantityInGrams,
  );

  useEffect(() => {
    if (!imagePreview.startsWith("blob:")) return undefined;
    return () => URL.revokeObjectURL(imagePreview);
  }, [imagePreview]);

  function handleChange(event) {
    const { checked, name, type, value } = event.target;
    if (name === "priceUnitInGrOrMl") setPriceEntryMode("unit");
    if (name === "priceTotal") setPriceEntryMode("total");
    setFormData((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0] ?? null;
    const currentImageUrl = initialValues?.imageUrl ?? "";

    if (file && !file.type.startsWith("image/")) {
      event.target.value = "";
      setImageFile(null);
      setImagePreview(currentImageUrl);
      setFormData((current) => ({
        ...current,
        imageError: "Selecciona un archivo de imagen válido.",
      }));
      return;
    }

    if (file && file.size > 5 * 1024 * 1024) {
      event.target.value = "";
      setImageFile(null);
      setImagePreview(currentImageUrl);
      setFormData((current) => ({
        ...current,
        imageError: "La imagen no puede superar 5 MB.",
      }));
      return;
    }

    setImageFile(file);
    setFormData((current) => ({ ...current, imageError: "" }));
    setImagePreview(file ? URL.createObjectURL(file) : currentImageUrl);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const provider = providers.find(
      (item) => String(item.id) === formData.providerId,
    );
    if (!selectedProduct || !provider) {
      setSelectionError("Selecciona un producto y un proveedor.");
      return;
    }
    const hasPrice =
      formData.priceUnitInGrOrMl !== "" || formData.priceTotal !== "";
    if (
      hasPrice &&
      (!Number.isFinite(quantityInGrams) || quantityInGrams <= 0)
    ) {
      setSelectionError(
        "El producto seleccionado no tiene un contenido en gramos o mililitros válido. Configúralo en el producto para calcular los precios.",
      );
      return;
    }
    if (hasPrice && Number(formData.quantityInitial) <= 0) {
      setSelectionError("Ingresa una cantidad de unidades mayor que cero.");
      return;
    }
    setSelectionError("");

    const currentImageUrl =
      initialValues?.imageUrl ?? initialValues?.image ?? null;
    let priceTotal = null;
    if (priceCalculations.priceTotal != null) {
      if (priceEntryMode === "total") {
        priceTotal = formData.priceTotal;
      } else {
        priceTotal = priceCalculations.priceTotal.toFixed(2);
      }
    }
    await onSubmit({
      batchData: {
        code: formData.code.trim(),
        quantityInitial: Number(formData.quantityInitial),
        priceUnitInGrOrMl:
          priceCalculations.priceUnitInGrOrMl == null
            ? null
            : priceCalculations.priceUnitInGrOrMl.toString(),
        priceUnitInKgOrL:
          priceCalculations.priceUnitInKgOrL == null
            ? null
            : priceCalculations.priceUnitInKgOrL.toFixed(6),
        priceTotal,
        entryDate: formData.entryDate,
        expirationDate: formData.expirationDate,
        conservationMethod: formData.conservationMethod,
        temperature1:
          formData.temperature1 === "" ? null : Number(formData.temperature1),
        temperature2:
          formData.temperature2 === "" ? null : Number(formData.temperature2),
        temperature3:
          formData.temperature3 === "" ? null : Number(formData.temperature3),
        averageTemperature,
        organolepticCharacteristics: formData.organolepticCharacteristics,
        qualityCertificate: formData.qualityCertificate,
        packagingCharacteristics: formData.packagingCharacteristics,
        transportCharacteristics: formData.transportCharacteristics,
        qualityStatus: formData.qualityStatus,
        observation: formData.observation.trim(), // Envia "" si está vacío en vez de null
        productId: selectedProduct.id,
        providerId: provider.id,
        ...(currentImageUrl ? { imageUrl: currentImageUrl } : {}),
      },
      imageFile,
    });
  }

  let submitButtonText;
  if (submitting) {
    submitButtonText = "Guardando...";
  } else if (initialValues) {
    submitButtonText = "Guardar cambios";
  } else {
    submitButtonText = "Guardar lote";
  }

  return (
    <Modal
      closeDisabled={submitting}
      description="Asocia el lote a un producto y proveedor, y registra sus datos de recepción e inspección."
      onClose={onCancel}
      title={initialValues ? "Modificar lote" : "Nuevo lote"}
    >
      <form className="entity-form" onSubmit={handleSubmit}>
        <div className="batch-form-sections">
          <section
            aria-labelledby="batch-form-info-heading"
            className="batch-form-section"
          >
            <div className="batch-form-section-heading">
              <h3 id="batch-form-info-heading">Información del lote</h3>
              <p>Identificación, producto, proveedor y fechas de recepción.</p>
            </div>
            <div className="entity-form-grid batch-form-grid">
              <label className="entity-form-field">
                <span>
                  Código del lote <span aria-hidden="true">*</span>
                </span>
                <input
                  maxLength={100}
                  name="code"
                  onChange={handleChange}
                  required
                  value={formData.code}
                />
              </label>

              <SearchableSelect
                label="Producto"
                name="productId"
                onValueChange={(value) => {
                  setFormData((current) => ({ ...current, productId: value }));
                  setSelectionError("");
                }}
                options={productOptions}
                placeholder="Selecciona un producto"
                required
                value={formData.productId}
              />

              <SearchableSelect
                label="Proveedor"
                name="providerId"
                onValueChange={(value) => {
                  setFormData((current) => ({ ...current, providerId: value }));
                  setSelectionError("");
                }}
                options={providerOptions}
                placeholder="Selecciona un proveedor"
                required
                value={formData.providerId}
              />

              <label className="entity-form-field">
                <span>
                  Cantidad de unidades <span aria-hidden="true">*</span>
                </span>
                <input
                  min="0.01"
                  name="quantityInitial"
                  onChange={handleChange}
                  required
                  step="0.01"
                  type="number"
                  value={formData.quantityInitial}
                />
              </label>

              <label className="entity-form-field">
                <span>
                  Fecha de ingreso <span aria-hidden="true">*</span>
                </span>
                <input
                  name="entryDate"
                  onChange={handleChange}
                  required
                  type="date"
                  value={formData.entryDate}
                />
              </label>

              <label className="entity-form-field">
                <span>
                  Fecha de vencimiento <span aria-hidden="true">*</span>
                </span>
                <input
                  min={formData.entryDate}
                  name="expirationDate"
                  onChange={handleChange}
                  required
                  type="date"
                  value={formData.expirationDate}
                />
              </label>
            </div>
          </section>

          <section
            aria-labelledby="batch-form-pricing-heading"
            className="batch-form-section"
          >
            <div className="batch-form-section-heading">
              <h3 id="batch-form-pricing-heading">Precio del lote</h3>
              <p>
                Ingresa el precio por gramo/ml o el total del lote. Los demás
                valores se calculan con la cantidad de unidades y el contenido
                configurado en el producto.
              </p>
            </div>
            <p className={pricingContextClassName}>{pricingContextMessage}</p>
            <div className="entity-form-grid batch-form-grid">
              <label className="entity-form-field">
                <span>Precio por gramo o mililitro</span>
                <input
                  min="0"
                  name="priceUnitInGrOrMl"
                  onChange={handleChange}
                  step="any"
                  type="number"
                  value={
                    priceEntryMode === "total"
                      ? (priceCalculations.priceUnitInGrOrMl?.toFixed(9) ?? "")
                      : formData.priceUnitInGrOrMl
                  }
                />
              </label>

              <label className="entity-form-field">
                <span>Precio por kg o L</span>
                <input
                  readOnly
                  type="number"
                  value={
                    priceCalculations.priceUnitInKgOrL == null
                      ? ""
                      : priceCalculations.priceUnitInKgOrL.toFixed(6)
                  }
                />
              </label>

              <label className="entity-form-field">
                <span>Precio total del lote</span>
                <input
                  min="0"
                  name="priceTotal"
                  onChange={handleChange}
                  step="any"
                  type="number"
                  value={
                    priceEntryMode === "total"
                      ? formData.priceTotal
                      : (priceCalculations.priceTotal?.toFixed(2) ?? "")
                  }
                />
              </label>
            </div>
          </section>

          <section
            aria-labelledby="batch-form-conservation-heading"
            className="batch-form-section"
          >
            <div className="batch-form-section-heading">
              <h3 id="batch-form-conservation-heading">
                Conservación y temperatura
              </h3>
              <p>
                Registra el método de conservación y las mediciones de ingreso.
              </p>
            </div>
            <div className="entity-form-grid batch-form-grid">
              <label className="entity-form-field">
                <span>
                  Método de conservación <span aria-hidden="true">*</span>
                </span>
                <select
                  name="conservationMethod"
                  onChange={handleChange}
                  required
                  value={formData.conservationMethod}
                >
                  <option value="">Selecciona un método</option>
                  {conservationMethods.map((method) => (
                    <option key={method} value={method}>
                      {method}
                    </option>
                  ))}
                </select>
              </label>

              {[1, 2, 3].map((measurement) => {
                const name = `temperature${measurement}`;
                return (
                  <label className="entity-form-field" key={name}>
                    <span>Temperatura {measurement} (°C)</span>
                    <input
                      name={name}
                      onChange={handleChange}
                      step="0.01"
                      type="number"
                      value={formData[name]}
                    />
                  </label>
                );
              })}

              <label className="entity-form-field">
                <span>Temperatura promedio (°C)</span>
                <input
                  readOnly
                  type="number"
                  value={averageTemperature ?? ""}
                />
              </label>

              <label className="entity-form-field">
                <span>Imagen (máximo 5 MB)</span>
                <input
                  accept="image/*"
                  name="imageUrl"
                  onChange={handleImageChange}
                  type="file"
                />
              </label>
            </div>
            {imagePreview && (
              <div className="batch-image-preview">
                <img alt="Vista previa del lote" src={imagePreview} />
                <span>{imageFile?.name ?? "Imagen actual"}</span>
              </div>
            )}
          </section>

          <section
            aria-labelledby="batch-form-quality-heading"
            className="batch-form-section"
          >
            <div className="batch-form-section-heading">
              <h3 id="batch-form-quality-heading">Inspección de calidad</h3>
              <p>
                Marca las verificaciones realizadas y registra observaciones.
              </p>
            </div>
            <div className="entity-form-grid batch-form-grid">
              <fieldset className="batch-quality-fields">
                <legend>Características verificadas</legend>
                {[
                  [
                    "organolepticCharacteristics",
                    "Características organolépticas",
                  ],
                  ["qualityCertificate", "Certificado de calidad"],
                  ["packagingCharacteristics", "Características del empaque"],
                  [
                    "transportCharacteristics",
                    "Características del transporte",
                  ],
                ].map(([name, label]) => (
                  <label className="batch-checkbox-field" key={name}>
                    <input
                      checked={formData[name]}
                      name={name}
                      onChange={handleChange}
                      type="checkbox"
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </fieldset>

              <label className="entity-form-field">
                <span>
                  Estado de calidad <span aria-hidden="true">*</span>
                </span>
                <select
                  name="qualityStatus"
                  onChange={handleChange}
                  required
                  value={formData.qualityStatus}
                >
                  <option value="">Selecciona un estado</option>
                  {qualityStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>

              <label className="entity-form-field batch-observation-field">
                <span>Observación (opcional)</span>
                <textarea
                  maxLength={255}
                  name="observation"
                  onChange={handleChange}
                  rows="3"
                  value={formData.observation}
                />
              </label>
            </div>
          </section>
        </div>

        {selectionError && (
          <p className="form-error" role="alert">
            {selectionError}
          </p>
        )}
        {formData.imageError && (
          <p className="form-error" role="alert">
            {formData.imageError}
          </p>
        )}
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
          <button
            className="btn-primary"
            disabled={submitting || Boolean(formData.imageError)}
            type="submit"
          >
            {submitButtonText}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default BatchForm;
