"use client";

import { ChoiceGroup } from "../ChoiceGroup";
import { Field } from "../Field";
import { TextArea, TextInput } from "../FormControls";
import { GOALS } from "@/lib/brief/constants";
import type { FieldErrors, GoalSection } from "@/lib/brief/types";

interface GoalStepProps {
  data: GoalSection;
  errors: FieldErrors;
  onChange: (patch: Partial<GoalSection>) => void;
}

export function GoalStep({ data, errors, onChange }: GoalStepProps) {
  return (
    <>
      <Field label="What is the main goal?" required helper="Choose the single most important job for this video." error={errors["goal.main"]}>
        <ChoiceGroup options={GOALS} value={data.main} onChange={(main) => onChange({ main })} />
        {data.main === "Other" ? (
          <div className="subpanel">
            <TextInput value={data.mainOther} onChange={(mainOther) => onChange({ mainOther })} placeholder="e.g. Help investors understand the product quickly" invalid={Boolean(errors["goal.mainOther"])} />
            {errors["goal.mainOther"] ? <div className="error">{errors["goal.mainOther"]}</div> : null}
          </div>
        ) : null}
      </Field>

      <Field
        label="Who needs to care about this video?"
        required
        helper="Describe the people you want to reach. You do not need a formal persona."
        example="Early-stage SaaS founders who already use Notion but need a faster way to build investor decks."
        error={errors["goal.audience"]}
      >
        <TextArea value={data.audience} onChange={(audience) => onChange({ audience })} placeholder="Who are they, and what do they care about?" invalid={Boolean(errors["goal.audience"])} />
      </Field>

      <Field
        label="What should happen after they watch?"
        required
        helper="Tell me the change you want: understand something, feel something, or take an action."
        example="Understand the workflow in under a minute and click “Try free.”"
        error={errors["goal.outcome"]}
      >
        <TextArea value={data.outcome} onChange={(outcome) => onChange({ outcome })} placeholder="What should be different after they watch?" invalid={Boolean(errors["goal.outcome"])} />
      </Field>

      <Field
        label="What is the one message they must remember?"
        required
        helper="If everything else is forgotten, this should still land."
        example="Turn a rough idea into a polished deck without designing every slide manually."
        error={errors["goal.message"]}
      >
        <TextArea value={data.message} onChange={(message) => onChange({ message })} placeholder="One clear sentence is enough." compact invalid={Boolean(errors["goal.message"])} />
      </Field>
    </>
  );
}
