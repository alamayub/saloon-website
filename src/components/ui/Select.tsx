import {
  Children,
  isValidElement,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Search, X } from "lucide-react";

export type SelectSize = "xs" | "sm" | "md";

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
  group?: string;
}

export interface SelectProps {
  id?: string;
  name?: string;
  value?: string | number | readonly string[];
  defaultValue?: string | number | readonly string[];
  onValueChange?: (value: string) => void;
  options?: SelectOption[];
  children?: ReactNode;
  placeholder?: string;
  searchPlaceholder?: string;
  searchable?: boolean;
  size?: SelectSize;
  disabled?: boolean;
  required?: boolean;
  error?: boolean;
  fullWidth?: boolean;
  className?: string;
  menuClassName?: string;
  emptyText?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
}

export interface DropdownPosition {
  top: number;
  left: number;
  minWidth: number;
  maxHeight: number;
  placement: "bottom" | "top";
}

function getNodeText(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean")
    return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(getNodeText).join("");
  if (isValidElement(node)) {
    return getNodeText((node.props as { children?: ReactNode }).children);
  }
  return "";
}

export function extractSelectOptionsFromChildren(
  children: ReactNode,
): SelectOption[] {
  const result: SelectOption[] = [];

  const visit = (nodes: ReactNode, group?: string) => {
    Children.forEach(nodes, (child) => {
      if (!isValidElement(child)) return;
      const el = child as ReactElement<{
        value?: string | number;
        disabled?: boolean;
        label?: string;
        children?: ReactNode;
      }>;
      if (el.type === "option") {
        const label = getNodeText(el.props.children).trim();
        const rawValue =
          el.props.value !== undefined ? String(el.props.value) : label;
        result.push({
          value: rawValue,
          label: label || rawValue,
          disabled: Boolean(el.props.disabled),
          group,
        });
      } else if (el.type === "optgroup") {
        const groupLabel =
          typeof el.props.label === "string" ? el.props.label : undefined;
        visit(el.props.children, groupLabel);
      } else if (el.props.children) {
        visit(el.props.children, group);
      }
    });
  };

  visit(children);
  return result;
}

export function filterSelectOptions(
  options: SelectOption[],
  query: string,
): SelectOption[] {
  const q = query.trim().toLowerCase();
  if (!q) return options;
  return options.filter((opt) => {
    if (opt.label.toLowerCase().includes(q)) return true;
    if (opt.description && opt.description.toLowerCase().includes(q))
      return true;
    if (opt.group && opt.group.toLowerCase().includes(q)) return true;
    return opt.value.toLowerCase().includes(q);
  });
}

export function getNextEnabledOptionIndex(
  options: SelectOption[],
  currentIndex: number,
  direction: 1 | -1,
): number {
  const len = options.length;
  if (len === 0) return -1;
  let idx = currentIndex;
  for (let step = 0; step < len; step += 1) {
    idx = (idx + direction + len) % len;
    if (!options[idx]?.disabled) return idx;
  }
  return -1;
}

export function getBoundaryEnabledOptionIndex(
  options: SelectOption[],
  boundary: "first" | "last",
): number {
  if (options.length === 0) return -1;
  if (boundary === "first") {
    return options.findIndex((o) => !o.disabled);
  }
  for (let i = options.length - 1; i >= 0; i -= 1) {
    if (!options[i]?.disabled) return i;
  }
  return -1;
}

export function computeDropdownPosition(params: {
  triggerRect: { top: number; bottom: number; left: number; width: number };
  viewportWidth: number;
  viewportHeight: number;
  desiredMaxHeight?: number;
  estimatedMenuHeight?: number;
}): DropdownPosition {
  const {
    triggerRect,
    viewportWidth,
    viewportHeight,
    desiredMaxHeight = 280,
    estimatedMenuHeight = 220,
  } = params;
  const gap = 4;
  const edgePad = 8;

  const spaceBelow = Math.max(
    0,
    viewportHeight - triggerRect.bottom - gap - edgePad,
  );
  const spaceAbove = Math.max(0, triggerRect.top - gap - edgePad);
  const openAbove =
    spaceBelow < Math.min(estimatedMenuHeight, 180) && spaceAbove > spaceBelow;

  const available = openAbove ? spaceAbove : spaceBelow;
  const maxHeight = Math.max(
    120,
    Math.min(desiredMaxHeight, available || desiredMaxHeight),
  );
  const minWidth = Math.min(
    Math.max(triggerRect.width, 120),
    viewportWidth - edgePad * 2,
  );

  let left = triggerRect.left;
  if (left + minWidth > viewportWidth - edgePad) {
    left = Math.max(edgePad, viewportWidth - edgePad - minWidth);
  }
  if (left < edgePad) left = edgePad;

  const top = openAbove ? triggerRect.top - gap : triggerRect.bottom + gap;

  return {
    top,
    left,
    minWidth,
    maxHeight,
    placement: openAbove ? "top" : "bottom",
  };
}

