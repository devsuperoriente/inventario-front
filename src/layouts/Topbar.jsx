import { ChevronLeft, ChevronRight } from "lucide-react";
function Topbar({
  currentSection,
  user,
  onLogout,
  isNavigationExpanded,
  onNavigationToggle,
}) {
  const initials = user.name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <header className="topbar">
      <div className="topbar-section">
        <button
          aria-controls="primary-navigation"
          aria-expanded={isNavigationExpanded}
          aria-label={
            isNavigationExpanded
              ? "Contraer menú de navegación"
              : "Expandir menú de navegación"
          }
          className="navigation-toggle"
          onClick={onNavigationToggle}
          title={
            isNavigationExpanded
              ? "Contraer menú de navegación"
              : "Expandir menú de navegación"
          }
          type="button"
        >
          {isNavigationExpanded ? (
            <ChevronLeft aria-hidden="true" size={20} />
          ) : (
            <ChevronRight aria-hidden="true" size={20} />
          )}
        </button>
        <span className="breadcrumb">PanControl /</span>
        <strong>{currentSection}</strong>
      </div>
      <div className="user-chip">
        <span className="user-avatar" aria-hidden="true">
          {initials}
        </span>
        <span>
          <strong>{user.name}</strong>
          <small>{user.role || user.email || "Usuario"}</small>
        </span>
        <button className="logout-button" type="button" onClick={onLogout}>
          Cerrar sesión
        </button>
      </div>
    </header>
  );
}

export default Topbar;
