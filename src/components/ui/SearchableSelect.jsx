import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

function SearchableSelect({
  label,
  name,
  value,
  options,
  onValueChange,
  placeholder,
  required = false,
  disabled = false,
  autoFocus = false,
  fieldClassName = "entity-form-field",
  showLabel = true,
}) {
  const generatedId = useId();
  const triggerId = `${generatedId}-trigger`;
  const listboxId = `${generatedId}-options`;
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const searchRef = useRef(null);
  const optionRefs = useRef([]);
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const selectedOption = options.find(
    (option) => String(option.value) === String(value),
  );
  const normalizedSearch = search.trim().toLocaleLowerCase();
  const filteredOptions = options.filter((option) =>
    String(option.searchText ?? option.label)
      .toLocaleLowerCase()
      .includes(normalizedSearch),
  );

  useEffect(() => {
    if (autoFocus) triggerRef.current?.focus();
  }, [autoFocus]);

  useEffect(() => {
    if (!isOpen) return undefined;

    function closeOnOutsideClick(event) {
      if (!rootRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    searchRef.current?.focus();
    return () =>
      document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [isOpen]);

  function closeDropdown() {
    setIsOpen(false);
    setSearch("");
  }

  function selectOption(option) {
    onValueChange(String(option.value));
    closeDropdown();
    triggerRef.current?.focus();
  }

  function handleTriggerKeyDown(event) {
    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      closeDropdown();
      return;
    }

    if (
      event.key === "Enter" ||
      event.key === " " ||
      event.key === "ArrowDown"
    ) {
      event.preventDefault();
      setIsOpen(true);
    }
  }

  function handleSearchKeyDown(event) {
    if (event.key === "ArrowDown" && filteredOptions.length > 0) {
      event.preventDefault();
      optionRefs.current[0]?.focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      closeDropdown();
      triggerRef.current?.focus();
    }
  }

  function handleOptionKeyDown(event, index) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      optionRefs.current[index + 1]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (index === 0) {
        searchRef.current?.focus();
      } else {
        optionRefs.current[index - 1]?.focus();
      }
    } else if (event.key === "Escape") {
      event.preventDefault();
      closeDropdown();
      triggerRef.current?.focus();
    }
  }

  return (
    <div className={`${fieldClassName} searchable-select-field`} ref={rootRef}>
      {showLabel && (
        <span>
          {label} {required && <span aria-hidden="true">*</span>}
        </span>
      )}
      <input
        aria-autocomplete="none"
        aria-controls={listboxId}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label={`${label}: ${selectedOption?.label ?? placeholder}`}
        aria-required={required}
        autoComplete="off"
        disabled={disabled}
        id={triggerId}
        onChange={(event) => {
          setSearch(event.target.value);
          setIsOpen(true);
        }}
        onClick={() => setIsOpen(true)}
        onKeyDown={handleTriggerKeyDown}
        placeholder={placeholder}
        ref={triggerRef}
        required={required}
        role="combobox"
        type="text"
        value={selectedOption?.label ?? ""}
      />
      <ChevronDown
        aria-hidden="true"
        className="searchable-select-chevron"
        size={16}
      />
      <input name={name} type="hidden" value={value} />
      {isOpen && (
        <div className="searchable-select-dropdown">
          <input
            aria-label={`Buscar ${label.toLocaleLowerCase()}`}
            autoComplete="off"
            className="searchable-select-search"
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder={`Buscar ${label.toLocaleLowerCase()}...`}
            ref={searchRef}
            type="search"
            value={search}
          />
          <div
            aria-label={label}
            className="searchable-select-options"
            id={listboxId}
            role="listbox"
          >
            {filteredOptions.map((option, index) => (
              <button
                aria-selected={String(option.value) === String(value)}
                className="searchable-select-option"
                key={option.value}
                onClick={() => selectOption(option)}
                onKeyDown={(event) => handleOptionKeyDown(event, index)}
                ref={(element) => {
                  optionRefs.current[index] = element;
                }}
                role="option"
                type="button"
              >
                {option.label}
              </button>
            ))}
            {filteredOptions.length === 0 && (
              <p className="searchable-select-empty">
                No se encontraron resultados
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default SearchableSelect;
