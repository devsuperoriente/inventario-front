import { useEffect, useRef, useState } from "react";
import Modal from "../../../components/ui/Modal.jsx";
import SearchableSelect from "../../../components/ui/SearchableSelect.jsx";

const conservationMethods = ["REFRIGERACION", "AMBIENTE", "CONGELADO"];
const qualityStatuses = ["ACEPTADO", "SEGREGADO", "RECHAZADO"];

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function createProductFormData(values = {}) {
  const imageUrl = values.imageUrl ?? values.image ?? "";

  return {
    productId: String(values.productId ?? values.product?.id ?? ""),
    quantityInitial: String(values.quantityInitial ?? ""),
    priceUnitInGrOrMl: String(values.priceUnitInGrOrMl ?? ""),
    priceTotal: String(values.priceTotal ?? ""),
    priceTotalWithTax: String(values.priceTotalWithTax ?? ""),
    expirationDate: values.expirationDate?.slice(0, 10) ?? "",
    conservationMethod: values.conservationMethod ?? "",
    temperature1: String(values.temperature1 ?? values.temperature ?? ""),
    temperature2: String(values.temperature2 ?? ""),
    temperature3: String(values.temperature3 ?? ""),
    organolepticCharacteristics: Boolean(values.organolepticCharacteristics),
    qualityCertificate: Boolean(values.qualityCertificate),
    packagingCharacteristics: Boolean(values.packagingCharacteristics),
    transportCharacteristics: Boolean(values.transportCharacteristics),
    qualityStatus: values.qualityStatus ?? "",
    observation: values.observation ?? "",
    imageFile: null,
    imageUrl: imageUrl || null,
    imagePreview: imageUrl,
    imageError: "",
    invoiceCode: values.invoiceCode ?? "",
  };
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

function getUnitPriceCalculations(priceTotal, totalQuantityInGrOrMl) {
  if (
    priceTotal == null ||
    !Number.isFinite(priceTotal) ||
    !Number.isFinite(totalQuantityInGrOrMl) ||
    totalQuantityInGrOrMl <= 0
  ) {
    return { priceUnitInGrOrMl: null, priceUnitInKgOrL: null };
  }

  const priceUnitInGrOrMl = Number(
    (priceTotal / totalQuantityInGrOrMl).toFixed(9),
  );
  const priceUnitInKgOrL = Number((priceUnitInGrOrMl * 1000).toFixed(6));

  return { priceUnitInGrOrMl, priceUnitInKgOrL };
}

function getPriceCalculations(formData, quantityInGrams) {
  const totalQuantityInGrOrMl =
    Number(formData.quantityInitial) * Number(quantityInGrams);
  const enteredPriceTotal =
    formData.priceTotal === "" ? null : Number(formData.priceTotal);
  const legacyPriceTotal =
    formData.priceTotal === "" &&
    formData.priceUnitInGrOrMl !== "" &&
    Number.isFinite(totalQuantityInGrOrMl) &&
    totalQuantityInGrOrMl > 0
      ? Number(
          (
            Number(formData.priceUnitInGrOrMl) * totalQuantityInGrOrMl
          ).toFixed(2),
        )
      : null;
  const enteredTaxedPrice =
    formData.priceTotalWithTax === "" ? null : Number(formData.priceTotalWithTax);
  const priceTotal = enteredPriceTotal ?? legacyPriceTotal;
  const priceTotalWithTax = Number.isFinite(enteredTaxedPrice)
    ? enteredTaxedPrice
    : null;
  const untaxedUnitPrices = getUnitPriceCalculations(
    priceTotal,
    totalQuantityInGrOrMl,
  );
  const taxedUnitPrices = getUnitPriceCalculations(
    priceTotalWithTax,
    totalQuantityInGrOrMl,
  );

  return {
    ...untaxedUnitPrices,
    priceTotal: Number.isFinite(priceTotal) ? priceTotal : null,
    priceTotalWithTax,
    priceUnitInGrOrMlWithTax: taxedUnitPrices.priceUnitInGrOrMl,
    priceUnitInKgOrLWithTax: taxedUnitPrices.priceUnitInKgOrL,
  };
}

function getBatchPricingContext(selectedProduct, quantityInGrams, quantityInitial) {
  if (!selectedProduct) {
    return "Selecciona un producto para calcular el contenido total.";
  }
  if (!Number.isFinite(quantityInGrams) || quantityInGrams <= 0) {
    return `El producto "${selectedProduct.name}" no tiene un contenido válido en gramos o mililitros.`;
  }

  return `Contenido por unidad: ${quantityInGrams} g/ml · Contenido total: ${
    Number(quantityInitial || 0) * quantityInGrams
  } g/ml`;
}

function getProductModalTitle({
  formData,
  selectedProduct,
  activeProductIndex,
}) {
  if (selectedProduct) {
    return `${selectedProduct.name} · Lote ${formData.code}`;
  }
  if (activeProductIndex >= 0) {
    return `Producto ${activeProductIndex + 1} · Lote ${formData.code}`;
  }
  return `Agregar producto · Lote ${formData.code}`;
}

function getSubmitButtonLabel(submitting, initialValues, productEntriesCount) {
  if (submitting) return "Guardando...";
  if (initialValues) return "Guardar cambios";
  if (productEntriesCount > 1) {
    return `Guardar lote (${productEntriesCount} productos)`;
  }
  return "Guardar lote";
}

function getPricingContextClass(selectedProduct, quantityInGrams) {
  return selectedProduct &&
    (!Number.isFinite(quantityInGrams) || quantityInGrams <= 0)
    ? "batch-pricing-context has-error"
    : "batch-pricing-context";
}

function formatPrice(value) {
  return value == null ? "" : value.toFixed(2);
}

function getPriceTotalInputValue(productFormData, priceCalculations) {
  return productFormData.priceTotal !== ""
    ? productFormData.priceTotal
    : (priceCalculations.priceTotal?.toFixed(2) ?? "");
}

function getProductSaveButtonLabel(activeProductIndex) {
  return activeProductIndex >= 0
    ? "Guardar cambios del producto"
    : "Agregar producto al lote";
}

function FormError({ message }) {
  return message ? (
    <p className="form-error" role="alert">
      {message}
    </p>
  ) : null;
}

function ProductImagePreview({ productFormData, selectedProduct }) {
  if (!productFormData.imagePreview) return null;

  return (
    <div className="batch-image-preview">
      <img
        alt={`Vista previa de ${selectedProduct?.name ?? "producto"}`}
        src={productFormData.imagePreview}
      />
      <span>{productFormData.imageFile?.name ?? "Imagen actual"}</span>
    </div>
  );
}

function BatchCreationMode({ initialValues, registerInSiesa, onChange }) {
  if (initialValues) return null;

  return (
    <fieldset className="batch-creation-mode">
      <legend>Destino del registro</legend>
      <label
        aria-label="Registrar en SIESA e inventario"
        className={
          registerInSiesa
            ? "batch-creation-mode-option is-selected"
            : "batch-creation-mode-option"
        }
      >
        <input
          checked={registerInSiesa}
          name="batchCreationMode"
          onChange={() => onChange(true)}
          type="radio"
        />
        <span>
          <strong>Con SIESA</strong>
          <small>Registrar en SIESA e inventario</small>
        </span>
      </label>
      <label
        aria-label="Registrar solo en el inventario"
        className={
          !registerInSiesa
            ? "batch-creation-mode-option is-selected"
            : "batch-creation-mode-option"
        }
      >
        <input
          checked={!registerInSiesa}
          name="batchCreationMode"
          onChange={() => onChange(false)}
          type="radio"
        />
        <span>
          <strong>Sin SIESA</strong>
          <small>Registrar solo en el inventario</small>
        </span>
      </label>
    </fieldset>
  );
}

function BatchProductEntries({
  productEntries,
  products,
  initialValues,
  onEdit,
  onRemove,
}) {
  if (productEntries.length === 0) {
    return (
      <p className="batch-empty-products">
        Aún no agregas productos. Añade el primero para registrar sus datos.
      </p>
    );
  }

  return (
    <div className="batch-product-entries">
      {productEntries.map((entry) => {
        const product = products.find(
          (item) => String(item.id) === entry.data.productId,
        );
        const calculations = getPriceCalculations(
          entry.data,
          Number(product?.quantityInGrams),
        );
        const summaryPrice =
          entry.data.priceTotal !== ""
            ? entry.data.priceTotal
            : calculations.priceTotal?.toFixed(2);

        return (
          <article className="batch-product-summary" key={entry.id}>
            <div>
              <strong>{product?.name ?? "Producto"}</strong>
              <span>
                {entry.data.quantityInitial || "—"} unidades ·{" "}
                {summaryPrice ? `Total: ${summaryPrice}` : "Sin precio"}
              </span>
              <span>
                Calidad: {entry.data.qualityStatus || "Pendiente"} · Vence:{" "}
                {entry.data.expirationDate || "Sin fecha"}
              </span>
            </div>
            <div className="batch-product-summary-actions">
              <button
                className="batch-edit-product"
                onClick={() => onEdit(entry)}
                type="button"
              >
                Editar
              </button>
              {!initialValues && (
                <button
                  aria-label={`Quitar ${product?.name ?? "producto"}`}
                  className="batch-remove-product"
                  onClick={() => onRemove(entry.id)}
                  type="button"
                >
                  Quitar
                </button>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}

function AddProductButton({ initialValues, submitting, onClick }) {
  if (initialValues) return null;

  return (
    <button
      className="btn-secondary batch-add-product"
      disabled={submitting}
      onClick={onClick}
      type="button"
    >
      + Agregar producto
    </button>
  );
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
    entryDate: initialValues?.entryDate?.slice(0, 10) ?? getTodayDate(),
    providerId: String(
      initialValues?.providerId ?? initialValues?.provider?.id ?? "",
    ),
  }));
  const [registerInSiesa, setRegisterInSiesa] = useState(true);
  const initialProductEntry = initialValues
    ? [{ id: "product-0", data: createProductFormData(initialValues) }]
    : [];
  const nextProductEntryId = useRef(1);
  const imagePreviewUrls = useRef(new Set());
  const [productEntries, setProductEntries] = useState(initialProductEntry);
  const [activeProductEntryId, setActiveProductEntryId] = useState(
    initialValues ? "product-0" : null,
  );
  const [productFormData, setProductFormData] = useState(() =>
    createProductFormData(initialValues ?? {}),
  );
  const [selectionError, setSelectionError] = useState("");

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
  const selectedProvider = providers.find(
    (provider) => String(provider.id) === formData.providerId,
  );
  const selectedProduct = products.find(
    (product) => String(product.id) === productFormData.productId,
  );
  const quantityInGrams = Number(selectedProduct?.quantityInGrams);
  const priceCalculations = getPriceCalculations(
    productFormData,
    quantityInGrams,
  );
  const averageTemperature = getAverageTemperature(productFormData);

  const batchPricingContext = getBatchPricingContext(
    selectedProduct,
    quantityInGrams,
    productFormData.quantityInitial,
  );

  useEffect(
    () => () => {
      imagePreviewUrls.current.forEach((url) => URL.revokeObjectURL(url));
    },
    [],
  );

  function handleCommonChange(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    setSelectionError("");
  }

  function handleProductChange(event) {
    const { checked, name, type, value } = event.target;
    setProductFormData((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
      ...(name === "priceTotal" ? { priceUnitInGrOrMl: "" } : {}),
    }));
    setSelectionError("");
  }

  function openAddProduct() {
    if (!formData.providerId || !formData.entryDate) {
      setSelectionError(
        "Ingresa la fecha de entrega y selecciona un proveedor.",
      );
      return;
    }

    const id = `product-${nextProductEntryId.current}`;
    nextProductEntryId.current += 1;
    setProductFormData(createProductFormData());
    setActiveProductEntryId(id);
    setSelectionError("");
  }

  function openEditProduct(entry) {
    setProductFormData(entry.data);
    setActiveProductEntryId(entry.id);
    setSelectionError("");
  }

  function closeProductModal() {
    setActiveProductEntryId(null);
    setProductFormData(createProductFormData());
    setSelectionError("");
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0] ?? null;
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      event.target.value = "";
      setProductFormData((current) => ({
        ...current,
        imageError: "Selecciona un archivo de imagen válido.",
      }));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      event.target.value = "";
      setProductFormData((current) => ({
        ...current,
        imageError: "La imagen no puede superar 5 MB.",
      }));
      return;
    }

    const imagePreview = URL.createObjectURL(file);
    imagePreviewUrls.current.add(imagePreview);
    setProductFormData((current) => ({
      ...current,
      imageFile: file,
      imagePreview,
      imageError: "",
    }));
  }

  function handleProductSave(event) {
    event.preventDefault();
    if (!selectedProduct) {
      setSelectionError("Selecciona un producto.");
      return;
    }
    if (
      !Number.isFinite(Number(productFormData.quantityInitial)) ||
      Number(productFormData.quantityInitial) <= 0
    ) {
      setSelectionError("Ingresa una cantidad mayor que cero.");
      return;
    }
    if (
      !initialValues &&
      productFormData.priceUnitInGrOrMl === "" &&
      productFormData.priceTotal === ""
    ) {
      setSelectionError("Ingresa el precio por gramo/ml o el precio total.");
      return;
    }
    if (!Number.isFinite(quantityInGrams) || quantityInGrams <= 0) {
      setSelectionError(
        `El producto "${selectedProduct.name}" no tiene un contenido en gramos o mililitros válido. Configúralo en el producto para calcular los precios.`,
      );
      return;
    }

    const entry = {
      id: activeProductEntryId,
      data: { ...productFormData },
    };
    setProductEntries((current) => {
      const exists = current.some((item) => item.id === entry.id);
      return exists
        ? current.map((item) => (item.id === entry.id ? entry : item))
        : [...current, entry];
    });
    closeProductModal();
  }

  function removeProduct(entryId) {
    setProductEntries((current) =>
      current.filter((entry) => entry.id !== entryId),
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (productEntries.length === 0) {
      setSelectionError(
        "Agrega al menos un producto antes de guardar el lote.",
      );
      return;
    }

    const provider = providers.find(
      (item) => String(item.id) === formData.providerId,
    );
    if (!provider) {
      setSelectionError("Selecciona un proveedor.");
      return;
    }
    if (
      productEntries.some(
        (entry) =>
          !products.some(
            (product) => String(product.id) === entry.data.productId,
          ),
      )
    ) {
      setSelectionError("Uno de los productos ya no está disponible.");
      return;
    }
    setSelectionError("");

    const productsData = productEntries.map(({ data }) => {
      const product = products.find(
        (item) => String(item.id) === data.productId,
      );
      const productQuantityInGrams = Number(product?.quantityInGrams);
      const calculations = getPriceCalculations(data, productQuantityInGrams);
      let priceTotal = null;

      if (calculations.priceTotal != null) {
        priceTotal =
          data.priceTotal !== ""
            ? data.priceTotal
            : calculations.priceTotal.toFixed(2);
      }

      return {
        productData: {
          productId: product.id,
          quantityInitial: Number(data.quantityInitial),
          priceUnitInGrOrMl:
            calculations.priceUnitInGrOrMl == null
              ? null
              : calculations.priceUnitInGrOrMl.toString(),
          priceUnitInGrOrMlWithTax:
            calculations.priceUnitInGrOrMlWithTax == null
              ? null
              : calculations.priceUnitInGrOrMlWithTax.toString(),
          priceUnitInKgOrL:
            calculations.priceUnitInKgOrL == null
              ? null
              : calculations.priceUnitInKgOrL.toFixed(6),
          priceTotal,
          expirationDate: data.expirationDate,
          conservationMethod: data.conservationMethod,
          temperature1:
            data.temperature1 === "" ? null : Number(data.temperature1),
          temperature2:
            data.temperature2 === "" ? null : Number(data.temperature2),
          temperature3:
            data.temperature3 === "" ? null : Number(data.temperature3),
          averageTemperature: getAverageTemperature(data),
          organolepticCharacteristics: data.organolepticCharacteristics,
          qualityCertificate: data.qualityCertificate,
          packagingCharacteristics: data.packagingCharacteristics,
          transportCharacteristics: data.transportCharacteristics,
          qualityStatus: data.qualityStatus,
          observation: data.observation.trim(),
          invoiceCode: data.invoiceCode.trim(),
          ...(data.imageUrl ? { imageUrl: data.imageUrl } : {}),
        },
        imageFile: data.imageFile,
      };
    });

    const result = await onSubmit({
      batchData: {
        providerId: provider.id,
        entryDate: formData.entryDate,
      },
      productsData,
      registerInSiesa,
    });
    if (result?.savedCount > 0) {
      setProductEntries((current) => current.slice(result.savedCount));
    }
  }

  const activeProductIndex = productEntries.findIndex(
    (entry) => entry.id === activeProductEntryId,
  );
  const productModalIsOpen = activeProductEntryId !== null;
  let modalTitle = "Nuevo lote";
  if (initialValues) {
    modalTitle = "Modificar lote";
  }
  if (productModalIsOpen) {
    modalTitle = getProductModalTitle({
      formData,
      selectedProduct,
      activeProductIndex,
    });
  }

  return (
    <Modal
      closeDisabled={submitting}
      className={productModalIsOpen ? "batch-product-modal" : "batch-modal"}
      description={
        productModalIsOpen
          ? "Completa los datos de este producto. Se guardará junto con los demás al confirmar el lote."
          : "Define el lote y su proveedor; luego agrega los productos con sus propios datos."
      }
      onClose={productModalIsOpen ? closeProductModal : onCancel}
      title={modalTitle}
    >
      {productModalIsOpen ? (
        <form className="entity-form" onSubmit={handleProductSave}>
          <div className="batch-product-context">
            <span>Proveedor: {selectedProvider?.name}</span>
            <span>Entrega: {formData.entryDate}</span>
          </div>

          <div className="batch-form-sections">
            <section className="batch-form-section">
              <div className="batch-form-section-heading">
                <h3>Producto y precio</h3>
                <p>
                  Elige del catálogo: puedes usar productos creados aquí o
                  importados previamente desde SIESA. Estos datos aplican solo a
                  este producto.
                </p>
              </div>
              <div className="entity-form-grid batch-form-grid">
                <SearchableSelect
                  label="Producto"
                  name="productId"
                  onValueChange={(value) => {
                    setProductFormData((current) => ({
                      ...current,
                      productId: value,
                    }));
                    setSelectionError("");
                  }}
                  options={productOptions}
                  placeholder="Selecciona un producto"
                  required
                  value={productFormData.productId}
                />

                <label className="entity-form-field">
                  <span>
                    Lote <span aria-hidden="true">*</span>
                  </span>
                  <input
                    maxLength={100}
                    name="invoiceCode"
                    onChange={handleProductChange}
                    required
                    value={productFormData.invoiceCode}
                  />
                </label>

                <label className="entity-form-field">
                  <span>
                    Cantidad de unidades <span aria-hidden="true">*</span>
                  </span>
                  <input
                    min="0.01"
                    name="quantityInitial"
                    onChange={handleProductChange}
                    required
                    step="0.01"
                    type="number"
                    value={productFormData.quantityInitial}
                  />
                </label>
              </div>
              <p
                className={getPricingContextClass(
                  selectedProduct,
                  quantityInGrams,
                )}
              >
                {batchPricingContext}
              </p>
              <div className="batch-price-groups">
                <section className="batch-price-group">
                  <div className="batch-price-group-heading">
                    <h4>Precios totales</h4>
                    <p>Ingresa los dos valores de la factura.</p>
                  </div>
                  <div className="entity-form-grid batch-form-grid">
                    <label className="entity-form-field">
                      <span>Precio total SIN impuesto</span>
                      <input
                        min="0"
                        name="priceTotal"
                        onChange={handleProductChange}
                        step="any"
                        type="number"
                        value={getPriceTotalInputValue(
                          productFormData,
                          priceCalculations,
                        )}
                      />
                    </label>
                    <label className="entity-form-field">
                      <span>Precio total CON impuesto</span>
                      <input
                        min="0"
                        name="priceTotalWithTax"
                        onChange={handleProductChange}
                        step="any"
                        type="number"
                        value={productFormData.priceTotalWithTax}
                      />
                    </label>
                  </div>
                </section>

                <section className="batch-price-group">
                  <div className="batch-price-group-heading">
                    <h4>Precios por unidad</h4>
                    <p>
                      Se calculan a partir del total correspondiente y del
                      contenido del producto.
                    </p>
                  </div>
                  <div className="entity-form-grid batch-form-grid">
                    <label className="entity-form-field">
                      <span>Precio por gramo o mililitro SIN impuesto</span>
                      <input
                        className="batch-calculated-price"
                        name="priceUnitInGrOrMl"
                        readOnly
                        step="0.01"
                        type="number"
                        value={formatPrice(priceCalculations.priceUnitInGrOrMl)}
                      />
                    </label>
                    <label className="entity-form-field">
                      <span>Precio por gramo o mililitro CON impuesto</span>
                      <input
                        className="batch-calculated-price"
                        readOnly
                        step="0.01"
                        type="number"
                        value={formatPrice(
                          priceCalculations.priceUnitInGrOrMlWithTax,
                        )}
                      />
                    </label>
                    <label className="entity-form-field">
                      <span>Precio por kg o L SIN impuesto</span>
                      <input
                        className="batch-calculated-price"
                        readOnly
                        step="0.01"
                        type="number"
                        value={formatPrice(priceCalculations.priceUnitInKgOrL)}
                      />
                    </label>
                    <label className="entity-form-field">
                      <span>Precio por kg o L CON impuesto</span>
                      <input
                        className="batch-calculated-price"
                        readOnly
                        step="0.01"
                        type="number"
                        value={formatPrice(
                          priceCalculations.priceUnitInKgOrLWithTax,
                        )}
                      />
                    </label>
                  </div>
                </section>
              </div>
            </section>

            <section className="batch-form-section">
              <div className="batch-form-section-heading">
                <h3>Recepción y conservación</h3>
                <p>Fechas, temperatura e imagen de este producto.</p>
              </div>
              <div className="entity-form-grid batch-form-grid">
                <label className="entity-form-field">
                  <span>
                    Fecha de vencimiento <span aria-hidden="true">*</span>
                  </span>
                  <input
                    min={formData.entryDate}
                    name="expirationDate"
                    onChange={handleProductChange}
                    required
                    type="date"
                    value={productFormData.expirationDate}
                  />
                </label>
                <label className="entity-form-field">
                  <span>
                    Método de conservación <span aria-hidden="true">*</span>
                  </span>
                  <select
                    name="conservationMethod"
                    onChange={handleProductChange}
                    required
                    value={productFormData.conservationMethod}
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
                        onChange={handleProductChange}
                        step="0.01"
                        type="number"
                        value={productFormData[name]}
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
                    name="image"
                    onChange={handleImageChange}
                    type="file"
                  />
                </label>
              </div>
              <ProductImagePreview
                productFormData={productFormData}
                selectedProduct={selectedProduct}
              />
            </section>

            <section className="batch-form-section">
              <div className="batch-form-section-heading">
                <h3>Inspección de calidad</h3>
                <p>Verificaciones y observaciones de este producto.</p>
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
                        checked={productFormData[name]}
                        name={name}
                        onChange={handleProductChange}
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
                    onChange={handleProductChange}
                    required
                    value={productFormData.qualityStatus}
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
                    onChange={handleProductChange}
                    rows="3"
                    value={productFormData.observation}
                  />
                </label>
              </div>
            </section>
          </div>

          <FormError message={selectionError} />
          <FormError message={productFormData.imageError} />
          <div className="entity-form-actions">
            <button
              className="btn-secondary"
              disabled={submitting}
              onClick={closeProductModal}
              type="button"
            >
              Volver al lote
            </button>
            <button
              className="btn-primary"
              disabled={submitting || Boolean(productFormData.imageError)}
              type="submit"
            >
              {getProductSaveButtonLabel(activeProductIndex)}
            </button>
          </div>
        </form>
      ) : (
        <form className="entity-form" onSubmit={handleSubmit}>
          <div className="batch-form-sections">
            <section className="batch-form-section">
              <div className="batch-form-section-heading">
                <h3>Datos compartidos del lote</h3>
                <p>
                  El código, proveedor y fecha de entrega pertenecen al lote.
                  Puedes seleccionar proveedores creados manualmente o
                  importados previamente desde SIESA. Las demás fechas se
                  registran por producto.
                </p>
              </div>
              <div className="entity-form-grid batch-form-grid">
                <SearchableSelect
                  label="Proveedor"
                  name="providerId"
                  onValueChange={(value) => {
                    setFormData((current) => ({
                      ...current,
                      providerId: value,
                    }));
                    setSelectionError("");
                  }}
                  options={providerOptions}
                  placeholder="Selecciona un proveedor"
                  required
                  value={formData.providerId}
                />
                <label className="entity-form-field">
                  <span>
                    Fecha de entrega <span aria-hidden="true">*</span>
                  </span>
                  <input
                    name="entryDate"
                    onChange={handleCommonChange}
                    required
                    type="date"
                    value={formData.entryDate}
                  />
                </label>
              </div>
              <BatchCreationMode
                initialValues={initialValues}
                onChange={setRegisterInSiesa}
                registerInSiesa={registerInSiesa}
              />
            </section>

            <section className="batch-form-section">
              <div className="batch-form-section-heading">
                <h3>Productos del lote ({productEntries.length})</h3>
                <p>
                  Cada producto conserva su vencimiento, precios, imagen e
                  inspección de calidad.
                </p>
              </div>
              <BatchProductEntries
                initialValues={initialValues}
                onEdit={openEditProduct}
                onRemove={removeProduct}
                productEntries={productEntries}
                products={products}
              />
              <AddProductButton
                initialValues={initialValues}
                onClick={openAddProduct}
                submitting={submitting}
              />
            </section>
          </div>

          <FormError message={selectionError} />
          <FormError message={error} />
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
              {getSubmitButtonLabel(
                submitting,
                initialValues,
                productEntries.length,
              )}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}

export default BatchForm;
