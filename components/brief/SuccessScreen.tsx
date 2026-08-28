"use client";

import type { BriefData, SubmissionStatus } from "@/lib/brief/types";
import { buildWhatsAppUrl } from "@/lib/brief/whatsapp";

interface SuccessScreenProps {
  brief: BriefData;
  status: SubmissionStatus;
  onDownloadAgain: () => void;
  onStartOver: () => void;
}

export function SuccessScreen({
  brief,
  status,
  onDownloadAgain,
  onStartOver,
}: SuccessScreenProps) {
  const sent = status === "sent";
  const whatsappUrl = buildWhatsAppUrl(brief);

  return (
    <section className="success">
      <div className="success-icon">✓</div>
      <div className="completion-label">Project brief complete</div>
      <h2>{sent ? "Brief sent." : "Your brief is ready."}</h2>
      <p>
        {sent
          ? "BassCreative has the brief, and a PDF copy was downloaded for you."
          : "Your PDF is saved. Send it to BassCreative on WhatsApp to finish."}
      </p>

      <div className="success-help">
        WhatsApp opens with a short message ready. Attach the PDF you just
        downloaded.
      </div>

      <div className="success-actions">
        <a
          className="btn btn-whatsapp"
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Send on WhatsApp
        </a>

        <button
          className="btn btn-secondary"
          type="button"
          onClick={onDownloadAgain}
        >
          Download PDF again
        </button>
      </div>

      <div className="success-tertiary">
        <button className="btn btn-link" type="button" onClick={onStartOver}>
          Start another brief
        </button>
      </div>
    </section>
  );
}
