"use client";

import { ChoiceGroup } from "../ChoiceGroup";
import { Field } from "../Field";
import { TextArea, TextInput } from "../FormControls";
import { UploadField } from "../UploadField";
import { STORYBOARD_TREATMENTS } from "@/lib/brief/constants";
import type { FieldErrors, MaterialsSection } from "@/lib/brief/types";

interface MaterialsStepProps {
  data: MaterialsSection;
  errors: FieldErrors;
  onChange: (patch: Partial<MaterialsSection>) => void;
}

export function MaterialsStep({ data, errors, onChange }: MaterialsStepProps) {
  return (
    <>
      <Field
        label="Do you already have a creative brief?"
        required
        helper="A rough brief or internal notes count too."
        error={errors["materials.briefStatus"]}
      >
        <ChoiceGroup options={["Yes", "Not yet"]} value={data.briefStatus} onChange={(briefStatus) => onChange({ briefStatus })} />
        {data.briefStatus === "Yes" ? (
          <div className="subpanel">
            <Field
              label="Paste the brief or a link"
              helper="A Notion, Drive, Docs, or public link works."
              example="Paste the main points here, or add a link."
            >
              <TextArea value={data.briefPaste} onChange={(briefPaste) => onChange({ briefPaste })} placeholder="Paste text or a link" compact />
            </Field>
            <UploadField
              title="Upload brief"
              hint="PDF, DOC/DOCX, image or text file · up to 25 MB"
              bucket="brief"
              files={data.files.filter((file) => file.bucket === "brief")}
              onFilesChange={(files) => onChange({ files: replaceBucket(data.files, "brief", files) })}
              accept=".pdf,.doc,.docx,.txt,image/*"
            />
          </div>
        ) : null}
        {data.briefStatus === "Not yet" ? (
          <div className="notice">No problem. Your answers here will become the starting brief.</div>
        ) : null}
      </Field>

      <Field label="Do you already have a script?" helper="A rough draft can be messy — it still helps.">
        <ChoiceGroup options={["Final script", "Rough draft", "Not yet"]} value={data.scriptStatus} onChange={(scriptStatus) => onChange({ scriptStatus })} />
        {data.scriptStatus === "Final script" || data.scriptStatus === "Rough draft" ? (
          <div className="subpanel">
            <Field label="Add the script" helper="Paste the text, add a link, or upload the file." example="A Google Docs link is fine.">
              <TextArea value={data.scriptPaste} onChange={(scriptPaste) => onChange({ scriptPaste })} placeholder="Paste the script or link" compact />
            </Field>
            <UploadField
              title="Upload script"
              hint="PDF, DOC/DOCX, image or text file · up to 25 MB"
              bucket="script"
              files={data.files.filter((file) => file.bucket === "script")}
              onFilesChange={(files) => onChange({ files: replaceBucket(data.files, "script", files) })}
              accept=".pdf,.doc,.docx,.txt,image/*"
            />
          </div>
        ) : null}
      </Field>

      <Field label="Do you already have a storyboard or treatment?" helper="Anything that shows the planned scenes or visual direction counts.">
        <ChoiceGroup options={["Yes", "Not yet"]} value={data.storyboardStatus} onChange={(storyboardStatus) => onChange({ storyboardStatus })} />
        {data.storyboardStatus === "Yes" ? (
          <div className="subpanel">
            <TextInput value={data.storyboardLink} onChange={(storyboardLink) => onChange({ storyboardLink })} placeholder="Storyboard / treatment link" />
            <UploadField
              title="Upload storyboard / treatment"
              hint="Images, PDF or short video · up to 25 MB each"
              bucket="storyboard"
              files={data.files.filter((file) => file.bucket === "storyboard")}
              onFilesChange={(files) => onChange({ files: replaceBucket(data.files, "storyboard", files) })}
              accept="image/*,video/*,.pdf"
            />
            <Field
              label="How should I use this direction?"
              required
              helper="This helps avoid treating a reference as a locked instruction."
              error={errors["materials.storyboardTreatment"]}
            >
              <ChoiceGroup options={STORYBOARD_TREATMENTS} value={data.storyboardTreatment} onChange={(storyboardTreatment) => onChange({ storyboardTreatment })} columns={1} />
            </Field>
          </div>
        ) : null}
      </Field>

      <Field
        label="Product / UI assets"
        helper="Add anything I may need to show the real product."
        example="Figma file, staging URL, Drive folder, screenshots, or a demo link."
      >
        <TextArea value={data.assetsLinks} onChange={(assetsLinks) => onChange({ assetsLinks })} placeholder="Paste one or more links" compact />
        <div className="micro-note">Please don’t paste private passwords here. Send access separately if needed.</div>
        <UploadField
          title="Upload product / UI assets"
          hint="Images, screenshots or short videos · up to 25 MB each"
          bucket="assets"
          files={data.files.filter((file) => file.bucket === "assets")}
          onFilesChange={(files) => onChange({ files: replaceBucket(data.files, "assets", files) })}
          accept="image/*,video/*"
        />
      </Field>
    </>
  );
}

function replaceBucket(
  allFiles: MaterialsSection["files"],
  bucket: MaterialsSection["files"][number]["bucket"],
  nextFiles: MaterialsSection["files"],
) {
  return [...allFiles.filter((file) => file.bucket !== bucket), ...nextFiles];
}
