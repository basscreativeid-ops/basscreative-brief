interface TextInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: "text" | "email" | "url" | "date";
  invalid?: boolean;
  autoComplete?: string;
}

export function TextInput({ value, onChange, placeholder, type = "text", invalid, autoComplete }: TextInputProps) {
  return (
    <input
      className={`input${invalid ? " invalid" : ""}`}
      type={type}
      value={value}
      placeholder={placeholder}
      autoComplete={autoComplete}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

interface TextAreaProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  compact?: boolean;
  invalid?: boolean;
}

export function TextArea({ value, onChange, placeholder, compact, invalid }: TextAreaProps) {
  return (
    <textarea
      className={`textarea${compact ? " compact" : ""}${invalid ? " invalid" : ""}`}
      value={value}
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}
