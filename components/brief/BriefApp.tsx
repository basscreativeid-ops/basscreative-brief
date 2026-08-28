"use client";

import { useState } from "react";
import { useBriefForm } from "@/hooks/use-brief-form";
import { TOTAL_STEPS } from "@/lib/brief/constants";
import { briefFilename, downloadBlob } from "@/lib/brief/format";
import { buildBriefPdf } from "@/lib/brief/pdf";
import { submitBriefToServer } from "@/lib/brief/submission";
import { findFirstInvalidStep, validateStep } from "@/lib/brief/validation";
import { StepLayout } from "./StepLayout";
import { ReviewScreen } from "./ReviewScreen";
import { SuccessScreen } from "./SuccessScreen";
import { ProjectStep } from "./steps/ProjectStep";
import { GoalStep } from "./steps/GoalStep";
import { ProductStep } from "./steps/ProductStep";
import { MaterialsStep } from "./steps/MaterialsStep";
import { CreativeStep } from "./steps/CreativeStep";
import { ProductionStep } from "./steps/ProductionStep";

const STEP_COPY = {
  1: { title: "First, the basics.", description: "Just enough context to identify the project." },
  2: { title: "What does the video need to do?", description: "This tells me what the video has to achieve — not just how it should look." },
  3: { title: "What should I pay attention to?", description: "A few product details help me decide what deserves screen time." },
  4: { title: "Show me what already exists.", description: "Rough material is useful too. Nothing here has to be polished." },
  5: { title: "What should it feel like?", description: "References are most useful when I know exactly what you like about them." },
  6: { title: "Last few details.", description: "A little production context so I can recommend the right scope and format." },
} as const;

export function BriefApp() {
  const form = useBriefForm();
  const [submitError, setSubmitError] = useState("");

  function goToStep(step: number) {
    form.setCurrentStep(step);
    form.setView("form");
    form.setErrors({});
    scrollTop();
  }

  function continueStep() {
    const errors = validateStep(form.brief, form.currentStep);
    form.setErrors(errors);
    if (Object.keys(errors).length) {
      window.setTimeout(scrollToFirstError, 20);
      return;
    }

    if (form.currentStep < TOTAL_STEPS) {
      form.setCurrentStep((step) => step + 1);
      scrollTop();
      return;
    }

    form.setView("review");
    scrollTop();
  }

  function backStep() {
    if (form.currentStep === 1) {
      form.setView("intro");
      return;
    }
    form.setCurrentStep((step) => step - 1);
    form.setErrors({});
    scrollTop();
  }

  async function submit() {
    setSubmitError("");

    if (!form.brief.alignment) {
      form.setErrors({ alignment: "Please confirm before sending." });
      return;
    }

    const firstInvalid = findFirstInvalidStep(form.brief);
    if (firstInvalid) {
      form.setCurrentStep(firstInvalid.step);
      form.setErrors(firstInvalid.errors);
      form.setView("form");
      window.setTimeout(scrollToFirstError, 20);
      return;
    }

    form.setSubmissionStatus("sending");

    try {
      const generatedPdf = await buildBriefPdf(form.brief);
      const filename = briefFilename(form.brief.project.company);
      let finalPdf = generatedPdf;
      let sent = false;

      try {
        const result = await submitBriefToServer(form.brief, generatedPdf, filename);
        finalPdf = result.pdf;
        sent = result.sent;
      } catch (reason) {
        console.warn("Email delivery did not complete.", reason);
        setSubmitError(reason instanceof Error ? reason.message : "Email delivery did not complete.");
      }

      form.setPdfBlob(finalPdf);
      downloadBlob(finalPdf, filename);
      form.setSubmissionStatus(sent ? "sent" : "fallback");
      form.setView("success");
      scrollTop();
    } catch (reason) {
      form.setSubmissionStatus("idle");
      setSubmitError(reason instanceof Error ? reason.message : "Could not prepare the PDF.");
    }
  }

  async function downloadAgain() {
    const pdf = form.pdfBlob ?? await buildBriefPdf(form.brief);
    form.setPdfBlob(pdf);
    downloadBlob(pdf, briefFilename(form.brief.project.company));
  }

  return (
    <div className="shell">
      <header className="topbar">
        <div>
          <div className="brand">BassCreative</div>
          <div className="descriptor">Project Brief</div>
        </div>
        <div className="save-state">{form.saveLabel}</div>
      </header>

      <main>
        {submitError && form.view !== "success" ? (
          <div className="global-error" role="alert">{submitError}</div>
        ) : null}

        {form.view === "intro" ? (
          <IntroScreen
            hasProgress={hasProgress(form.brief, form.currentStep)}
            onStart={() => {
              form.setCurrentStep(1);
              form.setView("form");
            }}
            onContinue={() => form.setView("form")}
          />
        ) : null}

        {form.view === "form" ? (
          <StepLayout
            step={form.currentStep}
            title={STEP_COPY[form.currentStep as keyof typeof STEP_COPY].title}
            description={STEP_COPY[form.currentStep as keyof typeof STEP_COPY].description}
            onBack={backStep}
            onContinue={continueStep}
          >
            <StepContent form={form} />
          </StepLayout>
        ) : null}

        {form.view === "review" ? (
          <ReviewScreen
            brief={form.brief}
            errors={form.errors}
            submitting={form.submissionStatus === "sending"}
            onEditStep={goToStep}
            onBack={() => goToStep(6)}
            onAlignmentChange={form.setAlignment}
            onHoneypotChange={(companyFax) => form.setBrief((current) => ({ ...current, companyFax }))}
            onSubmit={() => void submit()}
          />
        ) : null}

        {form.view === "success" ? (
          <SuccessScreen
            brief={form.brief}
            status={form.submissionStatus}
            onDownloadAgain={() => void downloadAgain()}
            onStartOver={() => {
              if (window.confirm("Clear this brief and start again?")) void form.reset();
            }}
          />
        ) : null}
      </main>

      <footer>
        <span>© BassCreative</span>
        <span>Your progress stays on this device unless you clear it.</span>
      </footer>
    </div>
  );
}

