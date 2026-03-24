import type { TextareaHTMLAttributes } from "react";

interface Props extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  id: string;
  label: string;
  error?: string;
  hint?: string;
}

export function Textarea({ id, label, error, hint, className = "", ...props }: Props) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium text-foreground/85">
        {label}
      </label>
      <textarea
        id={id}
        className={`min-h-24 w-full rounded-lg border border-border-subtle bg-surface-3 px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-foreground/40 focus:border-brand ${className}`}
        {...props}
      />
      {hint ? <p className="text-xs text-foreground/55">{hint}</p> : null}
      {error ? <p className="text-xs text-red-400">{error}</p> : null}
    </div>
  );
}
