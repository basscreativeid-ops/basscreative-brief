"use client";

import Image from "next/image";
import type { BriefData, BriefFileMeta, FieldErrors } from "@/lib/brief/types";
import { formatBytes } from "@/lib/brief/format";
import { useFilePreview } from "@/hooks/use-file-preview";

interface ReviewScreenProps {
  brief: BriefData;
  errors: FieldErrors;
  submitting: boolean;
  onEditStep: (step: number) => void;
  onBack: () => void;
  onAlignmentChange: (value: boolean) => void;
  onHoneypotChange: (value: string) => void;
  onSubmit: () => void;
}

export function ReviewScreen({
  brief,
  errors,
  submitting,
  onEditStep,
  onBack,
  onAlignmentChange,
  onHoneypotChange,
  onSubmit,
}: ReviewScreenProps) {
  const projectType = brief.project.making === "Other" ? brief.project.makingOther : brief.project.making;
  const mainGoal = brief.goal.main === "Other" ? brief.goal.mainOther : brief.goal.main;
  const duration = brief.production.duration === "Custom" ? brief.production.customDuration : brief.production.duration;
  const ratio = brief.production.ratio === "Custom" ? brief.production.customRatio : brief.production.ratio;
  const usage = brief.production.usage
    .map((item) => (item === "Other" ? brief.production.usageOther : item))
    .filter(Boolean)
    .join(", ");

  const references = brief.creative.references
    .map((reference, index) => {
      const parts = [`${index + 1}. ${reference.url || "Uploaded reference"}`];
      if (reference.likes.length) parts.push(reference.likes.join(", "));
      if (reference.note.trim()) parts.push(reference.note.trim());
      return parts.join(" — ");
    })
    .join("\n");

  return (
    <>
      <div className="step-meta"><span>Review</span><span>One last check</span></div>
      <div className="section-copy">
        <h2>Looks right?</h2>
        <p>Check the key details below. You can edit any section before sending.</p>
      </div>

      <div className="review">
        <ReviewSection
          title="Project"
          step={1}
          onEdit={onEditStep}
          items={[
            ["Client", brief.project.name],
            ["Company / product", brief.project.company],
            ["Email", brief.project.email],
            ["Website", brief.project.website],
            ["Deliverable type", projectType],
            ["Deliverables", brief.project.deliverables],
          ]}
        />

        <ReviewSection
          title="Goal"
          step={2}
          onEdit={onEditStep}
          items={[
            ["Main goal", mainGoal],
            ["Audience", brief.goal.audience],
            ["Desired outcome", brief.goal.outcome],
            ["Message to land", brief.goal.message],
          ]}
        />

        <ReviewSection
          title="Product"
          step={3}
          onEdit={onEditStep}
          items={[
            ["Product", brief.product.description],
            ["Best proof of value", brief.product.wow],
            ["What makes it different", brief.product.different],
            ["Features", brief.product.features.join(", ")],
            ["Avoid focusing on", brief.product.avoid],
          ]}
        />

        <ReviewSection
          title="Materials"
          step={4}
          onEdit={onEditStep}
          items={[
            ["Creative brief", brief.materials.briefStatus],
            ["Brief / link", brief.materials.briefPaste],
            ["Script", brief.materials.scriptStatus],
            ["Script / link", brief.materials.scriptPaste],
            ["Storyboard / treatment", brief.materials.storyboardStatus],
            ["Direction treatment", brief.materials.storyboardTreatment],
            ["Product / UI links", brief.materials.assetsLinks],
          ]}
          files={brief.materials.files}
        />

        <ReviewSection
          title="Creative Direction"
          step={5}
          onEdit={onEditStep}
          items={[
            ["Creative role", brief.creative.involvement],
            ["Avoid", brief.creative.avoid],
            ["References", references],
          ]}
          files={brief.creative.files}
        />

        <ReviewSection
          title="Production"
          step={6}
          onEdit={onEditStep}
          items={[
            ["Duration", duration],
            ["Use", usage],
            ["Aspect ratio", ratio],
            ["Ideal deadline", brief.production.deadline],
            ["Flexible", brief.production.flexible],
            ["Budget", brief.production.budget],
            ["Viewer CTA", brief.production.cta],
            ["Anything else", brief.production.else],
          ]}
        />

        <section className="alignment">
          <div>
            <h3>Before we start</h3>
            <p className="alignment-copy">
              The approved storyboard becomes the production blueprint. Major changes to the concept, messaging, or scene structure after approval may change the scope or timeline.
            </p>
          </div>
          <label className="checkline">
            <input
              type="checkbox"
              checked={brief.alignment}
              onChange={(event) => onAlignmentChange(event.target.checked)}
            />
            <span><strong>I understand.</strong></span>
          </label>
          {errors.alignment ? <div className="error" role="alert">{errors.alignment}</div> : null}
        </section>
      </div>

      <input
        className="honeypot"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        name="companyFax"
        value={brief.companyFax}
        onChange={(event) => onHoneypotChange(event.target.value)}
      />

      <div className="nav">
        <button className="btn btn-secondary" type="button" onClick={onBack}>Back</button>
        <div className="nav-right">
          <button className="btn btn-finish" type="button" disabled={submitting} onClick={onSubmit}>
            {submitting ? <><span className="spinner" /> Preparing your brief…</> : "Send to BassCreative"}
          </button>
        </div>
      </div>
    </>
  );
}

function ReviewSection({
  title,
  step,
  items,
  files = [],
  onEdit,
}: {
  title: string;
  step: number;
  items: Array<[string, string]>;
  files?: BriefFileMeta[];
  onEdit: (step: number) => void;
}) {
  const visible = items.filter(([, value]) => value.trim());

  return (
    <section className="review-section">
      <div className="review-head">
        <h3>{title}</h3>
        <button className="btn btn-link" type="button" onClick={() => onEdit(step)}>Edit section</button>
      </div>

      <div className="review-grid">
        {visible.length ? visible.map(([label, value]) => (
          <div className="review-item" key={label}>
            <div className="review-key">{label}</div>
            <div className="review-val">{value}</div>
          </div>
        )) : <div className="review-val empty">No information provided.</div>}
      </div>

      {files.length > 0 ? (
        <div className="review-uploads">
          <div className="review-key">Uploads</div>
          <div className="review-files">
            {files.map((file) => <ReviewFile key={file.id} file={file} />)}
          </div>
        </div>
      ) : null}
    </section>
  );
}

function ReviewFile({ file }: { file: BriefFileMeta }) {
  const preview = useFilePreview(file.id, file.type.startsWith("image/"));
  return (
    <div className="file-item review-file">
      <div className="thumb">{preview ? <Image src={preview} alt="" width={48} height={48} unoptimized /> : <span>FILE</span>}</div>
      <div className="file-meta">
        <div className="file-name">{file.name}</div>
        <div className="file-sub">{formatBytes(file.size)}</div>
      </div>
    </div>
  );
}