function normalizeValue(
  val: string | number | readonly string[] | undefined,
): string {
  if (val === undefined || val === null) return "";
  if (Array.isArray(val)) return val[0] !== undefined ? String(val[0]) : "";
  return String(val);
}

const SIZE_CLASSES: Record<SelectSize, string> = {
  xs: "rounded-md px-2 py-1 text-xs min-h-[28px] gap-1.5",
  sm: "rounded-lg px-2.5 py-1.5 text-xs min-h-[32px] gap-2",
  md: "rounded-lg px-3.5 py-2.5 text-sm min-h-[42px] gap-2",
};

export function Select({
  id,
  name,
  value,
  defaultValue,
  onValueChange,
  options,
  children,
  placeholder = "Select an option",
  searchPlaceholder = "Search options...",
  searchable,
  size = "md",
  disabled = false,
  required = false,
  error = false,
  fullWidth = false,
  className = "",
  menuClassName = "",
  emptyText = "No matching options",
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
}: SelectProps) {
  const reactId = useId();
  const listboxId = `${reactId}-listbox`;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const typeaheadRef = useRef<{
    text: string;
    timer: ReturnType<typeof setTimeout> | null;
  }>({
    text: "",
    timer: null,
  });

  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<string>(() =>
    normalizeValue(defaultValue),
  );
  const selectedValue = isControlled ? normalizeValue(value) : internalValue;

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const [pos, setPos] = useState<DropdownPosition | null>(null);

  const allOptions = useMemo<SelectOption[]>(() => {
    if (options) return options;
    return extractSelectOptionsFromChildren(children);
  }, [children, options]);

  const showSearch = searchable ?? allOptions.length >= 12;

  const filteredOptions = useMemo(
    () => (showSearch ? filterSelectOptions(allOptions, query) : allOptions),
    [allOptions, query, showSearch],
  );

  const selectedOption = useMemo(
    () => allOptions.find((opt) => opt.value === selectedValue),
    [allOptions, selectedValue],
  );

  const updatePosition = () => {
    const el = triggerRef.current;
    if (!el || typeof window === "undefined") return;
    const rect = el.getBoundingClientRect();
    setPos(
      computeDropdownPosition({
        triggerRect: {
          top: rect.top,
          bottom: rect.bottom,
          left: rect.left,
          width: rect.width,
        },
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
        desiredMaxHeight: showSearch ? 320 : 280,
      }),
    );
  };

  const openMenu = (preferredBoundary?: "first" | "last") => {
    if (disabled) return;
    setQuery("");
    const selectedIdx = allOptions.findIndex(
      (o) => o.value === selectedValue && !o.disabled,
    );
    if (preferredBoundary) {
      setActiveIndex(
        getBoundaryEnabledOptionIndex(allOptions, preferredBoundary),
      );
    } else if (selectedIdx >= 0) {
      setActiveIndex(selectedIdx);
    } else {
      setActiveIndex(getBoundaryEnabledOptionIndex(allOptions, "first"));
    }
    setOpen(true);
    updatePosition();
  };

  const closeMenu = (restoreFocus = false) => {
    setOpen(false);
    setQuery("");
    if (restoreFocus) {
      requestAnimationFrame(() => triggerRef.current?.focus());
    }
  };

  const commitValue = (next: string) => {
    if (!isControlled) setInternalValue(next);
    onValueChange?.(next);
    closeMenu(true);
  };

  useEffect(() => {
    if (!open) return;
    updatePosition();

    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      closeMenu(false);
    };

    const onViewportChange = () => updatePosition();

    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("resize", onViewportChange);
    window.addEventListener("scroll", onViewportChange, true);

    if (showSearch) {
      requestAnimationFrame(() => searchInputRef.current?.focus());
    }

    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("resize", onViewportChange);
      window.removeEventListener("scroll", onViewportChange, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, showSearch]);

  useEffect(() => {
    if (!open || activeIndex < 0) return;
    const node = optionRefs.current[activeIndex];
    node?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  useEffect(() => {
    if (!open) return;
    setActiveIndex((prev) => {
      if (
        prev >= 0 &&
        prev < filteredOptions.length &&
        !filteredOptions[prev]?.disabled
      ) {
        return prev;
      }
      return getBoundaryEnabledOptionIndex(filteredOptions, "first");
    });
  }, [filteredOptions, open]);

  useEffect(() => {
    return () => {
      if (typeaheadRef.current.timer) clearTimeout(typeaheadRef.current.timer);
    };
  }, []);

  const handleTypeahead = (key: string) => {
    if (key.length !== 1 || !/\S/.test(key)) return;
    if (typeaheadRef.current.timer) clearTimeout(typeaheadRef.current.timer);
    typeaheadRef.current.text = `${typeaheadRef.current.text}${key.toLowerCase()}`;
    typeaheadRef.current.timer = setTimeout(() => {
      typeaheadRef.current.text = "";
    }, 500);

    const searchText = typeaheadRef.current.text;
    const matchIdx = filteredOptions.findIndex(
      (opt) => !opt.disabled && opt.label.toLowerCase().startsWith(searchText),
    );
    if (matchIdx >= 0) {
      setActiveIndex(matchIdx);
      if (!open) {
        commitValue(filteredOptions[matchIdx].value);
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (disabled) return;

    if (!open) {
      if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openMenu("first");
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        openMenu("last");
      } else if (!e.ctrlKey && !e.metaKey && !e.altKey) {
        handleTypeahead(e.key);
      }
      return;
    }

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActiveIndex((prev) =>
          getNextEnabledOptionIndex(filteredOptions, prev, 1),
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setActiveIndex((prev) =>
          getNextEnabledOptionIndex(filteredOptions, prev, -1),
        );
        break;
      case "Home":
        e.preventDefault();
        setActiveIndex(getBoundaryEnabledOptionIndex(filteredOptions, "first"));
        break;
      case "End":
        e.preventDefault();
        setActiveIndex(getBoundaryEnabledOptionIndex(filteredOptions, "last"));
        break;
      case "Enter": {
        e.preventDefault();
        const opt = filteredOptions[activeIndex];
        if (opt && !opt.disabled) commitValue(opt.value);
        break;
      }
      case "Escape":
        e.preventDefault();
        e.stopPropagation();
        closeMenu(true);
        break;
      case "Tab":
        closeMenu(false);
        break;
      default:
        if (!showSearch && !e.ctrlKey && !e.metaKey && !e.altKey) {
          handleTypeahead(e.key);
        }
        break;
    }
  };

  // Group options while keeping original flat indices for keyboard navigation
  const groupedSections = useMemo(() => {
    const sections: {
      group?: string;
      items: { option: SelectOption; index: number }[];
    }[] = [];
    filteredOptions.forEach((option, index) => {
      const last = sections[sections.length - 1];
      if (!last || last.group !== option.group) {
        sections.push({ group: option.group, items: [{ option, index }] });
      } else {
        last.items.push({ option, index });
      }
    });
    return sections;
  }, [filteredOptions]);

  const activeOptionId =
    open && activeIndex >= 0 ? `${listboxId}-opt-${activeIndex}` : undefined;

  const displayLabel = selectedOption ? selectedOption.label : placeholder;
  const isPlaceholder = !selectedOption || selectedOption.value === "";

  const triggerWidthClass = fullWidth ? "w-full" : "";
  const borderClass = error
    ? "border-red-400 focus-visible:border-red-500 focus-visible:ring-red-200"
    : "border-slate-200 hover:border-slate-300 focus-visible:border-[#0F5C4D] focus-visible:ring-[#0F5C4D]/15";

  return (
    <div
      className={`relative ${fullWidth ? "w-full" : "inline-block max-w-full"}`}
    >
      {/* Visually hidden input preserves native HTML required/FormData validation */}
      {name || required ? (
        <input
          type="text"
          tabIndex={-1}
          aria-hidden="true"
          name={name}
          value={selectedValue}
          onChange={() => {}}
          required={required}
          disabled={disabled}
          className="sr-only pointer-events-none"
        />
      ) : null}

      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-activedescendant={activeOptionId}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        aria-invalid={error || undefined}
        aria-required={required || undefined}
        disabled={disabled}
        onClick={() => (open ? closeMenu(false) : openMenu())}
        onKeyDown={handleKeyDown}
        className={`inline-flex items-center justify-between border bg-white text-left font-normal transition-colors focus-visible:outline-none focus-visible:ring-2 disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed cursor-pointer ${SIZE_CLASSES[size]} ${borderClass} ${triggerWidthClass} ${className}`}
      >
        <span
          className={`truncate ${isPlaceholder ? "text-slate-400" : "text-slate-900"}`}
        >
          {displayLabel}
        </span>
        <ChevronDown
          className={`shrink-0 text-slate-400 transition-transform ${
            size === "xs" ? "w-3 h-3" : "w-3.5 h-3.5"
          } ${open ? "rotate-180 text-[#0F5C4D]" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && pos && typeof document !== "undefined"
        ? createPortal(
            <div
              ref={menuRef}
              style={{
                position: "fixed",
                top: pos.placement === "bottom" ? pos.top : undefined,
                bottom:
                  pos.placement === "top"
                    ? Math.max(8, window.innerHeight - pos.top)
                    : undefined,
                left: pos.left,
                minWidth: pos.minWidth,
                maxWidth: "min(360px, calc(100vw - 16px))",
                zIndex: 80,
              }}
              className={`rounded-lg border border-slate-200 bg-white shadow-lg overflow-hidden ${menuClassName}`}
            >
              {showSearch ? (
                <div className="p-1.5 border-b border-slate-100">
                  <div className="relative">
                    <Search
                      className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder={searchPlaceholder}
                      aria-label={searchPlaceholder}
                      className="w-full rounded-md border border-slate-200 bg-slate-50 pl-7 pr-7 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#0F5C4D] focus:outline-none focus:ring-2 focus:ring-[#0F5C4D]/15"
                    />
                    {query ? (
                      <button
                        type="button"
                        onClick={() => {
                          setQuery("");
                          searchInputRef.current?.focus();
                        }}
                        aria-label="Clear option search"
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        <X className="w-3 h-3" aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>
                </div>
              ) : null}

              <div
                id={listboxId}
                role="listbox"
                aria-label={ariaLabel || placeholder}
                style={{
                  maxHeight: showSearch
                    ? Math.max(100, pos.maxHeight - 46)
                    : pos.maxHeight,
                }}
                className="overflow-y-auto py-1"
              >
                {filteredOptions.length === 0 ? (
                  <p className="px-3 py-4 text-center text-xs text-slate-500">
                    {emptyText}
                  </p>
                ) : (
                  groupedSections.map((section, sIdx) => (
                    <div key={`${section.group || "default"}-${sIdx}`}>
                      {section.group ? (
                        <div className="px-3 pt-2 pb-1 text-[11px] font-medium text-slate-400">
                          {section.group}
                        </div>
                      ) : null}
                      {section.items.map(({ option, index }) => {
                        const isSelected = option.value === selectedValue;
                        const isActive = index === activeIndex;
                        return (
                          <button
                            key={`${option.value}-${index}`}
                            ref={(el) => {
                              optionRefs.current[index] = el;
                            }}
                            id={`${listboxId}-opt-${index}`}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            disabled={option.disabled}
                            onMouseEnter={() => {
                              if (!option.disabled) setActiveIndex(index);
                            }}
                            onClick={() => {
                              if (!option.disabled) commitValue(option.value);
                            }}
                            className={`w-full flex items-start justify-between gap-2 px-3 py-2 text-left text-xs transition-colors ${
                              option.disabled
                                ? "text-slate-300 cursor-not-allowed"
                                : isActive
                                  ? "bg-[#EBF3F1] text-slate-900 cursor-pointer"
                                  : isSelected
                                    ? "bg-slate-50 text-[#0F5C4D] cursor-pointer"
                                    : "text-slate-700 hover:bg-slate-50 cursor-pointer"
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <span
                                className={`block truncate ${
                                  isSelected ? "font-medium text-[#0F5C4D]" : ""
                                }`}
                              >
                                {option.label}
                              </span>
                              {option.description ? (
                                <span className="block truncate text-[11px] text-slate-500 mt-0.5">
                                  {option.description}
                                </span>
                              ) : null}
                            </div>
                            {isSelected ? (
                              <Check
                                className="w-3.5 h-3.5 text-[#0F5C4D] shrink-0 mt-0.5"
                                aria-hidden="true"
                              />
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  ))
                )}
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
