import type {
  ChangeEvent,
  InputHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { Select, type SelectOption, type SelectSize } from "./Select.tsx";

interface BaseFieldProps {
  label: string;
  id: string;
  error?: string;
  hint?: string;
}

const controlBase =
  "w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#0F5C4D] focus:outline-none focus:ring-2 focus:ring-[#0F5C4D]/15 disabled:bg-slate-50 disabled:text-slate-500";

export function InputField({
  label,
  id,
  error,
  hint,
  className = "",
  ...props
}: BaseFieldProps & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-slate-800">
        {label}
      </label>
      <input
        id={id}
        className={`${controlBase} ${error ? "border-red-400 focus:border-red-500 focus:ring-red-200" : ""} ${className}`}
        {...props}
      />
      {error ? (
        <p className="text-xs text-red-700" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}

export interface SelectFieldProps
  extends
    BaseFieldProps,
    Omit<SelectHTMLAttributes<HTMLSelectElement>, "size" | "id"> {
  options?: SelectOption[];
  onValueChange?: (value: string) => void;
  placeholder?: string;
  searchable?: boolean;
  size?: SelectSize;
}

export function SelectField({
  label,
  id,
  error,
  hint,
  className = "",
  children,
  options,
  value,
  defaultValue,
  onChange,
  onValueChange,
  disabled,
  required,
  name,
  placeholder,
  searchable,
  size = "md",
  "aria-label": ariaLabel,
}: SelectFieldProps) {
  const errorId = error ? `${id}-error` : undefined;
  const hintId = !error && hint ? `${id}-hint` : undefined;

  const handleValueChange = (next: string) => {
    onValueChange?.(next);
    if (onChange) {
      onChange({
        target: { value: next, name: name || "" },
        currentTarget: { value: next, name: name || "" },
      } as ChangeEvent<HTMLSelectElement>);
    }
  };

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-slate-800">
        {label}
      </label>
      <Select
        id={id}
        name={name}
        value={value}
        defaultValue={defaultValue}
        onValueChange={handleValueChange}
        options={options}
        placeholder={placeholder}
        searchable={searchable}
        size={size}
        disabled={disabled}
        required={required}
        error={Boolean(error)}
        fullWidth
        aria-label={ariaLabel}
        aria-describedby={errorId || hintId}
        className={className}
      >
        {children}
      </Select>
      {error ? (
        <p id={errorId} className="text-xs text-red-700" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="text-xs text-slate-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function TextareaField({
  label,
  id,
  error,
  hint,
  className = "",
  ...props
}: BaseFieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-slate-800">
        {label}
      </label>
      <textarea
        id={id}
        className={`${controlBase} min-h-[96px] resize-y ${error ? "border-red-400" : ""} ${className}`}
        {...props}
      />
      {error ? (
        <p className="text-xs text-red-700" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}
