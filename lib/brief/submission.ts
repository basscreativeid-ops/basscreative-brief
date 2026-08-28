import { MAX_EMAIL_UPLOAD_BYTES } from "./constants";
import { blobToBase64 } from "./format";
import { getStoredBriefFile } from "./browser-storage";
import type { BriefData, BriefFileMeta, SubmissionPayload } from "./types";

export interface SubmitResult {
  pdf: Blob;
  sent: boolean;
  emailConfigured: boolean;
  message: string;
}

export async function submitBriefToServer(
  brief: BriefData,
  pdf: Blob,
  filename: string,
): Promise<SubmitResult> {
  const payload: SubmissionPayload = {
    brief,
    pdf: {
      name: filename,
      type: "application/pdf",
      base64: stripDataUrl(await blobToBase64(pdf)),
    },
    uploads: await buildSmallUploadPayload([
      ...brief.materials.files,
      ...brief.creative.files,
    ]),
  };

  const response = await fetch("/api/brief-submit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(response.headers.get("X-Brief-Error") || "Submission could not be sent.");
  }

  const returnedPdf = await response.blob();
  return {
    pdf: returnedPdf.size ? returnedPdf : pdf,
    sent: response.headers.get("X-Brief-Sent") === "true",
    emailConfigured: response.headers.get("X-Brief-Email-Configured") !== "false",
    message: response.headers.get("X-Brief-Error") || "",
  };
}

async function buildSmallUploadPayload(files: BriefFileMeta[]) {
  const uploads: SubmissionPayload["uploads"] = [];
  let total = 0;

  for (const file of files) {
    if (file.size > MAX_EMAIL_UPLOAD_BYTES) continue;
    if (total + file.size > MAX_EMAIL_UPLOAD_BYTES) break;

    const stored = await getStoredBriefFile(file.id);
    if (!stored) continue;

    uploads.push({
      name: stored.name,
      type: stored.type,
      base64: stripDataUrl(await blobToBase64(stored.blob)),
    });
    total += stored.size;
  }

  return uploads;
}

function stripDataUrl(value: string) {
  const comma = value.indexOf(",");
  return comma === -1 ? value : value.slice(comma + 1);
}
