interface ChoiceGroupProps {
  options: readonly string[];
  value?: string;
  values?: string[];
  onChange: (value: string) => void;
  multiple?: boolean;
  columns?: 1 | 2 | 3;
}

export function ChoiceGroup({ options, value, values = [], onChange, multiple = false, columns = 2 }: ChoiceGroupProps) {
  return (
    <div className={`choices choices-${columns}`}>
      {options.map((option) => {
        const selected = multiple ? values.includes(option) : value === option;
        return (
          <button
            key={option}
            type="button"
            className={`choice${multiple ? " multi" : ""}${selected ? " selected" : ""}`}
            aria-pressed={selected}
            onClick={() => onChange(option)}
          >
            <span className="mark" aria-hidden="true" />
            <span className="choice-text">{option}</span>
          </button>
        );
      })}
    </div>
  );
}
