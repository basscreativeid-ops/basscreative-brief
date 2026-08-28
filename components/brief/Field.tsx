import type { ReactNode } from "react";

interface FieldProps {
  label: string;
  required?: boolean;
  helper?: string;
  example?: string;
  error?: string;
  children: ReactNode;
  emphasized?: boolean;
}

export function Field({ label, required = false, helper, example, error, children, emphasized = false }: FieldProps) {
  const content = (
    <div className="field">
      <div className="label-row">
        <span className="label">{label}</span>
        <span className={required ? "req" : "opt"}>{required ? "Required" : "Optional"}</span>
      </div>
      {helper ? <div className="helper">{helper}</div> : null}
      {example ? <div className="example"><strong>Example:</strong> {example}</div> : null}
      {children}
      {error ? <div className="error" role="alert">{error}</div> : null}
    </div>
  );

  if (!emphasized) return content;
  return <div className="subpanel subpanel-accent">{content}</div>;
}
