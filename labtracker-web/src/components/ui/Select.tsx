import type { SelectHTMLAttributes } from "react";
import FormField from "./FormField";
import { controlClass } from "./Input";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  id: string;
  label: string;
  error?: string;
}

export default function Select({
  id,
  label,
  error,
  className = "",
  children,
  ...props
}: SelectProps) {
  return (
    <FormField id={id} label={label} error={error}>
      <select id={id} className={`${controlClass} ${className}`.trim()} {...props}>
        {children}
      </select>
    </FormField>
  );
}
