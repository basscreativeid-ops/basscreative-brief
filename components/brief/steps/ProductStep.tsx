"use client";

import { Field } from "../Field";
import { TextArea } from "../FormControls";
import { TagInput } from "../TagInput";
import type { FieldErrors, ProductSection } from "@/lib/brief/types";

interface ProductStepProps {
  data: ProductSection;
  errors: FieldErrors;
  onChange: (patch: Partial<ProductSection>) => void;
}

export function ProductStep({ data, errors, onChange }: ProductStepProps) {
  return (
    <>
      <Field
        label="What is the product?"
        required
        helper="Two or three sentences is enough."
        example="Acme is a presentation tool that turns rough notes into polished client decks in minutes."
        error={errors["product.description"]}
      >
        <TextArea value={data.description} onChange={(description) => onChange({ description })} placeholder="What is it, and what does it help people do?" invalid={Boolean(errors["product.description"])} />
      </Field>

      <Field
        label="What best proves the product is valuable?"
        required
        helper="Think of the feature, moment, or result that makes the product click."
        example="Paste a rough outline → it becomes a fully designed, editable deck in seconds."
        error={errors["product.wow"]}
        emphasized
      >
        <TextArea value={data.wow} onChange={(wow) => onChange({ wow })} placeholder="The strongest proof or “wow” moment" compact invalid={Boolean(errors["product.wow"])} />
      </Field>

      <Field
        label="What makes it different?"
        helper="Only mention differences that actually matter to the customer."
        example="Unlike template tools, it creates the structure and design from the user’s own content."
      >
        <TextArea value={data.different} onChange={(different) => onChange({ different })} placeholder="What can this do better or differently?" compact />
      </Field>

      <Field label="Which features should appear?" helper="Add only features that matter to this story." example="Live collaboration, version history, one-click export">
        <TagInput values={data.features} onChange={(features) => onChange({ features })} />
      </Field>

      <Field
        label="Anything I should avoid focusing on?"
        helper="Useful when a feature exists but should not become part of the story."
        example="Don’t spend time on team admin or settings screens."
      >
        <TextArea value={data.avoid} onChange={(avoid) => onChange({ avoid })} placeholder="What can stay out of the video?" compact />
      </Field>
    </>
  );
}
