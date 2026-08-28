"use client";

import { REFERENCE_LIKES } from "@/lib/brief/constants";
import type { CreativeReference } from "@/lib/brief/types";
import { TextArea, TextInput } from "./FormControls";

interface ReferenceListProps {
  references: CreativeReference[];
  onChange: (references: CreativeReference[]) => void;
}

export function ReferenceList({ references, onChange }: ReferenceListProps) {
  function updateReference(id: string, patch: Partial<CreativeReference>) {
    onChange(references.map((reference) => (reference.id === id ? { ...reference, ...patch } : reference)));
  }

  function addReference() {
    onChange([
      ...references,
      {
        id: crypto.randomUUID(),
        url: "",
        likes: [],
        note: "",
      },
    ]);
  }

  return (
    <>
      <div className="reference-list">
        {references.map((reference, index) => (
          <div className="reference-card" key={reference.id}>
            <div className="reference-head">
              <span className="reference-title">Reference {index + 1}</span>
              <button
                type="button"
                className="btn btn-link"
                onClick={() => onChange(references.filter((item) => item.id !== reference.id))}
              >
                Remove
              </button>
            </div>

            <TextInput
              value={reference.url}
              onChange={(url) => updateReference(reference.id, { url })}
              placeholder="Paste YouTube, Vimeo, Instagram, or other link"
            />

            <div>
              <div className="micro-note reference-prompt">What do you like about it?</div>
              <div className="likes">
                {REFERENCE_LIKES.map((like) => {
                  const selected = reference.likes.includes(like);
                  return (
                    <button
                      key={like}
                      type="button"
                      className={`like-pill${selected ? " selected" : ""}`}
                      aria-pressed={selected}
                      onClick={() => {
                        const likes = selected
                          ? reference.likes.filter((item) => item !== like)
                          : [...reference.likes, like];
                        updateReference(reference.id, { likes });
                      }}
                    >
                      {like}
                    </button>
                  );
                })}
              </div>
            </div>

            <TextArea
              value={reference.note}
              compact
              onChange={(note) => updateReference(reference.id, { note })}
              placeholder="Optional note — e.g. I like the calm pacing, not the 3D style."
            />
          </div>
        ))}
      </div>

      <button type="button" className="btn btn-secondary add-reference" onClick={addReference}>
        Add a reference
      </button>
    </>
  );
}
