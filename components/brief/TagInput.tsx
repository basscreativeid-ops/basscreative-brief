"use client";

import { useState } from "react";

interface TagInputProps {
  values: string[];
  onChange: (values: string[]) => void;
}

export function TagInput({ values, onChange }: TagInputProps) {
  const [draft, setDraft] = useState("");

  function addTag() {
    const value = draft.trim();
    if (!value || values.includes(value)) return;
    onChange([...values, value]);
    setDraft("");
  }

  return (
    <>
      <div className="feature-entry">
        <input
          className="input"
          value={draft}
          placeholder="e.g. Real-time editing"
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addTag();
            }
          }}
        />
        <button className="btn btn-secondary" type="button" onClick={addTag}>Add</button>
      </div>

      {values.length > 0 ? (
        <div className="tags">
          {values.map((value) => (
            <span className="tag" key={value}>
              {value}
              <button
                type="button"
                onClick={() => onChange(values.filter((item) => item !== value))}
                aria-label={`Remove ${value}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      ) : null}
    </>
  );
}