function StepContent({ form }: { form: ReturnType<typeof useBriefForm> }) {
  switch (form.currentStep) {
    case 1:
      return <ProjectStep data={form.brief.project} errors={form.errors} onChange={(patch) => form.updateSection("project", patch)} />;
    case 2:
      return <GoalStep data={form.brief.goal} errors={form.errors} onChange={(patch) => form.updateSection("goal", patch)} />;
    case 3:
      return <ProductStep data={form.brief.product} errors={form.errors} onChange={(patch) => form.updateSection("product", patch)} />;
    case 4:
      return <MaterialsStep data={form.brief.materials} errors={form.errors} onChange={(patch) => form.updateSection("materials", patch)} />;
    case 5:
      return <CreativeStep data={form.brief.creative} errors={form.errors} onChange={(patch) => form.updateSection("creative", patch)} />;
    default:
      return <ProductionStep data={form.brief.production} errors={form.errors} onChange={(patch) => form.updateSection("production", patch)} />;
  }
}

function IntroScreen({ hasProgress, onStart, onContinue }: { hasProgress: boolean; onStart: () => void; onContinue: () => void }) {
  return (
    <section className="intro">
      <h1>Tell me a little about what you’re building.</h1>
      <p className="lead">This takes about 5 minutes. Rough answers are completely fine — I just need enough context to understand the project.</p>
      <p className="micro-note intro-note">Your progress is saved on this device, so you can come back if you need to.</p>
      <div className="intro-actions">
        <button className="btn btn-primary" type="button" onClick={onStart}>Start brief</button>
        {hasProgress ? <button className="btn btn-secondary" type="button" onClick={onContinue}>Continue where I left off</button> : null}
      </div>
    </section>
  );
}

function hasProgress(brief: ReturnType<typeof useBriefForm>["brief"], currentStep: number) {
  return Boolean(brief.project.name || brief.project.company || currentStep > 1);
}

function scrollTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function scrollToFirstError() {
  document.querySelector<HTMLElement>(".invalid, .error")?.scrollIntoView({ behavior: "smooth", block: "center" });
}
