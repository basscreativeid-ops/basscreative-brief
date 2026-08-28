"use client";

import { ChoiceGroup } from "../ChoiceGroup";
import { Field } from "../Field";
import { TextArea } from "../FormControls";
import { ReferenceList } from "../ReferenceList";
import { UploadField } from "../UploadField";
import { CREATIVE_INVOLVEMENT } from "@/lib/brief/constants";
import type { CreativeSection, FieldErrors } from "@/lib/brief/types";

interface CreativeStepProps {
  data: CreativeSection;
  errors: FieldErrors;
  onChange: (patch: Partial<CreativeSection>) => void;
}

export function CreativeStep({ data, errors, onChange }: CreativeStepProps) {
  return (
    <>
      <Field
        label="Do you have visual references?"
        helper="Links or uploads are both fine. Tell me what part of the reference matters."
        example="A launch film whose pacing you like, UI motion you want to match, or a competitor video you want to avoid."
      >
        <ReferenceList references={data.references} onChange={(references) => onChange({ references })} />
        <UploadField
          title="Upload image or video references"
          hint="Images or short videos · up to 25 MB each"
          bucket="reference"
          files={data.files}
          onFilesChange={(files) => onChange({ files })}
          accept="image/*,video/*"
        />
      </Field>

      <Field
        label="How much creative input do you want from BassCreative?"
        required
        helper="Choose the option that best matches how fixed the direction is."
        error={errors["creative.involvement"]}
      >
        <ChoiceGroup options={CREATIVE_INVOLVEMENT} value={data.involvement} onChange={(involvement) => onChange({ involvement })} columns={1} />
      </Field>

      <Field
        label="Anything you definitely want to avoid?"
        helper="This can be visual, tonal, or brand-related."
        example="No 3D, no fast glitch transitions, and avoid our competitor’s purple palette."
      >
        <TextArea value={data.avoid} onChange={(avoid) => onChange({ avoid })} placeholder="What would feel wrong for the brand?" compact />
      </Field>
    </>
  );
}
