import type { TextareaHTMLAttributes } from "react";
import FormField from "./FormField";
import { controlClass } from "./Input";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  id: string;
  label: string;
  error?: string;
}

export default function Textarea({
  id,
  label,
  error,
  className = "",
  ...props
}: TextareaProps) {
  return (
    <FormField id={id} label={label} error={error}>
      <textarea
        id={id}
        rows={4}
        className={`${controlClass} ${className}`.trim()}
        {...props}
      />
    </FormField>
  );
}
