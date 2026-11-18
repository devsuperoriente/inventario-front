import Modal from "../../../components/ui/Modal.jsx";

function BatchDetailsModal({ batch, onClose }) {
  const productName = batch.product?.name ?? batch.productName ?? "—";
  const providerName = batch.provider?.name ?? batch.providerName ?? "—";

  return (
    <Modal
      className="batch-details-modal"
      description={`Información detallada del lote ${batch.code}.`}
      onClose={onClose}
      title={`Lote ${batch.code}`}
    >
      <div className="batch-details-content">
        <div className="batch-details-image">
          {batch.imageUrl ? (
            <a href={batch.imageUrl} rel="noreferrer" target="_blank">
              <img alt={`Imagen del lote ${batch.code}`} src={batch.imageUrl} />
              <span>Ver imagen en tamaño completo</span>
            </a>
          ) : (
            <p>Este lote no tiene una imagen registrada.</p>
          )}
        </div>

        <div className="batch-details-data">
          <section
            aria-labelledby="batch-info-heading"
            className="batch-details-section"
          >
            <h3 id="batch-info-heading">Información del lote</h3>
            <dl className="batch-details-grid">
              <div>
                <dt>Código</dt>
                <dd>{batch.code || "—"}</dd>
              </div>
              <div>
                <dt>Producto</dt>
                <dd>{productName}</dd>
              </div>
              <div>
                <dt>Proveedor</dt>
                <dd>{providerName}</dd>
              </div>
              <div>
                <dt>Cantidad inicial</dt>
                <dd>{batch.quantityInitial ?? "—"}</dd>
              </div>
              <div>
                <dt>Cantidad disponible</dt>
                <dd>{batch.quantityAvailable ?? "—"}</dd>
              </div>
              <div>
                <dt>Fecha de ingreso</dt>
                <dd>{batch.entryDate?.slice(0, 10) ?? "—"}</dd>
              </div>
              <div>
                <dt>Fecha de vencimiento</dt>
                <dd>{batch.expirationDate?.slice(0, 10) ?? "—"}</dd>
              </div>
            </dl>
          </section>

          <section
            aria-labelledby="batch-conservation-heading"
            className="batch-details-section"
          >
            <h3 id="batch-conservation-heading">Conservación y temperatura</h3>
            <dl className="batch-details-grid">
              <div>
                <dt>Método de conservación</dt>
                <dd>{batch.conservationMethod ?? "—"}</dd>
              </div>
              <div>
                <dt>Mediciones (°C)</dt>
                <dd>
                  {[batch.temperature1, batch.temperature2, batch.temperature3]
                    .filter((temperature) => temperature != null)
                    .join(" / ") ||
                    (batch.temperature != null ? batch.temperature : "—")}
                </dd>
              </div>
              <div>
                <dt>Promedio (°C)</dt>
                <dd>{batch.averageTemperature ?? "—"}</dd>
              </div>
            </dl>
          </section>

          <section
            aria-labelledby="batch-quality-heading"
            className="batch-details-section"
          >
            <h3 id="batch-quality-heading">Inspección de calidad</h3>
            <div className="batch-quality-summary">
              <span>Resultado</span>
              <strong>{batch.qualityStatus ?? "—"}</strong>
            </div>
            <ul className="batch-quality-list">
              <li>
                <span>Características organolépticas</span>
                <strong
                  className={
                    batch.organolepticCharacteristics
                      ? "batch-quality-check is-verified"
                      : "batch-quality-check"
                  }
                >
                  {batch.organolepticCharacteristics ? "Verificado" : "No"}
                </strong>
              </li>
              <li>
                <span>Certificado de calidad</span>
                <strong
                  className={
                    batch.qualityCertificate
                      ? "batch-quality-check is-verified"
                      : "batch-quality-check"
                  }
                >
                  {batch.qualityCertificate ? "Verificado" : "No"}
                </strong>
              </li>
              <li>
                <span>Características del empaque</span>
                <strong
                  className={
                    batch.packagingCharacteristics
                      ? "batch-quality-check is-verified"
                      : "batch-quality-check"
                  }
                >
                  {batch.packagingCharacteristics ? "Verificado" : "No"}
                </strong>
              </li>
              <li>
                <span>Características del transporte</span>
                <strong
                  className={
                    batch.transportCharacteristics
                      ? "batch-quality-check is-verified"
                      : "batch-quality-check"
                  }
                >
                  {batch.transportCharacteristics ? "Verificado" : "No"}
                </strong>
              </li>
            </ul>
          </section>

          <section
            aria-labelledby="batch-observation-heading"
            className="batch-details-section batch-observation-section"
          >
            <h3 id="batch-observation-heading">Observaciones</h3>
            <p>{batch.observation || "Sin observaciones."}</p>
          </section>
        </div>
      </div>
    </Modal>
  );
}

export default BatchDetailsModal;
