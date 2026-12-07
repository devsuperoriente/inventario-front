import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

function Sidebar({
  modules,
  activeModule,
  onModuleChange,
  isExpanded,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
}) {
  const navRef = useRef(null);
  const [hasMoreBelow, setHasMoreBelow] = useState(false);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return undefined;

    function updateScrollHint() {
      setHasMoreBelow(nav.scrollTop + nav.clientHeight < nav.scrollHeight - 1);
    }

    updateScrollHint();
    nav.addEventListener("scroll", updateScrollHint, { passive: true });
    window.addEventListener("resize", updateScrollHint);

    return () => {
      nav.removeEventListener("scroll", updateScrollHint);
      window.removeEventListener("resize", updateScrollHint);
    };
  }, [isExpanded, modules.length]);

  return (
    <aside
      className="sidebar"
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onFocus={onFocus}
      onBlur={onBlur}
    >
      <a
        className="brand"
        href={modules[0]?.path ?? "/"}
        onClick={(event) => {
          event.preventDefault();
          onModuleChange(modules[0]?.id);
          if (event.detail > 0) event.currentTarget.blur();
        }}
      >
        <span className="brand-mark" aria-hidden="true">
          PG
        </span>
        <span className="brand-copy">
          <strong>SuperOriente</strong>
          <small>Planta gastronómica</small>
        </span>
      </a>

      <p className="nav-heading">GESTION</p>
      <div className="side-nav-container">
        <nav
          className="side-nav"
          id="primary-navigation"
          aria-label="Navegacion principal"
          ref={navRef}
        >
          {modules.map((module) => {
            const Icon = module.icon;

            return (
              <button
                className={`nav-item${activeModule === module.id ? " active" : ""}`}
                key={module.id}
                type="button"
                onClick={(event) => {
                  onModuleChange(module.id, event.detail > 0);
                  if (event.detail > 0) event.currentTarget.blur();
                }}
                aria-current={activeModule === module.id ? "page" : undefined}
                aria-label={module.label}
                title={module.label}
              >
                <Icon aria-hidden="true" size={18} />
                <span className="nav-label">{module.label}</span>
              </button>
            );
          })}
        </nav>
        {isExpanded && hasMoreBelow && (
          <div className="side-nav-scroll-hint" aria-hidden="true">
            <ChevronDown size={15} />
            <span>Desliza para ver más</span>
          </div>
        )}
      </div>

      <div className="sidebar-footer">
        <span className="status-dot" />
        <span className="sidebar-footer-label">Planta gastronómica</span>
      </div>
    </aside>
  );
}

export default Sidebar;
