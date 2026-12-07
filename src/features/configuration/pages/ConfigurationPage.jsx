import { useState } from "react";
import CategoriesPage from "../../categories/pages/CategoriesPage.jsx";
import MeasurementUnitsPage from "../../measurement-units/pages/MeasurementUnitsPage.jsx";
import OrderStatesPage from "../../states/pages/OrderStatesPage.jsx";
import MovementTypesPage from "../../types-movement/pages/MovementTypesPage.jsx";
import SiesaConfigurationPanel from "../components/SiesaConfigurationPanel.jsx";

const catalogTabs = [
  {
    id: "measurement-units",
    label: "Unidades de medida",
    Page: MeasurementUnitsPage,
  },
  { id: "categories", label: "Categorías", Page: CategoriesPage },
  { id: "order-states", label: "Estados de orden", Page: OrderStatesPage },
  {
    id: "types-movement",
    label: "Tipos de movimiento",
    Page: MovementTypesPage,
  },
  {
    id: "siesa-configuration",
    label: "Conexión SIESA",
    Page: SiesaConfigurationPanel,
  },
];

function ConfigurationPage({ catalogs, canManageSiesa }) {
  const availableTabs = catalogTabs.filter((tab) =>
    tab.id === "siesa-configuration"
      ? canManageSiesa
      : catalogs.includes(tab.id),
  );
  const [selectedTab, setSelectedTab] = useState(availableTabs[0]?.id);
  const activeTab = availableTabs.some((tab) => tab.id === selectedTab)
    ? selectedTab
    : availableTabs[0]?.id;
  const ActivePage = availableTabs.find((tab) => tab.id === activeTab)?.Page;

  function handleTabKeyDown(event, index) {
    let nextIndex;

    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % availableTabs.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + availableTabs.length) % availableTabs.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = availableTabs.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    const nextTab = availableTabs[nextIndex];
    setSelectedTab(nextTab.id);
    document.getElementById(`configuration-tab-${nextTab.id}`)?.focus();
  }

  return (
    <>
      <nav
        aria-label="Configuración"
        className="configuration-tabs"
        role="tablist"
      >
        {availableTabs.map((tab, index) => (
          <button
            aria-controls={`configuration-panel-${tab.id}`}
            aria-selected={activeTab === tab.id}
            className="configuration-tab"
            id={`configuration-tab-${tab.id}`}
            key={tab.id}
            onClick={() => setSelectedTab(tab.id)}
            onKeyDown={(event) => handleTabKeyDown(event, index)}
            role="tab"
            tabIndex={activeTab === tab.id ? 0 : -1}
            type="button"
          >
            {tab.label}
          </button>
        ))}
      </nav>
      {ActivePage && (
        <div
          aria-labelledby={`configuration-tab-${activeTab}`}
          className="configuration-tab-panel"
          id={`configuration-panel-${activeTab}`}
          role="tabpanel"
          tabIndex={0}
        >
          <ActivePage />
        </div>
      )}
    </>
  );
}

export default ConfigurationPage;
