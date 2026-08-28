"use client";

import { ChoiceGroup } from "../ChoiceGroup";
import { Field } from "../Field";
import { TextInput } from "../FormControls";
import { DELIVERABLE_COUNTS, DELIVERABLE_TYPES } from "@/lib/brief/constants";
import type { FieldErrors, ProjectSection } from "@/lib/brief/types";

interface ProjectStepProps {
  data: ProjectSection;
  errors: FieldErrors;
  onChange: (patch: Partial<ProjectSection>) => void;
}

export function ProjectStep({ data, errors, onChange }: ProjectStepProps) {
  return (
    <>
      <Field label="Your name" required error={errors["project.name"]}>
        <TextInput value={data.name} onChange={(name) => onChange({ name })} placeholder="e.g. Alex Chen" autoComplete="name" invalid={Boolean(errors["project.name"])} />
      </Field>

      <Field label="Company / product name" required error={errors["project.company"]}>
        <TextInput value={data.company} onChange={(company) => onChange({ company })} placeholder="e.g. Acme" autoComplete="organization" invalid={Boolean(errors["project.company"])} />
      </Field>

      <Field label="Email" required error={errors["project.email"]}>
        <TextInput value={data.email} onChange={(email) => onChange({ email })} placeholder="alex@company.com" type="email" autoComplete="email" invalid={Boolean(errors["project.email"])} />
      </Field>

      <Field
        label="Website or product link"
        helper="A website, landing page, app, prototype, or public product link is useful."
        example="https://yourproduct.com"
      >
        <TextInput value={data.website} onChange={(website) => onChange({ website })} placeholder="https://" type="url" />
      </Field>

      <Field
        label="What do you need?"
        required
        helper="Choose the closest option. “Not sure yet” is completely fine."
        error={errors["project.making"]}
      >
        <ChoiceGroup options={DELIVERABLE_TYPES} value={data.making} onChange={(making) => onChange({ making })} />
        {data.making === "Other" ? (
          <div className="subpanel">
            <TextInput
              value={data.makingOther}
              onChange={(makingOther) => onChange({ makingOther })}
              placeholder="e.g. A 30 sec investor event opener"
              invalid={Boolean(errors["project.makingOther"])}
            />
            {errors["project.makingOther"] ? <div className="error">{errors["project.makingOther"]}</div> : null}
          </div>
        ) : null}
      </Field>

      <Field
        label="How many finished videos do you need right now?"
        required
        helper="Count the main deliverables you expect to receive."
        example="One launch video = 1. A recurring monthly content batch = Ongoing."
        error={errors["project.deliverables"]}
      >
        <ChoiceGroup options={DELIVERABLE_COUNTS} value={data.deliverables} onChange={(deliverables) => onChange({ deliverables })} columns={3} />
      </Field>
    </>
  );
}
