import { NextResponse } from "next/server";
import type { BriefData, SubmissionPayload } from "@/lib/brief/types";

export const runtime = "nodejs";

const MAX_PDF_BYTES = 6 * 1024 * 1024;
const MAX_EXTRA_ATTACHMENT_BYTES = 1.5 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    const payload = await request.json() as SubmissionPayload;
    const validationError = validatePayload(payload);

    if (validationError) {
      return jsonError(validationError, 400);
    }

    const pdfBuffer = Buffer.from(payload.pdf.base64, "base64");
    if (pdfBuffer.byteLength > MAX_PDF_BYTES) {
      return jsonError("The generated PDF is too large to send.", 413);
    }

    const emailConfig = getEmailConfig();
    if (!emailConfig) {
      return pdfResponse(pdfBuffer, false, false, "Email delivery is not configured.");
    }

    const attachments = [
      {
        filename: sanitizeAttachmentName(payload.pdf.name),
        content: payload.pdf.base64,
      },
      ...safeUploadAttachments(payload.uploads),
    ];

    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${emailConfig.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: emailConfig.from,
        to: [emailConfig.to],
        subject: `New BassCreative Brief — ${cleanHeaderValue(payload.brief.project.company || "New project")}`,
        text: buildEmailBody(payload.brief),
        attachments,
      }),
    });

    if (!resendResponse.ok) {
      const errorText = await resendResponse.text().catch(() => "");
      console.error("Resend rejected the brief submission:", resendResponse.status, errorText);
      return pdfResponse(pdfBuffer, false, true, "Email delivery did not complete.");
    }

    return pdfResponse(pdfBuffer, true, true);
  } catch (error) {
    console.error("Brief submission failed:", error);
    return jsonError("The brief could not be processed.", 500);
  }
}

function validatePayload(payload: SubmissionPayload) {
  if (!payload || typeof payload !== "object") return "Invalid submission.";
  if (!payload.brief || !payload.pdf?.base64) return "The brief or PDF is missing.";
  if (payload.brief.companyFax) return "Invalid submission.";

  const { project } = payload.brief;
  if (!project.name?.trim() || !project.company?.trim() || !project.email?.trim()) {
    return "Required client details are missing.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(project.email)) {
    return "The client email is invalid.";
  }

  if (payload.pdf.type !== "application/pdf") return "Invalid PDF type.";
  return "";
}

function getEmailConfig() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to = process.env.BRIEF_TO_EMAIL?.trim();
  const from = process.env.BRIEF_FROM_EMAIL?.trim();

  if (!apiKey || !to || !from) return null;
  return { apiKey, to, from };
}

function safeUploadAttachments(uploads: SubmissionPayload["uploads"]) {
  const attachments: Array<{ filename: string; content: string }> = [];
  let totalBytes = 0;

  for (const upload of uploads ?? []) {
    if (!upload?.base64 || !upload.name) continue;
    const estimatedBytes = Math.floor(upload.base64.length * 0.75);
    if (estimatedBytes <= 0 || estimatedBytes > MAX_EXTRA_ATTACHMENT_BYTES) continue;
    if (totalBytes + estimatedBytes > MAX_EXTRA_ATTACHMENT_BYTES) break;

    attachments.push({
      filename: sanitizeAttachmentName(upload.name),
      content: upload.base64,
    });
    totalBytes += estimatedBytes;
  }

  return attachments;
}

function buildEmailBody(brief: BriefData) {
  const projectType = brief.project.making === "Other" ? brief.project.makingOther : brief.project.making;
  const mainGoal = brief.goal.main === "Other" ? brief.goal.mainOther : brief.goal.main;

  return [
    "New BassCreative project brief.",
    "",
    `Client: ${cleanLine(brief.project.name)}`,
    `Company / product: ${cleanLine(brief.project.company)}`,
    `Email: ${cleanLine(brief.project.email)}`,
    projectType ? `Project: ${cleanLine(projectType)}` : "",
    mainGoal ? `Main goal: ${cleanLine(mainGoal)}` : "",
    brief.production.deadline ? `Ideal deadline: ${cleanLine(brief.production.deadline)}` : "",
    "",
    "The full brief is attached as a PDF.",
  ].filter(Boolean).join("\n");
}

function cleanHeaderValue(value: string) {
  return value.replace(/[\r\n]+/g, " ").trim().slice(0, 120);
}

function cleanLine(value: string) {
  return value.replace(/[\r\n]+/g, " ").trim().slice(0, 300);
}

function sanitizeAttachmentName(value: string) {
  const basename = value.split(/[\\/]/).pop() || "attachment";
  return basename.replace(/[\x00-\x1f\x7f]/g, "").slice(0, 160);
}

function pdfResponse(pdf: Buffer, sent: boolean, configured: boolean, error = "") {
  const body = new Uint8Array(pdf.byteLength);
  body.set(pdf);

  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Cache-Control": "no-store",
      "X-Brief-Sent": String(sent),
      "X-Brief-Email-Configured": String(configured),
      ...(error ? { "X-Brief-Error": error } : {}),
    },
  });
}

function jsonError(message: string, status: number) {
  return NextResponse.json(
    { error: message },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
        "X-Brief-Error": message,
      },
    },
  );
}
