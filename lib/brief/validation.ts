import type { BriefData, FieldErrors } from "./types";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function requireValue(errors: FieldErrors, path: string, value: unknown, message = "Please complete this field.") {
  if (typeof value === "string" && value.trim()) return;
  if (Array.isArray(value) && value.length > 0) return;
  errors[path] = message;
}

export function validateStep(brief: BriefData, step: number): FieldErrors {
  const errors: FieldErrors = {};

  if (step === 1) {
    requireValue(errors, "project.name", brief.project.name);
    requireValue(errors, "project.company", brief.project.company);
    requireValue(errors, "project.email", brief.project.email);
    requireValue(errors, "project.making", brief.project.making, "Choose one option.");
    requireValue(errors, "project.deliverables", brief.project.deliverables, "Choose one option.");

    if (brief.project.email && !emailPattern.test(brief.project.email)) {
      errors["project.email"] = "Enter a valid email address.";
    }

    if (brief.project.making === "Other") {
      requireValue(errors, "project.makingOther", brief.project.makingOther);
    }
  }

  if (step === 2) {
    requireValue(errors, "goal.main", brief.goal.main, "Choose one primary goal.");
    requireValue(errors, "goal.audience", brief.goal.audience);
    requireValue(errors, "goal.outcome", brief.goal.outcome);
    requireValue(errors, "goal.message", brief.goal.message);

    if (brief.goal.main === "Other") {
      requireValue(errors, "goal.mainOther", brief.goal.mainOther);
    }
  }

  if (step === 3) {
    requireValue(errors, "product.description", brief.product.description);
    requireValue(errors, "product.wow", brief.product.wow);
  }

  if (step === 4) {
    requireValue(errors, "materials.briefStatus", brief.materials.briefStatus, "Choose Yes or Not yet.");

    if (brief.materials.storyboardStatus === "Yes") {
      requireValue(
        errors,
        "materials.storyboardTreatment",
        brief.materials.storyboardTreatment,
        "Choose how BassCreative should use this direction.",
      );
    }
  }

  if (step === 5) {
    requireValue(errors, "creative.involvement", brief.creative.involvement, "Choose one option.");
  }

  if (step === 6) {
    requireValue(errors, "production.duration", brief.production.duration, "Choose a duration.");
    requireValue(errors, "production.usage", brief.production.usage, "Choose at least one use.");
    requireValue(errors, "production.deadline", brief.production.deadline);
    requireValue(errors, "production.flexible", brief.production.flexible, "Choose one option.");

    if (brief.production.duration === "Custom") {
      requireValue(errors, "production.customDuration", brief.production.customDuration);
    }

    if (brief.production.usage.includes("Other")) {
      requireValue(errors, "production.usageOther", brief.production.usageOther);
    }

    if (brief.production.ratio === "Custom") {
      requireValue(errors, "production.customRatio", brief.production.customRatio);
    }
  }

  return errors;
}

export function findFirstInvalidStep(brief: BriefData): { step: number; errors: FieldErrors } | null {
  for (let step = 1; step <= 6; step += 1) {
    const errors = validateStep(brief, step);
    if (Object.keys(errors).length > 0) return { step, errors };
  }

  return null;
}
