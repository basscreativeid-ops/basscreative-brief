import { siteConfig } from "@/config/site";
import type { BriefData } from "./types";

function getWhatsAppNumber() {
  const configuredNumber =
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || siteConfig.contact.whatsappNumber;

  return configuredNumber.replace(/\D/g, "");
}

function getWhatsAppName() {
  return (
    process.env.NEXT_PUBLIC_WHATSAPP_NAME?.trim() ||
    siteConfig.contact.whatsappName
  );
}

export function buildWhatsAppMessage(brief: BriefData) {
  const company = brief.project.company.trim() || "my project";
  const name = getWhatsAppName();

  return `Hi ${name}, I just completed the project brief for ${company}. I’ll attach the PDF here.`;
}

export function buildWhatsAppUrl(brief: BriefData) {
  const number = getWhatsAppNumber();

  return `https://wa.me/${number}?text=${encodeURIComponent(
    buildWhatsAppMessage(brief),
  )}`;
}
