import type { ReactNode } from "react";
import { TOTAL_STEPS } from "@/lib/brief/constants";

interface StepLayoutProps {
  step: number;
  title: string;
  description: string;
  children: ReactNode;
  onBack: () => void;
  onContinue: () => void;
}

export function StepLayout({ step, title, description, children, onBack, onContinue }: StepLayoutProps) {
  return (
    <>
      <div className="step-meta">
        <span>Step {step} of {TOTAL_STEPS}</span>
        <span>{step === 1 ? "About 1 min" : "About 45 sec"}</span>
      </div>

      <section className="step-card">
        <div className="section-copy">
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
        <div className="fields">{children}</div>
      </section>

      <div className="nav">
        <button className="btn btn-secondary" type="button" onClick={onBack}>
          {step === 1 ? "Exit" : "Back"}
        </button>
        <div className="nav-right">
          <button className="btn btn-primary" type="button" onClick={onContinue}>
            {step === TOTAL_STEPS ? "Review brief" : "Continue"}
          </button>
        </div>
      </div>
    </>
  );
}
