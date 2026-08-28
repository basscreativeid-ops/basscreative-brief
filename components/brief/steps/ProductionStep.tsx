"use client";

import { ChoiceGroup } from "../ChoiceGroup";
import { Field } from "../Field";
import { TextArea, TextInput } from "../FormControls";
import { DURATIONS, FLEXIBILITY, RATIOS, USAGE_OPTIONS } from "@/lib/brief/constants";
import type { FieldErrors, ProductionSection } from "@/lib/brief/types";

interface ProductionStepProps {
  data: ProductionSection;
  errors: FieldErrors;
  onChange: (patch: Partial<ProductionSection>) => void;
}

export function ProductionStep({ data, errors, onChange }: ProductionStepProps) {
  function toggleUsage(item: string) {
    const usage = data.usage.includes(item)
      ? data.usage.filter((value) => value !== item)
      : [...data.usage, item];
    onChange({ usage });
  }

  return (
    <>
      <Field label="Preferred duration" required helper="A best estimate is enough. We can adjust after the scope is clear." error={errors["production.duration"]}>
        <ChoiceGroup options={DURATIONS} value={data.duration} onChange={(duration) => onChange({ duration })} columns={3} />
        {data.duration === "Custom" ? (
          <div className="subpanel">
            <TextInput value={data.customDuration} onChange={(customDuration) => onChange({ customDuration })} placeholder="e.g. 75 sec" invalid={Boolean(errors["production.customDuration"])} />
            {errors["production.customDuration"] ? <div className="error">{errors["production.customDuration"]}</div> : null}
          </div>
        ) : null}
      </Field>

      <Field label="Where will the video be used?" required helper="Choose every place the final video needs to work." error={errors["production.usage"]}>
        <ChoiceGroup options={USAGE_OPTIONS} values={data.usage} onChange={toggleUsage} multiple />
        {data.usage.includes("Other") ? (
          <div className="subpanel">
            <TextInput value={data.usageOther} onChange={(usageOther) => onChange({ usageOther })} placeholder="e.g. In-app onboarding" invalid={Boolean(errors["production.usageOther"])} />
            {errors["production.usageOther"] ? <div className="error">{errors["production.usageOther"]}</div> : null}
          </div>
        ) : null}
      </Field>

      <Field label="Format / aspect ratio" helper="If you’re not sure, choose “Not sure yet.”" example="16:9 for website/YouTube, 9:16 for Reels/TikTok.">
        <ChoiceGroup options={RATIOS} value={data.ratio} onChange={(ratio) => onChange({ ratio })} columns={3} />
        {data.ratio === "Custom" ? (
          <div className="subpanel">
            <TextInput value={data.customRatio} onChange={(customRatio) => onChange({ customRatio })} placeholder="e.g. 1920 × 1200" invalid={Boolean(errors["production.customRatio"])} />
            {errors["production.customRatio"] ? <div className="error">{errors["production.customRatio"]}</div> : null}
          </div>
        ) : null}
      </Field>

      <Field
        label="When does the finished video need to be ready?"
        required
        helper="Use the delivery date you actually need, not just the public launch date."
        example="If you launch on Sep 20 but need review time, choose Sep 16."
        error={errors["production.deadline"]}
      >
        <TextInput value={data.deadline} onChange={(deadline) => onChange({ deadline })} type="date" invalid={Boolean(errors["production.deadline"])} />
      </Field>

      <Field label="Is that deadline flexible?" required helper="This only helps me plan the production window." error={errors["production.flexible"]}>
        <ChoiceGroup options={FLEXIBILITY} value={data.flexible} onChange={(flexible) => onChange({ flexible })} columns={3} />
      </Field>

      <Field label="Budget range" helper="This helps me recommend a realistic scope. No exact number is required." example="“$1,500–$2,000” or “Open to recommendation.”">
        <TextInput value={data.budget} onChange={(budget) => onChange({ budget })} placeholder="e.g. $1,500–$2,000" />
      </Field>

      <Field label="What should viewers do next?" helper="If the video has a clear CTA, put it here." example="Try the product, join the waitlist, book a demo, or no CTA needed.">
        <TextInput value={data.cta} onChange={(cta) => onChange({ cta })} placeholder="e.g. Start a free trial" />
      </Field>

      <Field label="Anything else I should know?" helper="Add anything that could affect the work." example="Launch date, brand rules, legal constraints, stakeholders, or approval process.">
        <TextArea value={data.else} onChange={(elseValue) => onChange({ else: elseValue })} placeholder="Anything useful that did not fit above." />
      </Field>
    </>
  );
}
