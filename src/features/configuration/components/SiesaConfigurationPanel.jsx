import { useCallback, useEffect, useState } from "react";
import Toast from "../../../components/feedback/Toast.jsx";
import PageHeading from "../../../components/ui/PageHeading.jsx";
import {
  getSiesaApiUrl,
  updateSiesaApiUrl,
} from "../services/siesaConfigurationApi.js";

function SiesaConfigurationPanel() {
  const [apiUrl, setApiUrl] = useState("");
  const [savedApiUrl, setSavedApiUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);
  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    let isCurrent = true;

    getSiesaApiUrl()
      .then((configuration) => {
        if (!isCurrent) return;
        const currentUrl = configuration?.apiUrl ?? "";
        setApiUrl(currentUrl);
        setSavedApiUrl(currentUrl);
      })
      .catch((requestError) => {
        if (isCurrent) setError(requestError.message);
      })
      .finally(() => {
        if (isCurrent) setLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    const updatedUrl = apiUrl.trim();
    setSaving(true);
    setError("");
    setToast(null);

    try {
      const configuration = await updateSiesaApiUrl(updatedUrl);
      const confirmedUrl = configuration?.apiUrl ?? updatedUrl;
      setApiUrl(confirmedUrl);
      setSavedApiUrl(confirmedUrl);
      setToast({
        type: "success",
        message: "La URL de SIESA se actualizó correctamente.",
      });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  let submitButtonLabel = "Guardar URL";
  if (saving) {
    submitButtonLabel = "Guardando...";
  }
  if (loading) {
    submitButtonLabel = "Cargando...";
  }

  return (
    <>
      <PageHeading
        eyebrow="Configuración"
        title="Conexión con SIESA"
        description="Define la URL del servicio de SIESA utilizada por las consultas e importaciones."
      />
      <section aria-labelledby="siesa-configuration-title" className="configuration-card">
        <div className="configuration-card-heading">
          <h2 id="siesa-configuration-title">URL de la API</h2>
          <p>
            Los cambios afectan las integraciones de SIESA para todos los
            usuarios.
          </p>
        </div>
        <form className="configuration-form" onSubmit={handleSubmit}>
          <label className="entity-form-field" htmlFor="siesa-api-url">
            {"URL del servicio "}
            <input
              autoComplete="url"
              disabled={loading || saving}
              id="siesa-api-url"
              onChange={(event) => {
                setApiUrl(event.target.value);
                setToast(null);
              }}
              placeholder="https://siesa.example.com/api"
              required
              type="url"
              value={apiUrl}
            />
          </label>
          <p className="configuration-field-hint">
            Ingresa una URL completa que comience con http:// o https://.
          </p>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <div className="configuration-form-actions">
            <button
              className="btn-primary"
              disabled={
                loading ||
                saving ||
                !apiUrl.trim() ||
                apiUrl.trim() === savedApiUrl
              }
              type="submit"
            >
              {submitButtonLabel}
            </button>
          </div>
        </form>
      </section>
      <Toast
        key={toast?.message ?? "siesa-configuration-toast"}
        message={toast?.message}
        onClose={dismissToast}
        type={toast?.type ?? "success"}
      />
    </>
  );
}

export default SiesaConfigurationPanel;
